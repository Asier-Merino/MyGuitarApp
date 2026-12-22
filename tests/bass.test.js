// Cimientos multiinstrumento (BUILD_PLAN, Fase 5.5), comprobados con un bajo de prueba que
// solo existe aquí (no aparece en la app): 4 cuerdas, Mi La Re Sol, MIDI 28 33 38 43.
// Todo se comprueba con la teoría (MIDI, semitonos, cuartas justas), no contra el propio código.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STANDARD_TUNING, stringsOf, stringCount, lowToHigh, resolveStrings, isValidTuning, midiAt, pcAt,
  positionsOf, octaveShapes, octavesOf, unisonsOf, unisonOn, tuningChanges, formatTuningChanges,
} from '../js/core/fretboard-model.js';
import { mod12 } from '../js/core/theory.js';
import { LETTER_PC } from '../js/core/notation.js';
import { validateTab, tabFromNotes } from '../js/core/tab.js';
import { warmupOutward, warmupLap, lapBeats } from '../js/core/warmup.js';
import { earRange, startNotes, pairOnOneString, positionsOfMidi } from '../js/core/ear.js';
import { EXERCISES } from '../js/engine/exercise-registry.js';
import { PLANNED_EXERCISES, LEVEL_IDS, getModule, sectionModules, moduleExercises, toolsFor, SECTION_MODULES } from '../js/data/modules.js';
import { intervalPairs } from '../js/modules/theory/theory-exercises.js';
import { createRng } from '../js/core/random.js';

/** El bajo de prueba: cuerda 1 = Sol (G2), 4 = Mi (E1). */
const BASS = Object.freeze({ 1: 43, 2: 38, 3: 33, 4: 28 });
const BASS_ID = 'test-bass';

test('bajo de prueba: 4 cuerdas, numeradas de la 1 (aguda) a la 4 (grave)', () => {
  assert.ok(isValidTuning(BASS));
  assert.deepEqual(stringsOf(BASS), [1, 2, 3, 4]);
  assert.equal(stringCount(BASS), 4);
  assert.deepEqual(lowToHigh(BASS), [4, 3, 2, 1]);
  // La guitarra sigue teniendo 6.
  assert.equal(stringCount(STANDARD_TUNING), 6);
  // Una cuerda que no existe en el bajo da error.
  assert.throws(() => midiAt(5, 0, BASS), /Cuerda no válida/);
  assert.throws(() => midiAt(0, 0, BASS), /Cuerda no válida/);
  // Afinaciones con huecos o sin cuerdas no son válidas.
  assert.equal(isValidTuning({ 1: 43, 2: 38, 4: 28 }), false);
  assert.equal(isValidTuning({}), false);
});

test('bajo de prueba: las cuerdas al aire son Mi La Re Sol, separadas por cuartas justas (5 semitonos)', () => {
  assert.deepEqual(lowToHigh(BASS).map((s) => pcAt(s, 0, BASS)), [LETTER_PC.E, LETTER_PC.A, LETTER_PC.D, LETTER_PC.G]);
  // E1 = MIDI 28 (Mi grave del bajo, una octava por debajo de la 6ª de la guitarra).
  assert.equal(midiAt(4, 0, BASS), STANDARD_TUNING[6] - 12);
  for (const s of [4, 3, 2]) assert.equal(BASS[s - 1] - BASS[s], 5, `de la ${s}ª a la ${s - 1}ª`);
});

