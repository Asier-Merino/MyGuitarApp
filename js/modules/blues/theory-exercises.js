// Ejercicios de Teoría de Blues y slide: el blues (BUILD_PLAN 8, Fase 6), sin DOM: lo que se
// dibuja lo hacen las herramientas que pasa el motor en `ctx`. Cajas, blue notes y acordes se
// calculan con js/core/pentatonic.js y js/core/blues.js. Afinación estándar y solo guitarra
// (las cajas recorren las 6 cuerdas). Decisiones de la Fase 6 aprobadas por el usuario.

import { minorPentatonicBox, blueNotes, scaleSpellings } from '../../core/pentatonic.js';
import { getBluesVariant, bluesChordMidis } from '../../core/blues.js';
import { bluesDiagram } from '../../core/diagrams.js';
import { midiAt } from '../../core/fretboard-model.js';
import { mod12, interval, scalePcs } from '../../core/theory.js';
import { pickWeighted } from '../../core/stats.js';
import { fillTemplate, noteToken } from '../../core/glossary.js';
import { EXERCISE_TEXTS, UI_TEXTS } from '../../data/concepts.js';
import { positionText, positionsTextAll } from '../notes/common.js';
import { semitonesText } from '../ear/common.js';
import { fresh } from '../theory/common.js';
import {
  bluesLevels, scaleBox, boxView, noteMarkup, rootMarkup, scaleNotesMarkup, degreeText, bluesChordSpelled,
  bluesChordMarkup, bluesKeyMarkup,
} from './common.js';

const T = UI_TEXTS.blues;

const base = (slug, props) => Object.freeze({
  id: `blues.teoria.${slug}`,
  module: 'blues',
  section: 'teoria',
  slug,
  tunings: 'standard',
  roundLength: 10,
  ...props,
});

/** Color de un punto de una escala: fundamental en coral, blue note en morado, el resto en gris (4.5). */
const scaleColor = (root, pc) => (pc === root ? 'root' : interval(root, pc) === 6 ? 'blue' : 'other');

/* ===== ¿Qué acorde va en el compás X? ===== */

const BAR = EXERCISE_TEXTS['blues.teoria.que-acorde'];
const ROMANS_12 = Object.freeze(['I', 'IV', 'V']);

/** Variantes de cada nivel (tabla de la Fase 6): sin turnaround; estándar; estándar o quick change. */
export const BAR_LEVELS = bluesLevels({
  basico: { variants: Object.freeze(['no-turnaround']) },
  intermedio: { variants: Object.freeze(['standard']) },
  avanzado: { variants: Object.freeze(['standard', 'quick-change']) },
});

/** La forma de una variante, por grados: 'I I I I · IV IV I I · V IV I V'. */
export const formText = (variantId) => {
  const { bars } = getBluesVariant(variantId);
  return [0, 4, 8].map((i) => bars.slice(i, i + 4).join(' ')).join(' · ');
};

const variantTitle = (variantId) => getBluesVariant(variantId).title;

