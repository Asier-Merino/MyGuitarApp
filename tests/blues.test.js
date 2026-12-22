// Blues de 12 compases (BUILD_PLAN 5.4), comprobado contra la tabla del plan y la teoría.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bluesBars, bluesChord, bluesChords, BARS } from '../js/core/blues.js';
import { BLUES_VARIANTS, BLUES_KEYS } from '../js/data/blues.js';
import { chordPcs, mod12 } from '../js/core/theory.js';
import { LETTER_PC } from '../js/core/notation.js';

const { A, D, E, G, C, B } = LETTER_PC;
const name = (c) => `${c.root}:${c.quality}`;

test('tabla 5.4: las tres variantes, compás a compás', () => {
  const rows = Object.fromEntries(BLUES_VARIANTS.map((v) => [v.id, v.bars.join(' ')]));
  assert.deepEqual(rows, {
    standard: 'I I I I IV IV I I V IV I V',
    'quick-change': 'I IV I I IV IV I I V IV I V',
    'no-turnaround': 'I I I I IV IV I I V IV I I',
  });
  for (const v of BLUES_VARIANTS) assert.equal(v.bars.length, BARS);
});

test('test de 5.4 en La: compás 9 = Mi7, compás 5 = Re7, compás 12 (estándar) = Mi7', () => {
  const bars = bluesBars(A, 'standard');
  assert.equal(name(bars[8]), `${E}:dom7`);
  assert.equal(name(bars[4]), `${D}:dom7`);
  assert.equal(name(bars[11]), `${E}:dom7`);
  // Sin turnaround, el compás 12 vuelve al I.
  assert.equal(name(bluesBars(A, 'no-turnaround')[11]), `${A}:dom7`);
  // Quick change: el compás 2 es el IV.
  assert.equal(name(bluesBars(A, 'quick-change')[1]), `${D}:dom7`);
});

test('I7, IV7 y V7 por grados: en La, La7 Re7 Mi7; en Mi, Mi7 La7 Si7 (5.4)', () => {
  assert.deepEqual(bluesChords(A).map((c) => c.root), [A, D, E]);
  assert.deepEqual(bluesChords(E).map((c) => c.root), [E, A, B]);
  for (let key = 0; key < 12; key++) {
    const [I, IV, V] = bluesChords(key);
    assert.equal(I.root, key);
    assert.equal(mod12(IV.root - key), 5); // 4ª justa
    assert.equal(mod12(V.root - key), 7); // 5ª justa
    for (const c of [I, IV, V]) {
      assert.deepEqual(c.pcs, chordPcs(c.root, 'dom7'));
      assert.equal(mod12(c.pcs[3] - c.root), 10); // 7ª menor: séptima de dominante
    }
  }
});

test('tonalidades por nivel (5.4 y tabla de la Fase 6): La; Intermedio añade Mi y Avanzado, Sol, Do y Re', () => {
  assert.deepEqual(BLUES_KEYS.basico, [A]);
  assert.deepEqual(BLUES_KEYS.intermedio, [A, E]);
  assert.deepEqual(BLUES_KEYS.avanzado, [A, E, G, C, D]);
  assert.throws(() => bluesChord(A, 'ii'));
});
