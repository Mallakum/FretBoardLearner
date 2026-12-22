(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;
  const Audio = GuitarApp.Audio;

  const HEATMAP_STORAGE_KEY = 'guitarApp.heatmap.v1';

  const BOX_SCOPES = [
    { id: 'box1', label: 'Box 1' },
    { id: 'box2', label: 'Box 2' },
    { id: 'box3', label: 'Box 3' },
    { id: 'box4', label: 'Box 4' },
    { id: 'box5', label: 'Box 5' },
    { id: 'box12', label: 'Boxes 1–2' },
    { id: 'allBoxes', label: 'All 5 boxes' },
    { id: 'lowEA', label: 'Low E & A strings' },
    { id: 'frets0_5', label: 'Frets 0–5' },
    { id: 'frets5_12', label: 'Frets 5–12' },
    { id: 'fullNeck', label: 'Full neck (0–12)' }
  ];

  const RANGE_SCOPES = [
    { id: 'frets0_5', label: 'Frets 0–5' },
    { id: 'frets5_12', label: 'Frets 5–12' },
    { id: 'frets12_15', label: 'Frets 12–15' },
    { id: 'lowEA', label: 'Low E & A strings' },
    { id: 'fullNeck', label: 'Full neck (0–15)' }
  ];

  function loadHeatmap() {
    try {
      const raw = global.localStorage.getItem(HEATMAP_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveHeatmap(map) {
    try {
      global.localStorage.setItem(HEATMAP_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function createGame() {
    const state = {
      drill: 'find', // 'find' | 'name' | 'interval' | 'ear'
      scope: 'box1',
      filterMode: 'natural', // 'natural' | 'scale' | 'chromatic'
      keyPc: 9, // A
      scaleKey: 'minorPentatonic',
      useFlats: false,
      focusWeak: false,
      timedMode: false,
      timedActive: false,
      timeLeft: 60,
      timerHandle: null,
      showHeatmap: false,

      streak: 0,
      bestStreak: 0,
      correct: 0,
      attempts: 0,

      heatmap: loadHeatmap(),
      question: null,
      markers: {},
      locked: false,
      lastFeedback: null, // 'good' | 'bad' | null
      nextTimeout: null,
      onUpdate: null
    };

    function emit() {
      if (typeof state.onUpdate === 'function') {
        state.onUpdate(state);
      }
    }

    function recordCell(stringIdx, fret, isHit) {
      const key = stringIdx + ':' + fret;
      if (!state.heatmap[key]) {
        state.heatmap[key] = { hits: 0, misses: 0 };
      }
      if (isHit) state.heatmap[key].hits++;
      else state.heatmap[key].misses++;
      saveHeatmap(state.heatmap);
    }

    function clearPendingNext() {
      if (state.nextTimeout) {
        clearTimeout(state.nextTimeout);
        state.nextTimeout = null;
      }
    }

    function getAvailableScopes() {
      const scale = Theory.SCALES[state.scaleKey] || Theory.SCALES.minorPentatonic;
      const allowBoxes = state.filterMode !== 'scale' || scale.hasBoxes;
      return allowBoxes ? BOX_SCOPES : RANGE_SCOPES;
    }

    function ensureValidScope() {
      const scopes = getAvailableScopes();
      const valid = scopes.some(function (s) { return s.id === state.scope; });
      if (!valid) {
        state.scope = scopes[0].id;
      }
    }

    // Determine candidate cells { stringIdx, fret, pc } for the current scope & note pool
    function getScopedCells() {
      ensureValidScope();
      const scaleKeyForBox = (state.filterMode === 'scale' && Theory.SCALES[state.scaleKey] && Theory.SCALES[state.scaleKey].hasBoxes)
        ? state.scaleKey
        : 'minorPentatonic';

      let rawCells = [];

      if (/^box[1-5]$/.test(state.scope)) {
        const bNum = Number(state.scope.slice(3));
        rawCells = Theory.getPentatonicBoxCells(state.keyPc, scaleKeyForBox, bNum);
      } else if (state.scope === 'box12') {
        const b1 = Theory.getPentatonicBoxCells(state.keyPc, scaleKeyForBox, 1);
        const b2 = Theory.getPentatonicBoxCells(state.keyPc, scaleKeyForBox, 2);
        const seen = new Set();
        b1.concat(b2).forEach(function (c) {
          const k = c.stringIdx + ':' + c.fret;
          if (!seen.has(k)) {
            seen.add(k);
            rawCells.push(c);
          }
        });
      } else if (state.scope === 'allBoxes') {
        const map = Theory.getAllConnectedBoxMap(state.keyPc, scaleKeyForBox);
        Object.keys(map).forEach(function (k) {
          const p = k.split(':');
          rawCells.push({ stringIdx: Number(p[0]), fret: Number(p[1]) });
        });
      } else {
        let minF = 0;
        let maxF = 12;
        let strings = [0, 1, 2, 3, 4, 5];
        if (state.scope === 'lowEA') {
          strings = [4, 5]; // A and Low E strings
          maxF = 12;
        } else if (state.scope === 'frets0_5') {
          minF = 0; maxF = 5;
        } else if (state.scope === 'frets5_12') {
          minF = 5; maxF = 12;
        } else if (state.scope === 'frets12_15') {
          minF = 12; maxF = 15;
        } else if (state.scope === 'fullNeck') {
          minF = 0;
          maxF = state.filterMode === 'scale' && !Theory.SCALES[state.scaleKey].hasBoxes ? 15 : 12;
        }
        strings.forEach(function (sIdx) {
          for (let f = minF; f <= maxF; f++) {
            rawCells.push({ stringIdx: sIdx, fret: f });
          }
        });
      }

      // Attach pitch class and apply note-pool filter
      const naturalSet = new Set(Theory.NATURAL_PCS);
      const scaleSet = new Set(Theory.getScalePcs(state.keyPc, state.scaleKey));

      const filtered = rawCells
        .map(function (c) {
          return {
            stringIdx: c.stringIdx,
            fret: c.fret,
            pc: Theory.getPcAt(c.stringIdx, c.fret)
          };
        })
        .filter(function (c) {
          if (state.filterMode === 'natural') return naturalSet.has(c.pc);
          if (state.filterMode === 'scale') return scaleSet.has(c.pc);
          return true;
        });

      return filtered.length > 0 ? filtered : rawCells.map(function (c) {
        return { stringIdx: c.stringIdx, fret: c.fret, pc: Theory.getPcAt(c.stringIdx, c.fret) };
      });
    }

    function cellWeight(c) {
      if (!state.focusWeak) return 1;
      const stats = state.heatmap[c.stringIdx + ':' + c.fret];
      if (!stats || (stats.hits + stats.misses) === 0) return 2.2;
      const acc = stats.hits / (stats.hits + stats.misses);
      if (acc < 0.55) return 5;
      if (acc < 0.82) return 2.5;
      return 0.6;
    }

    function pickWeighted(list, weightFn) {
      if (!list.length) return null;
      let total = 0;
      const weights = list.map(function (item) {
        const w = weightFn ? weightFn(item) : 1;
        total += w;
        return w;
      });
      let r = Math.random() * total;
      for (let i = 0; i < list.length; i++) {
        r -= weights[i];
        if (r <= 0) return list[i];
      }
      return list[list.length - 1];
    }

    // Active interval set for Interval Hunter & Ear Intervals
    function getDrillIntervals() {
      const scale = Theory.SCALES[state.scaleKey] || Theory.SCALES.minorPentatonic;
      const base = state.filterMode === 'scale'
        ? scale.intervals.filter(function (iv) { return iv > 0; })
        : (state.filterMode === 'chromatic'
          ? [2, 3, 4, 5, 6, 7, 9, 10, 11]
          : [3, 5, 7, 10]); // Minor pentatonic core by default
      return base.concat([12]); // Always include Octave (12)
    }

    function intervalDisplay(semitones) {
      if (semitones === 12) return 'Octave';
      return Theory.getIntervalLabel(semitones);
    }

    function nextQuestion() {
      clearPendingNext();
      state.locked = false;
      state.lastFeedback = null;
      state.markers = {};

      const cells = getScopedCells();
      const scopeSet = new Set(cells.map(function (c) { return c.stringIdx + ':' + c.fret; }));
      const prevKey = state.question ? state.question.signature : null;

      if (state.drill === 'find') {
        // Group cells by pitch class and pick one note to find all occurrences of inside the scope
        const byPc = {};
        cells.forEach(function (c) {
          if (!byPc[c.pc]) byPc[c.pc] = [];
          byPc[c.pc].push(c);
        });
        let pcs = Object.keys(byPc).map(Number);
        if (pcs.length > 1 && prevKey != null) {
          pcs = pcs.filter(function (p) { return 'find:' + p !== prevKey; });
        }
        const chosenPc = pickWeighted(pcs, function (pc) {
          const avg = byPc[pc].reduce(function (acc, c) { return acc + cellWeight(c); }, 0) / byPc[pc].length;
          return avg;
        });
        const targets = byPc[chosenPc] || [];
        // Cap target count to a manageable subset if full neck has 12+ instances: scope to a single string when > 4 targets
        let finalTargets = targets;
        let stringFilter = null;
        if (targets.length > 4) {
          // Group by string or take a random 2-string band? Picking a specific string keeps Find Note snappy!
          const stringsWithNote = Array.from(new Set(targets.map(function (t) { return t.stringIdx; })));
          const chosenString = stringsWithNote[Math.floor(Math.random() * stringsWithNote.length)];
          finalTargets = targets.filter(function (t) { return t.stringIdx === chosenString; });
          stringFilter = Theory.STRINGS[chosenString];
        }

        state.question = {
          type: 'find',
          signature: 'find:' + chosenPc,
          targetPc: chosenPc,
          targetName: Theory.noteName(chosenPc, state.useFlats),
          targets: finalTargets,
          found: new Set(),
          stringFilter: stringFilter,
          scopeSet: scopeSet
        };
      } else if (state.drill === 'name') {
        let pool = cells;
        if (pool.length > 1 && prevKey) {
          pool = pool.filter(function (c) { return 'name:' + c.stringIdx + ':' + c.fret !== prevKey; });
        }
        const chosen = pickWeighted(pool, cellWeight);
        state.question = {
          type: 'name',
          signature: 'name:' + chosen.stringIdx + ':' + chosen.fret,
          cell: chosen,
          targetPc: chosen.pc,
          targetName: Theory.noteName(chosen.pc, state.useFlats),
          scopeSet: scopeSet
        };
        state.markers[chosen.stringIdx + ':' + chosen.fret] = {
          status: 'target',
          label: '?'
        };
        Audio.playNote(Theory.getMidiAt(chosen.stringIdx, chosen.fret));
      } else if (state.drill === 'interval') {
        // Pick a root inside scope (prefer keyPc if present in scope, else any cell)
        const keyRoots = cells.filter(function (c) { return c.pc === state.keyPc; });
        const rootPool = keyRoots.length > 0 ? keyRoots : cells;
        const intervals = getDrillIntervals();

        // Try up to 12 times to find a (root, interval) pair that has at least 1 valid target inside scope
        let chosenRoot = rootPool[0];
        let chosenIv = intervals[0];
        let validTargets = [];

        for (let tries = 0; tries < 20; tries++) {
          const rCell = pickWeighted(rootPool, cellWeight);
          const iv = intervals[Math.floor(Math.random() * intervals.length)];
          const targetPc = Theory.mod12(rCell.pc + iv);
          const matches = cells.filter(function (c) {
            if (iv === 12) {
              return c.pc === rCell.pc && !(c.stringIdx === rCell.stringIdx && c.fret === rCell.fret);
            }
            return c.pc === targetPc;
          });
          if (matches.length > 0) {
            const sig = 'iv:' + rCell.stringIdx + ':' + rCell.fret + ':' + iv;
            if (sig !== prevKey || tries > 10) {
              chosenRoot = rCell;
              chosenIv = iv;
              validTargets = matches;
              break;
            }
          }
        }

        state.question = {
          type: 'interval',
          signature: 'iv:' + chosenRoot.stringIdx + ':' + chosenRoot.fret + ':' + chosenIv,
          rootCell: chosenRoot,
          interval: chosenIv,
          intervalLabel: intervalDisplay(chosenIv),
          targetPc: Theory.mod12(chosenRoot.pc + chosenIv),
          targets: validTargets,
          scopeSet: scopeSet
        };
        state.markers[chosenRoot.stringIdx + ':' + chosenRoot.fret] = {
          status: 'root',
          label: 'R'
        };
        Audio.playNote(Theory.getMidiAt(chosenRoot.stringIdx, chosenRoot.fret));
      } else if (state.drill === 'ear') {
        const intervals = getDrillIntervals();
        let pool = intervals;
        if (pool.length > 1 && prevKey) {
          pool = pool.filter(function (iv) { return 'ear:' + iv !== prevKey; });
        }
        const chosenIv = pool[Math.floor(Math.random() * pool.length)];
        // Anchor root on string 5 or 4 in mid-neck (around A2..D3) so intervals sound clear
        const rootMidi = 45 + Theory.mod12(state.keyPc - 9);
        const targetMidi = rootMidi + chosenIv;

        // Find matching cells on neck for visual reveal after answer
        let rootCell = null;
        let targetCell = null;
        for (let s = 5; s >= 0; s--) {
          const rf = rootMidi - Theory.STRINGS[s].midi;
          if (rf >= 0 && rf <= Theory.FRET_COUNT && !rootCell) {
            rootCell = { stringIdx: s, fret: rf };
          }
          const tf = targetMidi - Theory.STRINGS[s].midi;
          if (tf >= 0 && tf <= Theory.FRET_COUNT && !targetCell) {
            targetCell = { stringIdx: s, fret: tf };
          }
        }

        state.question = {
          type: 'ear',
          signature: 'ear:' + chosenIv,
          interval: chosenIv,
          intervalLabel: intervalDisplay(chosenIv),
          choices: intervals,
          rootMidi: rootMidi,
          targetMidi: targetMidi,
          rootCell: rootCell,
          targetCell: targetCell,
          scopeSet: null
        };
        Audio.playInterval(rootMidi, targetMidi);
      }

      emit();
    }

    function scheduleNext(delayMs) {
      clearPendingNext();
      state.nextTimeout = setTimeout(function () {
        if (state.timedMode && !state.timedActive) return;
        nextQuestion();
      }, delayMs);
    }

    function handleFretClick(stringIdx, fret) {
      const midi = Theory.getMidiAt(stringIdx, fret);
      Audio.playNote(midi);

      if (state.showHeatmap || state.locked || !state.question) return;
      if (state.timedMode && !state.timedActive) return;

      const key = stringIdx + ':' + fret;
      const pc = Theory.getPcAt(stringIdx, fret);
      const q = state.question;

      if (q.type === 'find') {
        const isTarget = q.targets.some(function (t) {
          return t.stringIdx === stringIdx && t.fret === fret;
        });

        if (isTarget) {
          if (q.found.has(key)) return;
          q.found.add(key);
          state.markers[key] = {
            status: 'found',
            label: Theory.noteName(pc, state.useFlats)
          };
          recordCell(stringIdx, fret, true);
          state.attempts++;
          state.correct++;
          state.streak++;
          if (state.streak > state.bestStreak) state.bestStreak = state.streak;
          state.lastFeedback = 'good';

          if (q.found.size >= q.targets.length) {
            state.locked = true;
            emit();
            scheduleNext(650);
            return;
          }
          emit();
        } else {
          state.attempts++;
          state.streak = 0;
          state.lastFeedback = 'bad';
          recordCell(stringIdx, fret, false);
          state.markers[key] = {
            status: 'wrong',
            label: Theory.noteName(pc, state.useFlats)
          };
          emit();
          setTimeout(function () {
            if (state.markers[key] && state.markers[key].status === 'wrong') {
              delete state.markers[key];
              emit();
            }
          }, 550);
        }
      } else if (q.type === 'interval') {
        const isValid = q.targets.some(function (t) {
          return t.stringIdx === stringIdx && t.fret === fret;
        });

        state.attempts++;
        if (isValid) {
          state.correct++;
          state.streak++;
          if (state.streak > state.bestStreak) state.bestStreak = state.streak;
          state.lastFeedback = 'good';
          recordCell(stringIdx, fret, true);
          state.markers[key] = {
            status: 'correct',
            label: q.interval === 12 ? 'Oct' : q.intervalLabel
          };
          state.locked = true;
          emit();
          scheduleNext(750);
        } else {
          state.streak = 0;
          state.lastFeedback = 'bad';
          recordCell(stringIdx, fret, false);
          const ivFromRoot = Theory.mod12(pc - q.rootCell.pc);
          state.markers[key] = {
            status: 'wrong',
            label: Theory.getIntervalLabel(ivFromRoot)
          };
          emit();
          setTimeout(function () {
            if (state.markers[key] && state.markers[key].status === 'wrong') {
              delete state.markers[key];
              emit();
            }
          }, 600);
        }
      }
    }

    function submitAnswer(value) {
      if (state.locked || !state.question) return;
      if (state.timedMode && !state.timedActive) return;

      const q = state.question;
      state.attempts++;

      if (q.type === 'name') {
        const isCorrect = Number(value) === q.targetPc;
        recordCell(q.cell.stringIdx, q.cell.fret, isCorrect);
        if (isCorrect) {
          state.correct++;
          state.streak++;
          if (state.streak > state.bestStreak) state.bestStreak = state.streak;
          state.lastFeedback = 'good';
          state.markers[q.cell.stringIdx + ':' + q.cell.fret] = {
            status: 'correct',
            label: q.targetName
          };
          state.locked = true;
          emit();
          scheduleNext(600);
        } else {
          state.streak = 0;
          state.lastFeedback = 'bad';
          emit();
        }
        return isCorrect;
      }

      if (q.type === 'ear') {
        const isCorrect = Number(value) === q.interval;
        if (isCorrect) {
          state.correct++;
          state.streak++;
          if (state.streak > state.bestStreak) state.bestStreak = state.streak;
          state.lastFeedback = 'good';
          if (q.rootCell) {
            state.markers[q.rootCell.stringIdx + ':' + q.rootCell.fret] = { status: 'root', label: 'R' };
          }
          if (q.targetCell) {
            state.markers[q.targetCell.stringIdx + ':' + q.targetCell.fret] = {
              status: 'correct',
              label: q.interval === 12 ? 'Oct' : q.intervalLabel
            };
          }
          state.locked = true;
          emit();
          scheduleNext(950);
        } else {
          state.streak = 0;
          state.lastFeedback = 'bad';
          emit();
        }
        return isCorrect;
      }

      return false;
    }

    function replayAudio() {
      if (!state.question) return;
      if (state.question.type === 'ear') {
        Audio.playInterval(state.question.rootMidi, state.question.targetMidi);
      } else if (state.question.type === 'name') {
        Audio.playNote(Theory.getMidiAt(state.question.cell.stringIdx, state.question.cell.fret));
      } else if (state.question.type === 'interval') {
        Audio.playNote(Theory.getMidiAt(state.question.rootCell.stringIdx, state.question.rootCell.fret));
      }
    }

    function stopTimer() {
      if (state.timerHandle) {
        clearInterval(state.timerHandle);
        state.timerHandle = null;
      }
      state.timedActive = false;
    }

    function startTimedRound() {
      stopTimer();
      state.correct = 0;
      state.attempts = 0;
      state.streak = 0;
      state.timeLeft = 60;
      state.timedActive = true;
      nextQuestion();
      state.timerHandle = setInterval(function () {
        state.timeLeft--;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          stopTimer();
          clearPendingNext();
          state.locked = true;
        }
        emit();
      }, 1000);
      emit();
    }

    function setConfig(patch) {
      Object.assign(state, patch);
      if ('timedMode' in patch) {
        stopTimer();
        state.timeLeft = 60;
      }
      ensureValidScope();
      if (state.timedMode && !state.timedActive) {
        state.locked = true;
        state.markers = {};
        emit();
      } else {
        nextQuestion();
      }
    }

    function resetHeatmap() {
      state.heatmap = {};
      saveHeatmap(state.heatmap);
      emit();
    }

    return {
      state: state,
      getAvailableScopes: getAvailableScopes,
      getDrillIntervals: getDrillIntervals,
      intervalDisplay: intervalDisplay,
      nextQuestion: nextQuestion,
      handleFretClick: handleFretClick,
      submitAnswer: submitAnswer,
      replayAudio: replayAudio,
      startTimedRound: startTimedRound,
      stopTimer: stopTimer,
      setConfig: setConfig,
      resetHeatmap: resetHeatmap
    };
  }

  GuitarApp.Game = {
    createGame: createGame
  };
})(window);
