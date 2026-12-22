// Cajas de la pentatónica, escala blues y blue notes (BUILD_PLAN 5.3), comprobadas contra la
// tabla del plan y contra la teoría (fórmulas de 4.4, MIDI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  minorPentatonicBox, majorPentatonicBox, blueNotes, bluesScaleBox, boxWindow, keyShift, relativeMinor, scaleOnNeck,
} from '../js/core/pentatonic.js';
import { PENTATONIC_BOXES } from '../js/data/scales.js';
import { scalePcs, mod12 } from '../js/core/theory.js';
import { midiAt, STANDARD_TUNING } from '../js/core/fretboard-model.js';
import { LETTER_PC } from '../js/core/notation.js';

const A = LETTER_PC.A;

/** Tabla 5.3 del plan: trastes por cuerda (6→1) de cada caja, en La menor. */
const TABLE_5_3 = {
  1: [[5, 8], [5, 7], [5, 7], [5, 7], [5, 8], [5, 8]],
  2: [[8, 10], [7, 10], [7, 10], [7, 9], [8, 10], [8, 10]],
  3: [[10, 12], [10, 12], [10, 12], [9, 12], [10, 13], [10, 12]],
  4: [[12, 15], [12, 15], [12, 14], [12, 14], [13, 15], [12, 15]],
  5: [[3, 5], [3, 5], [2, 5], [2, 5], [3, 5], [3, 5]],
};

const byString = (box) => [6, 5, 4, 3, 2, 1].map((s) => box.filter((p) => p.string === s).map((p) => p.fret).sort((a, b) => a - b));

test('las 5 cajas en La menor coinciden con la tabla 5.3', () => {
  assert.equal(PENTATONIC_BOXES.length, 5);
  for (const n of [1, 2, 3, 4, 5]) assert.deepEqual(byString(minorPentatonicBox(A, n)), TABLE_5_3[n], `caja ${n}`);
});

test('en las 12 tonalidades: cada caja está en la pentatónica, tiene sus 5 notas, dos por cuerda, y cabe en 0–15', () => {
  for (let root = 0; root < 12; root++) {
    const scale = scalePcs(root, 'minorPentatonic');
    for (const n of [1, 2, 3, 4, 5]) {
      const box = minorPentatonicBox(root, n);
      assert.equal(box.length, 12, `${root} caja ${n}`);
      for (const p of box) {
        assert.ok(scale.includes(p.pc), `${root} caja ${n}: ${p.string}:${p.fret}`);
        assert.equal(p.midi, midiAt(p.string, p.fret, STANDARD_TUNING));
        assert.ok(p.fret >= 0 && p.fret <= 15);
        assert.equal(scale[p.degree - 1], p.pc);
      }
      assert.deepEqual([...new Set(box.map((p) => p.pc))].sort((a, b) => a - b), [...scale].sort((a, b) => a - b));
      for (const s of [6, 5, 4, 3, 2, 1]) assert.equal(box.filter((p) => p.string === s).length, 2);
      // Las notas suben sin saltarse ninguna de la escala: 12 notas seguidas.
      const midis = box.map((p) => p.midi);
      for (let i = 1; i < midis.length; i++) {
        assert.ok(midis[i] > midis[i - 1]);
        for (let m = midis[i - 1] + 1; m < midis[i]; m++) assert.ok(!scale.includes(mod12(m)), `${root} caja ${n}: se salta ${m}`);
      }
      // Una caja abarca como mucho 5 trastes (de 4 a 5 dedos con un estiramiento).
      const { fromFret, toFret } = boxWindow(box);
      assert.ok(toFret - fromFret <= 4, `${root} caja ${n}: ${fromFret}–${toFret}`);
    }
  }
});

