(function (global) {
  'use strict';

  const GuitarApp = (global.GuitarApp = global.GuitarApp || {});
  const Theory = GuitarApp.Theory;

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Calm, high-clarity 3-color system
  const COLORS = {
    root: '#ef4444',
    chord: '#f59e0b',
    scale: '#5b667a',
    compare: '#06b6d4'
  };

  const STRING_GAUGES = [1.2, 1.5, 1.9, 2.5, 3.1, 3.7];
  const STRING_COLORS = ['#d8dde6', '#cfd5df', '#c6cdd8', '#c8b89d', '#bda988', '#b09a76'];

  const SVG_W = 980;
  const SVG_H = 264;
  const TOP_Y = 50; // extra headroom above string 1 for clean "Box 1" overlay badge
  const STRING_GAP = 32;
  const BOARD_TOP = TOP_Y - 14;
  const BOARD_BOTTOM = TOP_Y + 5 * STRING_GAP + 14;
  const NUT_X = 68;
  const RIGHT_X = 964;

  const FRET_X = [NUT_X];
  (function computeFrets() {
    const weights = [];
    let total = 0;
    for (let f = 1; f <= Theory.FRET_COUNT; f++) {
      const w = 1.18 - ((f - 1) / (Theory.FRET_COUNT - 1)) * 0.33;
      weights.push(w);
      total += w;
    }
    const span = RIGHT_X - NUT_X;
    let cur = NUT_X;
    for (let i = 0; i < weights.length; i++) {
      cur += (weights[i] / total) * span;
      FRET_X.push(cur);
    }
  })();

  function getFretCenterX(fret) {
    if (fret === 0) return 44;
    return (FRET_X[fret - 1] + FRET_X[fret]) / 2;
  }

  function getFretLeftX(fret) {
    if (fret === 0) return 24;
    return FRET_X[fret - 1];
  }

  function getFretRightX(fret) {
    if (fret === 0) return NUT_X;
    return FRET_X[fret];
  }

  function getFretWidth(fret) {
    return getFretRightX(fret) - getFretLeftX(fret);
  }

  function getStringY(stringIdx) {
    return TOP_Y + stringIdx * STRING_GAP;
  }

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function getHeatmapColor(stats) {
    if (!stats || (stats.hits + stats.misses) === 0) return '#2c313d';
    const acc = stats.hits / (stats.hits + stats.misses);
    if (acc < 0.55) return '#dc2626';
    if (acc < 0.82) return '#d97706';
    return '#16a34a';
  }

  // Compute contiguous fret bands from a list of cells (handles wrapping, e.g., E minor Box 1 at 0..3 and 12..15)
  function computeBoxBands(cells) {
    if (!cells || !cells.length) return [];
    const fretSet = new Set(cells.map(function (c) { return c.fret; }));
    const frets = Array.from(fretSet).sort(function (a, b) { return a - b; });
    const bands = [];
    let start = frets[0];
    let prev = frets[0];
    for (let i = 1; i < frets.length; i++) {
      if (frets[i] > prev + 2) {
        bands.push({ minFret: start, maxFret: prev });
        start = frets[i];
      }
      prev = frets[i];
    }
    bands.push({ minFret: start, maxFret: prev });
    return bands;
  }

  function render(container, opts) {
    if (!container) return;
    const options = opts || {};
    const svg = el('svg', {
      class: 'fretboard-svg',
      viewBox: '0 0 ' + SVG_W + ' ' + SVG_H,
      role: 'img',
      'aria-label': 'Interactive guitar fretboard'
    });

    const defs = el('defs');
    const gradId = 'woodGrad-' + (container.id || 'fb');
    const grad = el('linearGradient', { id: gradId, x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.appendChild(el('stop', { offset: '0%', 'stop-color': '#2a1e17' }));
    grad.appendChild(el('stop', { offset: '50%', 'stop-color': '#36261d' }));
    grad.appendChild(el('stop', { offset: '100%', 'stop-color': '#231812' }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Fretboard wood
    svg.appendChild(el('rect', {
      x: NUT_X,
      y: BOARD_TOP,
      width: RIGHT_X - NUT_X,
      height: BOARD_BOTTOM - BOARD_TOP,
      rx: 4,
      fill: 'url(#' + gradId + ')',
      stroke: '#1b120e',
      'stroke-width': 1.5
    }));

    // Open-string zone
    svg.appendChild(el('rect', {
      x: 24,
      y: BOARD_TOP,
      width: NUT_X - 24,
      height: BOARD_BOTTOM - BOARD_TOP,
      rx: 3,
      fill: '#151820'
    }));

    // Inlay dots
    Theory.INLAY_FRETS.forEach(function (f) {
      const cx = getFretCenterX(f);
      const midY = (BOARD_TOP + BOARD_BOTTOM) / 2;
      if (f === 12) {
        svg.appendChild(el('circle', { cx: cx, cy: midY - STRING_GAP, r: 5, fill: '#6e6357', opacity: '0.5' }));
        svg.appendChild(el('circle', { cx: cx, cy: midY + STRING_GAP, r: 5, fill: '#6e6357', opacity: '0.5' }));
      } else {
        svg.appendChild(el('circle', { cx: cx, cy: midY, r: 5, fill: '#6e6357', opacity: '0.5' }));
      }
    });

    // Fret wires
    for (let f = 1; f <= Theory.FRET_COUNT; f++) {
      const x = FRET_X[f];
      svg.appendChild(el('line', {
        x1: x,
        y1: BOARD_TOP,
        x2: x,
        y2: BOARD_BOTTOM,
        stroke: '#9f988c',
        'stroke-width': f === 12 ? 2.5 : 1.6,
        opacity: '0.72'
      }));
    }

    // Nut
    svg.appendChild(el('rect', {
      x: NUT_X - 3,
      y: BOARD_TOP - 1,
      width: 6,
      height: BOARD_BOTTOM - BOARD_TOP + 2,
      rx: 1.5,
      fill: '#e6dcc6'
    }));

    // Strings & string names
    Theory.STRINGS.forEach(function (st, sIdx) {
      const y = getStringY(sIdx);
      const nameText = el('text', { x: 12, y: y, class: 'fb-string-name' });
      nameText.textContent = st.name;
      svg.appendChild(nameText);

      svg.appendChild(el('line', {
        x1: 26,
        y1: y,
        x2: RIGHT_X,
        y2: y,
        stroke: STRING_COLORS[sIdx],
        'stroke-width': STRING_GAUGES[sIdx],
        opacity: '0.82'
      }));
    });

    // Optional spotlight dim outside the active box so the box pops unmistakably (used in Quiz)
    if (options.boxOverlay && options.boxOverlay.cells && options.boxOverlay.cells.length && options.dimOutsideBox && !options.heatmap) {
      const dimBands = computeBoxBands(options.boxOverlay.cells);
      let cursorX = 24;
      dimBands.forEach(function (band) {
        const left = getFretLeftX(band.minFret) + 3;
        if (left > cursorX) {
          svg.appendChild(el('rect', {
            x: cursorX,
            y: BOARD_TOP,
            width: left - cursorX,
            height: BOARD_BOTTOM - BOARD_TOP,
            fill: 'rgba(10, 12, 16, 0.58)'
          }));
        }
        cursorX = getFretRightX(band.maxFret) - 3;
      });
      if (cursorX < RIGHT_X) {
        svg.appendChild(el('rect', {
          x: cursorX,
          y: BOARD_TOP,
          width: RIGHT_X - cursorX,
          height: BOARD_BOTTOM - BOARD_TOP,
          fill: 'rgba(10, 12, 16, 0.58)'
        }));
      }
    }

    // Clean Box Overlay Frame(s) — supports a single boxOverlay or multiple boxOverlays (for Extend tab!)
    const allBoxOverlays = options.boxOverlays
      ? options.boxOverlays
      : (options.boxOverlay ? [options.boxOverlay] : []);

    if (allBoxOverlays.length && !options.heatmap) {
      allBoxOverlays.forEach(function (boxObj) {
        if (!boxObj || !boxObj.cells || !boxObj.cells.length) return;
        const accentColor = boxObj.color || '#f59e0b';
        const fillTint = boxObj.fill || 'rgba(245, 158, 11, 0.14)';
        const labelFill = boxObj.labelColor || '#fde68a';
        const pillBg = boxObj.pillBg || 'rgba(245, 158, 11, 0.24)';

        const bands = computeBoxBands(boxObj.cells);
        bands.forEach(function (band) {
          const bx = getFretLeftX(band.minFret) + 3;
          const bw = getFretRightX(band.maxFret) - bx - 3;
          const by = BOARD_TOP - 4;
          const bh = (BOARD_BOTTOM - BOARD_TOP) + 8;

          svg.appendChild(el('rect', {
            x: bx,
            y: by,
            width: bw,
            height: bh,
            rx: 8,
            fill: fillTint,
            stroke: accentColor,
            'stroke-width': 2.2
          }));

          if (boxObj.label) {
            const pillW = Math.max(58, boxObj.label.length * 7.4 + 18);
            const pillX = bx + bw / 2 - pillW / 2;
            const pillY = boxObj.labelRow === 1 ? 26 : 6;
            svg.appendChild(el('rect', {
              x: pillX,
              y: pillY,
              width: pillW,
              height: 20,
              rx: 10,
              fill: pillBg,
              stroke: accentColor,
              'stroke-width': 1.4
            }));
            const txt = el('text', {
              x: bx + bw / 2,
              y: pillY + 10.5,
              class: 'fb-note-label',
              'font-size': '10.5px',
              fill: labelFill
            });
            txt.textContent = boxObj.label;
            svg.appendChild(txt);
          }
        });
      });
    }

    // Optional single-string highlight band (when Find Note asks for a specific string)
    if (options.highlightString != null && !options.heatmap) {
      const sy = getStringY(options.highlightString);
      svg.appendChild(el('rect', {
        x: 24,
        y: sy - STRING_GAP / 2 + 2,
        width: RIGHT_X - 24,
        height: STRING_GAP - 4,
        rx: 5,
        fill: 'rgba(245, 158, 11, 0.13)',
        stroke: 'rgba(245, 158, 11, 0.45)',
        'stroke-width': 1.2
      }));
    }

    // Optional subtle scope shading for non-box quiz scopes (e.g. Low E & A strings)
    if (options.scopeCells && options.scopeCells.size > 0 && !options.boxOverlay && !options.heatmap) {
      options.scopeCells.forEach(function (key) {
        const parts = key.split(':');
        const sIdx = Number(parts[0]);
        const f = Number(parts[1]);
        svg.appendChild(el('rect', {
          x: getFretLeftX(f) + 1.5,
          y: getStringY(sIdx) - STRING_GAP / 2 + 1,
          width: getFretWidth(f) - 3,
          height: STRING_GAP - 2,
          rx: 4,
          fill: 'rgba(245, 158, 11, 0.08)'
        }));
      });
    }

    // Fret numbers along bottom
    for (let f = 0; f <= Theory.FRET_COUNT; f++) {
      const isMarker = Theory.INLAY_FRETS.indexOf(f) !== -1;
      const numText = el('text', {
        x: getFretCenterX(f),
        y: BOARD_BOTTOM + 20,
        class: 'fb-fret-num',
        fill: isMarker ? '#d6dce6' : '#6f7a8e'
      });
      numText.textContent = String(f);
      svg.appendChild(numText);
    }

    // Optional triad shape connecting line
    if (options.triadShape && options.triadShape.notes && options.triadShape.notes.length === 3) {
      const pts = options.triadShape.notes
        .slice()
        .sort(function (a, b) { return a.stringIdx - b.stringIdx; })
        .map(function (n) { return getFretCenterX(n.fret) + ',' + getStringY(n.stringIdx); })
        .join(' ');
      svg.appendChild(el('polyline', {
        points: pts,
        fill: 'none',
        stroke: '#fbbf24',
        'stroke-width': 3.2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: '0.88'
      }));
    }

    const overlayLayer = el('g');
    svg.appendChild(overlayLayer);

    // Optional animated path trail & slide arrows (used in Extend the Neck tab)
    if (options.pathSteps && options.pathSteps.length > 1) {
      const activeIdx = options.activePathIdx != null ? options.activePathIdx : -1;
      for (let i = 0; i < options.pathSteps.length - 1; i++) {
        const a = options.pathSteps[i];
        const b = options.pathSteps[i + 1];
        const x1 = getFretCenterX(a.fret);
        const y1 = getStringY(a.stringIdx);
        const x2 = getFretCenterX(b.fret);
        const y2 = getStringY(b.stringIdx);

        const isPlayed = activeIdx >= i + 1;
        const isCurrentMove = activeIdx === i + 1;
        const isSlide = Boolean(b.slide);

        if (isSlide && a.stringIdx === b.stringIdx) {
          // Curved slide arc above the string so box-to-box slides stand out unmistakably
          const midX = (x1 + x2) / 2;
          const arcY = y1 - 20;
          overlayLayer.appendChild(el('path', {
            d: 'M ' + x1 + ' ' + y1 + ' Q ' + midX + ' ' + arcY + ' ' + x2 + ' ' + y2,
            fill: 'none',
            stroke: isCurrentMove ? '#38bdf8' : (isPlayed ? '#22d3ee' : 'rgba(56, 189, 248, 0.45)'),
            'stroke-width': isCurrentMove ? 3.5 : 2.5,
            'stroke-linecap': 'round'
          }));
          const sLbl = el('text', {
            x: midX,
            y: arcY - 2,
            class: 'fb-note-label',
            'font-size': '9.5px',
            fill: isCurrentMove ? '#ffffff' : '#7dd3fc'
          });
          sLbl.textContent = 'slide';
          overlayLayer.appendChild(sLbl);
        } else {
          overlayLayer.appendChild(el('line', {
            x1: x1,
            y1: y1,
            x2: x2,
            y2: y2,
            stroke: isCurrentMove ? '#fde68a' : (isPlayed ? 'rgba(245, 158, 11, 0.85)' : 'rgba(245, 158, 11, 0.25)'),
            'stroke-width': isCurrentMove ? 3.2 : (isPlayed ? 2.2 : 1.5),
            'stroke-dasharray': isPlayed ? '' : '4 3',
            'stroke-linecap': 'round'
          }));
        }
      }
    }

    const hitLayer = el('g');
    svg.appendChild(hitLayer);

    const notes = options.notes || null;
    const ghostCells = options.ghostCells || null;
    const drillMarkers = options.drillMarkers || null;
    const heatmap = options.heatmap || null;

    for (let sIdx = 0; sIdx < Theory.STRINGS.length; sIdx++) {
      for (let f = 0; f <= Theory.FRET_COUNT; f++) {
        const key = sIdx + ':' + f;
        const cx = getFretCenterX(f);
        const cy = getStringY(sIdx);
        const pc = Theory.getPcAt(sIdx, f);
        const noteText = Theory.noteName(pc, Boolean(options.useFlats));

        if (heatmap) {
          const stats = heatmap[key];
          const fill = getHeatmapColor(stats);
          const hasData = stats && (stats.hits + stats.misses) > 0;
          overlayLayer.appendChild(el('circle', {
            cx: cx,
            cy: cy,
            r: 11.5,
            fill: fill,
            stroke: hasData ? '#ffffff' : '#404859',
            'stroke-width': hasData ? 1.4 : 1,
            opacity: hasData ? '0.95' : '0.68'
          }));
          const lbl = el('text', {
            x: cx,
            y: cy,
            class: 'fb-note-label',
            'font-size': '10px',
            fill: hasData ? '#ffffff' : '#94a3b8'
          });
          lbl.textContent = noteText;
          overlayLayer.appendChild(lbl);
        } else {
          // Clear, unmistakable blank box dots during Quiz so you see the exact box shape without giving away note names
          if (ghostCells && ghostCells.has(key) && (!drillMarkers || !drillMarkers[key])) {
            overlayLayer.appendChild(el('circle', {
              cx: cx,
              cy: cy,
              r: 11,
              fill: '#3a4254',
              stroke: '#e2e8f0',
              'stroke-width': 1.8
            }));
          }

          // Clean 3-color Explore / Jam note dots
          const item = notes ? notes[key] : null;
          if (item) {
            const kind = item.kind; // 'root' | 'chord' | 'chordOutside' | 'scale' | 'compare'
            const isDim = Boolean(item.dim);
            const r = kind === 'root' ? 12.6 : (kind === 'chord' || kind === 'chordOutside' ? 12 : 10.6);

            if (kind === 'chordOutside') {
              // Chord tone outside the scale (e.g. C# of A7 over A minor pentatonic)
              overlayLayer.appendChild(el('circle', {
                cx: cx,
                cy: cy,
                r: r,
                fill: '#14171f',
                stroke: COLORS.chord,
                'stroke-width': 2.4,
                'stroke-dasharray': '4 2.5',
                opacity: isDim ? '0.35' : '1'
              }));
              const lbl = el('text', {
                x: cx,
                y: cy,
                class: 'fb-note-label',
                'font-size': item.label.length > 2 ? '8.5px' : '10.5px',
                fill: COLORS.chord,
                opacity: isDim ? '0.45' : '1'
              });
              lbl.textContent = item.label;
              overlayLayer.appendChild(lbl);
            } else {
              let fill = COLORS.scale;
              let textFill = '#ffffff';
              if (kind === 'root') fill = COLORS.root;
              else if (kind === 'chord') {
                fill = COLORS.chord;
                textFill = '#101216';
              } else if (kind === 'compare') {
                fill = COLORS.compare;
                textFill = '#071b22';
              }

              overlayLayer.appendChild(el('circle', {
                cx: cx,
                cy: cy,
                r: r,
                fill: fill,
                opacity: isDim ? '0.26' : '0.98',
                stroke: item.ring ? '#ffffff' : 'rgba(16,18,22,0.55)',
                'stroke-width': item.ring ? 2.2 : 1.1
              }));

              if (item.label) {
                const lbl = el('text', {
                  x: cx,
                  y: cy,
                  class: 'fb-note-label',
                  'font-size': item.label.length > 2 ? '9px' : '11px',
                  fill: textFill,
                  opacity: isDim ? '0.55' : '1'
                });
                lbl.textContent = item.label;
                overlayLayer.appendChild(lbl);
              }
            }
          }

          // Active chord shape grip outline on the neck (shows the exact voicing inside the scale)
          if (options.chordGripCells && options.chordGripCells.has(key)) {
            overlayLayer.appendChild(el('circle', {
              cx: cx,
              cy: cy,
              r: 15.2,
              fill: 'none',
              stroke: '#ffffff',
              'stroke-width': 2.5
            }));
          }

          // Active triad shape highlight ring
          if (options.triadShape && options.triadShape.notes) {
            const isTriad = options.triadShape.notes.some(function (n) {
              return n.stringIdx === sIdx && n.fret === f;
            });
            if (isTriad) {
              overlayLayer.appendChild(el('circle', {
                cx: cx,
                cy: cy,
                r: 15.2,
                fill: 'none',
                stroke: '#fde68a',
                'stroke-width': 2.5
              }));
            }
          }

          // Active pulsing note highlight for animated Extend runs
          if (options.activeNote && options.activeNote.stringIdx === sIdx && options.activeNote.fret === f) {
            overlayLayer.appendChild(el('circle', {
              cx: cx,
              cy: cy,
              r: 18,
              fill: 'none',
              stroke: '#38bdf8',
              'stroke-width': 2.5,
              class: 'fb-pulse-ring'
            }));
            overlayLayer.appendChild(el('circle', {
              cx: cx,
              cy: cy,
              r: 13.5,
              fill: '#38bdf8',
              stroke: '#ffffff',
              'stroke-width': 2.2
            }));
            const aLbl = el('text', {
              x: cx,
              y: cy,
              class: 'fb-note-label',
              'font-size': '11px',
              fill: '#081822'
            });
            aLbl.textContent = options.activeNote.label || noteText;
            overlayLayer.appendChild(aLbl);
          }

          // Quiz markers
          const dMark = drillMarkers ? drillMarkers[key] : null;
          if (dMark) {
            let fill = COLORS.chord;
            let textFill = '#101216';
            if (dMark.status === 'root') {
              fill = COLORS.root;
              textFill = '#ffffff';
            } else if (dMark.status === 'found' || dMark.status === 'correct') {
              fill = '#22c55e';
              textFill = '#07140b';
            } else if (dMark.status === 'wrong') {
              fill = '#ef4444';
              textFill = '#ffffff';
            }
            overlayLayer.appendChild(el('circle', {
              cx: cx,
              cy: cy,
              r: 13.5,
              fill: fill,
              stroke: '#ffffff',
              'stroke-width': 2.2
            }));
            const lbl = el('text', {
              x: cx,
              y: cy,
              class: 'fb-note-label',
              'font-size': (dMark.label && dMark.label.length > 2) ? '9.5px' : '11.5px',
              fill: textFill
            });
            lbl.textContent = dMark.label != null ? dMark.label : '?';
            overlayLayer.appendChild(lbl);
          }
        }

        // Interactive tap target
        const hitGroup = el('g', { class: 'fb-hit', 'data-string': sIdx, 'data-fret': f });
        hitGroup.appendChild(el('circle', {
          cx: cx,
          cy: cy,
          r: 14,
          fill: 'none',
          stroke: '#f59e0b',
          'stroke-width': 1.8,
          opacity: '0',
          class: 'fb-hover-ring'
        }));
        hitGroup.appendChild(el('rect', {
          x: getFretLeftX(f),
          y: cy - STRING_GAP / 2,
          width: getFretWidth(f),
          height: STRING_GAP,
          fill: 'transparent'
        }));

        if (typeof options.onFretClick === 'function') {
          hitGroup.addEventListener('click', (function (si, fr) {
            return function () { options.onFretClick(si, fr); };
          })(sIdx, f));
        }

        hitLayer.appendChild(hitGroup);
      }
    }

    container.innerHTML = '';
    container.appendChild(svg);
  }

  // Render a classic vertical guitar chord diagram SVG
  function renderChordDiagram(container, opts) {
    if (!container) return;
    const options = opts || {};
    const shape = options.shape;
    if (!shape || !shape.frets) {
      container.innerHTML = '';
      return;
    }

    const frets = shape.frets; // [E, A, D, G, B, e]
    const rootPc = options.rootPc;
    const chordDef = options.chordKey ? Theory.CHORDS[options.chordKey] : null;
    const useFlats = Boolean(options.useFlats);
    const labelMode = options.labelMode || 'notes';

    const W = 154;
    const H = 176;
    const leftX = 32;
    const topY = 30;
    const strGap = 20; // 5 gaps = 100px -> rightX = 132
    const fretGap = 24; // 5 frets = 120px -> bottomY = 150
    const numRows = 5;

    const baseFret = shape.isOpen ? 1 : Math.max(1, shape.minFret);

    const svg = el('svg', {
      class: 'chord-diagram-svg',
      viewBox: '0 0 ' + W + ' ' + H,
      role: 'img',
      'aria-label': 'Guitar chord shape diagram'
    });

    // Nut or top fret line
    if (baseFret === 1) {
      svg.appendChild(el('rect', {
        x: leftX - 1,
        y: topY - 3,
        width: strGap * 5 + 2,
        height: 5,
        rx: 1,
        fill: '#e6dcc6'
      }));
    } else {
      svg.appendChild(el('line', {
        x1: leftX,
        y1: topY,
        x2: leftX + strGap * 5,
        y2: topY,
        stroke: '#7c8596',
        'stroke-width': 1.5
      }));
      const frLbl = el('text', {
        x: 15,
        y: topY + fretGap * 0.5,
        class: 'fb-note-label',
        'font-size': '10.5px',
        fill: '#fbbf24'
      });
      frLbl.textContent = baseFret + 'fr';
      svg.appendChild(frLbl);
    }

    // Horizontal fret lines
    for (let r = 1; r <= numRows; r++) {
      svg.appendChild(el('line', {
        x1: leftX,
        y1: topY + r * fretGap,
        x2: leftX + strGap * 5,
        y2: topY + r * fretGap,
        stroke: '#475063',
        'stroke-width': 1.2
      }));
    }

    // Vertical string lines + bottom string names
    const lowToHighNames = ['E', 'A', 'D', 'G', 'B', 'e'];
    for (let i = 0; i < 6; i++) {
      const x = leftX + i * strGap;
      svg.appendChild(el('line', {
        x1: x,
        y1: topY,
        x2: x,
        y2: topY + numRows * fretGap,
        stroke: '#7c8596',
        'stroke-width': 2.2 - i * 0.22
      }));

      const sName = el('text', {
        x: x,
        y: topY + numRows * fretGap + 14,
        class: 'fb-note-label',
        'font-size': '10px',
        fill: '#8b95a7'
      });
      sName.textContent = lowToHighNames[i];
      svg.appendChild(sName);
    }

    // Notes: X for muted, O for open, filled dot for fretted
    frets.forEach(function (f, lowIdx) {
      const x = leftX + lowIdx * strGap;
      const stringIdx = 5 - lowIdx;

      if (f === null) {
        const xMark = el('text', {
          x: x,
          y: 14,
          class: 'fb-note-label',
          'font-size': '12px',
          fill: '#64748b'
        });
        xMark.textContent = '×';
        svg.appendChild(xMark);
        return;
      }

      const pc = Theory.getPcAt(stringIdx, f);
      const isRoot = pc === rootPc;
      const label = labelMode === 'intervals'
        ? Theory.getIntervalLabel(Theory.mod12(pc - rootPc), chordDef)
        : Theory.noteName(pc, useFlats);

      if (f === 0) {
        const grp = el('g', { class: 'fb-hit' });
        grp.appendChild(el('circle', {
          cx: x,
          cy: 14,
          r: 6.2,
          fill: 'none',
          stroke: isRoot ? COLORS.root : COLORS.chord,
          'stroke-width': 2
        }));
        if (typeof options.onNoteClick === 'function') {
          grp.addEventListener('click', function () {
            options.onNoteClick(Theory.getMidiAt(stringIdx, 0));
          });
        }
        svg.appendChild(grp);
      } else {
        const row = f - baseFret;
        if (row < 0 || row >= numRows) return;
        const y = topY + (row + 0.5) * fretGap;
        const grp = el('g', { class: 'fb-hit' });
        grp.appendChild(el('circle', {
          cx: x,
          cy: y,
          r: 8.6,
          fill: isRoot ? COLORS.root : COLORS.chord,
          stroke: '#101216',
          'stroke-width': 1.2
        }));
        const txt = el('text', {
          x: x,
          y: y,
          class: 'fb-note-label',
          'font-size': label.length > 2 ? '7.5px' : '8.8px',
          fill: isRoot ? '#ffffff' : '#101216'
        });
        txt.textContent = label;
        grp.appendChild(txt);

        if (typeof options.onNoteClick === 'function') {
          grp.addEventListener('click', function () {
            options.onNoteClick(Theory.getMidiAt(stringIdx, f));
          });
        }
        svg.appendChild(grp);
      }
    });

    container.innerHTML = '';
    container.appendChild(svg);
  }

  GuitarApp.Fretboard = {
    render: render,
    renderChordDiagram: renderChordDiagram
  };
})(window);
