(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;

  const VALID_VOICES = ['guitar', 'blues', 'piano'];

  let ctx = null;
  let masterGain = null;
  let cleanBus = null;
  let bluesBus = null;
  let pianoBus = null;
  let enabled = true;
  let voice = 'guitar'; // 'guitar' | 'blues' | 'piano'

  const cleanCache = {};
  const bluesCache = {};
  const pianoCache = {};

  function makeTubeCurve(posDrive, negDrive) {
    const samples = 1024;
    const curve = new Float32Array(samples);
    const kp = posDrive || 2.0;
    const kn = negDrive || kp;
    const normP = Math.tanh(kp);
    const normN = Math.tanh(kn);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = x >= 0 ? Math.tanh(kp * x) / normP : Math.tanh(kn * x) / normN;
    }
    return curve;
  }

  // Subtle short spring-style room tail so electric blues notes bloom naturally
  function attachRoomTail(audio, sourceNode, destNode, wetLevel) {
    const wet = audio.createGain();
    wet.gain.value = wetLevel;

    const d1 = audio.createDelay(0.2);
    d1.delayTime.value = 0.043;
    const d2 = audio.createDelay(0.2);
    d2.delayTime.value = 0.089;

    const fb = audio.createGain();
    fb.gain.value = 0.22;

    const damp = audio.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2100;

    sourceNode.connect(d1);
    d1.connect(damp);
    damp.connect(wet);
    damp.connect(d2);
    d2.connect(fb);
    fb.connect(d1);
    d2.connect(wet);
    wet.connect(destNode);
  }

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.86;
      masterGain.connect(comp);
      comp.connect(ctx.destination);

      // ---- 1. Clean Guitar bus (warm clean amp) ----
      const cHp = ctx.createBiquadFilter();
      cHp.type = 'highpass';
      cHp.frequency.value = 78;

      const cBody = ctx.createBiquadFilter();
      cBody.type = 'peaking';
      cBody.frequency.value = 250;
      cBody.Q.value = 1.0;
      cBody.gain.value = 2.6;

      const cPres = ctx.createBiquadFilter();
      cPres.type = 'peaking';
      cPres.frequency.value = 2150;
      cPres.Q.value = 1.1;
      cPres.gain.value = 2.0;

      const cShaper = ctx.createWaveShaper();
      cShaper.curve = makeTubeCurve(1.5, 1.5);
      cShaper.oversample = '2x';

      const cCab = ctx.createBiquadFilter();
      cCab.type = 'lowpass';
      cCab.frequency.value = 4600;
      cCab.Q.value = 0.7;

      cleanBus = cHp;
      cHp.connect(cBody);
      cBody.connect(cPres);
      cPres.connect(cShaper);
      cShaper.connect(cCab);
      cCab.connect(masterGain);

      // ---- 2. Blues Guitar bus (Tube Screamer mid hump -> asymmetric tube breakup -> 12" cab + spring room) ----
      const bHp = ctx.createBiquadFilter();
      bHp.type = 'highpass';
      bHp.frequency.value = 95;

      const bMid = ctx.createBiquadFilter();
      bMid.type = 'peaking';
      bMid.frequency.value = 820;
      bMid.Q.value = 0.85;
      bMid.gain.value = 6.2;

      const bDriveGain = ctx.createGain();
      bDriveGain.gain.value = 1.65;

      const bShaper = ctx.createWaveShaper();
      bShaper.curve = makeTubeCurve(4.8, 3.3); // asymmetric blues tube saturation
      bShaper.oversample = '4x';

      const bCab = ctx.createBiquadFilter();
      bCab.type = 'lowpass';
      bCab.frequency.value = 3000;
      bCab.Q.value = 1.05;

      const bRoll = ctx.createBiquadFilter();
      bRoll.type = 'highshelf';
      bRoll.frequency.value = 3400;
      bRoll.gain.value = -6.5;

      const bOut = ctx.createGain();
      bOut.gain.value = 0.72;

      bluesBus = bHp;
      bHp.connect(bMid);
      bMid.connect(bDriveGain);
      bDriveGain.connect(bShaper);
      bShaper.connect(bCab);
      bCab.connect(bRoll);
      bRoll.connect(bOut);
      bOut.connect(masterGain);
      attachRoomTail(ctx, bOut, masterGain, 0.16);

      // ---- 3. Piano bus (full-range warm studio acoustic piano) ----
      const pHp = ctx.createBiquadFilter();
      pHp.type = 'highpass';
      pHp.frequency.value = 42;

      const pBody = ctx.createBiquadFilter();
      pBody.type = 'peaking';
      pBody.frequency.value = 310;
      pBody.Q.value = 0.9;
      pBody.gain.value = 1.8;

      const pLp = ctx.createBiquadFilter();
      pLp.type = 'lowpass';
      pLp.frequency.value = 6400;
      pLp.Q.value = 0.65;

      pianoBus = pHp;
      pHp.connect(pBody);
      pBody.connect(pLp);
      pLp.connect(masterGain);
      attachRoomTail(ctx, pLp, masterGain, 0.1);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  // Karplus-Strong physical-modeling plucked guitar string generator
  function createPluckedBuffer(audio, freq, opts) {
    const sampleRate = audio.sampleRate;
    const duration = opts.duration || 2.2;
    const brightness = opts.brightness != null ? opts.brightness : 0.62;
    const pickPos = opts.pickPos != null ? opts.pickPos : 0.23;
    const sustainSec = opts.sustainSec || 2.2;

    const totalSamples = Math.floor(sampleRate * duration);
    const buffer = audio.createBuffer(1, totalSamples, sampleRate);
    const out = buffer.getChannelData(0);

    const period = sampleRate / freq;
    // Compensate for the group delay (1 - brightness) of the damping filter so pitch stays exact
    const effPeriod = Math.max(2.5, period - (1 - brightness));
    const initLen = Math.ceil(effPeriod) + 2;

    const exc = new Float32Array(initLen);
    let seed = Math.floor(freq * 1000 + (opts.seedOffset || 0)) & 0x7fffffff;
    let sum = 0;
    for (let i = 0; i < initLen; i++) {
      seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
      const white = (seed / 0x7fffffff) * 2 - 1;
      exc[i] = white;
      sum += white;
    }
    const mean = sum / initLen;
    for (let i = 0; i < initLen; i++) exc[i] -= mean;

    const pickSmooth = opts.pickSmooth != null ? opts.pickSmooth : 0.35;
    for (let i = 1; i < initLen; i++) {
      exc[i] = exc[i] * (1 - pickSmooth) + exc[i - 1] * pickSmooth;
    }

    const pickOffset = Math.max(1, Math.round(period * pickPos));
    const combDepth = opts.combDepth != null ? opts.combDepth : 0.65;
    for (let i = 0; i < initLen; i++) {
      out[i] = i >= pickOffset ? exc[i] - combDepth * exc[i - pickOffset] : exc[i];
    }

    const decay = Math.min(0.9988, Math.max(0.96, Math.pow(0.0025, 1 / (freq * sustainSec))));
    const invBright = 1 - brightness;

    for (let i = initLen; i < totalSamples; i++) {
      const readPos = i - effPeriod;
      const r0 = Math.floor(readPos);
      const frac = readPos - r0;
      const s0 = out[r0] * (1 - frac) + out[r0 + 1] * frac;
      const s1 = out[r0 - 1] * (1 - frac) + out[r0] * frac;
      out[i] = decay * (brightness * s0 + invBright * s1);
    }

    let peak = 0;
    for (let i = 0; i < totalSamples; i++) {
      const a = Math.abs(out[i]);
      if (a > peak) peak = a;
    }
    const norm = peak > 0.0001 ? 0.92 / peak : 1;
    const attackSamples = Math.min(totalSamples, Math.floor(sampleRate * 0.0035));
    const fadeStart = Math.floor(totalSamples * 0.85);
    const fadeLen = totalSamples - fadeStart;

    for (let i = 0; i < totalSamples; i++) {
      let g = norm;
      if (i < attackSamples) g *= i / attackSamples;
      else if (i > fadeStart) g *= (totalSamples - i) / fadeLen;
      out[i] *= g;
    }

    return buffer;
  }

  // Acoustic grand piano buffer: felt hammer thump + inharmonic overtones + gentle unison shimmer
  function createPianoBuffer(audio, midi) {
    const sampleRate = audio.sampleRate;
    const freq = Theory.midiToFreq(midi);
    const duration = midi < 55 ? 2.8 : 2.3;
    const totalSamples = Math.floor(sampleRate * duration);
    const buffer = audio.createBuffer(1, totalSamples, sampleRate);
    const out = buffer.getChannelData(0);

    // Subtle string stiffness inharmonicity (higher on shorter upper strings)
    const B = midi < 55 ? 0.00012 : 0.00024;
    const baseDecay = midi < 55 ? 1.55 : midi < 72 ? 1.15 : 0.82;
    const partialWeights = [1.0, 0.52, 0.34, 0.21, 0.13, 0.08, 0.045, 0.025];
    const maxFreq = sampleRate * 0.42;

    const partials = [];
    for (let n = 1; n <= partialWeights.length; n++) {
      const pf = n * freq * Math.sqrt(1 + B * n * n);
      if (pf >= maxFreq) break;
      // Upper harmonics decay much faster than the fundamental (real piano bloom)
      const decayRate = (1 / baseDecay) * (0.72 + 0.55 * n * n * 0.24);
      partials.push({
        w: 2 * Math.PI * pf / sampleRate,
        amp: partialWeights[n - 1],
        decay: decayRate / sampleRate
      });
    }

    // Slight unison string detuning (+0.6 cents on fundamental) for grand-piano warmth
    const unisonW = 2 * Math.PI * (freq * 1.00035) / sampleRate;
    const unisonDecay = (1 / (baseDecay * 1.15)) / sampleRate;

    // Short soft felt hammer transient (~12ms low-passed noise burst)
    const hammerSamples = Math.floor(sampleRate * 0.014);
    let seed = (midi * 7919 + 1337) & 0x7fffffff;
    let hPrev = 0;

    const attackSamples = Math.max(1, Math.floor(sampleRate * 0.004));
    const fadeStart = Math.floor(totalSamples * 0.86);
    const fadeLen = totalSamples - fadeStart;

    for (let i = 0; i < totalSamples; i++) {
      let sample = 0;
      for (let p = 0; p < partials.length; p++) {
        const part = partials[p];
        sample += part.amp * Math.exp(-part.decay * i) * Math.sin(part.w * i);
      }
      sample += 0.28 * Math.exp(-unisonDecay * i) * Math.sin(unisonW * i);

      if (i < hammerSamples) {
        seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
        const white = (seed / 0x7fffffff) * 2 - 1;
        hPrev = hPrev * 0.78 + white * 0.22;
        const hEnv = Math.sin((Math.PI * i) / hammerSamples);
        sample += hPrev * hEnv * 0.22;
      }

      if (i < attackSamples) sample *= i / attackSamples;
      else if (i > fadeStart) sample *= (totalSamples - i) / fadeLen;

      out[i] = sample;
    }

    let peak = 0;
    for (let i = 0; i < totalSamples; i++) {
      const a = Math.abs(out[i]);
      if (a > peak) peak = a;
    }
    const norm = peak > 0.0001 ? 0.9 / peak : 1;
    for (let i = 0; i < totalSamples; i++) out[i] *= norm;

    return buffer;
  }

  function getBufferForVoice(audio, midi, activeVoice) {
    const key = Math.round(midi);
    if (activeVoice === 'piano') {
      if (!pianoCache[key]) {
        pianoCache[key] = createPianoBuffer(audio, key);
      }
      return pianoCache[key];
    }

    const freq = Theory.midiToFreq(key);
    const isWound = key < 55;

    if (activeVoice === 'blues') {
      if (!bluesCache[key]) {
        bluesCache[key] = createPluckedBuffer(audio, freq, {
          duration: 2.6,
          brightness: isWound ? 0.64 : 0.72,
          pickPos: 0.16,      // tighter bridge/neck bite for blues grit
          pickSmooth: isWound ? 0.26 : 0.16,
          combDepth: 0.55,
          sustainSec: isWound ? 3.1 : 2.6,
          seedOffset: 77
        });
      }
      return bluesCache[key];
    }

    if (!cleanCache[key]) {
      cleanCache[key] = createPluckedBuffer(audio, freq, {
        duration: 2.2,
        brightness: isWound ? 0.56 : 0.64,
        pickPos: 0.24,
        pickSmooth: isWound ? 0.42 : 0.28,
        sustainSec: isWound ? 2.4 : 1.9
      });
    }
    return cleanCache[key];
  }

  function getBusForVoice(activeVoice) {
    if (activeVoice === 'blues') return bluesBus;
    if (activeVoice === 'piano') return pianoBus;
    return cleanBus;
  }

  function setEnabled(isOn) {
    enabled = Boolean(isOn);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.86 : 0.0, ctx.currentTime, 0.02);
    }
  }

  function isEnabled() {
    return enabled;
  }

  function setVoice(nextVoice) {
    if (VALID_VOICES.indexOf(nextVoice) !== -1) {
      voice = nextVoice;
    }
  }

  function getVoice() {
    return voice;
  }

  function playNote(midi, when, duration, gainLevel) {
    const audio = ensureContext();
    if (!audio) return;

    const activeVoice = voice;
    const start = Math.max(audio.currentTime, when || audio.currentTime);
    const defaultDur = activeVoice === 'blues' ? 2.15 : activeVoice === 'piano' ? 2.0 : 1.85;
    const dur = duration || defaultDur;
    const baseVol = gainLevel != null ? gainLevel : 0.34;
    const voiceScale = activeVoice === 'piano' ? 1.05 : activeVoice === 'blues' ? 0.92 : 1.0;
    const vol = baseVol * voiceScale;

    const src = audio.createBufferSource();
    src.buffer = getBufferForVoice(audio, midi, activeVoice);

    const env = audio.createGain();
    env.gain.setValueAtTime(vol, start);
    if (dur < 2.2) {
      const releaseStart = start + Math.max(0.05, dur - 0.07);
      env.gain.setValueAtTime(vol, releaseStart);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.05);
    }

    src.connect(env);
    env.connect(getBusForVoice(activeVoice));

    src.start(start);
    src.stop(start + Math.min(2.7, dur + 0.1));
  }

  function strumChord(midis, when, gainLevel, duration) {
    const audio = ensureContext();
    if (!audio || !midis || !midis.length) return;
    const activeVoice = voice;
    const base = Math.max(audio.currentTime, when || audio.currentTime);
    // Keep overdriven blues chords articulate without over-squashing the waveshaper
    const vol = gainLevel != null ? gainLevel : (activeVoice === 'blues' ? 0.19 : 0.24);
    const dur = duration || (activeVoice === 'piano' ? 2.1 : 1.9);
    const stagger = activeVoice === 'piano' ? 0.012 : activeVoice === 'blues' ? 0.022 : 0.026;
    midis.forEach(function (m, idx) {
      playNote(m, base + idx * stagger, dur, vol);
    });
  }

  function playInterval(rootMidi, targetMidi) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + 0.03;
    playNote(rootMidi, now, 1.1, 0.34);
    playNote(targetMidi, now + 0.58, 1.4, 0.34);
  }

  GuitarApp.Audio = {
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    setVoice: setVoice,
    getVoice: getVoice,
    playNote: playNote,
    strumChord: strumChord,
    playInterval: playInterval
  };
})(window);