export const whichBarChord = base('que-acorde', {
  title: '¿Qué acorde va en el compás?',
  description: 'Ves la cuadrícula del blues de 12 compases y eliges el acorde de un compás.',
  howTo: BAR.howTo,
  concepts: Object.freeze(['twelve-bar-blues', 'dominant-seventh', 'progression']),
  prompt: (item) => fillTemplate(BAR.prompt, { bar: item.bar, variant: variantTitle(item.variant), key: bluesKeyMarkup(item.tonic, item) }),
  levels: BAR_LEVELS,

  generate(params, rng, { stats = {}, previousKey = null, now = Date.now(), accidentals = 'sharp' }) {
    const candidates = params.keys.flatMap((tonic) => params.variants.flatMap((variant) => [...Array(12).keys()].map((i) => ({ tonic, variant, bar: i + 1 }))));
    const keyOf = (c) => `blues:bar:${c.variant}:${c.bar}`;
    const item = fresh(() => {
      const c = pickWeighted(candidates, { keyOf, stats, rng, avoidKey: previousKey, now });
      return { ...c, key: keyOf(c) };
    }, previousKey);
    const bars = bluesDiagram({ key: item.tonic, variant: item.variant }, { accidentals });
    return { ...item, accidentals, bars, answer: bars[item.bar - 1].roman, options: [...ROMANS_12] };
  },
  render(item, container, ctx) {
    const grid = ctx.bluesGrid(item.bars, { hidden: true, question: item.bar - 1, playable: false });
    container.append(grid);
    ctx.answerButtons(item.options.map((roman) => ({
      value: roman,
      label: [`${roman}7 · `, ctx.chordLabel(bluesChordSpelled(item.tonic, roman, item))],
    })));
    return { reveal: () => grid.reveal(item.bar - 1, 'correct') };
  },
  check(item, answer) {
    const key = bluesKeyMarkup(item.tonic, item);
    const variant = variantTitle(item.variant);
    const label = fillTemplate(BAR.missLabel, { bar: item.bar, variant, key });
    if (answer === item.answer) return { correct: true, feedback: null, why: null, label };
    const vars = {
      bar: item.bar, key, variant, roman: item.answer,
      answer: bluesChordMarkup(item.tonic, item.answer, item),
      chosen: answer ? bluesChordMarkup(item.tonic, answer, item) : '',
    };
    const feedback = fillTemplate(answer ? BAR.feedbackWrong : BAR.feedbackTimeout, vars);
    let why = fillTemplate(BAR.why, { ...vars, form: formText(item.variant) });
    if (item.bar >= 11) why += item.variant === 'no-turnaround' ? BAR.whyNoTurnaround : BAR.whyTurnaround;
    else if (item.bar === 2 && item.variant === 'quick-change') why += BAR.whyQuickChange;
    else if (item.bar === 9 || item.bar === 10) why += BAR.whyNineTen;
    if (answer) why += fillTemplate(BAR.whyChosen, { chosen: vars.chosen, chosenRoman: answer });
    return { correct: false, feedback, why, label };
  },
  answerMarkup: (roman) => `${roman}7`,
  sound: (item) => ({ strum: bluesChordMidis(item.bars[item.bar - 1]) }),
  review: (item, ctx) => ctx.bluesGrid(item.bars, { question: item.bar - 1 }),
  statKeys: (item) => [item.key],
});

/* ===== ¿Es nota de la escala? ===== */

const IN = EXERCISE_TEXTS['blues.teoria.es-de-la-escala'];

/** Escalas de cada nivel (decisión de la Fase 6). */
export const IN_SCALE_LEVELS = bluesLevels({
  basico: { scales: Object.freeze(['minorPentatonic']) },
  intermedio: { scales: Object.freeze(['minorPentatonic', 'blues']) },
  avanzado: { scales: Object.freeze(['minorPentatonic', 'blues', 'majorPentatonic']) },
});

/** Puntos de la zona de una caja (un traste más a cada lado), con su nota y si es de la escala. */
export function scaleZone(root, scale, box) {
  const { fromFret, toFret } = boxView(scaleBox(root, scale, box));
  const pcs = scalePcs(root, scale);
  const out = [];
  for (const string of [6, 5, 4, 3, 2, 1]) {
    for (let fret = fromFret; fret <= toFret; fret++) {
      const midi = midiAt(string, fret);
      out.push({ string, fret, midi, pc: mod12(midi), inScale: pcs.includes(mod12(midi)) });
    }
  }
  return { fromFret, toFret, points: out };
}