test('bajo de prueba: notas correctas en las 4 cuerdas, traste a traste', () => {
  for (const s of stringsOf(BASS)) {
    for (let f = 0; f <= 15; f++) {
      // Un traste = un semitono; el traste 12 es la octava de la cuerda al aire.
      assert.equal(midiAt(s, f, BASS), BASS[s] + f);
      if (f === 12) assert.equal(pcAt(s, f, BASS), pcAt(s, 0, BASS));
    }
  }
  // Ejemplos concretos: 4ª cuerda, traste 5 = La (como la 3ª al aire); 3ª, traste 3 = Do; 1ª, traste 2 = La.
  assert.equal(pcAt(4, 5, BASS), LETTER_PC.A);
  assert.equal(midiAt(4, 5, BASS), midiAt(3, 0, BASS));
  assert.equal(pcAt(3, 3, BASS), LETTER_PC.C);
  assert.equal(pcAt(1, 2, BASS), LETTER_PC.A);
  // Cada nota sale al menos una vez en cada cuerda entre los trastes 0 y 11, y solo en sus 4 cuerdas.
  for (let pc = 0; pc < 12; pc++) {
    const found = positionsOf(pc, { fromFret: 0, toFret: 11, tuning: BASS });
    assert.deepEqual(found.map((p) => p.string), [4, 3, 2, 1]);
    for (const p of found) assert.equal(pcAt(p.string, p.fret, BASS), pc);
  }
});

test('bajo de prueba: cuerdas de los niveles contadas desde la más grave', () => {
  assert.deepEqual(resolveStrings('all', BASS), [4, 3, 2, 1]);
  assert.deepEqual(resolveStrings({ low: [0, 1] }, BASS), [4, 3]);
  assert.deepEqual(resolveStrings({ low: [1, 2] }, BASS), [3, 2]);
  // En la guitarra, las mismas reglas dan la 6ª y la 5ª, y la 5ª y la 4ª.
  assert.deepEqual(resolveStrings({ low: [0, 1] }), [6, 5]);
  assert.deepEqual(resolveStrings({ low: [1, 2] }), [5, 4]);
  assert.throws(() => resolveStrings('raro', BASS));
});

test('bajo de prueba: formas de octava calculadas por MIDI (4→2 y 3→1, dos trastes más allá)', () => {
  assert.deepEqual(octaveShapes(BASS).map(({ from, to, fretShift, semitones }) => [from, to, fretShift, semitones]), [[4, 2, 2, 12], [3, 1, 2, 12]]);
  // En la guitarra salen las 5 formas de 4.3 (con +3 al cruzar la cuerda Si).
  assert.deepEqual(octaveShapes(STANDARD_TUNING).map(({ from, to, fretShift, semitones }) => [from, to, fretShift, semitones]),
    [[6, 4, 2, 12], [5, 3, 2, 12], [4, 2, 3, 12], [3, 1, 3, 12], [6, 1, 0, 24]]);
  // Cada octava suena exactamente 12 semitonos por encima o por debajo.
  let count = 0;
  for (const s of stringsOf(BASS)) {
    for (let f = 0; f <= 12; f++) {
      for (const o of octavesOf(s, f, { tuning: BASS, maxFret: 15 })) {
        assert.equal(midiAt(o.string, o.fret, BASS) - midiAt(s, f, BASS), o.semitones);
        assert.equal(Math.abs(o.semitones), 12);
        count += 1;
      }
    }
  }
  assert.ok(count > 0);
});

test('bajo de prueba: unísonos por MIDI y la regla de los 5 trastes sin excepción (no hay cuerda Si)', () => {
  for (const s of stringsOf(BASS)) {
    for (let f = 0; f <= 12; f++) {
      for (const u of unisonsOf(s, f, { tuning: BASS })) assert.equal(midiAt(u.string, u.fret, BASS), midiAt(s, f, BASS));
    }
  }
  // La nota del traste 5 de cada cuerda es la cuerda siguiente más aguda al aire.
  for (const s of [4, 3, 2]) assert.deepEqual(unisonOn(s, 5, s - 1, { tuning: BASS }), { string: s - 1, fret: 0 });
});

test('bajo de prueba: cambios respecto a la estándar de su propio instrumento', () => {
  assert.equal(formatTuningChanges(BASS, BASS), '—');
  const dropD = { ...BASS, 4: 26 };
  assert.deepEqual(tuningChanges(dropD, BASS), [{ string: 4, semitones: -2 }]);
  assert.equal(formatTuningChanges(dropD, BASS), '4ª ↓ 1 tono');
  assert.equal(formatTuningChanges({ 1: 42, 2: 37, 3: 32, 4: 27 }, BASS), 'todas ↓ ½ tono');
  // No se compara con una referencia de otro número de cuerdas.
  assert.throws(() => tuningChanges(BASS, STANDARD_TUNING), /otro número de cuerdas/);
});

