(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;
  const Audio = GuitarApp.Audio;
  const Fretboard = GuitarApp.Fretboard;

  // Box color palette for multi-box connection overlays
  const BOX_STYLES = {
    1: { color: '#f59e0b', fill: 'rgba(245, 158, 11, 0.13)', pillBg: 'rgba(245, 158, 11, 0.24)', labelColor: '#fde68a' },
    2: { color: '#38bdf8', fill: 'rgba(56, 189, 248, 0.12)', pillBg: 'rgba(56, 189, 248, 0.24)', labelColor: '#bae6fd' },
    3: { color: '#a855f7', fill: 'rgba(168, 85, 247, 0.12)', pillBg: 'rgba(168, 85, 247, 0.24)', labelColor: '#e9d5ff' },
    4: { color: '#10b981', fill: 'rgba(16, 185, 129, 0.12)', pillBg: 'rgba(16, 185, 129, 0.24)', labelColor: '#a7f3d0' },
    5: { color: '#ec4899', fill: 'rgba(236, 72, 153, 0.12)', pillBg: 'rgba(236, 72, 153, 0.24)', labelColor: '#fbcfe8' }
  };

  // Routes defined relative to the Box 1 root fret `r` on the Low E string!
  // Every route auto-transposes cleanly to any key in [0..15].
  const ROUTES = [
    {
      id: 'box1to2',
      shortTitle: 'Box 1 → Box 2',
      title: 'The Classic G-String Slide (Box 1 → Box 2)',
      summary: 'The #1 way blues players escape Box 1: climb up to the G string, slide 2 frets up with your ring finger into Box 2, and land in the BB King sweet spot on the B & high e strings.',
      boxes: [1, 2],
      // Steps: { s: stringIdx (0=e..5=E), off: fret offset from root fret r, box: boxNum, slide?: bool, cue: string }
      steps: [
        { s: 5, off: 0, box: 1, cue: 'Start on the Root in Box 1 (Low E).' },
        { s: 5, off: 3, box: 1, cue: 'Step to the b3 with your pinky.' },
        { s: 4, off: 0, box: 1, cue: 'Cross to the A string (4th).' },
        { s: 4, off: 2, box: 1, cue: 'Ring finger on the 5th.' },
        { s: 3, off: 0, box: 1, cue: 'D string index finger (b7).' },
        { s: 3, off: 2, box: 1, cue: 'Octave Root on the D string.' },
        { s: 2, off: 0, box: 1, cue: 'G string index finger (b3).' },
        { s: 2, off: 2, box: 1, cue: 'Ring finger on the 4th — get ready to slide!' },
        { s: 2, off: 4, box: 2, slide: true, cue: 'SLIDE +2 frets up on the G string into Box 2!' },
        { s: 1, off: 3, box: 2, cue: 'Index finger drops onto the B string (b7) — Box 2 home.' },
        { s: 1, off: 5, box: 2, cue: 'Ring finger lands on the Root (BB King sweet spot!).' },
        { s: 0, off: 3, box: 2, cue: 'High e index finger (b3).' },
        { s: 0, off: 5, box: 2, cue: 'High e ring finger (4th) — bend or resolve back to the B-string Root!' }
      ]
    },
    {
      id: 'diagonal',
      shortTitle: 'Diagonal Run',
      title: 'The Diagonal Highway (Box 5 → Box 1 → Box 2 → Box 3)',
      summary: 'Cover 10 frets with ONE repeating finger pattern: index → ring → slide up 2 frets on every pair of strings. Pros use this to glide across the whole neck effortlessly.',
      boxes: [5, 1, 2],
      steps: [
        { s: 5, off: -2, box: 5, cue: 'Start below Box 1 in Box 5 (b7 on Low E).' },
        { s: 5, off: 0, box: 1, slide: true, cue: 'Slide into Box 1 Root on Low E.' },
        { s: 4, off: -2, box: 5, cue: 'Index on A string (b3).' },
        { s: 4, off: 0, box: 1, cue: 'Ring finger hits the 4th.' },
        { s: 4, off: 2, box: 1, slide: true, cue: 'SLIDE +2 frets up the A string into the 5th.' },
        { s: 3, off: 0, box: 1, cue: 'Index on D string (b7).' },
        { s: 3, off: 2, box: 1, cue: 'Ring finger hits the octave Root.' },
        { s: 2, off: 0, box: 1, cue: 'Index on G string (b3).' },
        { s: 2, off: 2, box: 1, cue: 'Ring finger hits the 4th.' },
        { s: 2, off: 4, box: 2, slide: true, cue: 'SLIDE +2 frets up the G string into Box 2!' },
        { s: 1, off: 3, box: 2, cue: 'Index on B string (b7).' },
        { s: 1, off: 5, box: 2, cue: 'Ring finger lands on the Root.' },
        { s: 0, off: 3, box: 2, cue: 'Index on High e (b3).' },
        { s: 0, off: 5, box: 2, cue: 'Ring finger on High e (4th).' },
        { s: 0, off: 7, box: 3, slide: true, cue: 'SLIDE +2 frets up High e into Box 3 (5th)!' }
      ]
    },
    {
      id: 'box1to5',
      shortTitle: 'Box 1 ↔ Box 5',
      title: 'Drop Down Low (Box 1 ↔ Box 5)',
      summary: 'Box 5 hugs the left side of Box 1 — they share the entire root-fret line! Drop down 2 frets for gritty, deep blues-rock riffs, then slide right back home to Box 1.',
      boxes: [5, 1],
      steps: [
        { s: 2, off: 2, box: 1, cue: 'Start in Box 1 on the G string (4th).' },
        { s: 2, off: 0, box: 1, cue: 'Pull off to index (b3).' },
        { s: 3, off: 2, box: 1, cue: 'Land on the D-string Root.' },
        { s: 3, off: 0, box: 1, cue: 'Step to the shared edge (b7).' },
        { s: 3, off: -3, box: 5, slide: true, cue: 'SLIDE down into Box 5 on the D string (5th)!' },
        { s: 4, off: -2, box: 5, cue: 'A string in Box 5 (b3).' },
        { s: 5, off: -2, box: 5, cue: 'Low E in Box 5 (b7) — deep blues rumble.' },
        { s: 5, off: 0, box: 1, slide: true, cue: 'SLIDE back up +2 frets straight into Box 1 Root!' }
      ]
    },
    {
      id: 'box2to4',
      shortTitle: 'Box 2 → Box 3',
      title: 'Climb High (Box 2 → Box 3)',
      summary: 'Once you\'re comfortable in Box 2, one short slide on the B string opens Box 3 and takes your solos cleanly into the upper register.',
      boxes: [2, 3],
      steps: [
        { s: 3, off: 2, box: 2, cue: 'Start on the D-string Root (shared edge of Box 1 & 2).' },
        { s: 3, off: 5, box: 2, cue: 'Reach up to b3 on the D string.' },
        { s: 2, off: 2, box: 2, cue: 'G string (4th).' },
        { s: 2, off: 4, box: 2, cue: 'G string (5th).' },
        { s: 1, off: 3, box: 2, cue: 'B string index (b7).' },
        { s: 1, off: 5, box: 2, cue: 'B string ring on Root.' },
        { s: 1, off: 8, box: 3, slide: true, cue: 'SLIDE +3 frets up the B string into Box 3 (b3)!' },
        { s: 0, off: 5, box: 3, cue: 'High e index (4th).' },
        { s: 0, off: 7, box: 3, cue: 'High e ring (5th) — soaring upper blues register!' }
      ]
    }
  ];

  function createExtendController() {
    const state = {
      keyPc: 9, // A
      routeId: 'box1to2',
      speedMs: 520, // slow: 760, medium: 520, fast: 320
      loop: true,
      playing: false,
      activeStep: -1,
      timerId: null
    };

    function getRoute() {
      return ROUTES.find(function (r) { return r.id === state.routeId; }) || ROUTES[0];
    }

    // Compute a root fret `r` on Low E such that ALL steps of the route stay cleanly inside [0..15]
    function resolveRouteSteps(route, keyPc) {
      const baseR = Theory.mod12(keyPc - 4);
      const minOff = Math.min.apply(null, route.steps.map(function (st) { return st.off; }));
      const maxOff = Math.max.apply(null, route.steps.map(function (st) { return st.off; }));

      // Try baseR, baseR + 12, or fallback to best-fit octave
      let chosenR = baseR;
      if (chosenR + minOff < 0) chosenR += 12;
      if (chosenR + maxOff > Theory.FRET_COUNT) {
        if (baseR >= 0 && baseR + minOff >= 0 && baseR + maxOff <= Theory.FRET_COUNT) {
          chosenR = baseR;
        }
      }

      const resolved = [];
      route.steps.forEach(function (st) {
        const fret = chosenR + st.off;
        if (fret >= 0 && fret <= Theory.FRET_COUNT) {
          const pc = Theory.getPcAt(st.s, fret);
          resolved.push({
            stringIdx: st.s,
            fret: fret,
            box: st.box,
            slide: Boolean(st.slide),
            cue: st.cue,
            pc: pc,
            midi: Theory.getMidiAt(st.s, fret),
            note: Theory.noteName(pc, false),
            interval: Theory.getIntervalLabel(Theory.mod12(pc - keyPc))
          });
        }
      });

      return { steps: resolved, rootFret: chosenR };
    }

    function stop() {
      state.playing = false;
      if (state.timerId) {
        clearTimeout(state.timerId);
        state.timerId = null;
      }
      updatePlayBtn();
    }

    function updatePlayBtn() {
      const btn = document.getElementById('ext-play-btn');
      if (!btn) return;
      btn.textContent = state.playing ? 'Pause' : 'Play Run';
      btn.classList.toggle('is-playing', state.playing);
    }

    function playCurrentStepSound(steps) {
      if (state.activeStep >= 0 && state.activeStep < steps.length) {
        Audio.playNote(steps[state.activeStep].midi);
      }
    }

    function tick() {
      if (!state.playing) return;
      const route = getRoute();
      const data = resolveRouteSteps(route, state.keyPc);
      if (!data.steps.length) {
        stop();
        return;
      }

      state.activeStep++;
      if (state.activeStep >= data.steps.length) {
        if (state.loop) {
          state.activeStep = 0;
        } else {
          state.activeStep = data.steps.length - 1;
          stop();
          render();
          return;
        }
      }

      playCurrentStepSound(data.steps);
      render();

      // Give slide moves a tiny extra breath so the eye clearly follows the box-to-box jump
      const cur = data.steps[state.activeStep];
      const delay = cur && cur.slide ? Math.round(state.speedMs * 1.25) : state.speedMs;
      state.timerId = setTimeout(tick, delay);
    }

    function togglePlay() {
      if (state.playing) {
        stop();
      } else {
        const route = getRoute();
        const data = resolveRouteSteps(route, state.keyPc);
        if (state.activeStep >= data.steps.length - 1) state.activeStep = -1;
        state.playing = true;
        updatePlayBtn();
        tick();
      }
    }

    function stepBy(delta) {
      stop();
      const route = getRoute();
      const data = resolveRouteSteps(route, state.keyPc);
      if (!data.steps.length) return;
      if (state.activeStep < 0) state.activeStep = 0;
      else state.activeStep = (state.activeStep + delta + data.steps.length) % data.steps.length;
      playCurrentStepSound(data.steps);
      render();
    }

    function render() {
      const route = getRoute();
      const data = resolveRouteSteps(route, state.keyPc);
      const steps = data.steps;

      // Route pills
      const nav = document.getElementById('ext-route-nav');
      nav.innerHTML = '';
      ROUTES.forEach(function (r) {
        const btn = document.createElement('button');
        btn.className = 'pill-btn' + (r.id === state.routeId ? ' is-active' : '');
        btn.textContent = r.shortTitle;
        btn.addEventListener('click', function () {
          stop();
          state.routeId = r.id;
          state.activeStep = -1;
          render();
        });
        nav.appendChild(btn);
      });

      document.getElementById('ext-title').textContent = route.title;
      document.getElementById('ext-summary').textContent = route.summary;
      updatePlayBtn();

      // Live cue banner
      const cueEl = document.getElementById('ext-cue');
      if (state.activeStep >= 0 && state.activeStep < steps.length) {
        const cur = steps[state.activeStep];
        const strName = Theory.STRINGS[cur.stringIdx].name;
        cueEl.innerHTML =
          '<span class="ext-step-badge">Step ' + (state.activeStep + 1) + '/' + steps.length + ' · Box ' + cur.box + '</span> ' +
          '<strong>' + strName + ' fret ' + cur.fret + ' (' + cur.note + ' · ' + cur.interval + ')</strong> — ' + cur.cue;
      } else {
        cueEl.textContent = 'Press Play Run (or use ← → to step one note at a time) to watch how the boxes connect.';
      }

      // Build multi-box overlays + note map with shared pivot notes ringed in white
      const boxOverlays = [];
      const boxCountMap = {};
      const allActiveBoxCells = new Set();

      route.boxes.forEach(function (bNum, idx) {
        const cells = Theory.getPentatonicBoxCells(state.keyPc, 'minorPentatonic', bNum);
        const st = BOX_STYLES[bNum] || BOX_STYLES[1];
        boxOverlays.push({
          cells: cells,
          label: 'Box ' + bNum,
          color: st.color,
          fill: st.fill,
          pillBg: st.pillBg,
          labelColor: st.labelColor,
          labelRow: idx % 2
        });
        cells.forEach(function (c) {
          const k = c.stringIdx + ':' + c.fret;
          allActiveBoxCells.add(k);
          boxCountMap[k] = (boxCountMap[k] || 0) + 1;
        });
      });

      const scaleSet = new Set(Theory.getScalePcs(state.keyPc, 'minorPentatonic'));
      const pathSet = new Set(steps.map(function (s) { return s.stringIdx + ':' + s.fret; }));
      const notes = {};

      for (let sIdx = 0; sIdx < Theory.STRINGS.length; sIdx++) {
        for (let f = 0; f <= Theory.FRET_COUNT; f++) {
          const key = sIdx + ':' + f;
          const pc = Theory.getPcAt(sIdx, f);
          if (!scaleSet.has(pc)) continue;
          const inActiveBoxes = allActiveBoxCells.has(key);
          const isShared = (boxCountMap[key] || 0) >= 2;
          const onPath = pathSet.has(key);

          notes[key] = {
            kind: pc === state.keyPc ? 'root' : (onPath ? 'chord' : 'scale'),
            label: Theory.noteName(pc, false),
            dim: !inActiveBoxes,
            ring: isShared
          };
        }
      }

      const activeNote = (state.activeStep >= 0 && state.activeStep < steps.length)
        ? {
            stringIdx: steps[state.activeStep].stringIdx,
            fret: steps[state.activeStep].fret,
            label: steps[state.activeStep].note
          }
        : null;

      Fretboard.render(document.getElementById('ext-fretboard'), {
        useFlats: false,
        notes: notes,
        boxOverlays: boxOverlays,
        pathSteps: steps,
        activePathIdx: state.activeStep,
        activeNote: activeNote,
        onFretClick: function (sIdx, fret) {
          Audio.playNote(Theory.getMidiAt(sIdx, fret));
        }
      });
    }

    function bindEvents() {
      document.getElementById('ext-key-select').addEventListener('change', function (e) {
        stop();
        state.keyPc = Number(e.target.value);
        state.activeStep = -1;
        render();
      });

      document.getElementById('ext-play-btn').addEventListener('click', togglePlay);
      document.getElementById('ext-prev-step').addEventListener('click', function () { stepBy(-1); });
      document.getElementById('ext-next-step').addEventListener('click', function () { stepBy(1); });

      document.getElementById('ext-speed-select').addEventListener('change', function (e) {
        state.speedMs = Number(e.target.value);
      });

      document.getElementById('ext-loop-toggle').addEventListener('change', function (e) {
        state.loop = e.target.checked;
      });
    }

    return {
      state: state,
      render: render,
      bindEvents: bindEvents,
      stop: stop
    };
  }

  GuitarApp.Extend = {
    ROUTES: ROUTES,
    createExtendController: createExtendController
  };
})(window);