export const inScale = base('es-de-la-escala', {
  title: '¿Es nota de la escala?',
  description: 'Ves un punto del mástil y decides si su nota es de la escala.',
  howTo: IN.howTo,
  concepts: Object.freeze(['minor-pentatonic', 'blues-scale', 'major-pentatonic']),
  prompt: (item) => fillTemplate(IN.prompt, { scale: T.scaleNames[item.scale], root: rootMarkup(item.root, item.scale, item) }),
  levels: IN_SCALE_LEVELS,

  generate(params, rng, { stats = {}, previousKey = null, now = Date.now(), accidentals = 'sharp' }) {
    const make = () => {
      const root = rng.pick(params.keys);
      const scale = rng.pick(params.scales);
      const box = rng.pick(params.boxes);
      const zone = scaleZone(root, scale, box);
      const wanted = rng.next() < 0.5; // la mitad, sí
      const pool = zone.points.filter((p) => p.inScale === wanted);
      const keyOf = (p) => `blues:in-scale:${scale}:${interval(root, p.pc)}`;
      const p = pickWeighted(pool, { keyOf, stats, rng, avoidKey: previousKey, now });
      return { key: keyOf(p), root, scale, box, accidentals, ...zone, ...p, answer: p.inScale ? 'yes' : 'no' };
    };
    return fresh(make, previousKey);
  },
  render(item, container, ctx) {
    container.append(ctx.fretboard({
      fromFret: item.fromFret, toFret: item.toFret, dense: true,
      markers: [{ string: item.string, fret: item.fret, pc: item.pc, spelling: noteSpelling(item), color: 'amber' }],
    }));
    ctx.answerButtons([{ value: 'yes', label: T.yes }, { value: 'no', label: T.no }]);
  },
  check(item, answer) {
    const vars = {
      string: item.string, fret: item.fret,
      scale: T.scaleNames[item.scale], root: rootMarkup(item.root, item.scale, item),
      note: noteMarkup(item.root, item.scale, item.pc, item), degree: degreeText(item.root, item.pc),
    };
    const label = fillTemplate(IN.missLabel, vars);
    if (answer === item.answer) return { correct: true, feedback: null, why: null, label };
    const template = answer
      ? (item.inScale ? IN.feedbackIn : IN.feedbackOut)
      : (item.inScale ? IN.feedbackTimeoutIn : IN.feedbackTimeoutOut);
    const feedback = fillTemplate(template, vars);
    let why = fillTemplate(IN.whyNotes, { ...vars, notes: scaleNotesMarkup(item.root, item.scale, item), formula: T.formulas[item.scale] });
    why += fillTemplate(item.inScale ? IN.whyIn : IN.whyOut, { ...vars, semis: semitonesText(interval(item.root, item.pc)) });
    if (!item.inScale && item.scale === 'minorPentatonic' && interval(item.root, item.pc) === 6) why += fillTemplate(IN.whyBlue, vars);
    return { correct: false, feedback, why, label };
  },
  answerMarkup: (v) => (v === 'yes' ? T.yes : T.no),
  sound: (item) => ({ midi: [item.midi] }),
  review(item, ctx) {
    const markers = item.points.filter((p) => p.inScale && !(p.string === item.string && p.fret === item.fret))
      .map((p) => ({ string: p.string, fret: p.fret, pc: p.pc, spelling: noteSpelling({ ...item, pc: p.pc }), color: scaleColor(item.root, p.pc) }));
    markers.push({ string: item.string, fret: item.fret, pc: item.pc, spelling: noteSpelling(item), color: 'amber' });
    return [ctx.fretboard({ fromFret: item.fromFret, toFret: item.toFret, dense: true, markers }), ctx.text(T.reviewLegend, 'practice__legend')];
  },
  statKeys: (item) => [item.key],
});

/** Deletreo de la nota de un punto: el de la escala, o null (preferencia ♯/♭) si no es de ella. */
function noteSpelling(item) {
  return scaleSpellings(item.root, item.scale, item).find((n) => n.pc === item.pc)?.spelling;
}

/* ===== Completa la caja ===== */

const FILL = EXERCISE_TEXTS['blues.teoria.completa-la-caja'];

export const FILL_BOX_LEVELS = bluesLevels();

/** Marcadores de una caja de la pentatónica menor, con colores de escala. */
const boxMarkers = (root, positions, opts) => positions.map((p) => ({
  string: p.string, fret: p.fret, pc: p.pc, spelling: scaleSpellings(root, 'minorPentatonic', opts).find((n) => n.pc === p.pc).spelling, color: scaleColor(root, p.pc),
}));