test('otra tonalidad = la misma caja desplazada la diferencia de semitonos respecto a La (5.3)', () => {
  for (let root = 0; root < 12; root++) {
    for (const n of [1, 2, 3, 4, 5]) {
      const a = minorPentatonicBox(A, n);
      const b = minorPentatonicBox(root, n);
      const shift = b[0].fret - a[0].fret;
      assert.equal(mod12(shift), mod12(root - A));
      for (let i = 0; i < a.length; i++) assert.equal(b[i].fret - a[i].fret, shift, 'toda la caja se mueve a la vez');
    }
  }
  // Mi menor, caja 1: la forma al aire (trastes 0–3); Sol menor, caja 1: trastes 3–6.
  assert.deepEqual(boxWindow(minorPentatonicBox(LETTER_PC.E, 1)), { fromFret: 0, toFret: 3 });
  assert.deepEqual(boxWindow(minorPentatonicBox(LETTER_PC.G, 1)), { fromFret: 3, toFret: 6 });
  assert.equal(keyShift(LETTER_PC.E), -5);
  assert.equal(keyShift(LETTER_PC.D), 5);
});

test('blue notes de la caja 1 en La: 5ª cuerda traste 6 y 3ª cuerda traste 8 (Mi♭), calculadas', () => {
  const blue = blueNotes(A, 1);
  assert.deepEqual(blue.map((p) => [p.string, p.fret]), [[5, 6], [3, 8]]);
  for (const p of blue) assert.equal(mod12(p.pc - A), 6);
  // En las 12 tonalidades y las 5 cajas: todas son b5 y caen dentro de la ventana de la caja.
  for (let root = 0; root < 12; root++) {
    for (const n of [1, 2, 3, 4, 5]) {
      const { fromFret, toFret } = boxWindow(minorPentatonicBox(root, n));
      const notes = blueNotes(root, n);
      assert.ok(notes.length > 0, `${root} caja ${n}`);
      for (const p of notes) {
        assert.equal(mod12(p.pc - root), 6);
        assert.ok(p.fret >= fromFret && p.fret <= toFret);
      }
    }
  }
});

test('escala blues = pentatónica menor + blue note (fórmula [0, 3, 5, 6, 7, 10])', () => {
  for (let root = 0; root < 12; root++) {
    const box = bluesScaleBox(root, 1);
    const pcs = [...new Set(box.map((p) => p.pc))].sort((a, b) => a - b);
    assert.deepEqual(pcs, [...scalePcs(root, 'blues')].sort((a, b) => a - b));
    assert.ok(box.filter((p) => p.blue).every((p) => mod12(p.pc - root) === 6));
  }
});

test('pentatónica mayor = las cajas de la menor relativa (Do mayor = La menor; La mayor = Fa♯ menor)', () => {
  assert.equal(relativeMinor(LETTER_PC.C), A);
  for (const n of [1, 2, 3, 4, 5]) assert.deepEqual(byString(majorPentatonicBox(LETTER_PC.C, n)), TABLE_5_3[n]);
  // La caja de los licks country en La (decisión de la Fase 6): trastes 2–5, la caja 1 de Fa♯ menor.
  const country = majorPentatonicBox(A, 1);
  assert.deepEqual(boxWindow(country), { fromFret: 2, toFret: 5 });
  const major = scalePcs(A, 'majorPentatonic');
  for (const p of country) {
    assert.ok(major.includes(p.pc));
    assert.equal(major[p.degree - 1], p.pc);
  }
  // En La mayor: La Si Do♯ Mi Fa♯.
  assert.deepEqual(major, [A, LETTER_PC.B, LETTER_PC.C + 1, LETTER_PC.E, LETTER_PC.F + 1]);
});

test('la escala en todo el mástil (0–15): solo notas de la escala, en las 6 cuerdas', () => {
  const all = scaleOnNeck(A, 'blues');
  const pcs = scalePcs(A, 'blues');
  assert.ok(all.every((p) => pcs.includes(p.pc) && p.fret >= 0 && p.fret <= 15));
  assert.deepEqual([...new Set(all.map((p) => p.string))], [6, 5, 4, 3, 2, 1]);
});
