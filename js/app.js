(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;
  const Audio = GuitarApp.Audio;
  const Fretboard = GuitarApp.Fretboard;
  const Game = GuitarApp.Game;
  const Extend = GuitarApp.Extend;
  const Learn = GuitarApp.Learn;

  const MORE_STORAGE_KEY = 'guitarApp.morePanels.v2';
  const GUIDE_STORAGE_KEY = 'guitarApp.exploreGuideDismissed.v1';
  const VOICE_STORAGE_KEY = 'guitarApp.soundVoice.v1';

  const TOOL_HELP = {
    chord: 'Highlight one chord\'s notes in gold right inside the scale, with its chord box and recipe below.',
    triads: 'See tiny 3-note chord shapes on sets of 3 strings (1–3, 2–4, 3–5, 4–6) that sit right inside your box.',
    chordsInScale: 'See every chord naturally built from the current scale (I, ii, iii, IV, V, vi, vii°) — tap any chord to ring it.',
    scalesForChord: 'Pick a chord and get a ranked list of scales that sound great over it.'
  };

  const appState = {
    activeTab: 'explore',
    labelMode: 'notes', // 'notes' | 'intervals'
    useFlats: false,
    soundEnabled: true,

    // Tab 1: Explore
    exKeyPc: 9, // A
    exScaleKey: 'minorPentatonic',
    exBox: '1',
    exTool: 'chord', // 'chord' | 'triads' | 'chordsInScale' | 'scalesForChord'
    exChordPreset: 'none',
    exChordRootPc: 9,
    exChordType: 'dom7',
    exChordShapeIdx: 0,
    exShowGripOnNeck: true,
    exTriadStringSet: 0,
    exTriadShapeIdx: 0,
    exDiatonicSize: 'triad',
    exDiatonicIdx: 0,
    exSfcScaleKey: null,
    exShowExtended: false,
    exShowAllScales: false,
    exCompareScale: 'none'
  };

  const game = Game.createGame();
  game.state.drill = 'name';
  game.state.scope = 'box1';

  const extend = Extend.createExtendController();

  const learn = Learn.createLearnController({
    onAction: function (action) {
      if (action === 'quizBox1') {
        game.setConfig({ drill: 'name', scope: 'box1', keyPc: 9, filterMode: 'natural', showHeatmap: false });
        switchTab('quiz');
      } else if (action === 'quizIntervals') {
        game.setConfig({ drill: 'interval', scope: 'box1', keyPc: 9, filterMode: 'scale', scaleKey: 'minorPentatonic', showHeatmap: false });
        switchTab('quiz');
      } else if (action === 'exploreTriads') {
        appState.exKeyPc = 9;
        appState.exScaleKey = 'minorPentatonic';
        appState.exChordPreset = 'I';
        appState.exChordRootPc = 9;
        appState.exChordType = 'major';
        appState.exTool = 'triads';
        appState.exTriadStringSet = 0;
        appState.exTriadShapeIdx = 1;
        appState.exBox = '1';
        $('ex-more-toggle').setAttribute('aria-expanded', 'true');
        $('ex-more-panel').classList.remove('is-collapsed');
        refreshAllDropdowns();
        switchTab('explore');
      } else if (action === 'exploreDorian') {
        appState.exKeyPc = 9;
        appState.exScaleKey = 'minorPentatonic';
        appState.exCompareScale = 'dorian';
        appState.exChordPreset = 'none';
        appState.exTool = 'chord';
        appState.exBox = '1';
        $('ex-more-toggle').setAttribute('aria-expanded', 'true');
        $('ex-more-panel').classList.remove('is-collapsed');
        refreshAllDropdowns();
        switchTab('explore');
      } else if (action === 'exploreA7') {
        appState.exKeyPc = 9;
        appState.exScaleKey = 'minorPentatonic';
        appState.exChordPreset = 'I7';
        appState.exChordRootPc = 9;
        appState.exChordType = 'dom7';
        appState.exChordShapeIdx = 1;
        appState.exTool = 'chord';
        appState.exBox = '1';
        refreshAllDropdowns();
        switchTab('explore');
      } else if (action === 'exploreBlues') {
        appState.exKeyPc = 9;
        appState.exScaleKey = 'minorBlues';
        appState.exChordPreset = 'I7';
        appState.exChordRootPc = 9;
        appState.exChordType = 'dom7';
        appState.exChordShapeIdx = 1;
        appState.exTool = 'chord';
        appState.exBox = '1';
        refreshAllDropdowns();
        switchTab('explore');
      } else if (action === 'extendBox1to2') {
        extend.state.keyPc = 9;
        extend.state.routeId = 'box1to2';
        extend.state.activeStep = -1;
        $('ext-key-select').value = '9';
        switchTab('extend');
      } else if (action === 'extendDiagonal') {
        extend.state.keyPc = 9;
        extend.state.routeId = 'diagonal';
        extend.state.activeStep = -1;
        $('ext-key-select').value = '9';
        switchTab('extend');
      }
    }
  });

  function $(id) {
    return document.getElementById(id);
  }

  function loadMoreState() {
    try {
      const raw = global.localStorage.getItem(MORE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveMoreState(obj) {
    try {
      global.localStorage.setItem(MORE_STORAGE_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  function isGuideDismissed() {
    try {
      return global.localStorage.getItem(GUIDE_STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setGuideVisible(visible) {
    $('ex-guide-box').classList.toggle('is-hidden', !visible);
    $('ex-guide-toggle').setAttribute('aria-expanded', String(visible));
    try {
      global.localStorage.setItem(GUIDE_STORAGE_KEY, visible ? '0' : '1');
    } catch (e) {}
  }

  function populateKeySelect(selectEl, selectedPc) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    for (let pc = 0; pc < 12; pc++) {
      const opt = document.createElement('option');
      opt.value = String(pc);
      opt.textContent = Theory.noteName(pc, appState.useFlats);
      if (pc === selectedPc) opt.selected = true;
      selectEl.appendChild(opt);
    }
  }

  function populateScaleSelect(selectEl, selectedKey, includeAll, includeNone) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    if (includeNone) {
      const opt = document.createElement('option');
      opt.value = 'none';
      opt.textContent = 'None';
      if (selectedKey === 'none') opt.selected = true;
      selectEl.appendChild(opt);
    }
    Theory.SCALE_GROUPS.forEach(function (grp) {
      const keys = Object.keys(Theory.SCALES).filter(function (k) {
        const s = Theory.SCALES[k];
        if (s.group !== grp.key) return false;
        return includeAll ? true : s.basic;
      });
      if (!keys.length) return;
      const og = document.createElement('optgroup');
      og.label = grp.label;
      keys.forEach(function (k) {
        const opt = document.createElement('option');
        opt.value = k;
        opt.textContent = Theory.SCALES[k].name;
        if (k === selectedKey) opt.selected = true;
        og.appendChild(opt);
      });
      selectEl.appendChild(og);
    });
  }

  function populateChordTypeSelect(selectEl, selectedKey, includeExtended) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    Object.keys(Theory.CHORDS).forEach(function (k) {
      const ch = Theory.CHORDS[k];
      if (!includeExtended && ch.extended) return;
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = ch.name;
      if (k === selectedKey) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  function populateQuickChordPreset() {
    const sel = $('ex-chord-preset');
    const k = appState.exKeyPc;
    const iv = Theory.mod12(k + 5);
    const v = Theory.mod12(k + 7);
    const opts = [
      { val: 'none', label: 'None (scale only)' },
      { val: 'I7',   label: Theory.formatChordName(k, 'dom7', appState.useFlats) + ' (I7 blues)' },
      { val: 'IV7',  label: Theory.formatChordName(iv, 'dom7', appState.useFlats) + ' (IV7 blues)' },
      { val: 'V7',   label: Theory.formatChordName(v, 'dom7', appState.useFlats) + ' (V7 blues)' },
      { val: 'Im',   label: Theory.formatChordName(k, 'minor', appState.useFlats) + ' (minor)' },
      { val: 'I',    label: Theory.formatChordName(k, 'major', appState.useFlats) + ' (major)' }
    ];
    if (appState.exChordPreset === 'custom') {
      opts.push({
        val: 'custom',
        label: Theory.formatChordName(appState.exChordRootPc, appState.exChordType, appState.useFlats)
      });
    }
    sel.innerHTML = '';
    opts.forEach(function (o) {
      const opt = document.createElement('option');
      opt.value = o.val;
      opt.textContent = o.label;
      if (o.val === appState.exChordPreset) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  function resolvePresetChord(preset, keyPc) {
    if (preset === 'none') return null;
    if (preset === 'I7') return { rootPc: keyPc, chordKey: 'dom7' };
    if (preset === 'IV7') return { rootPc: Theory.mod12(keyPc + 5), chordKey: 'dom7' };
    if (preset === 'V7') return { rootPc: Theory.mod12(keyPc + 7), chordKey: 'dom7' };
    if (preset === 'Im') return { rootPc: keyPc, chordKey: 'minor' };
    if (preset === 'I') return { rootPc: keyPc, chordKey: 'major' };
    return { rootPc: appState.exChordRootPc, chordKey: appState.exChordType };
  }

  function buildCleanFretboardData(params) {
    const scaleRootPc = params.scaleRootPc;
    const scaleKey = params.scaleKey;
    const chord = params.chord;
    const boxMode = params.boxMode || 'all';
    const compareScaleKey = params.compareScaleKey || 'none';

    const scaleDef = Theory.SCALES[scaleKey] || Theory.SCALES.minorPentatonic;
    const scaleSet = new Set(Theory.getScalePcs(scaleRootPc, scaleKey));
    const compareSet = (compareScaleKey && compareScaleKey !== 'none' && Theory.SCALES[compareScaleKey])
      ? new Set(Theory.getScalePcs(scaleRootPc, compareScaleKey))
      : null;

    const chordDef = chord ? Theory.CHORDS[chord.chordKey] : null;
    const chordSet = chord ? new Set(Theory.getChordPcs(chord.rootPc, chord.chordKey)) : null;

    let boxOverlay = null;
    let boxCellSet = null;
    if (scaleDef.hasBoxes && boxMode !== 'all') {
      const bNum = Number(boxMode);
      if (bNum >= 1 && bNum <= 5) {
        const boxCells = Theory.getPentatonicBoxCells(scaleRootPc, scaleKey, bNum);
        boxCellSet = new Set(boxCells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
        boxOverlay = {
          cells: boxCells,
          label: 'Box ' + bNum
        };
      }
    }

    const notes = {};

    for (let sIdx = 0; sIdx < Theory.STRINGS.length; sIdx++) {
      for (let f = 0; f <= Theory.FRET_COUNT; f++) {
        const key = sIdx + ':' + f;
        const pc = Theory.getPcAt(sIdx, f);
        const inScale = scaleSet.has(pc);
        const inCompareOnly = Boolean(compareSet && compareSet.has(pc) && !inScale);
        const inChord = Boolean(chordSet && chordSet.has(pc));
        const inBox = !boxCellSet || boxCellSet.has(key);

        if (inScale) {
          const isRoot = chord ? (pc === chord.rootPc) : (pc === scaleRootPc);
          let kind = 'scale';
          if (isRoot) kind = 'root';
          else if (inChord) kind = 'chord';

          const label = appState.labelMode === 'intervals'
            ? (chord && inChord
              ? Theory.getIntervalLabel(Theory.mod12(pc - chord.rootPc), chordDef)
              : Theory.getIntervalLabel(Theory.mod12(pc - scaleRootPc)))
            : Theory.noteName(pc, appState.useFlats);

          const dim = !inBox || (Boolean(chord) && !inChord);

          notes[key] = { kind: kind, label: label, dim: dim };
        } else if (inChord) {
          let nearBox = !boxCellSet;
          if (boxCellSet) {
            const frets = [];
            boxCellSet.forEach(function (k) {
              const p = k.split(':');
              if (Number(p[0]) === sIdx) frets.push(Number(p[1]));
            });
            if (frets.length && f >= Math.min.apply(null, frets) && f <= Math.max.apply(null, frets)) {
              nearBox = true;
            }
          }
          notes[key] = {
            kind: 'chordOutside',
            label: appState.labelMode === 'intervals'
              ? Theory.getIntervalLabel(Theory.mod12(pc - chord.rootPc), chordDef)
              : Theory.noteName(pc, appState.useFlats),
            dim: !nearBox
          };
        } else if (inCompareOnly) {
          notes[key] = {
            kind: 'compare',
            label: appState.labelMode === 'intervals'
              ? Theory.getIntervalLabel(Theory.mod12(pc - scaleRootPc))
              : Theory.noteName(pc, appState.useFlats),
            dim: !inBox
          };
        }
      }
    }

    return { notes: notes, boxOverlay: boxOverlay };
  }

  // ==================== TAB 1: EXPLORE ====================
  function renderExploreTab() {
    populateQuickChordPreset();

    document.querySelectorAll('#ex-tool-picker .seg-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.tool === appState.exTool);
    });
    $('ex-tool-help').textContent = TOOL_HELP[appState.exTool] || '';
    $('ex-triad-section').classList.toggle('is-hidden', appState.exTool !== 'triads');
    $('ex-diatonic-section').classList.toggle('is-hidden', appState.exTool !== 'chordsInScale');
    $('ex-custom-chord-section').classList.toggle('is-hidden', appState.exTool === 'chordsInScale');

    const dynamicStrip = $('ex-dynamic-strip');
    dynamicStrip.innerHTML = '';
    dynamicStrip.classList.add('is-hidden');

    let activeScaleKey = appState.exScaleKey;
    let activeChord = resolvePresetChord(appState.exChordPreset, appState.exKeyPc);
    let triadShape = null;
    let caption = '';

    if (appState.exTool === 'triads') {
      if (!activeChord) {
        const isMinor = Theory.SCALES[activeScaleKey] && Theory.SCALES[activeScaleKey].pentatonicType === 'minor';
        activeChord = { rootPc: appState.exKeyPc, chordKey: isMinor ? 'minor' : 'major' };
      }
      const shapes = Theory.getTriadShapes(activeChord.rootPc, activeChord.chordKey, appState.exTriadStringSet);
      if (shapes.length) {
        if (appState.exTriadShapeIdx >= shapes.length) appState.exTriadShapeIdx = 0;
        if (appState.exTriadShapeIdx < 0) appState.exTriadShapeIdx = shapes.length - 1;
        triadShape = shapes[appState.exTriadShapeIdx];
        activeChord = { rootPc: activeChord.rootPc, chordKey: triadShape.triadKey };
        $('ex-triad-index').textContent = (appState.exTriadShapeIdx + 1) + '/' + shapes.length;
        caption = Theory.formatChordName(activeChord.rootPc, activeChord.chordKey, appState.useFlats) +
          ' triad (' + triadShape.inversion + ', frets ' + triadShape.minFret + '–' + triadShape.maxFret + ') inside ' +
          Theory.noteName(appState.exKeyPc, appState.useFlats) + ' ' + Theory.SCALES[activeScaleKey].name + '.';
      } else {
        $('ex-triad-index').textContent = '0/0';
      }
    } else if (appState.exTool === 'chordsInScale') {
      const built = Theory.getDiatonicChords(appState.exKeyPc, activeScaleKey, appState.exDiatonicSize, appState.useFlats);
      if (appState.exDiatonicIdx >= built.chords.length) appState.exDiatonicIdx = 0;
      const chosen = built.chords[appState.exDiatonicIdx];
      activeChord = { rootPc: chosen.rootPc, chordKey: chosen.chordKey };

      dynamicStrip.classList.remove('is-hidden');
      built.chords.forEach(function (ch, idx) {
        const btn = document.createElement('button');
        btn.className = 'chord-pill-card' + (idx === appState.exDiatonicIdx ? ' is-active' : '');
        btn.innerHTML =
          '<span class="chord-pill-roman">' + ch.roman + '</span>' +
          '<span class="chord-pill-name">' + ch.name + '</span>';
        btn.addEventListener('click', function () {
          appState.exDiatonicIdx = idx;
          appState.exChordShapeIdx = 0;
          renderExploreTab();
          Audio.strumChord(Theory.getChordVoicingMidi(ch.rootPc, ch.chordKey));
        });
        dynamicStrip.appendChild(btn);
      });

      const analysis = Theory.analyzeChordInScale(activeChord.rootPc, activeChord.chordKey, appState.exKeyPc, activeScaleKey, appState.useFlats);
      caption = built.isBluesFallback ? ('Blues uses I7, IV7, and V7 over pentatonic. Showing ' + chosen.name + '.') : analysis.summary;
    } else if (appState.exTool === 'scalesForChord') {
      if (!activeChord) {
        activeChord = { rootPc: appState.exKeyPc, chordKey: appState.exChordType || 'dom7' };
      }
      const ranked = Theory.getScalesForChord(activeChord.rootPc, activeChord.chordKey, appState.exShowAllScales);
      if (!ranked.some(function (r) { return r.scaleKey === appState.exSfcScaleKey; })) {
        appState.exSfcScaleKey = ranked.length ? ranked[0].scaleKey : 'minorPentatonic';
      }
      activeScaleKey = appState.exSfcScaleKey;

      dynamicStrip.classList.remove('is-hidden');
      ranked.forEach(function (item) {
        const card = document.createElement('button');
        card.className = 'choice-card' + (item.scaleKey === activeScaleKey ? ' is-active' : '');
        card.innerHTML =
          '<div class="choice-card-top">' +
            '<span>' + Theory.noteName(activeChord.rootPc, appState.useFlats) + ' ' + item.name + '</span>' +
            '<span class="choice-card-badge">' + item.matchLabel + '</span>' +
          '</div>' +
          '<p class="choice-card-sub">' + item.soundsLike + '</p>';
        card.addEventListener('click', function () {
          appState.exSfcScaleKey = item.scaleKey;
          renderExploreTab();
        });
        dynamicStrip.appendChild(card);
      });

      const analysis = Theory.analyzeChordInScale(activeChord.rootPc, activeChord.chordKey, activeChord.rootPc, activeScaleKey, appState.useFlats);
      caption = analysis.summary;
    } else {
      if (activeChord) {
        const analysis = Theory.analyzeChordInScale(activeChord.rootPc, activeChord.chordKey, appState.exKeyPc, activeScaleKey, appState.useFlats);
        caption = analysis.summary;
      } else {
        const sDef = Theory.SCALES[activeScaleKey];
        const boxSuffix = (sDef.hasBoxes && appState.exBox !== 'all') ? (' · Box ' + appState.exBox + ' highlighted') : '';
        caption = Theory.noteName(appState.exKeyPc, appState.useFlats) + ' ' + sDef.name + boxSuffix + ' — tap any fret to hear it, or pick a Chord above.';
      }
    }

    const scaleDef = Theory.SCALES[activeScaleKey] || Theory.SCALES.minorPentatonic;
    $('ex-box-pills').classList.toggle('is-hidden', !scaleDef.hasBoxes);
    document.querySelectorAll('#ex-box-pills .pill-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.box === appState.exBox);
    });

    $('ex-strum-btn').classList.toggle('is-hidden', !activeChord);
    $('ex-legend-chord').classList.toggle('is-hidden', !activeChord);
    $('ex-caption').textContent = caption;

    const chordCard = $('ex-chord-card');
    let activeShape = null;
    let chordGripCells = null;

    if (activeChord) {
      const shapes = Theory.getChordShapes(activeChord.rootPc, activeChord.chordKey);
      if (shapes.length) {
        if (appState.exChordShapeIdx >= shapes.length) appState.exChordShapeIdx = 0;
        if (appState.exChordShapeIdx < 0) appState.exChordShapeIdx = shapes.length - 1;
        activeShape = shapes[appState.exChordShapeIdx];
        $('ex-shape-name').textContent = activeShape.name + ' (' + (appState.exChordShapeIdx + 1) + '/' + shapes.length + ')';
        Fretboard.renderChordDiagram($('ex-chord-diagram'), {
          shape: activeShape,
          rootPc: activeChord.rootPc,
          chordKey: activeChord.chordKey,
          useFlats: appState.useFlats,
          labelMode: appState.labelMode,
          onNoteClick: function (midi) { Audio.playNote(midi); }
        });
        if (appState.exShowGripOnNeck && !triadShape) {
          chordGripCells = new Set(activeShape.cells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
        }
      } else {
        $('ex-chord-diagram').innerHTML = '';
        $('ex-shape-name').textContent = '';
      }

      const breakdown = Theory.getChordBreakdown(
        activeChord.rootPc,
        activeChord.chordKey,
        appState.exKeyPc,
        activeScaleKey,
        appState.useFlats
      );
      $('ex-chord-title').textContent = breakdown.symbol;
      $('ex-chord-subtitle').textContent = breakdown.typeName;
      $('ex-chord-recipe').textContent = breakdown.recipe;

      const partsEl = $('ex-chord-parts');
      partsEl.innerHTML = '';
      breakdown.parts.forEach(function (part) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chord-part-chip' + (part.inScale ? '' : ' is-outside');
        chip.title = 'Tap to hear ' + part.note;
        chip.innerHTML =
          '<span class="part-iv' + (part.isRoot ? ' is-root' : '') + '">' + part.interval + '</span>' +
          '<span class="part-note">' + part.note + '</span>' +
          '<span class="part-desc">' + part.intervalName + '</span>' +
          (part.inScale ? '' : '<span class="part-tag">outside scale</span>');
        chip.addEventListener('click', function () {
          const midi = 52 + Theory.mod12(part.pc - 4);
          Audio.playNote(midi);
        });
        partsEl.appendChild(chip);
      });

      chordCard.classList.remove('is-hidden');
    } else {
      chordCard.classList.add('is-hidden');
    }

    $('ex-legend-grip').classList.toggle('is-hidden', !chordGripCells);

    appState._exActiveChord = activeChord
      ? { rootPc: activeChord.rootPc, chordKey: activeChord.chordKey, triadShape: triadShape, shape: activeShape }
      : null;

    const fbData = buildCleanFretboardData({
      scaleRootPc: appState.exKeyPc,
      scaleKey: activeScaleKey,
      chord: activeChord,
      boxMode: scaleDef.hasBoxes ? appState.exBox : 'all',
      compareScaleKey: appState.exCompareScale
    });

    Fretboard.render($('ex-fretboard'), {
      useFlats: appState.useFlats,
      notes: fbData.notes,
      boxOverlay: fbData.boxOverlay,
      chordGripCells: chordGripCells,
      triadShape: triadShape,
      onFretClick: function (sIdx, fret) {
        Audio.playNote(Theory.getMidiAt(sIdx, fret));
      }
    });
  }

  // ==================== TAB 4: QUIZ ====================
  function syncQuizScopeSelect() {
    const select = $('quiz-scope-select');
    const scopes = game.getAvailableScopes();
    select.innerHTML = '';
    scopes.forEach(function (sc) {
      const opt = document.createElement('option');
      opt.value = sc.id;
      opt.textContent = sc.label;
      if (sc.id === game.state.scope) opt.selected = true;
      select.appendChild(opt);
    });
    if ($('quiz-top-key-select')) $('quiz-top-key-select').value = String(game.state.keyPc);
    if ($('quiz-key-select')) $('quiz-key-select').value = String(game.state.keyPc);
  }

  function renderQuizTab() {
    const st = game.state;

    document.querySelectorAll('#quiz-mode-picker .seg-btn, #quiz-extra-picker .seg-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.drill === st.drill);
    });

    syncQuizScopeSelect();
    $('quiz-scale-controls').classList.toggle('is-hidden', st.filterMode !== 'scale');
    $('quiz-streak').textContent = String(st.streak);

    $('quiz-timer-pill').classList.toggle('is-hidden', !st.timedMode);
    $('quiz-timer').textContent = st.timeLeft + 's';
    const startBtn = $('quiz-start-timed-btn');
    startBtn.classList.toggle('is-hidden', !st.timedMode || st.timedActive);
    startBtn.textContent = st.timeLeft === 0 ? 'Again (60s)' : 'Start 60s';

    $('quiz-heatmap-btn').setAttribute('aria-pressed', String(st.showHeatmap));
    $('quiz-heatmap-legend').classList.toggle('is-hidden', !st.showHeatmap);

    const card = $('quiz-prompt-card');
    card.classList.remove('flash-good', 'flash-bad');
    if (st.lastFeedback === 'good') card.classList.add('flash-good');
    if (st.lastFeedback === 'bad') card.classList.add('flash-bad');

    const promptText = $('quiz-prompt-text');
    const promptSub = $('quiz-prompt-sub');
    const replayBtn = $('quiz-replay-btn');
    const skipBtn = $('quiz-skip-btn');
    const tray = $('quiz-answer-tray');

    replayBtn.classList.add('is-hidden');
    tray.classList.add('is-hidden');
    tray.innerHTML = '';

    if (st.showHeatmap) {
      promptText.textContent = 'Mastery heatmap';
      promptSub.textContent = 'Green = solid, amber = getting there, red = needs work.';
      skipBtn.classList.add('is-hidden');
    } else if (st.timedMode && !st.timedActive) {
      skipBtn.classList.add('is-hidden');
      if (st.timeLeft === 0) {
        promptText.innerHTML = 'Time! <strong class="prompt-target">' + st.correct + '</strong> right';
        promptSub.textContent = 'Best streak: ' + st.bestStreak;
      } else {
        promptText.textContent = '60-second round ready';
        promptSub.textContent = 'Tap Start 60s when ready.';
      }
    } else if (st.question) {
      skipBtn.classList.remove('is-hidden');
      const q = st.question;
      const scopeLabel = ($('quiz-scope-select').selectedOptions[0] || {}).textContent || 'area';

      if (q.type === 'find') {
        const remaining = q.targets.length - q.found.size;
        const where = q.stringFilter
          ? ('on the <strong class="prompt-target">' + q.stringFilter.name + '</strong> string')
          : ('in ' + Theory.noteName(st.keyPc, st.useFlats) + ' ' + scopeLabel);
        promptText.innerHTML = 'Tap every <strong class="prompt-target">' + q.targetName + '</strong> ' + where;
        promptSub.textContent = remaining + (remaining === 1 ? ' fret left.' : ' frets left.');
      } else if (q.type === 'name') {
        replayBtn.classList.remove('is-hidden');
        promptText.textContent = 'What note is highlighted?';
        promptSub.textContent = 'String ' + Theory.STRINGS[q.cell.stringIdx].num + ' (' + Theory.STRINGS[q.cell.stringIdx].name + '), fret ' + q.cell.fret + ' · tap below or press A–G.';

        tray.classList.remove('is-hidden');
        let notePcs;
        if (st.filterMode === 'natural') notePcs = Theory.NATURAL_PCS;
        else if (st.filterMode === 'scale') notePcs = Theory.getScalePcs(st.keyPc, st.scaleKey).slice().sort(function (a, b) { return a - b; });
        else notePcs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

        notePcs.forEach(function (pc) {
          const btn = document.createElement('button');
          btn.className = 'answer-btn';
          btn.textContent = Theory.noteName(pc, st.useFlats);
          btn.dataset.value = String(pc);
          btn.addEventListener('click', function () {
            const ok = game.submitAnswer(pc);
            btn.classList.add(ok ? 'is-correct' : 'is-wrong');
          });
          tray.appendChild(btn);
        });
      } else if (q.type === 'interval') {
        replayBtn.classList.remove('is-hidden');
        promptText.innerHTML = 'Tap the <strong class="prompt-target">' + q.intervalLabel + '</strong> from R (' + Theory.noteName(q.rootCell.pc, st.useFlats) + ')';
        promptSub.textContent = 'Tap any matching fret inside the highlighted box.';
      } else if (q.type === 'ear') {
        replayBtn.classList.remove('is-hidden');
        promptText.textContent = 'Name the interval you hear';
        promptSub.textContent = 'First note is the root. Tap Replay anytime.';

        tray.classList.remove('is-hidden');
        q.choices.forEach(function (iv) {
          const btn = document.createElement('button');
          btn.className = 'answer-btn';
          btn.textContent = game.intervalDisplay(iv);
          btn.dataset.value = String(iv);
          btn.addEventListener('click', function () {
            const ok = game.submitAnswer(iv);
            btn.classList.add(ok ? 'is-correct' : 'is-wrong');
          });
          tray.appendChild(btn);
        });
      }
    }

    let boxOverlay = null;
    let ghostCells = null;
    const isSingleBox = /^box[1-5]$/.test(st.scope);
    const isBoxScope = isSingleBox || st.scope === 'box12' || st.scope === 'allBoxes';
    if (!st.showHeatmap && isBoxScope && st.question && st.question.type !== 'ear') {
      const boxScaleKey = (st.filterMode === 'scale' && Theory.SCALES[st.scaleKey] && Theory.SCALES[st.scaleKey].hasBoxes)
        ? st.scaleKey
        : 'minorPentatonic';

      if (st.scope === 'allBoxes') {
        const map = Theory.getAllConnectedBoxMap(st.keyPc, boxScaleKey);
        ghostCells = new Set(Object.keys(map));
      } else if (isSingleBox) {
        const bNum = Number(st.scope.slice(3));
        const cells = Theory.getPentatonicBoxCells(st.keyPc, boxScaleKey, bNum);
        boxOverlay = {
          cells: cells,
          label: Theory.noteName(st.keyPc, st.useFlats) + ' Box ' + bNum
        };
        ghostCells = new Set(cells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
      } else {
        const cells = Theory.getPentatonicBoxCells(st.keyPc, boxScaleKey, 1)
          .concat(Theory.getPentatonicBoxCells(st.keyPc, boxScaleKey, 2));
        boxOverlay = {
          cells: cells,
          label: Theory.noteName(st.keyPc, st.useFlats) + ' Boxes 1–2'
        };
        ghostCells = new Set(cells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
      }
    }

    Fretboard.render($('quiz-fretboard'), {
      useFlats: st.useFlats,
      heatmap: st.showHeatmap ? st.heatmap : null,
      boxOverlay: boxOverlay,
      dimOutsideBox: Boolean(boxOverlay),
      ghostCells: ghostCells,
      highlightString: (!st.showHeatmap && st.question && st.question.stringFilter) ? st.question.stringFilter.index : null,
      scopeCells: (!st.showHeatmap && !boxOverlay && !ghostCells && st.question) ? st.question.scopeSet : null,
      drillMarkers: st.showHeatmap ? null : st.markers,
      onFretClick: function (sIdx, fret) {
        game.handleFretClick(sIdx, fret);
      }
    });
  }

  // ==================== SHARED SETUP ====================
  function refreshAllDropdowns() {
    populateKeySelect($('ex-key-select'), appState.exKeyPc);
    populateScaleSelect($('ex-scale-select'), appState.exScaleKey, appState.exShowAllScales, false);
    populateKeySelect($('ex-chord-root'), appState.exChordRootPc);
    populateChordTypeSelect($('ex-chord-type'), appState.exChordType, appState.exShowExtended);
    populateScaleSelect($('ex-compare-select'), appState.exCompareScale, true, true);
    populateQuickChordPreset();

    populateKeySelect($('ext-key-select'), extend.state.keyPc);

    populateKeySelect($('quiz-top-key-select'), game.state.keyPc);
    populateKeySelect($('quiz-key-select'), game.state.keyPc);
    populateScaleSelect($('quiz-scale-select'), game.state.scaleKey, true, false);
  }

  function setupMoreToggle(btnId, panelId, storageKey) {
    const btn = $(btnId);
    const panel = $(panelId);
    const saved = loadMoreState();
    const isOpen = Boolean(saved[storageKey]);
    btn.setAttribute('aria-expanded', String(isOpen));
    panel.classList.toggle('is-collapsed', !isOpen);

    btn.addEventListener('click', function () {
      const next = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(next));
      panel.classList.toggle('is-collapsed', !next);
      const latest = loadMoreState();
      latest[storageKey] = next;
      saveMoreState(latest);
    });
  }

  function switchTab(tabName) {
    if (appState.activeTab === 'extend' && tabName !== 'extend') {
      extend.stop();
    }
    if (appState.activeTab === 'learn' && tabName !== 'learn') {
      learn.stop();
    }
    appState.activeTab = tabName;

    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-panel').forEach(function (panel) {
      panel.classList.toggle('is-active', panel.id === 'panel-' + tabName);
    });

    if (tabName === 'explore') renderExploreTab();
    else if (tabName === 'extend') extend.render();
    else if (tabName === 'learn') learn.render();
    else if (tabName === 'quiz') {
      if (!game.state.question) game.nextQuestion();
      else renderQuizTab();
    }
  }

  function init() {
    refreshAllDropdowns();

    setupMoreToggle('ex-more-toggle', 'ex-more-panel', 'explore');
    setupMoreToggle('quiz-more-toggle', 'quiz-more-panel', 'quiz');

    // Quick-Start Guide visibility
    setGuideVisible(!isGuideDismissed());
    $('ex-guide-dismiss').addEventListener('click', function () {
      setGuideVisible(false);
    });
    $('ex-guide-toggle').addEventListener('click', function () {
      const isHidden = $('ex-guide-box').classList.contains('is-hidden');
      setGuideVisible(isHidden);
    });
    $('ex-try-a7-btn').addEventListener('click', function () {
      appState.exKeyPc = 9;
      appState.exScaleKey = 'minorPentatonic';
      appState.exChordPreset = 'I7';
      appState.exChordRootPc = 9;
      appState.exChordType = 'dom7';
      appState.exChordShapeIdx = 1; // E7 barre right on fret 5 inside Box 1!
      appState.exBox = '1';
      appState.exTool = 'chord';
      refreshAllDropdowns();
      renderExploreTab();
      const active = appState._exActiveChord;
      if (active && active.shape && active.shape.midis) {
        Audio.strumChord(active.shape.midis);
      }
    });

    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.dataset.tab);
      });
    });

    const voiceSelect = $('global-voice-select');
    if (voiceSelect) {
      try {
        const savedVoice = global.localStorage.getItem(VOICE_STORAGE_KEY);
        if (savedVoice && ['guitar', 'blues', 'piano'].indexOf(savedVoice) !== -1) {
          Audio.setVoice(savedVoice);
          voiceSelect.value = savedVoice;
        }
      } catch (e) {}

      voiceSelect.addEventListener('change', function (e) {
        const next = e.target.value;
        Audio.setVoice(next);
        try {
          global.localStorage.setItem(VOICE_STORAGE_KEY, next);
        } catch (err) {}
        if (appState.soundEnabled) {
          // Quick A7 preview chord so the tone change is immediately audible
          const active = appState._exActiveChord;
          const midis = (active && active.shape && active.shape.midis)
            ? active.shape.midis
            : [45, 52, 55, 61, 64];
          Audio.strumChord(midis);
        }
      });
    }

    $('global-sound-btn').addEventListener('click', function () {
      appState.soundEnabled = !appState.soundEnabled;
      Audio.setEnabled(appState.soundEnabled);
      const btn = $('global-sound-btn');
      btn.classList.toggle('is-on', appState.soundEnabled);
      btn.setAttribute('aria-pressed', String(appState.soundEnabled));
    });

    // ---- EXPLORE EVENTS ----
    $('ex-key-select').addEventListener('change', function (e) {
      const pc = Number(e.target.value);
      appState.exKeyPc = pc;
      appState.exChordRootPc = pc;
      $('ex-chord-root').value = String(pc);
      appState.exChordShapeIdx = 0;
      appState.exTriadShapeIdx = 0;
      game.state.keyPc = pc;
      if (game.state.question) game.nextQuestion();
      renderExploreTab();
    });

    $('ex-scale-select').addEventListener('change', function (e) {
      appState.exScaleKey = e.target.value;
      appState.exDiatonicIdx = 0;
      renderExploreTab();
    });

    $('ex-chord-preset').addEventListener('change', function (e) {
      appState.exChordPreset = e.target.value;
      const resolved = resolvePresetChord(appState.exChordPreset, appState.exKeyPc);
      if (resolved) {
        appState.exChordRootPc = resolved.rootPc;
        appState.exChordType = resolved.chordKey;
        $('ex-chord-root').value = String(resolved.rootPc);
        if ($('ex-chord-type').querySelector('[value="' + resolved.chordKey + '"]')) {
          $('ex-chord-type').value = resolved.chordKey;
        }
      }
      appState.exChordShapeIdx = 0;
      appState.exTriadShapeIdx = 0;
      renderExploreTab();
    });

    $('ex-strum-btn').addEventListener('click', function () {
      const active = appState._exActiveChord;
      if (!active) return;
      if (active.triadShape && active.triadShape.notes) {
        const midis = active.triadShape.notes.map(function (n) { return n.midi; }).sort(function (a, b) { return a - b; });
        Audio.strumChord(midis);
      } else if (active.shape && active.shape.midis && active.shape.midis.length) {
        Audio.strumChord(active.shape.midis);
      } else {
        Audio.strumChord(Theory.getChordVoicingMidi(active.rootPc, active.chordKey));
      }
    });

    $('ex-shape-prev').addEventListener('click', function () {
      appState.exChordShapeIdx--;
      renderExploreTab();
    });

    $('ex-shape-next').addEventListener('click', function () {
      appState.exChordShapeIdx++;
      renderExploreTab();
    });

    $('ex-show-grip').addEventListener('change', function (e) {
      appState.exShowGripOnNeck = e.target.checked;
      renderExploreTab();
    });

    document.querySelectorAll('#ex-box-pills .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.exBox = btn.dataset.box;
        renderExploreTab();
      });
    });

    document.querySelectorAll('#ex-label-picker .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.labelMode = btn.dataset.label;
        document.querySelectorAll('#ex-label-picker .seg-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderExploreTab();
      });
    });

    document.querySelectorAll('#ex-tool-picker .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.exTool = btn.dataset.tool;
        renderExploreTab();
      });
    });

    $('ex-chord-root').addEventListener('change', function (e) {
      appState.exChordRootPc = Number(e.target.value);
      appState.exChordPreset = 'custom';
      appState.exChordShapeIdx = 0;
      appState.exTriadShapeIdx = 0;
      renderExploreTab();
    });

    $('ex-chord-type').addEventListener('change', function (e) {
      appState.exChordType = e.target.value;
      appState.exChordPreset = 'custom';
      appState.exChordShapeIdx = 0;
      appState.exTriadShapeIdx = 0;
      renderExploreTab();
    });

    $('ex-extended-toggle').addEventListener('change', function (e) {
      appState.exShowExtended = e.target.checked;
      populateChordTypeSelect($('ex-chord-type'), appState.exChordType, appState.exShowExtended);
      appState.exChordType = $('ex-chord-type').value;
      renderExploreTab();
    });

    $('ex-triad-stringset').addEventListener('change', function (e) {
      appState.exTriadStringSet = Number(e.target.value);
      appState.exTriadShapeIdx = 0;
      renderExploreTab();
    });

    $('ex-triad-prev').addEventListener('click', function () {
      appState.exTriadShapeIdx--;
      renderExploreTab();
    });

    $('ex-triad-next').addEventListener('click', function () {
      appState.exTriadShapeIdx++;
      renderExploreTab();
    });

    document.querySelectorAll('#ex-diatonic-size .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.exDiatonicSize = btn.dataset.size;
        document.querySelectorAll('#ex-diatonic-size .seg-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderExploreTab();
      });
    });

    $('ex-allscales-toggle').addEventListener('change', function (e) {
      appState.exShowAllScales = e.target.checked;
      populateScaleSelect($('ex-scale-select'), appState.exScaleKey, appState.exShowAllScales, false);
      renderExploreTab();
    });

    $('ex-compare-select').addEventListener('change', function (e) {
      appState.exCompareScale = e.target.value;
      renderExploreTab();
    });

    document.querySelectorAll('#ex-accidental-picker .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.useFlats = btn.dataset.accidental === 'flats';
        document.querySelectorAll('#ex-accidental-picker .seg-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        refreshAllDropdowns();
        game.state.useFlats = appState.useFlats;
        renderExploreTab();
        if (appState.activeTab === 'quiz') renderQuizTab();
      });
    });

    // ---- QUIZ EVENTS ----
    document.querySelectorAll('#quiz-mode-picker .seg-btn, #quiz-extra-picker .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        game.setConfig({ drill: btn.dataset.drill, showHeatmap: false });
      });
    });

    $('quiz-top-key-select').addEventListener('change', function (e) {
      game.setConfig({ keyPc: Number(e.target.value), showHeatmap: false });
    });

    $('quiz-scope-select').addEventListener('change', function (e) {
      game.setConfig({ scope: e.target.value, showHeatmap: false });
    });

    $('quiz-filter-mode').addEventListener('change', function (e) {
      game.setConfig({ filterMode: e.target.value, showHeatmap: false });
    });

    $('quiz-key-select').addEventListener('change', function (e) {
      game.setConfig({ keyPc: Number(e.target.value) });
    });

    $('quiz-scale-select').addEventListener('change', function (e) {
      game.setConfig({ scaleKey: e.target.value });
    });

    $('quiz-timed-toggle').addEventListener('change', function (e) {
      game.setConfig({ timedMode: e.target.checked, showHeatmap: false });
    });

    $('quiz-weak-toggle').addEventListener('change', function (e) {
      game.setConfig({ focusWeak: e.target.checked });
    });

    $('quiz-heatmap-btn').addEventListener('click', function () {
      game.state.showHeatmap = !game.state.showHeatmap;
      renderQuizTab();
    });

    $('quiz-reset-heatmap').addEventListener('click', function () {
      game.resetHeatmap();
    });

    $('quiz-replay-btn').addEventListener('click', function () {
      game.replayAudio();
    });

    $('quiz-start-timed-btn').addEventListener('click', function () {
      game.startTimedRound();
    });

    $('quiz-skip-btn').addEventListener('click', function () {
      game.nextQuestion();
    });

    document.addEventListener('keydown', function (e) {
      if (appState.activeTab !== 'quiz') return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
      if (!game.state.question || game.state.question.type !== 'name' || game.state.showHeatmap) return;
      const letter = e.key.toUpperCase();
      const map = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
      if (letter in map) {
        const pc = map[letter];
        const ok = game.submitAnswer(pc);
        const btn = $('quiz-answer-tray').querySelector('[data-value="' + pc + '"]');
        if (btn) btn.classList.add(ok ? 'is-correct' : 'is-wrong');
      }
    });

    // Boot cleanly onto Explore
    game.state.onUpdate = renderQuizTab;
    extend.bindEvents();
    learn.bindNav();
    renderExploreTab();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