export const completeBox = base('completa-la-caja', {
  answerBy: 'tap',
  title: 'Completa la caja',
  description: 'A una caja de la pentatónica le falta una nota y tocas dónde va.',
  howTo: FILL.howTo,
  concepts: Object.freeze(['pentatonic-boxes', 'minor-pentatonic']),
  prompt: (item) => fillTemplate(FILL.prompt, { box: item.box, root: rootMarkup(item.root, 'minorPentatonic', item) }),
  levels: FILL_BOX_LEVELS,

  generate(params, rng, { stats = {}, previousKey = null, now = Date.now(), accidentals = 'sharp' }) {
    const make = () => {
      const root = rng.pick(params.keys);
      const box = rng.pick(params.boxes);
      const positions = minorPentatonicBox(root, box);
      const keyOf = (p) => `blues:box:${box}:${positions.indexOf(p)}`;
      const missing = pickWeighted(positions, { keyOf, stats, rng, avoidKey: previousKey, now });
      return { key: keyOf(missing), root, box, accidentals, positions, missing, ...boxView(positions), answer: { string: missing.string, fret: missing.fret } };
    };
    return fresh(make, previousKey);
  },
  render(item, container, ctx) {
    const shown = boxMarkers(item.root, item.positions.filter((p) => p !== item.missing), item);
    let done = false;
    const board = ctx.fretboard({
      fromFret: item.fromFret,
      toFret: item.toFret,
      markers: shown,
      onTap(string, fret) {
        if (done || shown.some((m) => m.string === string && m.fret === fret)) return;
        ctx.answer({ string, fret, midi: ctx.midiAt(string, fret) });
      },
    });
    container.append(board);
    return {
      reveal(result, value) {
        done = true;
        const m = item.missing;
        board.setMarkers([
          ...shown,
          { string: m.string, fret: m.fret, pc: m.pc, state: 'correct' },
          ...(value && !result.correct ? [{ string: value.string, fret: value.fret, pc: mod12(value.midi), state: 'wrong' }] : []),
        ]);
      },
    };
  },
  check(item, value) {
    const m = item.missing;
    const root = rootMarkup(item.root, 'minorPentatonic', item);
    const note = noteMarkup(item.root, 'minorPentatonic', m.pc, item);
    const label = fillTemplate(FILL.missLabel, { box: item.box, root });
    if (value && value.string === m.string && value.fret === m.fret) return { correct: true, feedback: null, why: null, label };
    const vars = { root, note, string: m.string, fret: m.fret };
    const feedback = fillTemplate(value ? FILL.feedbackWrong : FILL.feedbackTimeout, vars);
    const present = item.positions.find((p) => p.string === m.string && p !== m);
    let why = fillTemplate(FILL.why, {
      ...vars, notes: scaleNotesMarkup(item.root, 'minorPentatonic', item), present: noteMarkup(item.root, 'minorPentatonic', present.pc, item),
    });
    if (value) {
      const chosenPc = mod12(value.midi);
      const inScale = scalePcs(item.root, 'minorPentatonic').includes(chosenPc);
      why += fillTemplate(inScale ? FILL.whyChosenIn : FILL.whyChosenOut, {
        chosenString: value.string, chosenFret: value.fret, chosen: noteMarkup(item.root, 'minorPentatonic', chosenPc, item),
      });
    }
    return { correct: false, feedback, why, label };
  },
  answerMarkup: (value) => positionText(value),
  sound: (item) => ({ midi: [item.missing.midi] }),
  review(item, ctx) {
    const markers = boxMarkers(item.root, item.positions, item).map((p) => (p.string === item.missing.string && p.fret === item.missing.fret ? { ...p, color: 'amber' } : p));
    return [ctx.fretboard({ fromFret: item.fromFret, toFret: item.toFret, dense: true, markers }), ctx.text(T.boxReviewLegend, 'practice__legend')];
  },
  statKeys: (item) => [item.key],
});

/* ===== ¿Dónde está la blue note? ===== */

const BLUE = EXERCISE_TEXTS['blues.teoria.blue-note'];

export const BLUE_LEVELS = bluesLevels();

/** Deletreo de la blue note de una tonalidad: la b5, con la letra de la 5ª (Mi♭ en La). */
export const blueSpelling = (root, opts) => scaleSpellings(root, 'blues', opts).find((n) => n.semitones === 6).spelling;

