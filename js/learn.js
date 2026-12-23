(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;
  const Audio = GuitarApp.Audio;
  const Fretboard = GuitarApp.Fretboard;

  const PROGRESS_STORAGE_KEY = 'guitarApp.learnProgress.v1';

  const BOX_STYLES = {
    1: { color: '#f59e0b', fill: 'rgba(245, 158, 11, 0.13)', pillBg: 'rgba(245, 158, 11, 0.24)', labelColor: '#fde68a' },
    2: { color: '#38bdf8', fill: 'rgba(56, 189, 248, 0.12)', pillBg: 'rgba(56, 189, 248, 0.24)', labelColor: '#bae6fd' },
    3: { color: '#a855f7', fill: 'rgba(168, 85, 247, 0.12)', pillBg: 'rgba(168, 85, 247, 0.24)', labelColor: '#e9d5ff' },
    4: { color: '#10b981', fill: 'rgba(16, 185, 129, 0.12)', pillBg: 'rgba(16, 185, 129, 0.24)', labelColor: '#a7f3d0' },
    5: { color: '#ec4899', fill: 'rgba(236, 72, 153, 0.12)', pillBg: 'rgba(236, 72, 153, 0.24)', labelColor: '#fbcfe8' }
  };

  function cellKey(s, f) {
    return s + ':' + f;
  }

  function stringLabel(s) {
    return Theory.STRINGS[s] ? Theory.STRINGS[s].label : '';
  }

  // ==================== 6 DEEP GUIDED LESSONS ====================
  const LESSONS = [
    // ------------------------------------------------------------
    // LESSON 1: OCTAVES & ANCHORS
    // ------------------------------------------------------------
    {
      id: 'octaves',
      shortTitle: '1. Octaves',
      title: 'Unlock the neck with 2 octave shapes',
      completeSummary: 'You can now find any note on the top 4 strings in under a second by jumping from Low E or A.',
      cta: { label: 'Drill Box 1 notes in Quiz →', action: 'quizBox1' },
      steps: [
        {
          heading: 'Rule 1: Strings 6 → 4 (+2 frets, skip 1 string)',
          note: 'Start on Low E fret 5 (A). Skip the A string and move 2 frets higher on the D string (fret 7) — exact same note, one octave up.',
          tryOnGuitar: 'Pick Low E fret 5 with your index finger, then D string fret 7 with your ring finger. Same shape works everywhere on Low E.',
          keyPc: 9,
          boxes: [1],
          highlights: [
            { s: 5, f: 5, kind: 'root', label: 'A' },
            { s: 3, f: 7, kind: 'root', label: 'A' }
          ],
          sequence: [
            { s: 5, f: 5, label: 'A (Root)' },
            { s: 3, f: 7, label: 'A (+2 frets)' }
          ]
        },
        {
          heading: 'Rule 1 again: Strings 5 → 3 (+2 frets)',
          note: 'Exact same +2 fret shape from the A string: A fret 5 (D) skips the D string and lands on G fret 7 (D).',
          tryOnGuitar: 'Play A fret 5 → G fret 7. Slide that exact pinch shape up to fret 7 → 9 (E) and fret 3 → 5 (C).',
          keyPc: 9,
          boxes: [1],
          highlights: [
            { s: 4, f: 5, kind: 'chord', label: 'D' },
            { s: 2, f: 7, kind: 'chord', label: 'D' }
          ],
          sequence: [
            { s: 4, f: 5, label: 'D' },
            { s: 2, f: 7, label: 'D (+2 frets)' }
          ]
        },
        {
          heading: 'Rule 2: Crossing the B string (+3 frets)',
          note: 'Because the B string is tuned a half-step lower, crossing onto B or high e stretches the octave by 1 extra fret: D fret 7 (A) → B fret 10 (A).',
          tryOnGuitar: 'Play D fret 7 (index) → B fret 10 (pinky). That +3 fret diagonal connects Box 1 straight to the BB King Root in Box 2!',
          keyPc: 9,
          boxes: [1, 2],
          highlights: [
            { s: 3, f: 7, kind: 'root', label: 'A' },
            { s: 1, f: 10, kind: 'root', label: 'A' }
          ],
          sequence: [
            { s: 3, f: 7, label: 'A' },
            { s: 1, f: 10, label: 'A (+3 frets)' }
          ]
        },
        {
          heading: 'All 3 Roots inside Box 1',
          note: 'High e and Low E share the exact same fret numbers. So inside A Box 1, your 3 home-base A roots sit at Low E5, D7, and High e5.',
          tryOnGuitar: 'Pick E5 → D7 → e5 in order. Whenever you feel lost mid-solo, land on any of those three spots and you are home.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          sequence: [
            { s: 5, f: 5, label: 'A' },
            { s: 3, f: 7, label: 'A' },
            { s: 0, f: 5, label: 'A' }
          ]
        }
      ],
      practice: [
        {
          type: 'tapTarget',
          heading: 'Rep 1: Octave from Low E in G',
          prompt: 'Anchor is G on Low E fret 3. Tap its octave on the D string.',
          hint: 'Skip the A string and go +2 frets higher on the D string (3 + 2 = fret 5).',
          successNote: 'Nailed it — Low E3 → D5 is always an octave (+2 frets).',
          keyPc: 7,
          boxes: [1],
          anchors: [{ s: 5, f: 3, label: 'G', status: 'root' }],
          highlightString: 3,
          targets: [{ s: 3, f: 5, label: 'G' }]
        },
        {
          type: 'tapTarget',
          heading: 'Rep 2: Octave from the A string in C',
          prompt: 'Anchor is C on A string fret 3. Tap its octave on the G string.',
          hint: 'Same +2 fret rule from the A string to the G string: 3 + 2 = fret 5.',
          successNote: 'Clean! A3 → G5 gives you instant note names on the G string.',
          keyPc: 0,
          anchors: [{ s: 4, f: 3, label: 'C', status: 'root' }],
          highlightString: 2,
          targets: [{ s: 2, f: 5, label: 'C' }]
        },
        {
          type: 'tapTarget',
          heading: 'Rep 3: Cross the B string in G',
          prompt: 'Anchor is G on D string fret 5. Tap its octave on the B string.',
          hint: 'Crossing onto the B string adds +3 frets instead of +2: 5 + 3 = fret 8.',
          successNote: 'Spot on! D5 → B8 (+3 frets) unlocks the B string immediately.',
          keyPc: 7,
          boxes: [1, 2],
          anchors: [{ s: 3, f: 5, label: 'G', status: 'root' }],
          highlightString: 1,
          targets: [{ s: 1, f: 8, label: 'G' }]
        },
        {
          type: 'buildShape',
          heading: 'Rep 4: Mark all 3 Roots of G Box 1',
          prompt: 'Tap all 3 G Root notes inside G Box 1 (frets 3–6) in any order.',
          hint: 'Look on Low E (fret 3), D string (+2 frets = 5), and High e (same fret as Low E).',
          successNote: 'Locked in! E3, D5, and e3 are your three home anchors in G Box 1.',
          keyPc: 7,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          targets: [
            { s: 5, f: 3, label: 'G' },
            { s: 3, f: 5, label: 'G' },
            { s: 0, f: 3, label: 'G' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------
    // LESSON 2: SAME LICK, DIFFERENT BOXES
    // ------------------------------------------------------------
    {
      id: 'sameLickBoxes',
      shortTitle: '2. Same Lick, Any Box',
      title: 'Play the exact same lick in different boxes',
      completeSummary: 'You just moved one blues phrase across Box 1, Box 2, Box 4, and Box 5 — same intervals, totally different tone and feel.',
      cta: { label: 'Explore all 5 boxes in Explore →', action: 'exploreA7' },
      steps: [
        {
          heading: 'The phrase in Box 1: b3 → 4 → 5 → R (C → D → E → A)',
          note: 'Hit Watch & Hear. This 4-note blues phrase (G5 → G7 → B5 → e5) is pure Box 1 muscle memory — bright and punchy on the top three strings.',
          tryOnGuitar: 'In A Box 1: pick G5 (index) → G7 (ring) → B5 (index) → e5 (index bar). Notice the interval sound: b3 → 4 → 5 → R.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          labelMode: 'intervals',
          sequence: [
            { s: 2, f: 5, label: 'b3 (C)' },
            { s: 2, f: 7, label: '4 (D)' },
            { s: 1, f: 5, label: '5 (E)' },
            { s: 0, f: 5, label: 'R (A)' }
          ]
        },
        {
          heading: 'EXACT same 4 pitches in Box 2 (the BB King spot)',
          note: 'Listen closely: D10 → G7 → G9 → B10 plays the EXACT same 4 pitches (C → D → E → A), but on thicker strings with killer slide and vibrato room on B10!',
          tryOnGuitar: 'Play D10 → G7 → slide G9 → land on B10 with wide vibrato. Compare how much fatter B10 sounds than High e5!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [2],
          labelMode: 'intervals',
          sequence: [
            { s: 3, f: 10, label: 'b3 (C)' },
            { s: 2, f: 7, label: '4 (D)' },
            { s: 2, f: 9, label: '5 (E)', slide: true },
            { s: 1, f: 10, label: 'R (A)' }
          ]
        },
        {
          heading: 'EXACT same 4 pitches again up in Box 4 (frets 12–15)',
          note: 'Same 4 pitches a THIRD time on the neck: A15 → D12 → D14 → G14. Wound strings up high give that thick, singing Santana / Les Paul neck-pickup voice.',
          tryOnGuitar: 'Play A15 → D12 → D14 → G14. Same notes as Box 1, completely different guitar tone!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [4],
          labelMode: 'intervals',
          sequence: [
            { s: 4, f: 15, label: 'b3 (C)' },
            { s: 3, f: 12, label: '4 (D)' },
            { s: 3, f: 14, label: '5 (E)' },
            { s: 2, f: 14, label: 'R (A)' }
          ]
        },
        {
          heading: 'Drop it an octave into Box 5 (frets 2–5)',
          note: 'Move the same interval recipe down into Box 5 (A3 → A5 → D2 → G2) for a gritty, low-end blues-rock riff that grooves under a verse.',
          tryOnGuitar: 'Play A3 → A5 → D2 → G2 (palm-muted). One lick you already knew just became 4 distinct parts across the whole neck.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [5],
          labelMode: 'intervals',
          sequence: [
            { s: 4, f: 3, label: 'b3 (C)' },
            { s: 4, f: 5, label: '4 (D)' },
            { s: 3, f: 2, label: '5 (E)' },
            { s: 2, f: 2, label: 'R (A)' }
          ]
        }
      ],
      practice: [
        {
          type: 'traceRun',
          heading: 'Rep 1: Trace the phrase in Box 1 (A)',
          prompt: 'Tap the 4-note blues phrase (C → D → E → A) in order inside Box 1: G5 → G7 → B5 → e5.',
          hint: 'Start on the G string at fret 5 (b3), step to G7 (4), cross to B5 (5), finish on High e5 (Root).',
          successNote: 'Clean! Now let us move those exact same 4 pitches into Box 2.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          steps: [
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 1, f: 5, label: 'E' },
            { s: 0, f: 5, label: 'A' }
          ]
        },
        {
          type: 'traceRun',
          heading: 'Rep 2: Play the SAME phrase in Box 2 (BB King spot)',
          prompt: 'Trace those exact same 4 pitches (C → D → E → A) inside Box 2: D10 → G7 → G9 → B10.',
          hint: 'Start on D string fret 10 (C), drop to G7 (D), slide to G9 (E), and resolve on the B10 Root (A).',
          successNote: 'Boom! Same exact pitches as Box 1, way fatter tone on the B string.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [2],
          showGhostBoxes: [2],
          steps: [
            { s: 3, f: 10, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 9, label: 'E', slide: true },
            { s: 1, f: 10, label: 'A' }
          ]
        },
        {
          type: 'traceRun',
          heading: 'Rep 3: Drop the phrase down into Box 5',
          prompt: 'Trace the low-octave version (C → D → E → A) inside Box 5: A3 → A5 → D2 → G2.',
          hint: 'Start on A string fret 3 (C), move to A5 (D), grab D2 (E), and finish on G2 (A).',
          successNote: 'You just played one lick in 3 boxes — this is how you break out of Box 1 for good!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [5],
          showGhostBoxes: [5],
          steps: [
            { s: 4, f: 3, label: 'C' },
            { s: 4, f: 5, label: 'D' },
            { s: 3, f: 2, label: 'E' },
            { s: 2, f: 2, label: 'A' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------
    // LESSON 3: 3-STRING TRIADS IN YOUR BOXES
    // ------------------------------------------------------------
    {
      id: 'triads',
      shortTitle: '3. 3-String Triads',
      title: 'Drop 3-string triads straight into your boxes',
      completeSummary: 'You can build minor and major 3-string triads right inside Box 1 and Box 3 in any key.',
      cta: { label: 'Step through all Triad Shapes in Explore →', action: 'exploreTriads' },
      steps: [
        {
          heading: 'A Minor triad on strings 1–3 (flat bar in Box 1)',
          note: 'G5 (C), B5 (E), e5 (A) is a complete A Minor triad sitting literally flat across fret 5 of Box 1. Every note is already inside your pentatonic box.',
          tryOnGuitar: 'Lay your index finger flat across G5, B5, e5 and strum just those top 3 strings. Instant mini-chord with zero hand movement.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          triadDemo: { rootPc: 9, chordKey: 'minor', stringSet: 0, shapeIdx: 1 }
        },
        {
          heading: 'One fret turns it Major (the Hendrix hammer)',
          note: 'Move just the G string up 1 fret from G5 (C) to G6 (C#). Now G6–B5–e5 is an A Major triad! Hammering G5 → G6 while strumming all 3 strings is classic Hendrix / SRV.',
          tryOnGuitar: 'Bar B5 + e5 with your index, strum G5-B5-e5, and hammer your middle finger onto G6 (C#).',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 0, shapeIdx: 1 }
        },
        {
          heading: 'Warm middle register: Strings 2–4 in Box 1',
          note: 'Drop one string set down to D7 (A) – G6 (C#) – B5 (E). Same A Major chord, warmer midrange voice that cuts through without sounding shrill.',
          tryOnGuitar: 'Fret D7 (ring), G6 (middle), B5 (index) — look familiar? It is the exact middle of your fret-5 E-shape A barre chord!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 1, shapeIdx: 1 }
        },
        {
          heading: 'Climb up to Box 3 (movable D-chord shape)',
          note: 'Up at frets 9–10 on strings 1–3, G9 (E) – B10 (A) – e9 (C#) is just a movable open-D shape! Perfect bright chord stab when soloing high.',
          tryOnGuitar: 'Make a D-chord shape at frets 9–10 (G9, B10, e9). Notice B10 is the exact same Box 2/3 A Root you already know!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [3],
          triadDemo: { rootPc: 9, chordKey: 'major', stringSet: 0, shapeIdx: 2 }
        }
      ],
      practice: [
        {
          type: 'buildShape',
          heading: 'Rep 1: Build A Minor triad (Strings 1–3, Box 1)',
          prompt: 'Tap all 3 notes of the A Minor triad sitting flat across Box 1 on strings 1–3 (G, B, high e).',
          hint: 'Flat 3-string bar at fret 5: G5 (C), B5 (E), and High e5 (A).',
          successNote: 'Rings right out! Every note of A minor lives on fret 5 of strings 1–3.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          targets: [
            { s: 2, f: 5, label: 'C' },
            { s: 1, f: 5, label: 'E' },
            { s: 0, f: 5, label: 'A' }
          ]
        },
        {
          type: 'buildShape',
          heading: 'Rep 2: Flip it to A Major (Hendrix triad)',
          prompt: 'Tap all 3 notes of the A Major triad on strings 1–3 in Box 1 (shift C up 1 fret to C#).',
          hint: 'Keep B5 (E) and e5 (A), and move G5 up 1 fret to G6 (C#).',
          successNote: 'That G5 → G6 shift is one of the best blues-rock fills on the instrument.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          targets: [
            { s: 2, f: 6, label: 'C#' },
            { s: 1, f: 5, label: 'E' },
            { s: 0, f: 5, label: 'A' }
          ]
        },
        {
          type: 'buildShape',
          heading: 'Rep 3: Move the Major triad to Key of G (Box 1)',
          prompt: 'Transpose that exact shape down 2 frets: tap all 3 notes of the G Major triad on strings 1–3 in G Box 1.',
          hint: 'Bar B3 (D) and High e3 (G), and put your middle finger on G4 (B).',
          successNote: 'Awesome! Now you can drop that triad in ANY key just by aligning with Box 1.',
          keyPc: 7,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          targets: [
            { s: 2, f: 4, label: 'B' },
            { s: 1, f: 3, label: 'D' },
            { s: 0, f: 3, label: 'G' }
          ]
        },
        {
          type: 'buildShape',
          heading: 'Rep 4: Grab the high A Major triad in Box 3',
          prompt: 'Tap the movable D-shape A Major triad on strings 1–3 up in Box 3 (frets 9–10).',
          hint: 'G9 (E), B10 (A — your Box 2/3 Root!), and High e9 (C#).',
          successNote: 'Dialed in! Connecting Box 1 and Box 3 triads gives you instant rhythm and solo landmarks.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [3],
          showGhostBoxes: [3],
          targets: [
            { s: 2, f: 9, label: 'E' },
            { s: 1, f: 10, label: 'A' },
            { s: 0, f: 9, label: 'C#' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------
    // LESSON 4: BLUES BENDS & CHORD TARGETS
    // ------------------------------------------------------------
    {
      id: 'bluesTargets',
      shortTitle: '4. Blues & Targets',
      title: 'The blues bend + hitting 12-bar chord targets',
      completeSummary: 'You can curl the b3 into the major 3rd, sneak in the b5 blue note, and steer through A7 → D7 → E7 without leaving Box 1.',
      cta: { label: 'Inspect A7 over Minor Blues in Explore →', action: 'exploreBlues' },
      steps: [
        {
          heading: 'The Blues Curl: C (b3) → C# (3) over A7',
          note: 'A7 contains C# (Major 3rd), while A Minor Pentatonic has C (Minor 3rd) right next door at G5. Curling G5 slightly up toward G6 and resolving to D7 (A) makes your solo lock into the chord.',
          tryOnGuitar: 'Strum A7, then play G5 (curl slightly up toward G6) → land solidly on D7 (A) with vibrato.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          chord: { rootPc: 9, chordKey: 'dom7', shapeIdx: 1 },
          sequence: [
            { s: 2, f: 5, label: 'C (b3)' },
            { s: 2, f: 6, label: 'C# (3)', slide: true },
            { s: 3, f: 7, label: 'A (R)' }
          ]
        },
        {
          heading: 'Add the b5 Blue Note (Eb) for grit',
          note: 'Minor Blues adds just one chromatic passing note between the 4th (D) and 5th (E): Eb at A6 and G8. Treat it as a fast passing note or bend release, not a resting spot.',
          tryOnGuitar: 'In Box 1, play G5 → G7 → G8 (blue note!) → pull back G7 → G5 → D7.',
          keyPc: 9,
          scaleKey: 'minorBlues',
          boxes: [1],
          chord: { rootPc: 9, chordKey: 'dom7', shapeIdx: 1 },
          sequence: [
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 8, label: 'Eb (b5)', slide: true },
            { s: 2, f: 7, label: 'D' },
            { s: 3, f: 7, label: 'A' }
          ]
        },
        {
          heading: 'Bar 5 (IV7 = D7): Your b3 turns sweet!',
          note: 'When the band switches to D7, stay right in A Box 1! Notice G5 (C) suddenly becomes the sweet b7 of D7, and G7 (D) is its Root — land on either note when bar 5 hits.',
          tryOnGuitar: 'Play G7 (D) → G5 (C, ring it out!) when D7 hits — zero position shift, 100% playing the changes.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          chord: { rootPc: 2, chordKey: 'dom7', shapeIdx: 1 },
          sequence: [
            { s: 2, f: 7, label: 'D (D7 Root)' },
            { s: 2, f: 5, label: 'C (D7 b7)' },
            { s: 3, f: 7, label: 'A (D7 5th)' }
          ]
        },
        {
          heading: 'Bar 9 (V7 = E7): Turnaround tension',
          note: 'When E7 hits in bar 9, hit B5 (E — the Root of E7) or G7 (D — the b7 of E7) right inside Box 1, then walk back down to A in bar 11.',
          tryOnGuitar: 'Over E7, hit B5 (E) → G7 (D) → G5 (C) → resolve to D7 (A) as the 12-bar resets.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          chord: { rootPc: 4, chordKey: 'dom7', shapeIdx: 1 },
          sequence: [
            { s: 1, f: 5, label: 'E (E7 Root)' },
            { s: 2, f: 7, label: 'D (E7 b7)' },
            { s: 2, f: 5, label: 'C' },
            { s: 3, f: 7, label: 'A (Home)' }
          ]
        }
      ],
      practice: [
        {
          type: 'tapTarget',
          heading: 'Rep 1: Hit the Major 3rd curl target over A7',
          prompt: 'A7 is ringing. Tap the Major 3rd (C#) sitting 1 fret above G5 (C) on the G string.',
          hint: 'G5 is C (b3). Move 1 fret right on the G string to fret 6 (C#).',
          successNote: 'Instant blues lock-in! Curling G5 toward G6 is the sound of electric blues.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          anchors: [{ s: 2, f: 5, label: 'C', status: 'root' }],
          highlightString: 2,
          targets: [{ s: 2, f: 6, label: 'C#' }]
        },
        {
          type: 'tapTarget',
          heading: 'Rep 2: Tap the b5 Blue Note on the G string',
          prompt: 'In A Minor Blues Box 1, tap the gritty b5 blue note (Eb) sitting 1 fret above D (G7) on the G string.',
          hint: 'Find G7 (D) and go 1 fret higher on the G string to G8 (Eb).',
          successNote: 'Yes! G8 (Eb) gives you that gritty blues passing bite right in Box 1.',
          keyPc: 9,
          scaleKey: 'minorBlues',
          boxes: [1],
          showGhostBoxes: [1],
          anchors: [{ s: 2, f: 7, label: 'D', status: 'root' }],
          highlightString: 2,
          targets: [{ s: 2, f: 8, label: 'Eb' }]
        },
        {
          type: 'tapTarget',
          heading: 'Rep 3: Bar 5 just switched to D7!',
          prompt: 'Stay in A Box 1: tap C (the sweet b7 of D7) on the G string.',
          hint: 'C sits at fret 5 on the G string (your index finger anchor in Box 1).',
          successNote: 'Nice! C flips from tense b3 on A7 into a sweet chord tone the second D7 hits.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          highlightString: 2,
          targets: [{ s: 2, f: 5, label: 'C' }]
        },
        {
          type: 'tapTarget',
          heading: 'Rep 4: Bar 9 hits E7 (the V7 chord)',
          prompt: 'Stay in A Box 1: tap the Root of E7 (E) on the B string.',
          hint: 'Your Box 1 index finger on the B string (fret 5) is E!',
          successNote: 'You just steered through an entire I7–IV7–V7 blues progression without leaving fret 5!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1],
          showGhostBoxes: [1],
          highlightString: 1,
          targets: [{ s: 1, f: 5, label: 'E' }]
        }
      ]
    },

    // ------------------------------------------------------------
    // LESSON 5: CONNECTING BOXES (SLIDES & BRIDGES)
    // ------------------------------------------------------------
    {
      id: 'connectBoxes',
      shortTitle: '5. Box Bridges',
      title: 'Connect boxes with shared bridges & slides',
      completeSummary: 'You now know how adjacent boxes overlap and how to slide smoothly between Box 5, Box 1, Box 2, and Box 3.',
      cta: { label: 'Loop all box routes in Extend →', action: 'extendBox1to2' },
      steps: [
        {
          heading: 'Adjacent boxes share an entire edge of notes',
          note: 'Box 1 (amber) and Box 2 (blue) overlap on frets 7 and 8 (ringed in white). You do not have to "jump" to a new scale — you are already standing on Box 2\'s doorstep.',
          tryOnGuitar: 'Look at frets 7 and 8 across all 6 strings: E8, A7, D7, G7, B8, e8 belong to BOTH Box 1 and Box 2.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          markShared: true,
          sequence: [
            { s: 5, f: 8, label: 'C' },
            { s: 4, f: 7, label: 'E' },
            { s: 3, f: 7, label: 'A' },
            { s: 2, f: 7, label: 'D' },
            { s: 1, f: 8, label: 'G' },
            { s: 0, f: 8, label: 'C' }
          ]
        },
        {
          heading: 'Bridge 1: The G-string slide (Box 1 → Box 2)',
          note: 'The #1 blues highway: play G5 → G7, then slide your ring finger +2 frets up to G9 (E). Your index drops right onto B8 and your ring lands on the Box 2 Root (B10).',
          tryOnGuitar: 'Play G5 (index) → G7 (ring) → SLIDE to G9 → B8 (index) → B10 (ring, add vibrato!).',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          markShared: true,
          sequence: [
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 9, label: 'E (Slide!)', slide: true },
            { s: 1, f: 8, label: 'G' },
            { s: 1, f: 10, label: 'A (Root)' }
          ]
        },
        {
          heading: 'Bridge 2: Drop down into Box 5 & slide home',
          note: 'Box 5 (pink) hugs the left edge of Box 1 — they share fret 5! Slide DOWN from D5 to D2 (E), rumble down to Low E3 (G), and slide right back up to Low E5 (A).',
          tryOnGuitar: 'Play D7 → D5 → SLIDE down to D2 → A3 → E3 → SLIDE back up to E5 (A).',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [5, 1],
          markShared: true,
          sequence: [
            { s: 3, f: 7, label: 'A' },
            { s: 3, f: 5, label: 'G' },
            { s: 3, f: 2, label: 'E (Slide!)', slide: true },
            { s: 4, f: 3, label: 'C' },
            { s: 5, f: 3, label: 'G' },
            { s: 5, f: 5, label: 'A (Home)', slide: true }
          ]
        },
        {
          heading: 'Bridge 3: Climb from Box 2 into Box 3',
          note: 'From the Box 2 Root (B10), slide +3 frets up the B string to B13 (C) and grab High e12 (E) — you just entered Box 3 for soaring upper-neck solos.',
          tryOnGuitar: 'Play G9 → B8 → B10 (A) → SLIDE to B13 (C) → High e12 (E).',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [2, 3],
          markShared: true,
          sequence: [
            { s: 2, f: 9, label: 'E' },
            { s: 1, f: 8, label: 'G' },
            { s: 1, f: 10, label: 'A' },
            { s: 1, f: 13, label: 'C (Slide!)', slide: true },
            { s: 0, f: 12, label: 'E' }
          ]
        }
      ],
      practice: [
        {
          type: 'tapTarget',
          heading: 'Rep 1: Find the shared Root between Box 1 & Box 2',
          prompt: 'Tap the shared A Root note on the D string that belongs to BOTH Box 1 and Box 2.',
          hint: 'Look on the D string where amber Box 1 and blue Box 2 overlap: fret 7.',
          successNote: 'Exactly right — D7 (A) is a pivot point shared by both boxes.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          showGhostBoxes: [1, 2],
          highlightString: 3,
          targets: [{ s: 3, f: 7, label: 'A' }]
        },
        {
          type: 'traceRun',
          heading: 'Rep 2: Trace the Box 1 → Box 2 G-string slide',
          prompt: 'Tap the 5-note bridge in order: G5 → G7 → slide G9 → B8 → B10 (Root).',
          hint: 'Walk up G5 → G7, slide +2 frets to G9, drop to B8, and land on the Box 2 Root at B10.',
          successNote: 'Smooth! That 5-note slide is the #1 escape hatch out of Box 1.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          showGhostBoxes: [1, 2],
          steps: [
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 9, label: 'E', slide: true },
            { s: 1, f: 8, label: 'G' },
            { s: 1, f: 10, label: 'A' }
          ]
        },
        {
          type: 'traceRun',
          heading: 'Rep 3: Drop into Box 5 & slide back to Box 1',
          prompt: 'Trace the low-register drop and return: D7 → D5 → slide D2 → A3 → E3 → slide E5.',
          hint: 'Start on D7 (A), step to D5, slide down to D2, hit A3 and Low E3, then slide up to E5 (A).',
          successNote: 'You now connect Box 5, Box 1, and Box 2 without stopping!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [5, 1],
          showGhostBoxes: [5, 1],
          steps: [
            { s: 3, f: 7, label: 'A' },
            { s: 3, f: 5, label: 'G' },
            { s: 3, f: 2, label: 'E', slide: true },
            { s: 4, f: 3, label: 'C' },
            { s: 5, f: 3, label: 'G' },
            { s: 5, f: 5, label: 'A', slide: true }
          ]
        }
      ]
    },

    // ------------------------------------------------------------
    // LESSON 6: LONGER FULL-NECK RUNS
    // ------------------------------------------------------------
    {
      id: 'longRuns',
      shortTitle: '6. Longer Runs',
      title: 'Stitch longer runs across the whole neck',
      completeSummary: 'You just traced full multi-box runs ascending, climaxing up high, descending back home, and transposed to G!',
      cta: { label: 'Practice Diagonal Run in Extend →', action: 'extendDiagonal' },
      steps: [
        {
          heading: 'The 12-note Diagonal Highway (Box 5 → Box 1 → Box 2)',
          note: 'Hit Watch & Hear (try Slow first!). Notice the ONE repeating finger rule across 10 frets: index → ring → SLIDE +2 on every second string (Low E, A, G).',
          tryOnGuitar: 'E3→slide E5 | A3→A5→slide A7 | D5→D7 | G5→G7→slide G9 | B8→B10. One tiny pattern covers almost the entire neck!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [5, 1, 2],
          markShared: true,
          sequence: [
            { s: 5, f: 3, label: 'G' },
            { s: 5, f: 5, label: 'A', slide: true },
            { s: 4, f: 3, label: 'C' },
            { s: 4, f: 5, label: 'D' },
            { s: 4, f: 7, label: 'E', slide: true },
            { s: 3, f: 5, label: 'G' },
            { s: 3, f: 7, label: 'A' },
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 9, label: 'E', slide: true },
            { s: 1, f: 8, label: 'G' },
            { s: 1, f: 10, label: 'A' }
          ]
        },
        {
          heading: 'Upper-Register Climax Run (Box 1 → Box 2 → Box 3)',
          note: 'Start right on the Box 1 D-string pocket (D5 → D7), slide across the G string into Box 2, then slide again on the B string (B10 → B13) to peak on High e12 (E).',
          tryOnGuitar: 'D5→D7 | G5→G7→slide G9 | B8→B10→slide B13 | e12. Two slides take you cleanly from fret 5 all the way to fret 13.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2, 3],
          markShared: true,
          sequence: [
            { s: 3, f: 5, label: 'G' },
            { s: 3, f: 7, label: 'A' },
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 9, label: 'E', slide: true },
            { s: 1, f: 8, label: 'G' },
            { s: 1, f: 10, label: 'A' },
            { s: 1, f: 13, label: 'C', slide: true },
            { s: 0, f: 12, label: 'E' }
          ]
        },
        {
          heading: 'Descending Resolution Run (Box 2 → Box 1 → Home)',
          note: 'Great solos also come BACK DOWN with purpose. Start high in Box 2 (e10 → e8 → B10 → B8), slide down the G string (G9 → G7 → G5), and land hard on D7 (A) and Low E5 (A).',
          tryOnGuitar: 'e10→e8 | B10→B8 | G9→slide G7→G5 | D7 (A) → E5 (A). Practice coming down just as smoothly as going up!',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          markShared: true,
          sequence: [
            { s: 0, f: 10, label: 'D' },
            { s: 0, f: 8, label: 'C' },
            { s: 1, f: 10, label: 'A' },
            { s: 1, f: 8, label: 'G' },
            { s: 2, f: 9, label: 'E' },
            { s: 2, f: 7, label: 'D', slide: true },
            { s: 2, f: 5, label: 'C' },
            { s: 3, f: 7, label: 'A' },
            { s: 5, f: 5, label: 'A' }
          ]
        }
      ],
      practice: [
        {
          type: 'traceRun',
          heading: 'Rep 1: Trace the 8-note Ascending Highway (A)',
          prompt: 'Climb from Box 5 into Box 2: A3 → A5 → slide A7 → D5 → D7 → G5 → G7 → slide G9.',
          hint: 'Follow the 2-notes-and-slide rule: A3→A5→A7, D5→D7, G5→G7→G9.',
          successNote: 'Look at that diagonal line across 3 boxes — pure muscle-memory gold.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [5, 1, 2],
          showGhostBoxes: [5, 1, 2],
          steps: [
            { s: 4, f: 3, label: 'C' },
            { s: 4, f: 5, label: 'D' },
            { s: 4, f: 7, label: 'E', slide: true },
            { s: 3, f: 5, label: 'G' },
            { s: 3, f: 7, label: 'A' },
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D' },
            { s: 2, f: 9, label: 'E', slide: true }
          ]
        },
        {
          type: 'traceRun',
          heading: 'Rep 2: Trace the 8-note Descending Return (Box 2 → Box 1)',
          prompt: 'Bring it back home from Box 2: e10 → e8 → B10 → B8 → G9 → slide G7 → G5 → D7 (A).',
          hint: 'Walk down e10→e8, B10→B8, slide down G9→G7→G5, and finish on the D7 Root.',
          successNote: 'So clean! Ascending AND descending across boxes makes solos sound complete.',
          keyPc: 9,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          showGhostBoxes: [1, 2],
          steps: [
            { s: 0, f: 10, label: 'D' },
            { s: 0, f: 8, label: 'C' },
            { s: 1, f: 10, label: 'A' },
            { s: 1, f: 8, label: 'G' },
            { s: 2, f: 9, label: 'E' },
            { s: 2, f: 7, label: 'D', slide: true },
            { s: 2, f: 5, label: 'C' },
            { s: 3, f: 7, label: 'A' }
          ]
        },
        {
          type: 'traceRun',
          heading: 'Rep 3: Transpose the Run to Key of G (Box 1 → Box 2)',
          prompt: 'Same exact Box 1 → Box 2 highway, 2 frets lower in G: A3 → A5 → D3 → D5 → G3 → G5 → slide G7 → B8 (G Root).',
          hint: 'A3→A5, D3→D5, G3→G5, slide +2 frets up to G7, then land on the B8 Root (G)!',
          successNote: 'You just played an 8-note multi-box run in a brand-new key — fretboard officially unlocked!',
          keyPc: 7,
          scaleKey: 'minorPentatonic',
          boxes: [1, 2],
          showGhostBoxes: [1, 2],
          steps: [
            { s: 4, f: 3, label: 'C' },
            { s: 4, f: 5, label: 'D' },
            { s: 3, f: 3, label: 'F' },
            { s: 3, f: 5, label: 'G' },
            { s: 2, f: 3, label: 'Bb' },
            { s: 2, f: 5, label: 'C' },
            { s: 2, f: 7, label: 'D', slide: true },
            { s: 1, f: 8, label: 'G' }
          ]
        }
      ]
    }
  ];

  function loadProgress() {
    try {
      const raw = global.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {};
  }

  function saveProgress(progress) {
    try {
      global.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
  }

  function createLearnController(callbacks) {
    let lessonIdx = 0;
    let phase = 'walkthrough'; // 'walkthrough' | 'practice' | 'complete'
    let stepIdx = 0;
    let repIdx = 0;
    let speedMs = 480;

    // Animated demo state
    let demoTimer = null;
    let isPlayingDemo = false;
    let activeDemoIdx = -1;

    // Reinforcement rep runtime state
    let foundKeys = new Set();     // for buildShape
    let tracedCount = 0;           // for traceRun
    let repSolved = false;
    let showHintPulse = false;
    let wrongCell = null;          // { s, f } briefly flashed red
    let wrongTimer = null;
    let feedback = null;           // { kind: 'correct'|'wrong'|'hint', text: string }

    const progress = loadProgress();

    function stopDemo() {
      isPlayingDemo = false;
      activeDemoIdx = -1;
      if (demoTimer) {
        clearTimeout(demoTimer);
        demoTimer = null;
      }
    }

    function clearWrongFlash() {
      wrongCell = null;
      if (wrongTimer) {
        clearTimeout(wrongTimer);
        wrongTimer = null;
      }
    }

    function resetRepState() {
      stopDemo();
      clearWrongFlash();
      foundKeys = new Set();
      tracedCount = 0;
      repSolved = false;
      showHintPulse = false;
      feedback = null;
    }

    function getCurrentLesson() {
      return LESSONS[lessonIdx];
    }

    function buildBoxOverlays(keyPc, scaleKey, boxes) {
      const overlays = [];
      const allCells = new Set();
      const sharedCells = new Set();

      if (!boxes || !boxes.length || !Theory.SCALES[scaleKey] || !Theory.SCALES[scaleKey].hasBoxes) {
        return { overlays: overlays, allCells: allCells, sharedCells: sharedCells };
      }

      const keyLabel = Theory.noteName(keyPc, false);
      const seenOnce = new Set();

      boxes.forEach(function (bNum) {
        const cells = Theory.getPentatonicBoxCells(keyPc, scaleKey, bNum);
        const st = BOX_STYLES[bNum] || BOX_STYLES[1];
        overlays.push({
          cells: cells,
          label: keyLabel + ' Box ' + bNum,
          color: st.color,
          fill: st.fill,
          pillBg: st.pillBg,
          labelColor: st.labelColor
        });
        cells.forEach(function (c) {
          const k = cellKey(c.stringIdx, c.fret);
          allCells.add(k);
          if (seenOnce.has(k)) sharedCells.add(k);
          else seenOnce.add(k);
        });
      });

      return { overlays: overlays, allCells: allCells, sharedCells: sharedCells };
    }

    function buildWalkthroughFretboard(step) {
      const keyPc = step.keyPc != null ? step.keyPc : 9;
      const scaleKey = step.scaleKey || 'minorPentatonic';
      const labelMode = step.labelMode || 'notes';
      const boxInfo = buildBoxOverlays(keyPc, scaleKey, step.boxes || []);

      const notes = {};
      let chordGripCells = null;
      let activeShape = null;
      let triadShape = null;

      if (step.highlights) {
        step.highlights.forEach(function (h) {
          notes[cellKey(h.s, h.f)] = { kind: h.kind, label: h.label, dim: false };
        });
      } else {
        const scaleSet = new Set(Theory.getScalePcs(keyPc, scaleKey));
        let chord = step.chord || null;
        if (step.triadDemo) {
          const td = step.triadDemo;
          const shapes = Theory.getTriadShapes(td.rootPc, td.chordKey, td.stringSet);
          if (shapes.length) {
            triadShape = shapes[Math.min(td.shapeIdx || 0, shapes.length - 1)];
            chord = { rootPc: td.rootPc, chordKey: triadShape.triadKey };
          }
        }

        const chordDef = chord ? Theory.CHORDS[chord.chordKey] : null;
        const chordSet = chord ? new Set(Theory.getChordPcs(chord.rootPc, chord.chordKey)) : null;

        if (step.chord && !triadShape) {
          const shapes = Theory.getChordShapes(step.chord.rootPc, step.chord.chordKey);
          if (shapes.length) {
            activeShape = shapes[Math.min(step.chord.shapeIdx || 0, shapes.length - 1)];
            chordGripCells = new Set(activeShape.cells.map(function (c) {
              return cellKey(c.stringIdx, c.fret);
            }));
          }
        }

        const hasBoxLimit = boxInfo.allCells.size > 0;
        for (let sIdx = 0; sIdx < Theory.STRINGS.length; sIdx++) {
          for (let f = 0; f <= Theory.FRET_COUNT; f++) {
            const k = cellKey(sIdx, f);
            const pc = Theory.getPcAt(sIdx, f);
            const inScale = scaleSet.has(pc);
            const inChord = Boolean(chordSet && chordSet.has(pc));
            const inBox = !hasBoxLimit || boxInfo.allCells.has(k);
            const isInTriad = Boolean(triadShape && triadShape.notes.some(function (n) {
              return n.stringIdx === sIdx && n.fret === f;
            }));
            const inSequence = Boolean(step.sequence && step.sequence.some(function (sq) {
              return sq.s === sIdx && sq.f === f;
            }));

            if (inScale) {
              const isRoot = chord ? (pc === chord.rootPc) : (pc === keyPc);
              let kind = 'scale';
              if (isRoot) kind = 'root';
              else if (inChord) kind = 'chord';

              const lbl = labelMode === 'intervals'
                ? Theory.getIntervalLabel(Theory.mod12(pc - keyPc))
                : Theory.noteName(pc, false);

              notes[k] = {
                kind: kind,
                label: lbl,
                ring: Boolean(step.markShared && boxInfo.sharedCells.has(k)),
                dim: isInTriad || inSequence ? false : (!inBox || (Boolean(chord) && !inChord))
              };
            } else if (inChord) {
              notes[k] = {
                kind: 'chordOutside',
                label: labelMode === 'intervals'
                  ? Theory.getIntervalLabel(Theory.mod12(pc - chord.rootPc), chordDef)
                  : Theory.noteName(pc, false),
                dim: isInTriad || inSequence ? false : (!inBox && !(chordGripCells && chordGripCells.has(k)))
              };
            }
          }
        }
      }

      let pathSteps = null;
      let activeNote = null;
      if (step.sequence && step.sequence.length) {
        pathSteps = step.sequence.map(function (sq) {
          return { stringIdx: sq.s, fret: sq.f, slide: Boolean(sq.slide) };
        });
        if (activeDemoIdx >= 0 && activeDemoIdx < step.sequence.length) {
          const cur = step.sequence[activeDemoIdx];
          activeNote = {
            stringIdx: cur.s,
            fret: cur.f,
            label: Theory.noteName(Theory.getPcAt(cur.s, cur.f), false)
          };
        }
      }

      return {
        notes: notes,
        boxOverlays: boxInfo.overlays,
        chordGripCells: chordGripCells,
        activeShape: activeShape,
        triadShape: triadShape,
        pathSteps: pathSteps,
        activePathIdx: activeDemoIdx,
        activeNote: activeNote
      };
    }

    function buildPracticeFretboard(rep) {
      const keyPc = rep.keyPc != null ? rep.keyPc : 9;
      const scaleKey = rep.scaleKey || 'minorPentatonic';
      const boxInfo = buildBoxOverlays(keyPc, scaleKey, rep.boxes || []);

      // Ghost cells for boxes so the player sees the box geometry without giving away answers
      const ghostCells = new Set();
      if (rep.showGhostBoxes && rep.showGhostBoxes.length) {
        const ghostInfo = buildBoxOverlays(keyPc, scaleKey, rep.showGhostBoxes);
        ghostInfo.allCells.forEach(function (k) { ghostCells.add(k); });
      }

      const drillMarkers = {};
      if (rep.anchors) {
        rep.anchors.forEach(function (a) {
          drillMarkers[cellKey(a.s, a.f)] = { status: a.status || 'root', label: a.label };
        });
      }

      let pathSteps = null;
      let activePathIdx = -1;
      let activeNote = null;
      let highlightString = rep.highlightString != null ? rep.highlightString : null;

      if (rep.type === 'tapTarget') {
        if (repSolved) {
          rep.targets.forEach(function (t) {
            drillMarkers[cellKey(t.s, t.f)] = { status: 'correct', label: t.label };
          });
        } else if (showHintPulse && rep.targets.length) {
          const ht = rep.targets[0];
          activeNote = { stringIdx: ht.s, fret: ht.f, label: '?' };
        }
      } else if (rep.type === 'buildShape') {
        rep.targets.forEach(function (t) {
          const k = cellKey(t.s, t.f);
          if (foundKeys.has(k)) {
            drillMarkers[k] = { status: 'correct', label: t.label };
          }
        });
        if (!repSolved && showHintPulse) {
          const nextMissing = rep.targets.find(function (t) { return !foundKeys.has(cellKey(t.s, t.f)); });
          if (nextMissing) {
            activeNote = { stringIdx: nextMissing.s, fret: nextMissing.f, label: '?' };
            highlightString = nextMissing.s;
          }
        }
      } else if (rep.type === 'traceRun') {
        // Show traced portion as green markers + path line
        if (tracedCount > 0) {
          pathSteps = rep.steps.slice(0, tracedCount).map(function (st) {
            return { stringIdx: st.s, fret: st.f, slide: Boolean(st.slide) };
          });
          activePathIdx = isPlayingDemo ? activeDemoIdx : tracedCount - 1;
          for (let i = 0; i < tracedCount; i++) {
            const st = rep.steps[i];
            drillMarkers[cellKey(st.s, st.f)] = { status: 'correct', label: st.label };
          }
        }
        // Always show the very first step as a subtle starting cue when nothing tapped yet
        if (!repSolved && tracedCount < rep.steps.length) {
          const nextStep = rep.steps[tracedCount];
          highlightString = nextStep.s;
          if (showHintPulse || tracedCount === 0) {
            activeNote = {
              stringIdx: nextStep.s,
              fret: nextStep.f,
              label: tracedCount === 0 ? 'Start' : String(tracedCount + 1)
            };
          }
        }
        if (isPlayingDemo && activeDemoIdx >= 0 && activeDemoIdx < rep.steps.length) {
          const cur = rep.steps[activeDemoIdx];
          activeNote = { stringIdx: cur.s, fret: cur.f, label: cur.label };
        }
      }

      if (wrongCell) {
        const wk = cellKey(wrongCell.s, wrongCell.f);
        drillMarkers[wk] = {
          status: 'wrong',
          label: Theory.noteName(Theory.getPcAt(wrongCell.s, wrongCell.f), false)
        };
      }

      return {
        boxOverlays: boxInfo.overlays,
        ghostCells: ghostCells.size ? ghostCells : null,
        drillMarkers: drillMarkers,
        highlightString: highlightString,
        pathSteps: pathSteps,
        activePathIdx: activePathIdx,
        activeNote: activeNote
      };
    }

    function playSequenceAnimation(seq, onFinish) {
      stopDemo();
      if (!seq || !seq.length) return;
      isPlayingDemo = true;
      activeDemoIdx = 0;

      function tick() {
        if (!isPlayingDemo) return;
        const item = seq[activeDemoIdx];
        Audio.playNote(Theory.getMidiAt(item.s, item.f));
        render();

        if (activeDemoIdx < seq.length - 1) {
          const nextItem = seq[activeDemoIdx + 1];
          const delay = nextItem && nextItem.slide ? Math.round(speedMs * 1.15) : speedMs;
          activeDemoIdx++;
          demoTimer = setTimeout(tick, delay);
        } else {
          demoTimer = setTimeout(function () {
            stopDemo();
            render();
            if (typeof onFinish === 'function') onFinish();
          }, Math.max(420, speedMs));
        }
      }

      tick();
    }

    function playCurrentDemo() {
      const lesson = getCurrentLesson();
      if (isPlayingDemo) {
        stopDemo();
        render();
        return;
      }

      if (phase === 'walkthrough') {
        const step = lesson.steps[stepIdx];
        if (step.sequence && step.sequence.length) {
          playSequenceAnimation(step.sequence);
          return;
        }
        if (step.triadDemo) {
          const td = step.triadDemo;
          const shapes = Theory.getTriadShapes(td.rootPc, td.chordKey, td.stringSet);
          const shape = shapes[Math.min(td.shapeIdx || 0, Math.max(0, shapes.length - 1))];
          if (shape && shape.notes) {
            const ordered = shape.notes.slice().sort(function (a, b) { return a.midi - b.midi; });
            const seq = ordered.map(function (n) { return { s: n.stringIdx, f: n.fret }; });
            playSequenceAnimation(seq, function () {
              Audio.strumChord(ordered.map(function (n) { return n.midi; }));
            });
          }
          return;
        }
        if (step.chord) {
          const shapes = Theory.getChordShapes(step.chord.rootPc, step.chord.chordKey);
          const shape = shapes[Math.min(step.chord.shapeIdx || 0, Math.max(0, shapes.length - 1))];
          Audio.strumChord(shape ? shape.midis : Theory.getChordVoicingMidi(step.chord.rootPc, step.chord.chordKey));
        }
      } else if (phase === 'practice') {
        const rep = lesson.practice[repIdx];
        if (rep.type === 'traceRun') {
          playSequenceAnimation(rep.steps);
        } else if (rep.type === 'buildShape') {
          const midis = rep.targets.map(function (t) { return Theory.getMidiAt(t.s, t.f); }).sort(function (a, b) { return a - b; });
          Audio.strumChord(midis);
        } else if (rep.anchors && rep.anchors.length) {
          Audio.playNote(Theory.getMidiAt(rep.anchors[0].s, rep.anchors[0].f));
        } else if (rep.targets && rep.targets.length) {
          Audio.playNote(Theory.getMidiAt(rep.targets[0].s, rep.targets[0].f));
        }
      }
    }

    function flashWrong(sIdx, fret, msg) {
      clearWrongFlash();
      wrongCell = { s: sIdx, f: fret };
      feedback = { kind: 'wrong', text: msg };
      render();
      wrongTimer = setTimeout(function () {
        wrongCell = null;
        render();
      }, 650);
    }

    function markLessonCompleteIfReady() {
      const lesson = getCurrentLesson();
      if (repIdx === lesson.practice.length - 1) {
        progress[lesson.id] = true;
        saveProgress(progress);
      }
    }

    function handlePracticeFretClick(sIdx, fret) {
      const lesson = getCurrentLesson();
      const rep = lesson.practice[repIdx];
      Audio.playNote(Theory.getMidiAt(sIdx, fret));

      if (repSolved) return;

      const tappedKey = cellKey(sIdx, fret);
      const tappedNote = Theory.noteName(Theory.getPcAt(sIdx, fret), false);

      if (rep.type === 'tapTarget') {
        const match = rep.targets.some(function (t) { return t.s === sIdx && t.f === fret; });
        if (match) {
          repSolved = true;
          showHintPulse = false;
          feedback = { kind: 'correct', text: rep.successNote };
          markLessonCompleteIfReady();
          render();
        } else {
          flashWrong(
            sIdx,
            fret,
            'That is ' + tappedNote + ' (' + stringLabel(sIdx) + ' fret ' + fret + '). ' + rep.hint
          );
        }
        return;
      }

      if (rep.type === 'buildShape') {
        const target = rep.targets.find(function (t) { return t.s === sIdx && t.f === fret; });
        if (target) {
          foundKeys.add(tappedKey);
          showHintPulse = false;
          if (foundKeys.size >= rep.targets.length) {
            repSolved = true;
            feedback = { kind: 'correct', text: rep.successNote };
            markLessonCompleteIfReady();
            const midis = rep.targets.map(function (t) { return Theory.getMidiAt(t.s, t.f); }).sort(function (a, b) { return a - b; });
            setTimeout(function () { Audio.strumChord(midis); }, 180);
          } else {
            const left = rep.targets.length - foundKeys.size;
            feedback = {
              kind: 'hint',
              text: 'Got ' + target.label + '! ' + left + ' more note' + (left > 1 ? 's' : '') + ' to complete the shape.'
            };
          }
          render();
        } else {
          flashWrong(
            sIdx,
            fret,
            tappedNote + ' (' + stringLabel(sIdx) + ' fret ' + fret + ') is not in this shape. ' + rep.hint
          );
        }
        return;
      }

      if (rep.type === 'traceRun') {
        const expected = rep.steps[tracedCount];
        if (expected && expected.s === sIdx && expected.f === fret) {
          tracedCount++;
          showHintPulse = false;
          if (tracedCount >= rep.steps.length) {
            repSolved = true;
            feedback = { kind: 'correct', text: rep.successNote };
            markLessonCompleteIfReady();
            render();
            setTimeout(function () {
              if (phase === 'practice' && repSolved) {
                playSequenceAnimation(rep.steps);
              }
            }, 320);
          } else {
            const next = rep.steps[tracedCount];
            const slideText = next.slide ? ' — SLIDE to ' : ' → next: ';
            feedback = {
              kind: 'hint',
              text: 'Note ' + tracedCount + ' of ' + rep.steps.length + ' (' + expected.label + ')' +
                slideText + stringLabel(next.s) + ' string fret ' + next.f + ' (' + next.label + ').'
            };
            render();
          }
        } else if (expected) {
          flashWrong(
            sIdx,
            fret,
            'Expected step ' + (tracedCount + 1) + ': ' + stringLabel(expected.s) + ' string fret ' + expected.f +
            ' (' + expected.label + '). ' + rep.hint
          );
        }
      }
    }

    function renderChordPreview(step, fb) {
      const chordWrap = document.getElementById('learn-chord-preview');
      if (phase === 'walkthrough' && step && step.chord && fb.activeShape) {
        const bd = Theory.getChordBreakdown(
          step.chord.rootPc,
          step.chord.chordKey,
          step.keyPc || 9,
          step.scaleKey || 'minorPentatonic',
          false
        );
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

    function render() {
      const lesson = getCurrentLesson();

      // 1. Top lesson pills + completion count
      const navEl = document.getElementById('learn-nav');
      navEl.innerHTML = '';
      let doneCount = 0;
      LESSONS.forEach(function (l, idx) {
        const isDone = Boolean(progress[l.id]);
        if (isDone) doneCount++;
        const btn = document.createElement('button');
        btn.className = 'pill-btn' + (idx === lessonIdx ? ' is-active' : '') + (isDone ? ' is-done' : '');
        btn.textContent = l.shortTitle;
        btn.addEventListener('click', function () {
          stopDemo();
          lessonIdx = idx;
          phase = 'walkthrough';
          stepIdx = 0;
          repIdx = 0;
          resetRepState();
          render();
        });
        navEl.appendChild(btn);
      });
      document.getElementById('learn-progress-summary').textContent = doneCount + ' of ' + LESSONS.length + ' done';

      const stageCard = document.getElementById('learn-stage-card');
      const completeCard = document.getElementById('learn-complete-card');
      const phaseBadge = document.getElementById('learn-phase-badge');
      const counterEl = document.getElementById('learn-counter');
      const dotsEl = document.getElementById('learn-dots');
      const headingEl = document.getElementById('learn-step-heading');
      const noteEl = document.getElementById('learn-step-note');
      const tryBox = document.getElementById('learn-try-box');
      const tryText = document.getElementById('learn-try-text');
      const fbEl = document.getElementById('learn-feedback');
      const demoBtn = document.getElementById('learn-demo-btn');
      const speedWrap = document.getElementById('learn-speed-wrap');
      const hintBtn = document.getElementById('learn-hint-btn');
      const modeSwitchBtn = document.getElementById('learn-mode-switch-btn');
      const backBtn = document.getElementById('learn-back-btn');
      const nextBtn = document.getElementById('learn-next-btn');
      const captionEl = document.getElementById('learn-caption');

      document.getElementById('learn-title').textContent = lesson.title;

      if (phase === 'complete') {
        stageCard.classList.add('is-hidden');
        completeCard.classList.remove('is-hidden');
        document.getElementById('learn-complete-title').textContent = lesson.shortTitle + ' — nailed it!';
        document.getElementById('learn-complete-text').textContent = lesson.completeSummary;

        const ctaBtn = document.getElementById('learn-cta-btn');
        ctaBtn.textContent = lesson.cta.label;
        ctaBtn.onclick = function () {
          if (callbacks && typeof callbacks.onAction === 'function') {
            callbacks.onAction(lesson.cta.action);
          }
        };

        const nextLessonBtn = document.getElementById('learn-next-lesson-btn');
        nextLessonBtn.classList.toggle('is-hidden', lessonIdx >= LESSONS.length - 1);

        // Keep the final walkthrough step displayed nicely below the completion banner
        const lastStep = lesson.steps[lesson.steps.length - 1];
        const fb = buildWalkthroughFretboard(lastStep);
        Fretboard.render(document.getElementById('learn-fretboard'), {
          useFlats: false,
          notes: fb.notes,
          boxOverlays: fb.boxOverlays,
          chordGripCells: fb.chordGripCells,
          triadShape: fb.triadShape,
          pathSteps: fb.pathSteps,
          activePathIdx: fb.activePathIdx,
          activeNote: fb.activeNote,
          onFretClick: function (sIdx, fret) {
            Audio.playNote(Theory.getMidiAt(sIdx, fret));
          }
        });
        captionEl.textContent = 'Tap any dot to play around with the pattern, or jump to the next lesson.';
        renderChordPreview(null, fb);
        return;
      }

      stageCard.classList.remove('is-hidden');
      completeCard.classList.add('is-hidden');

      if (phase === 'walkthrough') {
        if (stepIdx >= lesson.steps.length) stepIdx = 0;
        const step = lesson.steps[stepIdx];

        phaseBadge.textContent = 'Walkthrough';
        phaseBadge.className = 'phase-badge is-walkthrough';
        counterEl.textContent = 'Step ' + (stepIdx + 1) + ' of ' + lesson.steps.length;

        dotsEl.innerHTML = '';
        lesson.steps.forEach(function (_, idx) {
          const d = document.createElement('span');
          d.className = 'learn-dot' + (idx === stepIdx ? ' is-current' : (idx < stepIdx ? ' is-solved' : ''));
          dotsEl.appendChild(d);
        });

        headingEl.textContent = step.heading;
        headingEl.classList.remove('is-practice');
        noteEl.textContent = step.note;

        tryText.textContent = step.tryOnGuitar || '';
        tryBox.classList.toggle('is-hidden', !step.tryOnGuitar);
        fbEl.classList.add('is-hidden');

        demoBtn.classList.remove('is-hidden');
        demoBtn.textContent = isPlayingDemo ? 'Stop Demo' : 'Watch & Hear';
        const hasLongSeq = Boolean(step.sequence && step.sequence.length >= 4);
        speedWrap.classList.toggle('is-hidden', !hasLongSeq);
        hintBtn.classList.add('is-hidden');

        modeSwitchBtn.textContent = 'Skip to Practice (' + lesson.practice.length + ' reps) →';
        backBtn.disabled = stepIdx === 0;
        nextBtn.disabled = false;
        nextBtn.textContent = stepIdx === lesson.steps.length - 1
          ? 'Start Practice (' + lesson.practice.length + ' reps) →'
          : 'Next Step →';

        const fb = buildWalkthroughFretboard(step);
        Fretboard.render(document.getElementById('learn-fretboard'), {
          useFlats: false,
          notes: fb.notes,
          boxOverlays: fb.boxOverlays,
          chordGripCells: fb.chordGripCells,
          triadShape: fb.triadShape,
          pathSteps: fb.pathSteps,
          activePathIdx: fb.activePathIdx,
          activeNote: fb.activeNote,
          onFretClick: function (sIdx, fret) {
            Audio.playNote(Theory.getMidiAt(sIdx, fret));
          }
        });
        captionEl.innerHTML = 'Tap any dot to hear it, or press <strong>Watch &amp; Hear</strong> to see this step animated.';
        renderChordPreview(step, fb);
      } else {
        // phase === 'practice'
        if (repIdx >= lesson.practice.length) repIdx = 0;
        const rep = lesson.practice[repIdx];

        phaseBadge.textContent = 'Your Turn';
        phaseBadge.className = 'phase-badge is-practice';
        counterEl.textContent = 'Rep ' + (repIdx + 1) + ' of ' + lesson.practice.length;

        dotsEl.innerHTML = '';
        lesson.practice.forEach(function (_, idx) {
          const d = document.createElement('span');
          let cls = 'learn-dot is-practice';
          if (idx < repIdx || (idx === repIdx && repSolved)) cls += ' is-solved';
          else if (idx === repIdx) cls += ' is-current';
          d.className = cls;
          dotsEl.appendChild(d);
        });

        headingEl.textContent = rep.heading;
        headingEl.classList.add('is-practice');
        noteEl.textContent = rep.prompt;
        tryBox.classList.add('is-hidden');

        if (feedback) {
          fbEl.textContent = feedback.text;
          fbEl.className = 'learn-feedback is-' + feedback.kind;
        } else {
          fbEl.classList.add('is-hidden');
        }

        demoBtn.classList.remove('is-hidden');
        demoBtn.textContent = isPlayingDemo
          ? 'Stop'
          : (rep.type === 'traceRun' ? 'Hear Run' : (rep.type === 'buildShape' ? 'Hear Chord' : 'Hear Anchor'));
        speedWrap.classList.toggle('is-hidden', rep.type !== 'traceRun');
        hintBtn.classList.toggle('is-hidden', repSolved);
        modeSwitchBtn.textContent = '← Review Walkthrough';

        backBtn.disabled = false;
        nextBtn.disabled = !repSolved;
        nextBtn.textContent = repIdx === lesson.practice.length - 1 ? 'Finish Lesson ✓' : 'Next Rep →';

        const pfb = buildPracticeFretboard(rep);
        Fretboard.render(document.getElementById('learn-fretboard'), {
          useFlats: false,
          boxOverlays: pfb.boxOverlays,
          ghostCells: pfb.ghostCells,
          drillMarkers: pfb.drillMarkers,
          highlightString: pfb.highlightString,
          pathSteps: pfb.pathSteps,
          activePathIdx: pfb.activePathIdx,
          activeNote: pfb.activeNote,
          onFretClick: handlePracticeFretClick
        });

        captionEl.textContent = rep.type === 'traceRun'
          ? 'Tap each note of the run in order on the fretboard. Need a hand? Tap Show Hint.'
          : 'Tap directly on the fretboard to answer. Wrong frets play the note and give you a hint.';
        renderChordPreview(null, pfb);
      }
    }

    function bindNav() {
      document.getElementById('learn-demo-btn').addEventListener('click', playCurrentDemo);

      document.getElementById('learn-speed-select').addEventListener('change', function (e) {
        speedMs = Number(e.target.value) || 480;
      });

      document.getElementById('learn-hint-btn').addEventListener('click', function () {
        if (phase !== 'practice' || repSolved) return;
        const rep = getCurrentLesson().practice[repIdx];
        showHintPulse = true;
        feedback = { kind: 'hint', text: 'Hint: ' + rep.hint };
        render();
      });

      document.getElementById('learn-mode-switch-btn').addEventListener('click', function () {
        stopDemo();
        if (phase === 'walkthrough') {
          phase = 'practice';
          repIdx = 0;
          resetRepState();
        } else {
          phase = 'walkthrough';
          stepIdx = 0;
          resetRepState();
        }
        render();
      });

      document.getElementById('learn-back-btn').addEventListener('click', function () {
        stopDemo();
        if (phase === 'walkthrough') {
          if (stepIdx > 0) stepIdx--;
        } else if (phase === 'practice') {
          if (repIdx > 0) {
            repIdx--;
            resetRepState();
          } else {
            phase = 'walkthrough';
            stepIdx = getCurrentLesson().steps.length - 1;
            resetRepState();
          }
        }
        render();
      });

      document.getElementById('learn-next-btn').addEventListener('click', function () {
        const lesson = getCurrentLesson();
        stopDemo();
        if (phase === 'walkthrough') {
          if (stepIdx < lesson.steps.length - 1) {
            stepIdx++;
          } else {
            phase = 'practice';
            repIdx = 0;
            resetRepState();
          }
        } else if (phase === 'practice' && repSolved) {
          if (repIdx < lesson.practice.length - 1) {
            repIdx++;
            resetRepState();
          } else {
            progress[lesson.id] = true;
            saveProgress(progress);
            phase = 'complete';
          }
        }
        render();
      });

      document.getElementById('learn-replay-practice-btn').addEventListener('click', function () {
        phase = 'practice';
        repIdx = 0;
        resetRepState();
        render();
      });

      document.getElementById('learn-next-lesson-btn').addEventListener('click', function () {
        if (lessonIdx < LESSONS.length - 1) {
          lessonIdx++;
          phase = 'walkthrough';
          stepIdx = 0;
          repIdx = 0;
          resetRepState();
          render();
        }
      });

      document.getElementById('learn-hear-btn').addEventListener('click', playCurrentDemo);
    }

    return {
      render: render,
      bindNav: bindNav,
      stop: stopDemo
    };
  }

  GuitarApp.Learn = {
    LESSONS: LESSONS,
    createLearnController: createLearnController
  };
})(window);