test('bajo de prueba: la tablatura admite las 4 cuerdas y ninguna más', () => {
  const tab = tabFromNotes([4, 3, 2, 1].map((string) => ({ string, fret: 3, dur: 1 })));
  assert.deepEqual(validateTab(tab, { tuning: BASS }), []);
  assert.ok(validateTab(tabFromNotes([{ string: 5, fret: 3, dur: 1 }]), { tuning: BASS }).length > 0);
  // En la guitarra, la 6ª sigue siendo válida.
  assert.deepEqual(validateTab(tabFromNotes([{ string: 6, fret: 3, dur: 1 }])), []);
});

test('bajo de prueba: calentamiento de un dedo por traste en las 4 cuerdas', () => {
  const out = warmupOutward('1234', 1, BASS);
  assert.equal(out.length, 4 * 4);
  assert.deepEqual([...new Set(out.map((n) => n.string))], [4, 3, 2, 1]);
  // Araña: parejas de cuerdas vecinas 4ª-3ª, 3ª-2ª y 2ª-1ª.
  const spider = warmupOutward('spider', 1, BASS);
  assert.equal(spider.length, 3 * 4);
  assert.deepEqual(spider.filter((n) => n.finger === 1).map((n) => n.string), [4, 3, 2]);
  assert.equal(warmupLap('1234', 1, BASS).length, 32);
  assert.equal(lapBeats('1234', 1, BASS), 32);
});

test('bajo de prueba: oído en el registro del bajo', () => {
  // De la 4ª al aire (MIDI 28) a la 1ª en el traste 12 (MIDI 55).
  assert.deepEqual(earRange(BASS), { low: 28, high: 55 });
  // En la guitarra estándar, el registro de la Fase 4: MIDI 40 a 76.
  assert.deepEqual(earRange(STANDARD_TUNING), { low: 40, high: 76 });
  for (const m of startNotes(7, 'up', earRange(BASS))) assert.ok(m >= 28 && m + 7 <= 55);
  const pair = pairOnOneString(33, 40, BASS);
  assert.equal(midiAt(pair.string, pair.low.fret, BASS), 33);
  assert.equal(midiAt(pair.string, pair.high.fret, BASS), 40);
  for (const p of positionsOfMidi(38, { tuning: BASS })) assert.equal(midiAt(p.string, p.fret, BASS), 38);
});

test('bajo de prueba: «¿Qué intervalo hay?» con parejas en las 4 cuerdas', () => {
  for (const strings of ['same', 'near', 'any']) {
    for (const semitones of [1, 5, 7, 12]) {
      const pairs = intervalPairs(semitones, strings, BASS);
      assert.ok(pairs.length > 0);
      for (const p of pairs) {
        assert.ok([p.s1, p.s2].every((s) => s >= 1 && s <= 4));
        assert.equal(midiAt(p.s2, p.f2, BASS) - midiAt(p.s1, p.f1, BASS), semitones);
      }
    }
  }
});

let checked = 0;

/** Revisa todas las posiciones de un ejercicio generado: existen en el bajo y suenan lo que dicen. */
function checkPositions(value, where) {
  if (Array.isArray(value)) { value.forEach((v) => checkPositions(v, where)); return; }
  if (!value || typeof value !== 'object') return;
  if (Number.isInteger(value.string) && Number.isInteger(value.fret)) {
    assert.ok(value.string >= 1 && value.string <= 4, `${where}: cuerda ${value.string}`);
    const midi = midiAt(value.string, value.fret, BASS);
    checked += 1;
    if (Number.isInteger(value.midi)) assert.equal(value.midi, midi, where);
    if (Number.isInteger(value.pc) && value.text == null) assert.equal(value.pc, mod12(midi), where);
  }
  for (const v of Object.values(value)) checkPositions(v, where);
}

const defaultOptions = (ex) => Object.fromEntries((ex.options ?? []).map((o) => [o.id, o.default]));

