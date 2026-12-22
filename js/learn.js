(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;
  const Audio = GuitarApp.Audio;
  const Fretboard = GuitarApp.Fretboard;

  const LESSONS = [
    {
      id: 'octaves',
      shortTitle: '1. Octaves',
      title: 'Unlock the whole neck with octave shapes',
      body: 'You don\'t need to memorize 90 frets from scratch. Learn the Low E and A strings first (they anchor every barre chord and pentatonic box), then use two simple octave shapes to name any note on the top four strings in under a second.',
      tryOnGuitar: 'Play Low E fret 5 (A) → D fret 7 (A) → B fret 10 (A). Then repeat starting on Low E fret 3 (G) and fret 7 (B). Say the note name out loud as you pick.',
      steps: [
        {
          label: 'Strings 6 → 4 (+2 frets)',
          note: 'From Low E or A string: skip 1 string down, move 2 frets up. Low E fret 5 (A) → D string fret 7 (A).',
          highlights: [
            { s: 5, f: 5, kind: 'root', label: 'A' },
            { s: 3, f: 7, kind: 'root', label: 'A' }
          ],
          play: [45, 57]
        },
        {
          label: 'Strings 5 → 3 (+2 frets)',
          note: 'Same +2 fret rule from the A string: A string fret 5 (D) → G string fret 7 (D).',
          highlights: [
            { s: 4, f: 5, kind: 'chord', label: 'D' },
            { s: 2, f: 7, kind: 'chord', label: 'D' }
          ],
          play: [50, 62]
        },
        {
          label: 'Crossing the B string (+3 frets)',
          note: 'From D or G string, the B string shifts everything up 1 extra fret: D fret 7 (A) → B fret 10 (A).',
          highlights: [
            { s: 3, f: 7, kind: 'root', label: 'A' },
            { s: 1, f: 10, kind: 'root', label: 'A' }
          ],
          play: [57, 69]
        },
        {
          label: 'All 3 A roots in Box 1',
          note: 'Inside A Box 1 (frets 5–8), A sits on Low E fret 5, D fret 7, and High e fret 5 — your home anchors.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          play: [45, 57, 69]
        }
      ],
      cta: { label: 'Drill Box 1 notes in Quiz →', action: 'quizBox1' }
    },
    {
      id: 'intervals',
      shortTitle: '2. Intervals',
      title: 'Intervals: why any tab lick moves to any key',
      body: 'When you learn a lick from tabs (like G5 → G7 → B5 → B8), your fingers actually learned an interval pattern (b3 → 4 → 5 → b7) measured from the Root (R). Because every string pair keeps the same spacing across the neck, sliding the Root moves the entire lick into a new key automatically.',
      tryOnGuitar: 'Play G5 → G7 → B5 → B8 → e5 in A (Box 1 at fret 5). Now slide your index finger down to fret 3 (G) and play G3 → G5 → B3 → B6 → e3 — exact same lick, new key.',
      steps: [
        {
          label: 'Key of A (fret 5)',
          note: 'Minor Pentatonic is always R, b3, 4, 5, b7. Notice where R sits on strings 6, 4, and 1.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          labelMode: 'intervals'
        },
        {
          label: 'Slide to G (fret 3)',
          note: 'Down 2 frets: every single interval stays in the exact same finger position.',
          showBox1: true,
          keyPc: 7,
          scaleKey: 'minorPentatonic',
          labelMode: 'intervals'
        },
        {
          label: 'Slide to B (fret 7)',
          note: 'Up 2 frets from A: same shape, now locked to B.',
          showBox1: true,
          keyPc: 11,
          scaleKey: 'minorPentatonic',
          labelMode: 'intervals'
        }
      ],
      cta: { label: 'Try Interval Hunter in Quiz →', action: 'quizIntervals' }
    },
    {
      id: 'triads',
      shortTitle: '3. 3-String Triads',
      title: 'How to use 3-string triads inside your boxes',
      body: 'Full 6-string barre chords sound thick, but pros (Hendrix, SRV, BB King, Mayer) use tiny 3-note triads on adjacent string sets (Strings 1–3, 2–4, 3–5, 4–6). Why? They fit right inside the pentatonic box your hand is already in, so you can drop mini-chords and double-stops straight into a solo or play cleaner rhythm in any spot on the neck.',
      tryOnGuitar: 'In A Box 1 (fret 5), bar B5 + e5 with your index finger and put your middle finger on G6 (that\'s an A major triad!). Now lift your middle finger to G5 (A minor triad). Hammer G5 → G6 while strumming all three strings — instant Hendrix/blues fill.',
      steps: [
        {
          label: 'Strings 1–3 in Box 1 (A Major)',
          note: 'G6 (C#), B5 (E), e5 (A) — 1st inversion A major triad sits literally on top of Box 1! Notice C# is just 1 fret above your Box 1 C (G5).',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxNum: 1,
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 0, shapeIdx: 1 }
        },
        {
          label: 'Strings 1–3 in Box 1 (A Minor)',
          note: 'G5 (C), B5 (E), e5 (A) — a flat 3-string bar at fret 5. Every single note is already inside A Minor Pentatonic Box 1.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxNum: 1,
          triadDemo: { rootPc: 9, chordKey: 'minor', stringSet: 0, shapeIdx: 1 }
        },
        {
          label: 'Climb to Box 3 (Strings 1–3)',
          note: 'Same 3 strings up at frets 9–10: G9 (E), B10 (A), e9 (C#) — a movable D-chord shape! Great bright triad over the I chord when soloing higher up.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxNum: 3,
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 0, shapeIdx: 2 }
        },
        {
          label: 'Strings 2–4 (Warm middle register)',
          note: 'D7 (A), G6 (C#), B5 (E) — root-position A major triad right in Box 1! Less piercing than strings 1–3, awesome for funky blues rhythm.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxNum: 1,
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 1, shapeIdx: 1 }
        },
        {
          label: 'Strings 3–5 (Punchy rhythm chunk)',
          note: 'A7 (E), D7 (A), G6 (C#) — meaty mid-low A major grip sitting right on the left edge of Box 2 / right edge of Box 1.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxNum: 1,
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 2, shapeIdx: 1 }
        },
        {
          label: 'Strings 4–6 (Low anchor)',
          note: 'E5 (A), A7 (E), D7 (A) / E5-A4-D2 — low-string triads stay out of the singer\'s way and link straight to your bass roots.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxNum: 1,
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 3, shapeIdx: 1 }
        }
      ],
      cta: { label: 'Step through all Triad Shapes in Explore →', action: 'exploreTriads' }
    },
    {
      id: 'chords',
      shortTitle: '4. Chord Extensions',
      title: 'Stacking blues chords: Triad → 7 → 9 → 13 → 7#9',
      body: 'Every fancy chord name is just a basic 3-note triad with one or two color notes stacked on top. In blues, adding the b7 gives you the Dominant 7 chord; adding the 9th, 13th, or #9 on top turns a plain shuffle into funky, classy, or Hendrix-style rhythm.',
      tryOnGuitar: 'Strum E-shape A7 at fret 5 (5-7-5-6-5-5). Now drop the A string and put your pinky on B7 (5-x-5-6-7-x) — you just turned A7 into a pro blues A13 chord with one finger!',
      steps: [
        {
          label: 'A (Triad)',
          note: 'R (A) + 3 (C#) + 5 (E). Clean and resolved.',
          chord: { rootPc: 9, chordKey: 'major', shapeIdx: 1 },
          scaleKey: 'minorPentatonic',
          keyPc: 9
        },
        {
          label: 'A7 (+ b7)',
          note: 'Add flat 7th (G). Instant blues pull — the foundation of every 12-bar.',
          chord: { rootPc: 9, chordKey: 'dom7', shapeIdx: 1 },
          scaleKey: 'minorPentatonic',
          keyPc: 9
        },
        {
          label: 'A9 (+ 9)',
          note: 'Add natural 9th (B, same pitch as the 2nd) for funky James Brown / T-Bone Walker comping.',
          chord: { rootPc: 9, chordKey: 'dom9', shapeIdx: 0 },
          scaleKey: 'mixolydian',
          keyPc: 9
        },
        {
          label: 'A13 (+ 13)',
          note: 'Add 13th (F#, same pitch as the 6th): 5-x-5-6-7-x — smooth, big-band blues color.',
          chord: { rootPc: 9, chordKey: 'dom13', shapeIdx: 0 },
          scaleKey: 'mixolydian',
          keyPc: 9
        },
        {
          label: 'A7#9 (Hendrix)',
          note: 'Add #9 (C) above the major 3rd (C#). Major and minor rubbing together — Purple Haze grit.',
          chord: { rootPc: 9, chordKey: 'dom7sharp9', shapeIdx: 0 },
          scaleKey: 'minorPentatonic',
          keyPc: 9
        }
      ],
      cta: { label: 'Inspect A7 & extensions in Explore →', action: 'exploreA7' }
    },
    {
      id: 'bluesBend',
      shortTitle: '5. The Blues Bend',
      title: 'Why curling the b3 sounds unmistakably bluesy',
      body: 'A7 has a Major 3rd (C#), while A Minor Pentatonic has a Minor 3rd (C). They sit 1 fret apart. That half-step rub is the magic of electric blues: giving C a slight quarter-tone curl or hammering C → C# makes your solo suddenly lock right into the rhythm chord.',
      tryOnGuitar: 'In Box 1, play G5 (C), curl it slightly up toward G6 (C#), then land hard on D7 (A) with vibrato. Try the exact same move an octave up on High e fret 8 → 9.',
      steps: [
        {
          label: 'C vs C# in Box 1',
          note: 'Look at dashed gold C# (G6 and e9) sitting 1 fret above C (G5 and e8). Curl C toward C# over A7.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          chord: { rootPc: 9, chordKey: 'dom7', shapeIdx: 1 }
        },
        {
          label: 'Add the b5 Blue Note',
          note: 'Minor Blues adds Eb (b5) at A6 and G8 — use it as a gritty passing note or quick bend between D and E.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorBlues',
          chord: { rootPc: 9, chordKey: 'dom7', shapeIdx: 1 }
        }
      ],
      cta: { label: 'See A7 over Minor Blues in Explore →', action: 'exploreBlues' }
    },
    {
      id: 'targets',
      shortTitle: '6. Chord Targets',
      title: 'Play the 12-bar changes without leaving Box 1',
      body: 'You don\'t have to jump all over the neck when the chords change. Stay in A Box 1 (frets 5–8) and end each phrase on a gold chord tone of whichever bar is playing. Your solo will immediately sound like you\'re steering the band instead of noodling.',
      tryOnGuitar: 'Over A7: end on D7 (A) or curl G5→G6. When D7 hits in bar 5: land on G5 (C — the b7 of D7!) or G7 (D). When E7 hits in bar 9: land on B5 (E) or A7 (E).',
      steps: [
        {
          label: 'Bar 1–4: I7 (A7)',
          note: 'Home base — resolve on A (D7 / E5 / e5) or E / G, and curl C toward C#.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          chord: { rootPc: 9, chordKey: 'dom7', shapeIdx: 1 }
        },
        {
          label: 'Bar 5–6: IV7 (D7)',
          note: 'Notice C (G5 / e8) turns from a tense b3 into the sweet b7 of D7! D (G7 / A5) and A (D7) are rock-solid too.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          chord: { rootPc: 2, chordKey: 'dom7', shapeIdx: 1 }
        },
        {
          label: 'Bar 9: V7 (E7)',
          note: 'Hit E (B5 / A7) or D (G7 — the b7 of E7), or grab B (B7 / G4) for turnaround tension.',
          showBox1: true,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          chord: { rootPc: 4, chordKey: 'dom7', shapeIdx: 1 }
        }
      ],
      cta: { label: 'Try A7, D7, E7 in Explore →', action: 'exploreA7' }
    },
    {
      id: 'boxes',
      shortTitle: '7. Connecting Boxes',
      title: 'Escape Box 1 into Box 2 (the BB King spot)',
      body: 'Every pentatonic box shares its right-edge notes with the next box\'s left edge. Instead of memorizing Box 2 cold, use the G-string slide (fret 7 → 9) as a bridge — your ring finger lands straight on E, and frets 8–10 on the B and high e strings open up the classic BB King / Clapton sweet spot.',
      tryOnGuitar: 'Start in Box 1: G5 → G7, slide ring finger G7 → G9 (now you\'re in Box 2!), then play B8 → B10 (root A!) → e8 → e10.',
      steps: [
        {
          label: 'Box 1 (frets 5–8)',
          note: 'Look at the right edge of Box 1: frets 7 and 8.',
          boxNum: 1,
          keyPc: 9,
          scaleKey: 'minorPentatonic'
        },
        {
          label: 'Slide into Box 2 (frets 7–10)',
          note: 'Box 2 shares those exact frets 7 and 8. B10 is your new A Root — bend B10 or e10 for huge blues phrasing.',
          boxNum: 2,
          keyPc: 9,
          scaleKey: 'minorPentatonic'
        },
        {
          label: 'Drop down to Box 5 (frets 2–5)',
          note: 'Box 5 sits just below Box 1, sharing fret 5 across every string — great for low-register riffs.',
          boxNum: 5,
          keyPc: 9,
          scaleKey: 'minorPentatonic'
        }
      ],
      cta: { label: 'Watch the animated Box 1 → Box 2 run in Extend →', action: 'extendBox1to2' }
    },
    {
      id: 'modes',
      shortTitle: '8. Beyond Pentatonic',
      title: 'Dorian & Mixolydian = your box + just 2 notes',
      body: 'Full 7-note scales sound intimidating until you see them overlaid on the pentatonic box you already know. You don\'t need new shapes — just add 2 extra color notes (shown in cyan below) around your existing box!',
      tryOnGuitar: 'Play A Minor Pentatonic Box 1, then sneak in B7 (F# — the Dorian 6th) and e7 (B — the 2nd). Instantly turns plain blues into Santana / Pink Floyd / funky soul.',
      steps: [
        {
          label: 'Minor Pentatonic + 2 = Dorian',
          note: 'Cyan dots show the ONLY 2 notes Dorian adds to Minor Pentatonic: the 2 (B) and natural 6 (F#). Sweeter minor blues & Santana vibe.',
          boxNum: 1,
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          compareScaleKey: 'dorian'
        },
        {
          label: 'Major Pentatonic + 2 = Mixolydian',
          note: 'Cyan dots show the ONLY 2 notes Mixolydian adds to Major Pentatonic: the 4 (D) and b7 (G) — the complete dominant 7 jam-band & blues-rock scale.',
          boxNum: 1,
          keyPc: 9,
          scaleKey: 'majorPentatonic',
          compareScaleKey: 'mixolydian'
        }
      ],
      cta: { label: 'Compare scales in Explore →', action: 'exploreDorian' }
    }
  ];

  function createLearnController(callbacks) {
    let lessonIdx = 0;
    let stepIdx = 0;

    function buildLessonFretboard(step) {
      const notes = {};
      let boxOverlay = null;
      let chordGripCells = null;
      let activeShape = null;
      let triadShape = null;

      if (step.highlights) {
        step.highlights.forEach(function (h) {
          notes[h.s + ':' + h.f] = { kind: h.kind, label: h.label, dim: false };
        });
        const box1 = Theory.getPentatonicBoxCells(9, 'minorPentatonic', 1);
        boxOverlay = { cells: box1, label: 'A Box 1' };
        return { notes: notes, boxOverlay: boxOverlay, chordGripCells: null, activeShape: null, triadShape: null };
      }

      const keyPc = step.keyPc != null ? step.keyPc : 9;
      const scaleKey = step.scaleKey || 'minorPentatonic';
      const compareScaleKey = step.compareScaleKey || 'none';
      const labelMode = step.labelMode || 'notes';
      const scaleSet = new Set(Theory.getScalePcs(keyPc, scaleKey));
      const compareSet = compareScaleKey !== 'none'
        ? new Set(Theory.getScalePcs(keyPc, compareScaleKey))
        : null;

      let chord = step.chord || null;
      if (step.triadDemo) {
        const td = step.triadDemo;
        const shapes = Theory.getTriadShapes(td.rootPc, td.chordKey, td.stringSet);
        if (shapes.length) {
          const idx = Math.min(td.shapeIdx || 0, shapes.length - 1);
          triadShape = shapes[idx];
          chord = { rootPc: td.rootPc, chordKey: triadShape.triadKey };
        }
      }

      const chordDef = chord ? Theory.CHORDS[chord.chordKey] : null;
      const chordSet = chord ? new Set(Theory.getChordPcs(chord.rootPc, chord.chordKey)) : null;

      let boxCellSet = null;
      const boxNum = step.boxNum != null ? step.boxNum : (step.showBox1 ? 1 : (chord ? 1 : 'all'));
      if (boxNum !== 'all' && Theory.SCALES[scaleKey].hasBoxes) {
        const bCells = Theory.getPentatonicBoxCells(keyPc, scaleKey, Number(boxNum));
        boxCellSet = new Set(bCells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
        boxOverlay = { cells: bCells, label: Theory.noteName(keyPc, false) + ' Box ' + boxNum };
      }

      if (step.chord && !triadShape) {
        const shapes = Theory.getChordShapes(step.chord.rootPc, step.chord.chordKey);
        if (shapes.length) {
          const idx = Math.min(step.chord.shapeIdx || 0, shapes.length - 1);
          activeShape = shapes[idx];
          chordGripCells = new Set(activeShape.cells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
        }
      }

      for (let sIdx = 0; sIdx < Theory.STRINGS.length; sIdx++) {
        for (let f = 0; f <= Theory.FRET_COUNT; f++) {
          const key = sIdx + ':' + f;
          const pc = Theory.getPcAt(sIdx, f);
          const inScale = scaleSet.has(pc);
          const inCompareOnly = Boolean(compareSet && compareSet.has(pc) && !inScale);
          const inChord = Boolean(chordSet && chordSet.has(pc));
          const inBox = !boxCellSet || boxCellSet.has(key);
          const isInTriad = Boolean(triadShape && triadShape.notes.some(function (n) {
            return n.stringIdx === sIdx && n.fret === f;
          }));

          if (inScale) {
            const isRoot = chord ? (pc === chord.rootPc) : (pc === keyPc);
            let kind = 'scale';
            if (isRoot) kind = 'root';
            else if (inChord) kind = 'chord';

            const lbl = labelMode === 'intervals'
              ? Theory.getIntervalLabel(Theory.mod12(pc - keyPc))
              : Theory.noteName(pc, false);

            notes[key] = {
              kind: kind,
              label: lbl,
              dim: isInTriad ? false : (!inBox || (Boolean(chord) && !inChord))
            };
          } else if (inChord) {
            notes[key] = {
              kind: 'chordOutside',
              label: labelMode === 'intervals'
                ? Theory.getIntervalLabel(Theory.mod12(pc - chord.rootPc), chordDef)
                : Theory.noteName(pc, false),
              dim: isInTriad ? false : (!inBox && !(chordGripCells && chordGripCells.has(key)))
            };
          } else if (inCompareOnly) {
            // Show added mode notes prominently inside the active box's fret window
            let nearBox = !boxCellSet;
            if (boxCellSet) {
              const frets = [];
              boxCellSet.forEach(function (k) {
                const p = k.split(':');
                if (Number(p[0]) === sIdx) frets.push(Number(p[1]));
              });
              if (frets.length && f >= Math.min.apply(null, frets) - 1 && f <= Math.max.apply(null, frets) + 1) {
                nearBox = true;
              }
            }
            notes[key] = {
              kind: 'compare',
              label: Theory.noteName(pc, false),
              dim: !nearBox
            };
          }
        }
      }

      return {
        notes: notes,
        boxOverlay: boxOverlay,
        chordGripCells: chordGripCells,
        activeShape: activeShape,
        triadShape: triadShape
      };
    }

    function render() {
      const lesson = LESSONS[lessonIdx];
      if (stepIdx >= lesson.steps.length) stepIdx = 0;
      const step = lesson.steps[stepIdx];

      const navEl = document.getElementById('learn-nav');
      navEl.innerHTML = '';
      LESSONS.forEach(function (l, idx) {
        const btn = document.createElement('button');
        btn.className = 'pill-btn' + (idx === lessonIdx ? ' is-active' : '');
        btn.textContent = l.shortTitle;
        btn.addEventListener('click', function () {
          lessonIdx = idx;
          stepIdx = 0;
          render();
        });
        navEl.appendChild(btn);
      });

      document.getElementById('learn-title').textContent = lesson.title;
      document.getElementById('learn-body').textContent = lesson.body;
      document.getElementById('learn-try-text').textContent = lesson.tryOnGuitar || '';
      document.getElementById('learn-try-box').classList.toggle('is-hidden', !lesson.tryOnGuitar);
      document.getElementById('learn-step-note').textContent = step.note;

      const stepsEl = document.getElementById('learn-steps');
      stepsEl.innerHTML = '';
      lesson.steps.forEach(function (st, idx) {
        const btn = document.createElement('button');
        btn.className = 'btn btn-sm ' + (idx === stepIdx ? 'btn-primary' : 'btn-secondary');
        btn.textContent = st.label;
        btn.addEventListener('click', function () {
          stepIdx = idx;
          render();
          playStepAudio(st);
        });
        stepsEl.appendChild(btn);
      });

      const ctaBtn = document.getElementById('learn-cta-btn');
      ctaBtn.textContent = lesson.cta.label;
      ctaBtn.onclick = function () {
        if (callbacks && typeof callbacks.onAction === 'function') {
          callbacks.onAction(lesson.cta.action);
        }
      };

      document.getElementById('learn-prev-btn').disabled = lessonIdx === 0;
      document.getElementById('learn-next-btn').disabled = lessonIdx === LESSONS.length - 1;

      const fb = buildLessonFretboard(step);
      Fretboard.render(document.getElementById('learn-fretboard'), {
        useFlats: false,
        notes: fb.notes,
        boxOverlay: fb.boxOverlay,
        chordGripCells: fb.chordGripCells,
        triadShape: fb.triadShape,
        onFretClick: function (sIdx, fret) {
          Audio.playNote(Theory.getMidiAt(sIdx, fret));
        }
      });

      const chordWrap = document.getElementById('learn-chord-preview');
      if (step.chord && fb.activeShape) {
        const bd = Theory.getChordBreakdown(step.chord.rootPc, step.chord.chordKey, step.keyPc || 9, step.scaleKey || 'minorPentatonic', false);
        chordWrap.classList.remove('is-hidden');
        document.getElementById('learn-chord-name').textContent = bd.symbol + ' — ' + bd.typeName;
        document.getElementById('learn-chord-recipe').textContent = bd.recipe;
        const partsEl = document.getElementById('learn-chord-parts');
        partsEl.innerHTML = '';
        bd.parts.forEach(function (part) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'chord-part-chip' + (part.inScale ? '' : ' is-outside');
          chip.innerHTML =
            '<span class="part-iv' + (part.isRoot ? ' is-root' : '') + '">' + part.interval + '</span>' +
            '<span class="part-note">' + part.note + '</span>' +
            '<span class="part-desc">' + part.intervalName + '</span>';
          chip.addEventListener('click', function () {
            Audio.playNote(52 + Theory.mod12(part.pc - 4));
          });
          partsEl.appendChild(chip);
        });
        Fretboard.renderChordDiagram(document.getElementById('learn-chord-diagram'), {
          shape: fb.activeShape,
          rootPc: step.chord.rootPc,
          chordKey: step.chord.chordKey,
          useFlats: false,
          labelMode: 'notes',
          onNoteClick: function (midi) { Audio.playNote(midi); }
        });
      } else {
        chordWrap.classList.add('is-hidden');
      }
    }

    function playStepAudio(step) {
      if (step.triadDemo) {
        const td = step.triadDemo;
        const shapes = Theory.getTriadShapes(td.rootPc, td.chordKey, td.stringSet);
        const shape = shapes[Math.min(td.shapeIdx || 0, Math.max(0, shapes.length - 1))];
        if (shape && shape.notes) {
          const midis = shape.notes.map(function (n) { return n.midi; }).sort(function (a, b) { return a - b; });
          Audio.strumChord(midis);
        }
      } else if (step.chord) {
        const shapes = Theory.getChordShapes(step.chord.rootPc, step.chord.chordKey);
        const shape = shapes[Math.min(step.chord.shapeIdx || 0, Math.max(0, shapes.length - 1))];
        if (shape && shape.midis && shape.midis.length) {
          Audio.strumChord(shape.midis);
        } else {
          Audio.strumChord(Theory.getChordVoicingMidi(step.chord.rootPc, step.chord.chordKey));
        }
      } else if (step.play && step.play.length) {
        step.play.forEach(function (midi, idx) {
          setTimeout(function () { Audio.playNote(midi); }, idx * 280);
        });
      }
    }

    function bindNav() {
      document.getElementById('learn-prev-btn').addEventListener('click', function () {
        if (lessonIdx > 0) {
          lessonIdx--;
          stepIdx = 0;
          render();
        }
      });
      document.getElementById('learn-next-btn').addEventListener('click', function () {
        if (lessonIdx < LESSONS.length - 1) {
          lessonIdx++;
          stepIdx = 0;
          render();
        }
      });
      document.getElementById('learn-hear-btn').addEventListener('click', function () {
        playStepAudio(LESSONS[lessonIdx].steps[stepIdx]);
      });
    }

    return {
      render: render,
      bindNav: bindNav
    };
  }

  GuitarApp.Learn = {
    LESSONS: LESSONS,
    createLearnController: createLearnController
  };
})(window);
