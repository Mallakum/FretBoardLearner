(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});

  const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const NOTES_FLAT  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11];
  const FLAT_KEYS = new Set([5, 10, 3, 8, 1]); // F, Bb, Eb, Ab, Db

  // Strings ordered top-to-bottom visually: index 0 = high e (String 1), index 5 = low E (String 6)
  const STRINGS = [
    { index: 0, num: 1, name: 'e', midi: 64, pc: 4 },
    { index: 1, num: 2, name: 'B', midi: 59, pc: 11 },
    { index: 2, num: 3, name: 'G', midi: 55, pc: 7 },
    { index: 3, num: 4, name: 'D', midi: 50, pc: 2 },
    { index: 4, num: 5, name: 'A', midi: 45, pc: 9 },
    { index: 5, num: 6, name: 'E', midi: 40, pc: 4 }
  ];

  const FRET_COUNT = 15;
  const INLAY_FRETS = [3, 5, 7, 9, 12, 15];

  const INTERVAL_LABELS = {
    0: 'R',
    1: 'b2',
    2: '2',
    3: 'b3',
    4: '3',
    5: '4',
    6: 'b5',
    7: '5',
    8: 'b6',
    9: '6',
    10: 'b7',
    11: '7'
  };

  const CHORD_INTERVAL_LABELS = {
    0: 'R',
    1: 'b9',
    2: '9',
    3: 'b3',
    4: '3',
    5: '11',
    6: 'b5',
    7: '5',
    8: '#5',
    9: '13',
    10: 'b7',
    11: '7'
  };

  const INTERVAL_ROLES = {
    0: 'root',
    1: 'ext',
    2: 'ext',
    3: '3rd',
    4: '3rd',
    5: 'ext',
    6: 'blue',
    7: '5th',
    8: 'ext',
    9: 'ext',
    10: '7th',
    11: '7th'
  };

  // Plain data scale library — adding a scale is one entry
  const SCALES = {
    minorPentatonic: {
      name: 'Minor Pentatonic',
      group: 'blues',
      intervals: [0, 3, 5, 7, 10],
      hasBoxes: true,
      pentatonicType: 'minor',
      basic: true,
      summary: 'The core blues and rock soloing box — works over minor chords and dominant 7 blues.',
      why: 'Five notes with no half-steps, so almost any note sounds safe. Over a dominant 7 chord, the b3 creates classic blues tension against the chord\'s major 3rd.'
    },
    minorBlues: {
      name: 'Minor Blues',
      group: 'blues',
      intervals: [0, 3, 5, 6, 7, 10],
      hasBoxes: true,
      pentatonicType: 'minor',
      basic: true,
      summary: 'Minor pentatonic plus the b5 blue note for gritty bends and passing licks.',
      why: 'The b5 (blue note) sits right between the 4 and 5. Treat it as a passing tone or bend into it rather than resting on it.'
    },
    majorPentatonic: {
      name: 'Major Pentatonic',
      group: 'blues',
      intervals: [0, 2, 4, 7, 9],
      hasBoxes: true,
      pentatonicType: 'major',
      basic: true,
      summary: 'Bright, sweet blues and country sound — BB King and Allman Brothers staple.',
      why: 'Contains the major 3rd and 6th, which hug the I chord cleanly. Try switching to minor pentatonic when the IV7 chord hits.'
    },
    majorBlues: {
      name: 'Major Blues',
      group: 'blues',
      intervals: [0, 2, 3, 4, 7, 9],
      hasBoxes: true,
      pentatonicType: 'major',
      basic: true,
      summary: 'Major pentatonic plus the b3 for sliding from minor grit into sweet major 3rd.',
      why: 'Hammering or sliding from b3 straight into 3 is one of the most recognizable electric blues moves.'
    },
    mixedBlues: {
      name: 'Mixed Minor/Major Blues',
      group: 'blues',
      intervals: [0, 2, 3, 4, 5, 6, 7, 9, 10],
      hasBoxes: true,
      pentatonicType: 'minor',
      basic: false,
      summary: 'Combines minor and major blues — the full SRV and Clapton blues vocabulary.',
      why: 'Gives you both the gritty b3/b5 and the sweet 3/6 in one map so you can lean major on the I7 and minor on the IV7.'
    },
    major: {
      name: 'Major (Ionian)',
      group: 'majorMinor',
      intervals: [0, 2, 4, 5, 7, 9, 11],
      hasBoxes: false,
      basic: true,
      summary: 'The standard major scale — bright, resolved, and the reference for all chord formulas.',
      why: 'Every chord and mode formula is measured against the major scale (1 2 3 4 5 6 7).'
    },
    naturalMinor: {
      name: 'Natural Minor (Aeolian)',
      group: 'majorMinor',
      intervals: [0, 2, 3, 5, 7, 8, 10],
      hasBoxes: false,
      basic: true,
      summary: 'Minor pentatonic plus the 2 and b6 — darker rock and minor blues feel.',
      why: 'Adds two extra color notes (2 and b6) around the minor pentatonic skeleton you already know.'
    },
    harmonicMinor: {
      name: 'Harmonic Minor',
      group: 'majorMinor',
      intervals: [0, 2, 3, 5, 7, 8, 11],
      hasBoxes: false,
      basic: false,
      summary: 'Natural minor with a raised major 7 — dramatic pull over V7 turnarounds in minor.',
      why: 'The raised 7th creates a strong half-step pull back to the root, especially over the V7 chord in minor blues.'
    },
    melodicMinor: {
      name: 'Melodic Minor',
      group: 'majorMinor',
      intervals: [0, 2, 3, 5, 7, 9, 11],
      hasBoxes: false,
      basic: false,
      summary: 'Minor 3rd with a bright major top half (6 and 7) — jazzy minor flavor.',
      why: 'Keeps the minor 3rd while smoothing out the upper half of the scale with a natural 6 and major 7.'
    },
    ionian: {
      name: 'Ionian (Mode 1)',
      group: 'modes',
      intervals: [0, 2, 4, 5, 7, 9, 11],
      hasBoxes: false,
      basic: false,
      summary: 'Same notes as the major scale — bright and resolved over major and maj7 chords.',
      why: 'First mode of the major scale; all natural intervals (R 2 3 4 5 6 7).'
    },
    dorian: {
      name: 'Dorian (Mode 2)',
      group: 'modes',
      intervals: [0, 2, 3, 5, 7, 9, 10],
      hasBoxes: false,
      basic: true,
      summary: 'Minor pentatonic plus 2 and a sweet natural 6 — Santana, Gilmour, funky minor blues.',
      why: 'That natural 6th lifts minor playing out of pure sadness and fits minor 7 and IV7 changes smoothly.'
    },
    phrygian: {
      name: 'Phrygian (Mode 3)',
      group: 'modes',
      intervals: [0, 1, 3, 5, 7, 8, 10],
      hasBoxes: false,
      basic: false,
      summary: 'Minor scale with a b2 — dark, tense Spanish and metal color.',
      why: 'The half-step between R and b2 gives Phrygian its unmistakable tension.'
    },
    lydian: {
      name: 'Lydian (Mode 4)',
      group: 'modes',
      intervals: [0, 2, 4, 6, 7, 9, 11],
      hasBoxes: false,
      basic: false,
      summary: 'Major scale with a #4 — dreamy, floating sound over major and maj7 chords.',
      why: 'Raising the 4th removes the clash against the major 3rd, creating an open, lifted feel.'
    },
    mixolydian: {
      name: 'Mixolydian (Mode 5)',
      group: 'modes',
      intervals: [0, 2, 4, 5, 7, 9, 10],
      hasBoxes: false,
      basic: true,
      summary: 'Dominant 7 scale — major pentatonic plus 4 and b7, classic blues-rock and jam sound.',
      why: 'Contains every note of a dominant 7, 9, and 13 chord (R, 3, 5, b7, 9, 13), making it the natural full scale over blues rhythm.'
    },
    aeolian: {
      name: 'Aeolian (Mode 6)',
      group: 'modes',
      intervals: [0, 2, 3, 5, 7, 8, 10],
      hasBoxes: false,
      basic: false,
      summary: 'Same notes as natural minor — moody rock and minor ballads.',
      why: 'Sixth mode of the major scale, featuring b3, b6, and b7.'
    },
    locrian: {
      name: 'Locrian (Mode 7)',
      group: 'modes',
      intervals: [0, 1, 3, 5, 6, 8, 10],
      hasBoxes: false,
      basic: false,
      summary: 'Half-diminished scale (b2, b5) — fits m7b5 chords.',
      why: 'Built around a diminished 5th, so it lacks a stable perfect 5th and pulls strongly to resolve.'
    }
  };

  const SCALE_GROUPS = [
    { key: 'blues', label: 'Blues & Pentatonic' },
    { key: 'majorMinor', label: 'Major & Minor' },
    { key: 'modes', label: 'Modes' }
  ];

  // Plain data chord library
  const CHORDS = {
    major: {
      name: 'Major',
      symbol: '',
      intervals: [0, 4, 7],
      recipe: 'Root + Major 3rd + Perfect 5th (bright, stable triad)',
      triad: true,
      extended: false
    },
    minor: {
      name: 'Minor',
      symbol: 'm',
      intervals: [0, 3, 7],
      recipe: 'Root + Minor 3rd (b3) + Perfect 5th (darker triad)',
      triad: true,
      extended: false
    },
    dim: {
      name: 'Diminished',
      symbol: 'dim',
      intervals: [0, 3, 6],
      recipe: 'Minor triad with a lowered 5th (b5) — tense passing chord',
      triad: true,
      extended: false
    },
    aug: {
      name: 'Augmented',
      symbol: 'aug',
      intervals: [0, 4, 8],
      recipe: 'Major triad with a raised 5th (#5) — floating tension',
      triad: true,
      extended: false
    },
    dom7: {
      name: 'Dominant 7',
      symbol: '7',
      intervals: [0, 4, 7, 10],
      recipe: 'Major triad + flat 7th (b7) — the core blues chord',
      triad: false,
      extended: false
    },
    min7: {
      name: 'Minor 7',
      symbol: 'm7',
      intervals: [0, 3, 7, 10],
      recipe: 'Minor triad + flat 7th (b7) — smooth minor blues & rock chord',
      triad: false,
      extended: false
    },
    maj7: {
      name: 'Major 7',
      symbol: 'maj7',
      intervals: [0, 4, 7, 11],
      recipe: 'Major triad + natural 7th — warm, dreamy major sound',
      triad: false,
      extended: false
    },
    m7b5: {
      name: 'Half-Dim (m7b5)',
      symbol: 'm7b5',
      intervals: [0, 3, 6, 10],
      recipe: 'Diminished triad + flat 7th (b7)',
      triad: false,
      extended: false
    },
    dom9: {
      name: 'Dominant 9',
      symbol: '9',
      intervals: [0, 4, 7, 10, 2],
      recipe: 'Dominant 7 + natural 9th (same note as the 2nd) — funky blues extension',
      triad: false,
      extended: true
    },
    dom13: {
      name: 'Dominant 13',
      symbol: '13',
      intervals: [0, 4, 7, 10, 9],
      recipe: 'Dominant 7 + 13th (same note as the 6th) — classic T-Bone & BB King blues color',
      triad: false,
      extended: true
    },
    dom7sharp9: {
      name: '7#9 (Hendrix)',
      symbol: '7#9',
      intervals: [0, 4, 7, 10, 3],
      recipe: 'Dominant 7 + #9 (sounds like b3 on top of major 3rd) — Purple Haze grit',
      triad: false,
      extended: true,
      customLabels: { 3: '#9' },
      customRoles: { 3: 'ext' }
    },
    min9: {
      name: 'Minor 9',
      symbol: 'm9',
      intervals: [0, 3, 7, 10, 2],
      recipe: 'Minor 7 + natural 9th — lush, soulful minor blues',
      triad: false,
      extended: true
    },
    six: {
      name: 'Major 6',
      symbol: '6',
      intervals: [0, 4, 7, 9],
      recipe: 'Major triad + natural 6th — sweet vintage blues & swing',
      triad: false,
      extended: true,
      customLabels: { 9: '6' }
    },
    add9: {
      name: 'Add 9',
      symbol: 'add9',
      intervals: [0, 4, 7, 2],
      recipe: 'Major triad + 9th (no 7th) — open, ringing rock chord',
      triad: false,
      extended: true
    }
  };

  const INTERVAL_FULL_NAMES = {
    R: 'Root',
    b2: 'Minor 2nd',
    '2': 'Major 2nd',
    b9: 'Flat 9th',
    '9': 'Major 9th',
    '#9': 'Sharp 9th',
    b3: 'Minor 3rd',
    '3': 'Major 3rd',
    '4': 'Perfect 4th',
    '11': '11th',
    b5: 'Flat 5th',
    '5': 'Perfect 5th',
    '#5': 'Sharp 5th',
    b6: 'Minor 6th',
    '6': 'Major 6th',
    '13': '13th',
    b7: 'Flat 7th',
    '7': 'Major 7th'
  };

  // Classic open-position chord shapes: frets ordered Low E (str 6) -> High e (str 1), null = muted (x)
  const OPEN_CHORD_SHAPES = {
    // Major
    '0:major':  [null, 3, 2, 0, 1, 0], // C
    '2:major':  [null, null, 0, 2, 3, 2], // D
    '4:major':  [0, 2, 2, 1, 0, 0], // E
    '7:major':  [3, 2, 0, 0, 0, 3], // G
    '9:major':  [null, 0, 2, 2, 2, 0], // A
    // Minor
    '2:minor':  [null, null, 0, 2, 3, 1], // Dm
    '4:minor':  [0, 2, 2, 0, 0, 0], // Em
    '9:minor':  [null, 0, 2, 2, 1, 0], // Am
    // Dominant 7
    '0:dom7':   [null, 3, 2, 3, 1, 0], // C7
    '2:dom7':   [null, null, 0, 2, 1, 2], // D7
    '4:dom7':   [0, 2, 0, 1, 0, 0], // E7
    '7:dom7':   [3, 2, 0, 0, 0, 1], // G7
    '9:dom7':   [null, 0, 2, 0, 2, 0], // A7
    '11:dom7':  [null, 2, 1, 2, 0, 2], // B7
    // Minor 7
    '2:min7':   [null, null, 0, 2, 1, 1], // Dm7
    '4:min7':   [0, 2, 0, 0, 0, 0], // Em7
    '9:min7':   [null, 0, 2, 0, 1, 0], // Am7
    // Major 7
    '0:maj7':   [null, 3, 2, 0, 0, 0], // Cmaj7
    '2:maj7':   [null, null, 0, 2, 2, 2], // Dmaj7
    '4:maj7':   [0, 2, 1, 1, 0, 0], // Emaj7
    '7:maj7':   [3, 2, 0, 0, 0, 2], // Gmaj7
    '9:maj7':   [null, 0, 2, 1, 2, 0], // Amaj7
    // Blues extensions (open)
    '4:dom9':   [0, 2, 0, 1, 0, 2], // E9
    '9:six':    [null, 0, 2, 2, 2, 2], // A6
    '4:six':    [0, 2, 2, 1, 2, 0], // E6
    '0:add9':   [null, 3, 2, 0, 3, 0], // Cadd9
    '7:add9':   [3, 2, 0, 2, 0, 3]  // Gadd9
  };

  // Movable guitar chord shapes: offsets relative to root fret on Low E (str 6) or A (str 5)
  // Ordered Low E (str 6) -> High e (str 1)
  const MOVABLE_SHAPES_S6 = {
    major:      { name: 'E-shape barre', offsets: [0, 2, 2, 1, 0, 0] },
    minor:      { name: 'Em-shape barre', offsets: [0, 2, 2, 0, 0, 0] },
    dim:        { name: '6th-str dim', offsets: [0, 1, 2, 0, null, null] },
    aug:        { name: '6th-str aug', offsets: [0, null, 2, 1, 1, null] },
    dom7:       { name: 'E7-shape barre', offsets: [0, 2, 0, 1, 0, 0] },
    min7:       { name: 'Em7-shape barre', offsets: [0, 2, 0, 0, 0, 0] },
    maj7:       { name: '6th-str maj7', offsets: [0, null, 1, 1, 0, null] },
    m7b5:       { name: '6th-str m7b5', offsets: [0, null, 0, 0, -1, null] },
    dom9:       { name: '6th-str 9th', offsets: [0, -1, 0, -1, 0, null] },
    dom13:      { name: '6th-str 13th', offsets: [0, null, 0, 1, 2, null] },
    dom7sharp9: { name: '6th-str 7#9', offsets: [0, -1, 0, 0, null, null] },
    min9:       { name: '6th-str m9', offsets: [0, 2, 0, 0, 0, 2] },
    six:        { name: '6th-str 6th', offsets: [0, null, -1, 1, 0, null] },
    add9:       { name: '6th-str add9', offsets: [0, null, 2, 1, 0, 2] }
  };

  const MOVABLE_SHAPES_S5 = {
    major:      { name: 'A-shape barre', offsets: [null, 0, 2, 2, 2, 0] },
    minor:      { name: 'Am-shape barre', offsets: [null, 0, 2, 2, 1, 0] },
    dim:        { name: '5th-str dim', offsets: [null, 0, 1, 2, 1, null] },
    aug:        { name: '5th-str aug', offsets: [null, 0, 3, 2, 2, null] },
    dom7:       { name: 'A7-shape barre', offsets: [null, 0, 2, 0, 2, 0] },
    min7:       { name: 'Am7-shape barre', offsets: [null, 0, 2, 0, 1, 0] },
    maj7:       { name: 'Amaj7-shape', offsets: [null, 0, 2, 1, 2, 0] },
    m7b5:       { name: '5th-str m7b5', offsets: [null, 0, 1, 0, 1, null] },
    dom9:       { name: '5th-str 9th (funk)', offsets: [null, 0, -1, 0, 0, 0] },
    dom13:      { name: '5th-str 13th', offsets: [null, 0, 2, 0, 2, 2] },
    dom7sharp9: { name: 'Hendrix 7#9', offsets: [null, 0, -1, 0, 1, null] },
    min9:       { name: '5th-str m9', offsets: [null, 0, -2, 0, 0, null] },
    six:        { name: 'A6-shape', offsets: [null, 0, 2, 2, 2, 2] },
    add9:       { name: '5th-str add9', offsets: [null, 0, -1, 2, 0, null] }
  };

  // Minor Pentatonic 5 box templates relative to minor root fret on Low E string.
  // Ordered by string index 0..5 (high e to low E).
  const MINOR_BOX_TEMPLATES = {
    1: [
      [0, 3], // string 1 (e)
      [0, 3], // string 2 (B)
      [0, 2], // string 3 (G)
      [0, 2], // string 4 (D)
      [0, 2], // string 5 (A)
      [0, 3]  // string 6 (E)
    ],
    2: [
      [3, 5],
      [3, 5],
      [2, 4],
      [2, 5],
      [2, 5],
      [3, 5]
    ],
    3: [
      [5, 7],
      [5, 8],
      [4, 7],
      [5, 7],
      [5, 7],
      [5, 7]
    ],
    4: [
      [7, 10],
      [8, 10],
      [7, 9],
      [7, 9],
      [7, 10],
      [7, 10]
    ],
    5: [
      [10, 12],
      [10, 12],
      [9, 12],
      [9, 12],
      [10, 12],
      [10, 12]
    ]
  };

  // 12-bar blues forms
  const PROGRESSIONS = {
    standard: {
      name: 'Standard 12-Bar',
      bars: [
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'V',  offset: 7, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'V',  offset: 7, minor: false }
      ]
    },
    quickChange: {
      name: 'Quick-Change 12-Bar',
      bars: [
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'V',  offset: 7, minor: false },
        { degree: 'IV', offset: 5, minor: false },
        { degree: 'I',  offset: 0, minor: false },
        { degree: 'V',  offset: 7, minor: false }
      ]
    },
    minorBlues: {
      name: 'Minor 12-Bar Blues',
      bars: [
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'iv', offset: 5, minor: true },
        { degree: 'iv', offset: 5, minor: true },
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'v',  offset: 7, minor: true },
        { degree: 'iv', offset: 5, minor: true },
        { degree: 'i',  offset: 0, minor: true },
        { degree: 'V',  offset: 7, minor: false }
      ]
    }
  };

  function mod12(n) {
    return ((n % 12) + 12) % 12;
  }

  function noteName(pc, useFlats) {
    const idx = mod12(pc);
    return useFlats ? NOTES_FLAT[idx] : NOTES_SHARP[idx];
  }

  function shouldUseFlatsForKey(keyPc, userPref) {
    if (userPref === 'flats') return true;
    if (userPref === 'sharps') return false;
    return FLAT_KEYS.has(mod12(keyPc));
  }

  function getMidiAt(stringIdx, fret) {
    return STRINGS[stringIdx].midi + fret;
  }

  function getPcAt(stringIdx, fret) {
    return mod12(STRINGS[stringIdx].pc + fret);
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function getIntervalLabel(semitones, chordDef) {
    const st = mod12(semitones);
    if (chordDef && chordDef.customLabels && chordDef.customLabels[st]) {
      return chordDef.customLabels[st];
    }
    return chordDef ? (CHORD_INTERVAL_LABELS[st] || INTERVAL_LABELS[st]) : INTERVAL_LABELS[st];
  }

  function getIntervalRole(semitones, chordDef) {
    const st = mod12(semitones);
    if (chordDef && chordDef.customRoles && chordDef.customRoles[st]) {
      return chordDef.customRoles[st];
    }
    if (chordDef && chordDef.symbol === 'aug' && st === 8) return '5th';
    return INTERVAL_ROLES[st] || 'ext';
  }

  function getScalePcs(rootPc, scaleKey) {
    const scale = SCALES[scaleKey] || SCALES.minorPentatonic;
    return scale.intervals.map(function (iv) {
      return mod12(rootPc + iv);
    });
  }

  function getChordPcs(rootPc, chordKey) {
    const chord = CHORDS[chordKey] || CHORDS.dom7;
    return chord.intervals.map(function (iv) {
      return mod12(rootPc + iv);
    });
  }

  function formatChordName(rootPc, chordKey, useFlats) {
    const chord = CHORDS[chordKey] || CHORDS.major;
    return noteName(rootPc, useFlats) + chord.symbol;
  }

  // Return positions for a single pentatonic/blues box (1..5) in [0..FRET_COUNT].
  // Also handles Major Pentatonic/Blues by mapping Box 1 to the shape starting on Major Root on Low E.
  function getPentatonicBoxCells(rootPc, scaleKey, boxNum) {
    const scale = SCALES[scaleKey];
    if (!scale || !scale.hasBoxes) return [];

    const isMajorPent = scale.pentatonicType === 'major';
    const minorRootPc = isMajorPent ? mod12(rootPc + 9) : mod12(rootPc);
    // For Major Pentatonic, Box 1 starts on the major root on string 6, which is relative minor's Box 2.
    const templateNum = isMajorPent ? ((boxNum % 5) + 1) : boxNum;
    const template = MINOR_BOX_TEMPLATES[templateNum];
    const baseRootFret = mod12(minorRootPc - 4); // relative to Low E (pc=4)

    const scaleSet = new Set(getScalePcs(rootPc, scaleKey));
    const results = [];
    const seen = new Set();

    // Check octave shifts (-12, 0, +12) so boxes fit cleanly within 0..15
    [-12, 0, 12].forEach(function (shift) {
      let minFret = Infinity;
      let maxFret = -Infinity;
      const boxFretsPerString = template.map(function (pair) {
        const a = pair[0] + baseRootFret + shift;
        const b = pair[1] + baseRootFret + shift;
        if (a < minFret) minFret = a;
        if (b > maxFret) maxFret = b;
        return [a, b];
      });

      // Keep placement if it sits inside the visible neck [0..FRET_COUNT]
      if (minFret >= 0 && maxFret <= FRET_COUNT) {
        boxFretsPerString.forEach(function (pair, sIdx) {
          // Include the pentatonic pair plus any extra blue/passing notes of the selected scale inside the box window
          const low = Math.max(0, pair[0]);
          const high = Math.min(FRET_COUNT, Math.max(pair[1], maxFret));
          for (let f = low; f <= high; f++) {
            const isCore = f === pair[0] || f === pair[1];
            const isInScaleWindow = f >= minFret && f <= maxFret && scaleSet.has(getPcAt(sIdx, f));
            if (isCore || isInScaleWindow) {
              const key = sIdx + ':' + f;
              if (!seen.has(key)) {
                seen.add(key);
                results.push({ stringIdx: sIdx, fret: f, box: boxNum });
              }
            }
          }
        });
      }
    });

    // Fallback: if a box straddles fret 15 slightly (rare, e.g. frets 13..16), include clipped shift that overlaps [0..15]
    if (results.length === 0) {
      [-12, 0, 12].forEach(function (shift) {
        const boxFretsPerString = template.map(function (pair) {
          return [pair[0] + baseRootFret + shift, pair[1] + baseRootFret + shift];
        });
        const anyInside = boxFretsPerString.some(function (pair) {
          return (pair[0] >= 0 && pair[0] <= FRET_COUNT) || (pair[1] >= 0 && pair[1] <= FRET_COUNT);
        });
        const allReasonable = boxFretsPerString.every(function (pair) {
          return pair[1] >= 0 && pair[0] <= FRET_COUNT;
        });
        if (anyInside && allReasonable) {
          boxFretsPerString.forEach(function (pair, sIdx) {
            for (let f = Math.max(0, pair[0]); f <= Math.min(FRET_COUNT, pair[1]); f++) {
              if (scaleSet.has(getPcAt(sIdx, f))) {
                const key = sIdx + ':' + f;
                if (!seen.has(key)) {
                  seen.add(key);
                  results.push({ stringIdx: sIdx, fret: f, box: boxNum });
                }
              }
            }
          });
        }
      });
    }

    return results;
  }

  // Return map of "stringIdx:fret" -> array of box numbers [1..5] containing that cell
  function getAllConnectedBoxMap(rootPc, scaleKey) {
    const map = {};
    for (let b = 1; b <= 5; b++) {
      const cells = getPentatonicBoxCells(rootPc, scaleKey, b);
      cells.forEach(function (c) {
        const k = c.stringIdx + ':' + c.fret;
        if (!map[k]) map[k] = [];
        if (map[k].indexOf(b) === -1) map[k].push(b);
      });
    }
    return map;
  }

  // Find all playable closed-position triad shapes on a 3-string set (0: 1-3, 1: 2-4, 2: 3-5, 3: 4-6)
  function getTriadShapes(rootPc, chordKey, stringSetIdx) {
    const baseTriadKey = CHORDS[chordKey] && CHORDS[chordKey].triad
      ? chordKey
      : (chordKey === 'min7' || chordKey === 'min9' ? 'minor'
        : chordKey === 'm7b5' ? 'dim' : 'major');
    const triad = CHORDS[baseTriadKey];
    const targetPcs = triad.intervals.map(function (iv) { return mod12(rootPc + iv); });
    const targetSet = new Set(targetPcs);

    // Three adjacent strings: sHigh (top), sMid, sLow (bottom)
    const sHigh = stringSetIdx;
    const sMid = stringSetIdx + 1;
    const sLow = stringSetIdx + 2;

    const candidatesOnString = function (sIdx) {
      const list = [];
      for (let f = 0; f <= FRET_COUNT; f++) {
        const pc = getPcAt(sIdx, f);
        if (targetSet.has(pc)) {
          list.push({ stringIdx: sIdx, fret: f, pc: pc, midi: getMidiAt(sIdx, f) });
        }
      }
      return list;
    };

    const lowList = candidatesOnString(sLow);
    const midList = candidatesOnString(sMid);
    const highList = candidatesOnString(sHigh);

    const shapes = [];
    lowList.forEach(function (nLow) {
      midList.forEach(function (nMid) {
        if (nMid.pc === nLow.pc || nMid.midi <= nLow.midi) return;
        highList.forEach(function (nHigh) {
          if (nHigh.pc === nLow.pc || nHigh.pc === nMid.pc) return;
          if (nHigh.midi <= nMid.midi) return;
          // Closed-position triad spans <= 10 semitones and <= 4 frets
          if (nHigh.midi - nLow.midi > 10) return;
          const minF = Math.min(nLow.fret, nMid.fret, nHigh.fret);
          const maxF = Math.max(nLow.fret, nMid.fret, nHigh.fret);
          if (maxF - minF > 4) return;

          const bassInterval = mod12(nLow.pc - rootPc);
          let inversion = 'Root pos';
          if (bassInterval === triad.intervals[1]) inversion = '1st inv';
          else if (bassInterval === triad.intervals[2]) inversion = '2nd inv';

          shapes.push({
            triadKey: baseTriadKey,
            inversion: inversion,
            minFret: minF,
            maxFret: maxF,
            avgFret: (nLow.fret + nMid.fret + nHigh.fret) / 3,
            notes: [nHigh, nMid, nLow]
          });
        });
      });
    });

    shapes.sort(function (a, b) { return a.avgFret - b.avgFret; });
    return shapes;
  }

  // Generate a pleasant playable guitar voicing (array of MIDI pitches) for strumming
  function getChordVoicingMidi(rootPc, chordKey) {
    const chord = CHORDS[chordKey] || CHORDS.dom7;
    // Place root around E2..D#3 (MIDI 40..51)
    let rootMidi = 40 + mod12(rootPc - 4);
    if (rootMidi < 43) rootMidi += 12; // keep voicings clear on small phone speakers (G2..F#3)

    const intervals = chord.intervals;
    const midis = [rootMidi];

    if (intervals.length === 3) {
      // Triad: R, 5, R+12, 3+12
      midis.push(rootMidi + intervals[2]);
      midis.push(rootMidi + 12);
      midis.push(rootMidi + 12 + intervals[1]);
    } else if (chordKey === 'dom9' || chordKey === 'min9') {
      // R, 3/b3, b7, 9
      midis.push(rootMidi + intervals[1]);
      midis.push(rootMidi + intervals[3]);
      midis.push(rootMidi + 12 + intervals[4]);
    } else if (chordKey === 'dom13') {
      // R, b7, 3+12, 13+12
      midis.push(rootMidi + 10);
      midis.push(rootMidi + 12 + 4);
      midis.push(rootMidi + 12 + 9);
    } else if (chordKey === 'dom7sharp9') {
      // Hendrix voicing: R, 3, b7, #9
      midis.push(rootMidi + 4);
      midis.push(rootMidi + 10);
      midis.push(rootMidi + 12 + 3);
    } else if (chordKey === 'add9') {
      midis.push(rootMidi + 7);
      midis.push(rootMidi + 12 + 2);
      midis.push(rootMidi + 12 + 4);
    } else {
      // Standard 4-note chord (7, m7, maj7, m7b5, 6): R, 5, 7th, 3rd+12
      midis.push(rootMidi + intervals[2]);
      midis.push(rootMidi + intervals[3]);
      midis.push(rootMidi + 12 + intervals[1]);
    }

    return midis.sort(function (a, b) { return a - b; });
  }

  // Analyze how a chord sits inside a scale
  function analyzeChordInScale(chordRootPc, chordKey, scaleRootPc, scaleKey, useFlats) {
    const chord = CHORDS[chordKey] || CHORDS.dom7;
    const scale = SCALES[scaleKey] || SCALES.minorPentatonic;
    const scaleSet = new Set(getScalePcs(scaleRootPc, scaleKey));

    const tones = chord.intervals.map(function (iv) {
      const pc = mod12(chordRootPc + iv);
      return {
        pc: pc,
        name: noteName(pc, useFlats),
        interval: getIntervalLabel(iv, chord),
        role: getIntervalRole(iv, chord),
        inScale: scaleSet.has(pc)
      };
    });

    const inScaleTones = tones.filter(function (t) { return t.inScale; });
    const missingTones = tones.filter(function (t) { return !t.inScale; });
    const chordLabel = formatChordName(chordRootPc, chordKey, useFlats);
    const scaleLabel = noteName(scaleRootPc, useFlats) + ' ' + scale.name;
    const noteList = tones.map(function (t) { return t.name; }).join(' ');

    let summary = chordLabel + ' = ' + noteList + '. ';
    let why = scale.why;

    if (missingTones.length === 0) {
      summary += 'All ' + tones.length + ' chord tones are inside ' + scaleLabel + '.';
      why = 'Every note of ' + chordLabel + ' lives inside ' + scaleLabel + ', so landing on any ringed note will sound locked in and intentional. ' + scale.why;
    } else {
      const missNames = missingTones.map(function (t) { return t.name; }).join(', ');
      // Highlight the classic blues b3 -> 3 bend when major 3rd is the missing note over minor pentatonic/blues
      const majorThirdMissing = missingTones.length === 1 &&
        missingTones[0].interval === '3' &&
        scaleSet.has(mod12(chordRootPc + 3));

      if (majorThirdMissing) {
        const b3Name = noteName(mod12(chordRootPc + 3), useFlats);
        summary += inScaleTones.length + ' of ' + tones.length + ' notes are in ' + scaleLabel + '. ' +
          missNames + ' is outside — bend ' + b3Name + ' toward it.';
        why = 'This clash between the scale\'s b3 (' + b3Name + ') and the chord\'s major 3rd (' + missNames + ') is the heart of electric blues. Give ' + b3Name + ' a slight quarter-tone curl or bend up to ' + missNames + ' when landing on ' + chordLabel + '.';
      } else {
        summary += inScaleTones.length + ' of ' + tones.length + ' notes are in ' + scaleLabel + '. Outside: ' + missNames + '.';
        why = 'Ringed notes that overlap the scale are safe targets. The outside note(s) (' + missNames + ') sit outside ' + scaleLabel + ' — you can borrow them as color notes to highlight the chord change.';
      }
    }

    return {
      chordLabel: chordLabel,
      scaleLabel: scaleLabel,
      tones: tones,
      inScaleCount: inScaleTones.length,
      totalCount: tones.length,
      missingTones: missingTones,
      summary: summary,
      why: why
    };
  }

  // Ranked scales that fit a given chord
  function getScalesForChord(chordRootPc, chordKey, includeAllScales) {
    const chord = CHORDS[chordKey] || CHORDS.dom7;
    const chordPcs = getChordPcs(chordRootPc, chordKey);
    const results = [];

    Object.keys(SCALES).forEach(function (scaleKey) {
      const scale = SCALES[scaleKey];
      if (!includeAllScales && !scale.basic) return;
      // Avoid duplicating identical modes when basic
      if (scaleKey === 'ionian' || scaleKey === 'aeolian') {
        if (!includeAllScales) return;
      }

      const scaleSet = new Set(getScalePcs(chordRootPc, scaleKey));
      let matches = 0;
      chordPcs.forEach(function (pc) {
        if (scaleSet.has(pc)) matches++;
      });

      const allMatch = matches === chordPcs.length;
      const isBluesDominant = (chordKey === 'dom7' || chordKey === 'dom9' || chordKey === 'dom13' || chordKey === 'dom7sharp9') &&
        (scaleKey === 'minorPentatonic' || scaleKey === 'minorBlues' || scaleKey === 'mixedBlues');

      if (!allMatch && !isBluesDominant && matches < Math.min(3, chordPcs.length)) {
        return;
      }

      let score = matches * 20;
      if (allMatch) score += 40;
      if (scale.group === 'blues') score += 12;

      // Curated practical boosts for guitarists
      if (chordKey === 'dom7' || chordKey === 'dom9' || chordKey === 'dom13') {
        if (scaleKey === 'mixolydian') score += 30;
        if (scaleKey === 'minorPentatonic') score += 28;
        if (scaleKey === 'minorBlues') score += 27;
        if (scaleKey === 'majorPentatonic') score += 24;
        if (scaleKey === 'majorBlues') score += 23;
        if (scaleKey === 'mixedBlues') score += 22;
      } else if (chordKey === 'dom7sharp9') {
        if (scaleKey === 'minorPentatonic' || scaleKey === 'minorBlues') score += 35;
        if (scaleKey === 'mixedBlues') score += 30;
      } else if (chordKey === 'minor' || chordKey === 'min7' || chordKey === 'min9') {
        if (scaleKey === 'minorPentatonic') score += 32;
        if (scaleKey === 'minorBlues') score += 26;
        if (scaleKey === 'dorian') score += 24;
        if (scaleKey === 'naturalMinor') score += 22;
      } else if (chordKey === 'major' || chordKey === 'maj7' || chordKey === 'six' || chordKey === 'add9') {
        if (scaleKey === 'majorPentatonic') score += 30;
        if (scaleKey === 'major') score += 28;
        if (scaleKey === 'majorBlues') score += 22;
        if (scaleKey === 'lydian') score += 15;
      } else if (chordKey === 'dim' || chordKey === 'm7b5') {
        if (scaleKey === 'locrian') score += 35;
      }

      let matchLabel = allMatch ? 'All tones' : (matches + '/' + chordPcs.length + ' tones');
      if (isBluesDominant && !allMatch) matchLabel = 'Blues tension';

      results.push({
        scaleKey: scaleKey,
        name: scale.name,
        matchLabel: matchLabel,
        soundsLike: scale.summary,
        inCount: matches,
        totalCount: chordPcs.length,
        score: score
      });
    });

    results.sort(function (a, b) { return b.score - a.score; });
    return results.slice(0, includeAllScales ? 8 : 5);
  }

  // Build diatonic chords of a scale (triads or 7ths)
  function getDiatonicChords(scaleRootPc, scaleKey, size, useFlats) {
    const scale = SCALES[scaleKey] || SCALES.major;
    const ivs = scale.intervals;

    // Pentatonic and blues scales aren't 7-note tertian scales — show practical blues I-IV-V chords + short note
    if (ivs.length !== 7) {
      const isMinorFeel = scale.pentatonicType === 'minor';
      const chordQuality = size === 'seventh'
        ? (isMinorFeel ? 'dom7' : 'dom7')
        : (isMinorFeel ? 'minor' : 'major');

      const degrees = isMinorFeel && size === 'triad'
        ? [
            { roman: 'i',   offset: 0,  chordKey: 'minor' },
            { roman: 'iv',  offset: 5,  chordKey: 'minor' },
            { roman: 'v',   offset: 7,  chordKey: 'minor' },
            { roman: 'bIII', offset: 3, chordKey: 'major' },
            { roman: 'bVII', offset: 10, chordKey: 'major' }
          ]
        : [
            { roman: 'I7',  offset: 0, chordKey: size === 'seventh' ? 'dom7' : chordQuality },
            { roman: 'IV7', offset: 5, chordKey: size === 'seventh' ? 'dom7' : chordQuality },
            { roman: 'V7',  offset: 7, chordKey: size === 'seventh' ? 'dom7' : chordQuality }
          ];

      return {
        isBluesFallback: true,
        note: 'Pentatonic and blues scales don\'t stack neatly into 7 chords — blues bends the rules with I7, IV7, and V7 (try the Jam tab).',
        chords: degrees.map(function (d) {
          const rootPc = mod12(scaleRootPc + d.offset);
          return {
            roman: size === 'seventh' ? d.roman : d.roman.replace('7', ''),
            rootPc: rootPc,
            chordKey: d.chordKey,
            name: formatChordName(rootPc, d.chordKey, useFlats)
          };
        })
      };
    }

    const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    const chords = [];

    for (let deg = 0; deg < 7; deg++) {
      const rootOffset = ivs[deg];
      const rootPc = mod12(scaleRootPc + rootOffset);
      const third = mod12(ivs[(deg + 2) % 7] - rootOffset);
      const fifth = mod12(ivs[(deg + 4) % 7] - rootOffset);
      const seventh = mod12(ivs[(deg + 6) % 7] - rootOffset);

      let chordKey = 'major';
      let roman = ROMANS[deg];

      if (size === 'seventh') {
        if (third === 4 && fifth === 7 && seventh === 11) {
          chordKey = 'maj7';
          roman = ROMANS[deg] + 'maj7';
        } else if (third === 4 && fifth === 7 && seventh === 10) {
          chordKey = 'dom7';
          roman = ROMANS[deg] + '7';
        } else if (third === 3 && fifth === 7 && seventh === 10) {
          chordKey = 'min7';
          roman = ROMANS[deg].toLowerCase() + '7';
        } else if (third === 3 && fifth === 6 && seventh === 10) {
          chordKey = 'm7b5';
          roman = ROMANS[deg].toLowerCase() + 'ø7';
        } else if (third === 3 && fifth === 6 && seventh === 9) {
          chordKey = 'dim';
          roman = ROMANS[deg].toLowerCase() + '°7';
        } else if (third === 4 && fifth === 8) {
          chordKey = 'aug';
          roman = ROMANS[deg] + '+';
        } else if (third === 3 && fifth === 7) {
          chordKey = 'minor';
          roman = ROMANS[deg].toLowerCase();
        }
      } else {
        if (third === 4 && fifth === 7) {
          chordKey = 'major';
          roman = ROMANS[deg];
        } else if (third === 3 && fifth === 7) {
          chordKey = 'minor';
          roman = ROMANS[deg].toLowerCase();
        } else if (third === 3 && fifth === 6) {
          chordKey = 'dim';
          roman = ROMANS[deg].toLowerCase() + '°';
        } else if (third === 4 && fifth === 8) {
          chordKey = 'aug';
          roman = ROMANS[deg] + '+';
        }
      }

      chords.push({
        roman: roman,
        rootPc: rootPc,
        chordKey: chordKey,
        name: formatChordName(rootPc, chordKey, useFlats)
      });
    }

    return {
      isBluesFallback: false,
      note: '',
      chords: chords
    };
  }

  // Build 12-bar progression with actual chords and practical phrasing tips
  function getProgressionBars(keyPc, progKey, compChordType, useFlats) {
    const form = PROGRESSIONS[progKey] || PROGRESSIONS.standard;
    const domType = compChordType || 'dom7';

    return form.bars.map(function (b, idx) {
      const rootPc = mod12(keyPc + b.offset);
      const chordKey = b.minor ? 'min7' : domType;
      const chordName = formatChordName(rootPc, chordKey, useFlats);
      const chordDef = CHORDS[chordKey];
      const degreeLabel = b.degree + chordDef.symbol;

      let tip = '';
      if (idx === 11) {
        tip = 'Turnaround bar: lean on the ' + chordName + ' chord tones to pull cleanly back to bar 1.';
      } else if (b.degree === 'I') {
        const b3 = noteName(mod12(rootPc + 3), useFlats);
        const maj3 = noteName(mod12(rootPc + 4), useFlats);
        tip = 'Over ' + chordName + ': bend ' + b3 + ' slightly toward ' + maj3 + ', or resolve phrases on ' + noteName(rootPc, useFlats) + '.';
      } else if (b.degree === 'IV') {
        const ivb7 = noteName(mod12(rootPc + 10), useFlats);
        const ivRoot = noteName(rootPc, useFlats);
        tip = 'Over ' + chordName + ': target ' + ivb7 + ' (the b7 of ' + chordName + ' — your key\'s b3!) or land on ' + ivRoot + '.';
      } else if (b.degree === 'V') {
        const vRoot = noteName(rootPc, useFlats);
        const v3 = noteName(mod12(rootPc + 4), useFlats);
        tip = 'Over ' + chordName + ': hit ' + vRoot + ' or sneak up to ' + v3 + ' to sound like you know the changes.';
      } else if (b.degree === 'i') {
        tip = 'Minor home chord: rest on ' + noteName(rootPc, useFlats) + ' and the b3 (' + noteName(mod12(rootPc + 3), useFlats) + ').';
      } else if (b.degree === 'iv') {
        tip = 'Minor IV chord: aim for ' + noteName(rootPc, useFlats) + ' or the b7 (' + noteName(mod12(rootPc + 10), useFlats) + ').';
      } else if (b.degree === 'v') {
        tip = 'Minor V chord: emphasize ' + noteName(rootPc, useFlats) + ' before stepping down to the IV.';
      }

      return {
        barNum: idx + 1,
        degree: b.degree,
        degreeLabel: degreeLabel,
        rootPc: rootPc,
        chordKey: chordKey,
        chordName: chordName,
        tip: tip
      };
    });
  }

  // Return playable guitar chord shapes (open + movable 6th-string & 5th-string voicings)
  // frets are ordered Low E (str 6) -> High e (str 1); null = muted (x), 0 = open
  function getChordShapes(rootPc, chordKey) {
    const shapes = [];
    const seen = new Set();

    function pushShape(name, fretsLowToHigh) {
      if (!fretsLowToHigh) return;
      const valid = fretsLowToHigh.every(function (f) {
        return f === null || (f >= 0 && f <= FRET_COUNT);
      });
      if (!valid) return;
      const sig = fretsLowToHigh.map(function (f) { return f === null ? 'x' : String(f); }).join(',');
      if (seen.has(sig)) return;
      seen.add(sig);

      const playedFrets = fretsLowToHigh.filter(function (f) { return f !== null && f > 0; });
      const minFret = playedFrets.length ? Math.min.apply(null, playedFrets) : 0;
      const maxFret = playedFrets.length ? Math.max.apply(null, playedFrets) : 0;
      const hasOpen = fretsLowToHigh.some(function (f) { return f === 0; });
      const isOpen = hasOpen && maxFret <= 4;

      // Map Low E (idx 0 in fretsLowToHigh) -> STRINGS[5], High e (idx 5) -> STRINGS[0]
      const cells = [];
      fretsLowToHigh.forEach(function (f, lowIdx) {
        if (f === null) return;
        const stringIdx = 5 - lowIdx;
        cells.push({
          stringIdx: stringIdx,
          fret: f,
          pc: getPcAt(stringIdx, f),
          midi: getMidiAt(stringIdx, f)
        });
      });

      shapes.push({
        name: name,
        frets: fretsLowToHigh,
        cells: cells,
        minFret: minFret,
        maxFret: maxFret,
        isOpen: isOpen,
        midis: cells.map(function (c) { return c.midi; }).sort(function (a, b) { return a - b; })
      });
    }

    // 1. Open shape if available
    const openKey = mod12(rootPc) + ':' + chordKey;
    if (OPEN_CHORD_SHAPES[openKey]) {
      pushShape('Open', OPEN_CHORD_SHAPES[openKey]);
    }

    // 2. Movable 6th-string root shape
    const s6Tpl = MOVABLE_SHAPES_S6[chordKey];
    if (s6Tpl) {
      let r6 = mod12(rootPc - 4);
      const minOff6 = Math.min.apply(null, s6Tpl.offsets.filter(function (o) { return o !== null; }));
      if (r6 + minOff6 < 0 || (r6 === 0 && OPEN_CHORD_SHAPES[openKey])) {
        r6 += 12;
      }
      const frets6 = s6Tpl.offsets.map(function (o) { return o === null ? null : r6 + o; });
      pushShape(s6Tpl.name + (r6 > 0 ? ' (fr ' + r6 + ')' : ''), frets6);
    }

    // 3. Movable 5th-string root shape
    const s5Tpl = MOVABLE_SHAPES_S5[chordKey];
    if (s5Tpl) {
      let r5 = mod12(rootPc - 9);
      const minOff5 = Math.min.apply(null, s5Tpl.offsets.filter(function (o) { return o !== null; }));
      if (r5 + minOff5 < 0 || (r5 === 0 && OPEN_CHORD_SHAPES[openKey])) {
        r5 += 12;
      }
      const frets5 = s5Tpl.offsets.map(function (o) { return o === null ? null : r5 + o; });
      pushShape(s5Tpl.name + (r5 > 0 ? ' (fr ' + r5 + ')' : ''), frets5);
    }

    return shapes;
  }

  // Plain-English breakdown of what makes up a chord (+ whether each note is inside the active scale)
  function getChordBreakdown(chordRootPc, chordKey, scaleRootPc, scaleKey, useFlats) {
    const chord = CHORDS[chordKey] || CHORDS.dom7;
    const scaleSet = scaleKey ? new Set(getScalePcs(scaleRootPc, scaleKey)) : null;

    const parts = chord.intervals.map(function (iv) {
      const pc = mod12(chordRootPc + iv);
      const ivLabel = getIntervalLabel(iv, chord);
      return {
        pc: pc,
        note: noteName(pc, useFlats),
        interval: ivLabel,
        intervalName: INTERVAL_FULL_NAMES[ivLabel] || ivLabel,
        isRoot: iv === 0,
        inScale: scaleSet ? scaleSet.has(pc) : true
      };
    });

    return {
      symbol: formatChordName(chordRootPc, chordKey, useFlats),
      typeName: chord.name,
      recipe: chord.recipe || '',
      parts: parts
    };
  }

  GuitarApp.Theory = {
    NOTES_SHARP: NOTES_SHARP,
    NOTES_FLAT: NOTES_FLAT,
    NATURAL_PCS: NATURAL_PCS,
    STRINGS: STRINGS,
    FRET_COUNT: FRET_COUNT,
    INLAY_FRETS: INLAY_FRETS,
    SCALES: SCALES,
    SCALE_GROUPS: SCALE_GROUPS,
    CHORDS: CHORDS,
    PROGRESSIONS: PROGRESSIONS,
    mod12: mod12,
    noteName: noteName,
    shouldUseFlatsForKey: shouldUseFlatsForKey,
    getMidiAt: getMidiAt,
    getPcAt: getPcAt,
    midiToFreq: midiToFreq,
    getIntervalLabel: getIntervalLabel,
    getIntervalRole: getIntervalRole,
    getScalePcs: getScalePcs,
    getChordPcs: getChordPcs,
    formatChordName: formatChordName,
    getPentatonicBoxCells: getPentatonicBoxCells,
    getAllConnectedBoxMap: getAllConnectedBoxMap,
    getTriadShapes: getTriadShapes,
    getChordShapes: getChordShapes,
    getChordBreakdown: getChordBreakdown,
    getChordVoicingMidi: getChordVoicingMidi,
    analyzeChordInScale: analyzeChordInScale,
    getScalesForChord: getScalesForChord,
    getDiatonicChords: getDiatonicChords,
    getProgressionBars: getProgressionBars
  };
})(window);