test('los ejercicios declarados para bajo se generan bien con el bajo de prueba, en los 3 niveles', () => {
  const forBass = PLANNED_EXERCISES.filter((p) => p.instruments.includes('bass')).map((p) => p.id);
  const defs = EXERCISES.filter((e) => forBass.includes(e.id));
  assert.equal(defs.length, forBass.length); // todos están construidos
  for (const ex of defs) {
    for (const level of LEVEL_IDS) {
      const rng = createRng(5);
      const round = {};
      for (let i = 0; i < 25; i++) {
        const options = { ...defaultOptions(ex), ...(i % 2 ? { strings: 'all', string: 'random' } : {}) };
        const ctx = { tuning: BASS, tuningId: BASS_ID, options, round, level, recentKeys: [], stats: {}, accidentals: 'sharp', now: 0 };
        const item = ex.generate(ex.levels[level], rng, ctx);
        const where = `${ex.id} (${level})`;
        checkPositions(item, where);
        if (item.guide) assert.deepEqual(item.guide, [4, 3, 2, 1], where);
        if (item.answers) for (const a of item.answers) assert.equal(a.midi, item.midi, `${where}: unísono`);
        if (Number.isInteger(item.midi1)) assert.equal(item.midi2 - item.midi1, item.semitones, where);
        if (Number.isInteger(item.first)) {
          const { low, high } = earRange(BASS);
          assert.ok([item.first, item.second].every((m) => m >= low && m <= high), `${where}: registro`);
        }
        if (item.strings && ex.runner === 'fill') {
          assert.ok(item.strings.every((s) => s >= 1 && s <= 4), where);
          if (level === 'basico') assert.ok(item.strings.every((s) => [4, 3].includes(s)), where);
        }
        if (item.tab) for (const ev of item.tab.events) for (const n of ev.notes) assert.ok(n.string >= 1 && n.string <= 4, where);
      }
    }
  }
  assert.ok(checked > 1000, `posiciones comprobadas: ${checked}`);
});

test('instrumentos: los módulos compartidos y sus ejercicios de guitarra y bajo (decisión de la Fase 5.5)', () => {
  const both = (slug) => getModule(slug).instruments.includes('bass');
  assert.deepEqual(['notas', 'acordes', 'oido', 'tonalidad', 'blues', 'caged', 'calentamiento'].filter(both), ['notas', 'oido', 'tonalidad', 'calentamiento']);
  const onlyGuitar = PLANNED_EXERCISES.filter((p) => both(p.module) && !p.instruments.includes('bass')).map((p) => p.id);
  assert.deepEqual(onlyGuitar.sort(), [
    'notas.practica.paseo-octavas', 'notas.teoria.octavas', 'oido.practica.imita-el-acorde', 'oido.teoria.mayor-menor',
    'tonalidad.practica.escala', 'tonalidad.practica.progresion',
  ]);
  // Los de módulos solo de guitarra (acordes, blues, CAGED) son solo de guitarra.
  for (const p of PLANNED_EXERCISES.filter((x) => !both(x.module))) assert.deepEqual(p.instruments, ['guitar'], p.id);
});

test('instrumentos: con la guitarra se ve todo como antes; con el bajo, solo lo compartido', () => {
  const slugs = (section, instrument) => sectionModules(section, instrument).map((m) => m.slug);
  assert.deepEqual(slugs('teoria', 'guitar'), SECTION_MODULES.teoria);
  assert.deepEqual(slugs('practica', 'guitar'), SECTION_MODULES.practica);
  assert.deepEqual(slugs('teoria', 'bass'), ['notas', 'oido', 'tonalidad']);
  assert.deepEqual(slugs('practica', 'bass'), ['calentamiento', 'notas', 'oido', 'tonalidad']);
  assert.equal(moduleExercises('teoria', 'notas', 'guitar').length, 7);
  assert.equal(moduleExercises('teoria', 'notas', 'bass').length, 6); // sin «Octavas»
  assert.deepEqual(toolsFor('guitar').map((t) => t.id), ['metronome']);
  assert.deepEqual(toolsFor('bass').map((t) => t.id), ['metronome']);
});
