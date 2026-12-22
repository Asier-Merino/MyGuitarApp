// Consulta de Blues y slide: el blues (BUILD_PLAN 6.6.5 y Fase 6): se elige la escala
// (pentatónica menor, escala blues o pentatónica mayor), la tonalidad y una caja o todo el
// mástil; debajo, el blues de 12 compases de esa tonalidad (las 3 variantes) y los licks en esa
// tonalidad, con su tablatura, el selector de velocidad y «Ver en el mástil». Todo se calcula
// con js/core/pentatonic.js, js/core/blues.js y js/core/licks.js. Solo guitarra.

import { h, render, button, segmented } from '../../ui/components.js';
import { renderScreen } from '../../screens/screen.js';
import { NoteLabel } from '../../ui/note-label.js';
import { Fretboard } from '../../ui/fretboard.js';
import { FunctionLegend } from '../../ui/concept-diagram.js';
import { BluesGrid } from '../../ui/blues-grid.js';
import { Tab } from '../../ui/tab.js';
import { richText } from '../../ui/term.js';
import { scaleOnNeck, scaleSpellings, relativeMinor, rootSpelling, boxWindow } from '../../core/pentatonic.js';
import { bluesDiagram } from '../../core/diagrams.js';
import { lickIn, lickTab, licksFor } from '../../core/licks.js';
import { interval } from '../../core/theory.js';
import { fillTemplate, noteToken } from '../../core/glossary.js';
import { BLUES_KEYS, BLUES_VARIANTS } from '../../data/blues.js';
import { LICKS } from '../../data/licks.js';
import { LEVELS, getModule } from '../../data/modules.js';
import { UI_TEXTS } from '../../data/concepts.js';
import { STANDARD } from '../../data/tunings.js';
import { settings } from '../../state.js';
import { playSequence } from '../../audio/synth.js';
import { scaleBox, bluesChordMarkup } from './common.js';

const T = UI_TEXTS.blues;
const SCALES = Object.freeze(['minorPentatonic', 'blues', 'majorPentatonic']);
const LICK_BPM = 80;

// Lo elegido se conserva mientras la app está abierta.
const state = { scale: 'minorPentatonic', key: BLUES_KEYS.avanzado[0], view: 1, variant: BLUES_VARIANTS[0].id, style: 'all' };

const levelTitle = (id) => LEVELS.find((l) => l.id === id).title;

export function renderBluesReference(view, params, nav) {
  const selectEl = h('div', { class: 'reference__filter key-filter' });
  const detailEl = h('div', { class: 'blues-ref' });
  let stopSound = null;

  const chips = (label, items, isPressed, onPick) => h('div', { class: 'chips', role: 'group', 'aria-label': label },
    h('span', { class: 'chips__label' }, label),
    items.map(({ value, content }) => h('button', {
      type: 'button', class: 'chip', 'aria-pressed': String(isPressed(value)), onClick: () => onPick(value),
    }, content)));

  const draw = () => {
    stopSound?.();
    const accidentals = settings.get('accidentals');
    const { scale, key } = state;
    const spell = scaleSpellings(key, scale, { accidentals });
    const rootLabel = (k) => NoteLabel(k, { spelling: rootSpelling(k, scale, { accidentals }) });

    render(selectEl,
      chips(T.scale, SCALES.map((s) => ({ value: s, content: T.scaleTitles[s] })), (s) => s === scale, (s) => { state.scale = s; draw(); }),
      chips(T.key, BLUES_KEYS.avanzado.map((k) => ({ value: k, content: rootLabel(k) })), (k) => k === key, (k) => { state.key = k; draw(); }),
      chips(T.view, [...[1, 2, 3, 4, 5].map((n) => ({ value: n, content: String(n) })), { value: 'whole', content: T.wholeNeck }],
        (v) => v === state.view, (v) => { state.view = v; draw(); }));

    // La escala en el mástil: una caja o todo el mástil (0–15).
    const whole = state.view === 'whole';
    const positions = whole ? scaleOnNeck(key, scale) : scaleBox(key, scale, state.view);
    const color = (pc) => (pc === key ? 'root' : interval(key, pc) === 6 ? 'blue' : 'other');
    const markers = positions.map((p) => ({ string: p.string, fret: p.fret, pc: p.pc, spelling: spell.find((n) => n.pc === p.pc).spelling, color: color(p.pc) }));
    const win = whole ? { fromFret: 0, toFret: 15 } : boxWindow(positions);
    const hint = whole ? T.wholeHint
      : fillTemplate(scale === 'majorPentatonic' ? T.majorBoxHint : T.boxHint, {
        box: state.view, from: win.fromFret, to: win.toFret, relative: noteToken(rootSpelling(relativeMinor(key), 'minorPentatonic', { accidentals })),
      });
    const listen = !whole && button({
      label: 'Escuchar la caja',
      iconName: 'play',
      onClick: () => { stopSound?.(); stopSound = playSequence([...positions].sort((a, b) => a.midi - b.midi).map((p) => p.midi), { gap: 0.35 }); },
    });

    // Blues de 12 compases y licks de esa tonalidad.
    const bars = bluesDiagram({ key, variant: state.variant }, { accidentals });
    const licks = licksFor(LICKS, { style: state.style });
    const lickCards = licks.map((l) => {
      const moved = lickIn(l, key);
      return h('article', { class: 'card lick-card' },
        h('h3', { class: 'lick-card__title' }, fillTemplate(T.lickTitle, { id: l.id, style: T.styles[l.style], level: levelTitle(l.level) })),
        richText(fillTemplate(T.lickTarget, { roman: l.target, chord: bluesChordMarkup(key, l.target, { accidentals }) }), { className: 'lick-card__target' }),
        Tab(lickTab(moved), { tuning: STANDARD, bpm: LICK_BPM, swing: true, player: true, fretboardToggle: true, label: `Tablatura del lick ${l.id}` }));
    });

    render(detailEl,
      h('div', { class: 'chord-ref__head key-ref__head' }, rootLabel(key), h('span', { class: 'key-ref__mayor' }, T.scaleNames[scale])),
      richText(hint, { className: 'key-ref__hint' }),
      Fretboard({ fromFret: whole ? 0 : Math.max(0, win.fromFret - 1), toFret: whole ? 15 : Math.min(15, win.toFret + 1), markers, playOnTap: true, label: 'La escala en el mástil' }),
      FunctionLegend(markers.map((m) => m.color)),
      listen && h('div', { class: 'btn-row' }, listen),
      h('h2', { class: 'section-title' }, T.grid),
      segmented({ label: T.variant, value: state.variant, options: BLUES_VARIANTS.map((v) => ({ value: v.id, label: v.title })), onChange: (v) => { state.variant = v; draw(); } }),
      h('p', { class: 'key-ref__hint' }, T.gridHint),
      BluesGrid(bars, { label: `${T.grid}: ${BLUES_VARIANTS.find((v) => v.id === state.variant).title}` }),
      h('h2', { class: 'section-title' }, T.licks),
      segmented({ label: T.style, value: state.style, options: Object.entries(T.styles).map(([value, label]) => ({ value, label })), onChange: (v) => { state.style = v; draw(); } }),
      h('div', { class: 'lick-list' }, lickCards));
  };

  renderScreen(view, {
    title: getModule(params.module).title,
    nav,
    help: 'referenceBlues',
    className: 'reference',
    content: [selectEl, detailEl],
  });
  draw();
  return () => stopSound?.();
}