export const whereBlueNote = base('blue-note', {
  answerBy: 'tap',
  title: '¿Dónde está la blue note?',
  description: 'Ves una caja de la pentatónica y tocas sus blue notes.',
  howTo: BLUE.howTo,
  concepts: Object.freeze(['blue-note', 'blues-scale', 'tritone']),
  prompt: (item) => fillTemplate(BLUE.prompt, { box: item.box, root: rootMarkup(item.root, 'minorPentatonic', item) }),
  levels: BLUE_LEVELS,

  generate(params, rng, { stats = {}, previousKey = null, now = Date.now(), accidentals = 'sharp' }) {
    const candidates = params.keys.flatMap((root) => params.boxes.map((box) => ({ root, box })));
    const keyOf = (c) => `blues:blue:${c.box}`;
    const make = () => {
      const { root, box } = pickWeighted(candidates, { keyOf, stats, rng, avoidKey: previousKey, now });
      const positions = minorPentatonicBox(root, box);
      const answers = blueNotes(root, box);
      return {
        key: `${keyOf({ box })}:${root}`, statKey: keyOf({ box }), root, box, accidentals, positions, answers, ...boxView(positions),
        timeLimit: params.timeLimit ? params.timeLimit * answers.length : null,
        answer: { positions: answers },
      };
    };
    return fresh(make, previousKey);
  },
  render(item, container, ctx) {
    const shown = boxMarkers(item.root, item.positions, item);
    const found = [];
    let done = false;
    const blueMarker = (a, state) => ({ string: a.string, fret: a.fret, pc: a.pc, spelling: blueSpelling(item.root, item), state });
    const board = ctx.fretboard({
      fromFret: item.fromFret,
      toFret: item.toFret,
      markers: shown,
      onTap(string, fret) {
        if (done) return;
        const hit = item.answers.find((a) => a.string === string && a.fret === fret);
        if (hit && found.includes(hit)) return;
        if (hit) {
          found.push(hit);
          board.setMarkers([...shown, ...found.map((a) => blueMarker(a, 'correct'))]);
          if (found.length === item.answers.length) ctx.answer({ found: found.length, wrong: null });
          return;
        }
        ctx.answer({ found: found.length, wrong: { string, fret, midi: ctx.midiAt(string, fret) } });
      },
    });
    container.append(board);
    return {
      reveal(result, value) {
        done = true;
        board.setMarkers([
          ...shown,
          ...item.answers.map((a) => blueMarker(a, 'correct')),
          ...(value?.wrong ? [{ string: value.wrong.string, fret: value.wrong.fret, pc: mod12(value.wrong.midi), state: 'wrong' }] : []),
        ]);
      },
    };
  },
  check(item, value) {
    const root = rootMarkup(item.root, 'minorPentatonic', item);
    const vars = { root, blue: noteToken(blueSpelling(item.root, item)), where: positionsTextAll(item.answers), box: item.box };
    const label = fillTemplate(BLUE.missLabel, vars);
    if (value && !value.wrong && value.found === item.answers.length) return { correct: true, feedback: null, why: null, label };
    const feedback = value?.wrong
      ? fillTemplate(BLUE.feedbackWrong, { ...vars, chosen: `{{pc:${mod12(value.wrong.midi)}}}` })
      : fillTemplate(BLUE.feedbackTimeout, vars);
    return { correct: false, feedback, why: fillTemplate(BLUE.why, vars), label };
  },
  answerMarkup: (value) => (value.wrong ? positionText(value.wrong) : positionsTextAll(value.positions)),
  sound: (item) => ({ midi: item.answers.map((a) => a.midi) }),
  review(item, ctx) {
    const markers = [
      ...boxMarkers(item.root, item.positions, item),
      ...item.answers.map((a) => ({ string: a.string, fret: a.fret, pc: a.pc, spelling: blueSpelling(item.root, item), color: 'blue' })),
    ];
    return [ctx.fretboard({ fromFret: item.fromFret, toFret: item.toFret, dense: true, markers }), ctx.text(T.blueReviewLegend, 'practice__legend')];
  },
  statKeys: (item) => [item.statKey],
});

export const BLUES_THEORY_EXERCISES = Object.freeze([whichBarChord, inScale, completeBox, whereBlueNote]);
