// Ejercicios de Teoría del blues (Fase 6A) y lo que dicen sus fichas, su lección y sus ayudas,
// comprobados con la teoría (5.3, 5.4 y fórmulas de 4.4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  whichBarChord, inScale, completeBox, whereBlueNote, BAR_LEVELS, IN_SCALE_LEVELS, scaleZone, formText, blueSpelling,
} from '../js/modules/blues/theory-exercises.js';
import { BOX_LEVELS } from '../js/modules/blues/common.js';
import { minorPentatonicBox, blueNotes, boxWindow, majorPentatonicBox, relativeMinor } from '../js/core/pentatonic.js';
import { bluesBars } from '../js/core/blues.js';
import { BLUES_KEYS } from '../js/data/blues.js';
import { scalePcs, mod12, interval } from '../js/core/theory.js';
import { midiAt } from '../js/core/fretboard-model.js';
import { createRng } from '../js/core/random.js';
import { parseRichText, plainText } from '../js/core/glossary.js';
import { LEVEL_IDS } from '../js/data/modules.js';
import { EXERCISE_TEXTS, getConcept, LESSONS } from '../js/data/concepts.js';
import { LETTER_PC } from '../js/core/notation.js';
import { PLANNED_EXERCISES } from '../js/data/modules.js';

const { A, E } = LETTER_PC;
const ctx = (extra = {}) => ({ stats: {}, accidentals: 'sharp', now: 0, ...extra });
/** Repite generate unas veces con el mismo azar. */
function items(ex, level, n = 60) {
  const rng = createRng(11);
  const out = [];
  let previousKey = null;
  for (let i = 0; i < n; i++) {
    const item = ex.generate(ex.levels[level], rng, ctx({ previousKey }));
    previousKey = item.key;
    out.push(item);
  }
  return out;
}
const parses = (text) => { assert.doesNotThrow(() => parseRichText(text)); return text; };

test('el blues es solo de guitarra y de afinación estándar; los de Práctica llegan en la 6B', () => {
  const planned = PLANNED_EXERCISES.filter((e) => e.module === 'blues');
  assert.equal(planned.filter((e) => e.section === 'teoria').length, 4);
  assert.equal(planned.filter((e) => e.section === 'practica').length, 5);
  for (const e of planned) {
    assert.deepEqual(e.instruments, ['guitar'], e.id);
    assert.equal(e.tunings, 'standard', e.id);
  }
  for (const ex of [whichBarChord, inScale, completeBox, whereBlueNote]) assert.equal(ex.tunings, 'standard');
});

test('¿Qué acorde va en el compás?: el acorde de la tabla 5.4, con las variantes y tonalidades de cada nivel', () => {
  assert.deepEqual(LEVEL_IDS.map((l) => BAR_LEVELS[l].variants), [['no-turnaround'], ['standard'], ['standard', 'quick-change']]);
  for (const level of LEVEL_IDS) {
    const seen = new Set();
    for (const item of items(whichBarChord, level)) {
      assert.ok(BLUES_KEYS[level].includes(item.tonic));
      assert.ok(BAR_LEVELS[level].variants.includes(item.variant));
      assert.equal(item.answer, bluesBars(item.tonic, item.variant)[item.bar - 1].roman);
      assert.equal(item.bars[item.bar - 1].root, bluesBars(item.tonic, item.variant)[item.bar - 1].root);
      seen.add(item.bar);
      assert.equal(whichBarChord.check(item, item.answer).correct, true);
      const wrong = item.options.find((o) => o !== item.answer);
      const r = whichBarChord.check(item, wrong);
      assert.equal(r.correct, false);
      assert.ok(parses(r.why).includes(formText(item.variant)));
      parses(r.feedback);
      parses(whichBarChord.check(item, null).feedback);
    }
    assert.ok(seen.size >= 8, `${level}: casi todos los compases salen`);
  }
  assert.equal(formText('standard'), 'I I I I · IV IV I I · V IV I V');
});

test('¿Es nota de la escala?: la respuesta coincide con la fórmula de la escala, sale «sí» y «no» y el punto cae cerca de la caja', () => {
  assert.deepEqual(LEVEL_IDS.map((l) => IN_SCALE_LEVELS[l].scales.length), [1, 2, 3]);
  for (const level of LEVEL_IDS) {
    const answers = new Set();
    for (const item of items(inScale, level, 120)) {
      const pcs = scalePcs(item.root, item.scale);
      assert.equal(item.answer, pcs.includes(mod12(midiAt(item.string, item.fret))) ? 'yes' : 'no');
      answers.add(item.answer);
      const box = item.scale === 'majorPentatonic' ? majorPentatonicBox(item.root, item.box)
        : minorPentatonicBox(item.root, item.box);
      const { fromFret, toFret } = boxWindow(box);
      assert.ok(item.fret >= Math.max(0, fromFret - 1) && item.fret <= Math.min(15, toFret + 1));
      assert.ok(IN_SCALE_LEVELS[level].scales.includes(item.scale));
      assert.ok(BLUES_KEYS[level].includes(item.root));
      const r = inScale.check(item, item.answer === 'yes' ? 'no' : 'yes');
      assert.equal(r.correct, false);
      parses(r.why);
      parses(r.feedback);
    }
    assert.deepEqual([...answers].sort(), ['no', 'yes'], level);
  }
  // La blue note (b5) no es de la pentatónica, y el «¿Por qué?» lo dice.
  const zone = scaleZone(A, 'minorPentatonic', 1);
  const blue = zone.points.find((p) => p.string === 5 && p.fret === 6);
  assert.equal(blue.inScale, false);
  const item = { key: 'x', root: A, scale: 'minorPentatonic', box: 1, accidentals: 'sharp', ...zone, ...blue, answer: 'no' };
  assert.match(inScale.check(item, 'yes').why, /blue-note/);
});

