(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;

  let ctx = null;
  let masterGain = null;
  let guitarBus = null;
  let noiseBuffer = null;
  let enabled = true;

  const guitarCache = {};
  const bassCache = {};

  function makeTubeCurve(amount) {
    const samples = 1024;
    const curve = new Float32Array(samples);
    const k = amount || 2.2;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    return curve;
  }

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      // Master compressor to keep chord strums & jam clean
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(comp);
      comp.connect(ctx.destination);

      // Clean electric blues guitar amp chain: body warmth -> subtle tube drive -> 12" speaker rolloff
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 78;

      const body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 250;
      body.Q.value = 1.0;
      body.gain.value = 2.8;

      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 2100;
      presence.Q.value = 1.1;
      presence.gain.value = 2.2;

      const shaper = ctx.createWaveShaper();
      shaper.curve = makeTubeCurve(1.8);
      shaper.oversample = '2x';

      const cab = ctx.createBiquadFilter();
      cab.type = 'lowpass';
      cab.frequency.value = 4300;
      cab.Q.value = 0.7;

      guitarBus = hp;
      hp.connect(body);
      body.connect(presence);
      presence.connect(shaper);
      shaper.connect(cab);
      cab.connect(masterGain);

      // Short white noise buffer for subtle brushed shuffle hat
      const sampleRate = ctx.sampleRate;
      noiseBuffer = ctx.createBuffer(1, Math.floor(sampleRate * 0.08), sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  // Karplus-Strong physical-modeling plucked guitar/bass string generator
  function createPluckedBuffer(audio, freq, opts) {
    const sampleRate = audio.sampleRate;
    const duration = opts.duration || 2.1;
    const brightness = opts.brightness != null ? opts.brightness : 0.62; // higher = brighter steel string
    const pickPos = opts.pickPos != null ? opts.pickPos : 0.23; // ~neck/middle pickup feel
    const sustainSec = opts.sustainSec || 2.2;

    const totalSamples = Math.floor(sampleRate * duration);
    const buffer = audio.createBuffer(1, totalSamples, sampleRate);
    const out = buffer.getChannelData(0);

    const period = sampleRate / freq;
    // Compensate for the group delay (1 - brightness) of the damping filter so pitch stays exact
    const effPeriod = Math.max(2.5, period - (1 - brightness));
    const initLen = Math.ceil(effPeriod) + 2;

    // 1. Deterministic-ish seeded noise burst shaped like a guitar pick strike
    const exc = new Float32Array(initLen);
    let seed = Math.floor(freq * 1000) & 0x7fffffff;
    let sum = 0;
    for (let i = 0; i < initLen; i++) {
      seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
      const white = (seed / 0x7fffffff) * 2 - 1;
      // Softly shape burst so pick transient feels natural, not clicky
      exc[i] = white;
      sum += white;
    }
    // Remove DC offset
    const mean = sum / initLen;
    for (let i = 0; i < initLen; i++) exc[i] -= mean;

    // One-pass lowpass on excitation for realistic pick stiffness (warmer for bass)
    const pickSmooth = opts.pickSmooth != null ? opts.pickSmooth : 0.35;
    for (let i = 1; i < initLen; i++) {
      exc[i] = exc[i] * (1 - pickSmooth) + exc[i - 1] * pickSmooth;
    }

    // Pick-position comb filter (plucked string harmonics depend on where you pick along the string)
    const pickOffset = Math.max(1, Math.round(period * pickPos));
    for (let i = 0; i < initLen; i++) {
      const comb = i >= pickOffset ? exc[i] - 0.65 * exc[i - pickOffset] : exc[i];
      out[i] = comb;
    }

    // 2. Vibrating string feedback loop with fractional delay interpolation
    const decay = Math.min(0.9985, Math.max(0.96, Math.pow(0.0025, 1 / (freq * sustainSec))));
    const invBright = 1 - brightness;

    for (let i = initLen; i < totalSamples; i++) {
      const readPos = i - effPeriod;
      const r0 = Math.floor(readPos);
      const frac = readPos - r0;
      const s0 = out[r0] * (1 - frac) + out[r0 + 1] * frac;
      const s1 = out[r0 - 1] * (1 - frac) + out[r0] * frac;
      out[i] = decay * (brightness * s0 + invBright * s1);
    }

    // Normalize peak to ~0.92 and apply gentle 4ms attack + tail fadeout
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

  function getGuitarBuffer(audio, midi) {
    const key = Math.round(midi);
    if (!guitarCache[key]) {
      const freq = Theory.midiToFreq(key);
      // Higher strings slightly brighter & crisper; wound strings slightly warmer
      const isWound = key < 55;
      guitarCache[key] = createPluckedBuffer(audio, freq, {
        duration: 2.2,
        brightness: isWound ? 0.56 : 0.64,
        pickPos: 0.24,
        pickSmooth: isWound ? 0.42 : 0.28,
        sustainSec: isWound ? 2.4 : 1.9
      });
    }
    return guitarCache[key];
  }

  function getBassBuffer(audio, midi) {
    const key = Math.round(midi);
    if (!bassCache[key]) {
      const freq = Theory.midiToFreq(key);
      bassCache[key] = createPluckedBuffer(audio, freq, {
        duration: 1.1,
        brightness: 0.32,
        pickPos: 0.32,
        pickSmooth: 0.68,
        sustainSec: 1.0
      });
    }
    return bassCache[key];
  }

  function setEnabled(isOn) {
    enabled = Boolean(isOn);
    if (!enabled && jamState.isPlaying) {
      stopJam();
    }
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.85 : 0.0, ctx.currentTime, 0.02);
    }
  }

  function isEnabled() {
    return enabled;
  }

  // Plucked electric guitar note
  function playNote(midi, when, duration, gainLevel) {
    const audio = ensureContext();
    if (!audio) return;

    const start = Math.max(audio.currentTime, when || audio.currentTime);
    const dur = duration || 1.85;
    const vol = gainLevel != null ? gainLevel : 0.34;

    const src = audio.createBufferSource();
    src.buffer = getGuitarBuffer(audio, midi);

    const env = audio.createGain();
    env.gain.setValueAtTime(vol, start);
    if (dur < 1.9) {
      // Palm-mute / chord-stab release for rhythm comping
      const releaseStart = start + Math.max(0.05, dur - 0.06);
      env.gain.setValueAtTime(vol, releaseStart);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.04);
    }

    src.connect(env);
    env.connect(guitarBus);

    src.start(start);
    src.stop(start + Math.min(2.15, dur + 0.08));
  }

  // Plucked electric bass for 12-bar walking blues groove
  function playBass(midi, when, duration, gainLevel) {
    const audio = ensureContext();
    if (!audio) return;

    const start = Math.max(audio.currentTime, when || audio.currentTime);
    const dur = duration || 0.5;
    const vol = gainLevel != null ? gainLevel : 0.36;

    const src = audio.createBufferSource();
    src.buffer = getBassBuffer(audio, midi);

    const lp = audio.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;

    const env = audio.createGain();
    env.gain.setValueAtTime(vol, start);
    const releaseStart = start + Math.max(0.06, dur - 0.06);
    env.gain.setValueAtTime(vol, releaseStart);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.05);

    src.connect(lp);
    lp.connect(env);
    env.connect(masterGain);

    src.start(start);
    src.stop(start + Math.min(1.05, dur + 0.08));
  }

  // Light shuffle brush tick
  function playHat(when, accent) {
    const audio = ensureContext();
    if (!audio || !noiseBuffer) return;

    const start = Math.max(audio.currentTime, when);
    const src = audio.createBufferSource();
    src.buffer = noiseBuffer;

    const hp = audio.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;

    const env = audio.createGain();
    const vol = accent ? 0.05 : 0.026;
    env.gain.setValueAtTime(vol, start);
    env.gain.exponentialRampToValueAtTime(0.0001, start + (accent ? 0.055 : 0.035));

    src.connect(hp);
    hp.connect(env);
    env.connect(masterGain);

    src.start(start);
    src.stop(start + 0.07);
  }

  function strumChord(midis, when, gainLevel, duration) {
    const audio = ensureContext();
    if (!audio || !midis || !midis.length) return;
    const base = Math.max(audio.currentTime, when || audio.currentTime);
    const vol = gainLevel != null ? gainLevel : 0.24;
    const dur = duration || 1.9;
    midis.forEach(function (m, idx) {
      // Natural guitar downstroke stagger (~26ms between strings)
      playNote(m, base + idx * 0.026, dur, vol);
    });
  }

  function playInterval(rootMidi, targetMidi) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + 0.03;
    playNote(rootMidi, now, 1.1, 0.34);
    playNote(targetMidi, now + 0.58, 1.4, 0.34);
  }

  // ==================== 12-BAR SHUFFLE SEQUENCER ====================
  const jamState = {
    isPlaying: false,
    bpm: 96,
    bars: [],
    currentBar: 0,
    currentBeat: 0,
    nextBeatTime: 0,
    timerId: null,
    uiTimeouts: [],
    onStep: null
  };

  function scheduleBeat(barIdx, beatIdx, beatTime) {
    const bar = jamState.bars[barIdx];
    if (!bar) return;

    const beatDur = 60 / jamState.bpm;
    const swingOffset = beatDur * (2 / 3);

    // Walking blues bass line
    const bassRoot = 36 + Theory.mod12(bar.rootPc);
    const bassBase = bassRoot < 40 ? bassRoot + 12 : bassRoot;
    const isMinor = bar.chordKey === 'min7';
    const bassWalk = isMinor ? [0, 3, 7, 10] : [0, 4, 7, 9];
    const bassMidi = bassBase + bassWalk[beatIdx];

    playBass(bassMidi, beatTime, beatDur * 0.72, 0.34);
    if (beatIdx === 0 || beatIdx === 2) {
      playBass(bassBase + 7, beatTime + swingOffset, beatDur * 0.32, 0.18);
    }

    playHat(beatTime, beatIdx === 1 || beatIdx === 3);
    playHat(beatTime + swingOffset, false);

    // Blues guitar comping stabs
    const chordMidis = Theory.getChordVoicingMidi(bar.rootPc, bar.chordKey);
    if (beatIdx === 0) {
      strumChord(chordMidis, beatTime, 0.15, beatDur * 0.95);
    } else if (beatIdx === 1) {
      strumChord(chordMidis, beatTime + swingOffset, 0.11, beatDur * 0.42);
    } else if (beatIdx === 3) {
      strumChord(chordMidis, beatTime, 0.13, beatDur * 0.52);
    }

    const delayMs = Math.max(0, (beatTime - ctx.currentTime) * 1000);
    const tid = setTimeout(function () {
      if (!jamState.isPlaying) return;
      if (typeof jamState.onStep === 'function') {
        jamState.onStep(barIdx, beatIdx);
      }
    }, delayMs);
    jamState.uiTimeouts.push(tid);
  }

  function schedulerTick() {
    if (!jamState.isPlaying || !ctx) return;
    const lookahead = 0.14;
    while (jamState.nextBeatTime < ctx.currentTime + lookahead) {
      scheduleBeat(jamState.currentBar, jamState.currentBeat, jamState.nextBeatTime);

      const beatDur = 60 / jamState.bpm;
      jamState.nextBeatTime += beatDur;
      jamState.currentBeat++;
      if (jamState.currentBeat >= 4) {
        jamState.currentBeat = 0;
        jamState.currentBar = (jamState.currentBar + 1) % jamState.bars.length;
      }
    }
  }

  function startJam(options) {
    stopJam();
    jamState.bars = options.bars || [];
    jamState.bpm = options.bpm || 96;
    jamState.currentBar = options.startBar || 0;
    jamState.currentBeat = 0;
    jamState.onStep = options.onStep || null;
    jamState.isPlaying = true;

    const audio = ensureContext();
    if (audio) {
      jamState.nextBeatTime = audio.currentTime + 0.05;
      jamState.timerId = setInterval(schedulerTick, 25);
      schedulerTick();
    } else {
      const runVisualBeat = function () {
        if (!jamState.isPlaying) return;
        if (typeof jamState.onStep === 'function') {
          jamState.onStep(jamState.currentBar, jamState.currentBeat);
        }
        jamState.currentBeat++;
        if (jamState.currentBeat >= 4) {
          jamState.currentBeat = 0;
          jamState.currentBar = (jamState.currentBar + 1) % jamState.bars.length;
        }
        const tid = setTimeout(runVisualBeat, (60 / jamState.bpm) * 1000);
        jamState.uiTimeouts.push(tid);
      };
      runVisualBeat();
    }
  }

  function stopJam() {
    jamState.isPlaying = false;
    if (jamState.timerId) {
      clearInterval(jamState.timerId);
      jamState.timerId = null;
    }
    jamState.uiTimeouts.forEach(function (id) { clearTimeout(id); });
    jamState.uiTimeouts = [];
  }

  function setJamTempo(bpm) {
    jamState.bpm = Math.max(60, Math.min(140, Number(bpm) || 96));
  }

  function setJamBars(bars) {
    jamState.bars = bars || [];
    if (jamState.currentBar >= jamState.bars.length) {
      jamState.currentBar = 0;
    }
  }

  function isJamPlaying() {
    return jamState.isPlaying;
  }

  GuitarApp.Audio = {
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    playNote: playNote,
    strumChord: strumChord,
    playInterval: playInterval,
    startJam: startJam,
    stopJam: stopJam,
    setJamTempo: setJamTempo,
    setJamBars: setJamBars,
    isJamPlaying: isJamPlaying
  };
})(window);