test('Completa la caja: la nota que falta es de la caja y es la única que falta en su cuerda', () => {
  for (const level of LEVEL_IDS) {
    for (const item of items(completeBox, level)) {
      assert.ok(BOX_LEVELS[level].includes(item.box));
      const box = minorPentatonicBox(item.root, item.box);
      assert.ok(box.some((p) => p.string === item.missing.string && p.fret === item.missing.fret));
      // En la ventana de la caja, su cuerda tiene exactamente dos notas de la escala: la respuesta no es ambigua.
      const { fromFret, toFret } = boxWindow(box);
      const pcs = scalePcs(item.root, 'minorPentatonic');
      let inWindow = 0;
      for (let f = fromFret; f <= toFret; f++) if (pcs.includes(mod12(midiAt(item.missing.string, f)))) inWindow += 1;
      assert.equal(inWindow, 2, `${item.root} caja ${item.box} cuerda ${item.missing.string}`);
      const ok = completeBox.check(item, { string: item.missing.string, fret: item.missing.fret, midi: item.missing.midi });
      assert.equal(ok.correct, true);
      const other = { string: item.missing.string, fret: item.missing.fret === fromFret ? toFret : fromFret };
      const r = completeBox.check(item, { ...other, midi: midiAt(other.string, other.fret) });
      assert.equal(r.correct, false);
      parses(r.why);
      parses(completeBox.check(item, null).feedback);
    }
  }
});

test('¿Dónde está la blue note?: las respuestas son las b5 dentro de la caja y el tiempo se multiplica por cuántas hay', () => {
  for (const level of LEVEL_IDS) {
    for (const item of items(whereBlueNote, level)) {
      assert.deepEqual(item.answers, blueNotes(item.root, item.box));
      for (const a of item.answers) assert.equal(interval(item.root, a.pc), 6);
      assert.equal(item.timeLimit, whereBlueNote.levels[level].timeLimit ? whereBlueNote.levels[level].timeLimit * item.answers.length : null);
      assert.equal(whereBlueNote.check(item, { found: item.answers.length, wrong: null }).correct, true);
      const r = whereBlueNote.check(item, { found: 0, wrong: { string: 6, fret: item.fromFret, midi: midiAt(6, item.fromFret) } });
      assert.equal(r.correct, false);
      parses(r.why);
    }
  }
  // La blue note se escribe como 5ª disminuida: Mi♭ en La, Si♭ en Mi.
  assert.deepEqual(blueSpelling(A), { letter: 'E', accidental: -1 });
  assert.deepEqual(blueSpelling(E), { letter: 'B', accidental: -1 });
});

test('los textos de cada nivel nombran las tonalidades de BLUES_KEYS y las cajas de la tabla de la Fase 6', () => {
  const names = { 9: '{{A}}', 4: '{{E}}', 7: '{{G}}', 0: '{{C}}', 2: '{{D}}' };
  for (const id of ['blues.teoria.que-acorde', 'blues.teoria.es-de-la-escala', 'blues.teoria.completa-la-caja', 'blues.teoria.blue-note']) {
    const howTo = EXERCISE_TEXTS[id].howTo;
    parses(howTo);
    const [basico, rest] = howTo.split('Intermedio:');
    const [intermedio, avanzado] = rest.split('Avanzado:');
    assert.ok(basico.includes(names[9]) && !basico.includes(names[4]), `${id}: Básico solo en La`);
    assert.ok(intermedio.includes(names[4]), `${id}: Intermedio con Mi`);
    for (const k of [7, 0, 2]) assert.ok(avanzado.includes(names[k]), `${id}: Avanzado con ${k}`);
  }
});

test('lo que dicen las fichas y la lección coincide con la teoría', () => {
  // «Entre sus notas no hay ningún semitono» (pentatónica menor).
  const minor = scalePcs(A, 'minorPentatonic').sort((a, b) => a - b);
  for (let i = 0; i < minor.length; i++) assert.notEqual(mod12(minor[(i + 1) % minor.length] - minor[i]), 1);
  // «En la caja 1 de La está dos veces: 5ª cuerda, traste 6, y 3ª, traste 8» (blue note).
  assert.match(getConcept('blue-note').summary, /5ª cuerda, traste 6, y en la 3ª, traste 8/);
  assert.deepEqual(blueNotes(A, 1).map((p) => [p.string, p.fret]), [[5, 6], [3, 8]]);
  // «Zonas de 4 o 5 trastes» (cajas), en las 12 tonalidades.
  for (let k = 0; k < 12; k++) {
    for (const n of [1, 2, 3, 4, 5]) {
      const { fromFret, toFret } = boxWindow(minorPentatonicBox(k, n));
      assert.ok([4, 5].includes(toFret - fromFret + 1));
    }
  }
  // «La mayor y Fa♯ menor»: relativa 3 semitonos más abajo, y la caja de los trastes 2 a 5.
  assert.equal(relativeMinor(A), LETTER_PC.F + 1);
  assert.deepEqual(boxWindow(majorPentatonicBox(A, 1)), { fromFret: 2, toFret: 5 });
  // Lección: «la caja 1, del traste 5 al 8».
  assert.match(plainText(LESSONS.blues.cards[0].text), /del traste 5 al 8/);
  assert.deepEqual(boxWindow(minorPentatonicBox(A, 1)), { fromFret: 5, toFret: 8 });
});
