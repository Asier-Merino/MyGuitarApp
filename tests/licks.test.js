// Licks (BUILD_PLAN 5.5): reglas de notas, escalas, estilos, técnicas, niveles y tablatura,
// comprobadas contra la teoría (fórmulas de 4.4, MIDI, 12 compases de 5.4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LICKS, LICK_KEY, LICK_STYLES, getLick } from '../js/data/licks.js';
import {
  lickLevel, techLevel, lickMidis, lickTab, transposeLick, lickIn, targetRoot, resolvesOnTarget, licksFor,
} from '../js/core/licks.js';
import { minorPentatonicBox, majorPentatonicBox, blueNotes } from '../js/core/pentatonic.js';
import { scalePcs, mod12 } from '../js/core/theory.js';
import { validateTab, plainText, tabTimeline, pitchCurve } from '../js/core/tab.js';
import { STANDARD_TUNING } from '../js/core/fretboard-model.js';
import { LETTER_PC } from '../js/core/notation.js';

const { A, D, E, G, C } = LETTER_PC;
const STYLE_SCALES = { blues: ['blues', 'minorPentatonic'], rock: ['blues', 'minorPentatonic'], country: ['majorPentatonic'] };

test('licks de partida del plan (5.5): L1 a L6 con sus notas y objetivos exactos', () => {
  const plan = {
    L1: ['3:7 3:5 4:7', [D, C, A], 'I'],
    L2: ['2:5 2:8 1:5', [E, G, A], 'I'],
    L3: ['3:5 3:7 3:8 3:7 4:7', [C, D, mod12(D + 1), D, A], 'I'],
    L4: ['2:8 2:5 3:7', [G, E, D], 'IV'],
    L5: ['1:8 1:5 2:8 2:5', [C, A, G, E], 'V'],
    L6: ['1:5 2:8 2:5 3:7 3:5 4:7', [A, G, E, D, C, A], 'I'],
  };
  for (const [id, [positions, pcs, target]] of Object.entries(plan)) {
    const l = getLick(id);
    assert.equal(l.notes.map((n) => `${n.string}:${n.fret}`).join(' '), positions, id);
    assert.deepEqual(lickMidis(l).map((x) => mod12(x.midi)), pcs, id);
    assert.equal(l.target, target, id);
    assert.equal(l.style, 'blues', id);
    assert.equal(l.level, 'basico', id);
    assert.ok(l.notes.every((n) => !n.tech), `${id}: sin técnicas`);
  }
});

test('todas las notas (de salida y de llegada) pertenecen a la escala declarada, que es la de su estilo', () => {
  assert.equal(LICK_KEY, A);
  for (const l of LICKS) {
    assert.ok(STYLE_SCALES[l.style].includes(l.scale), `${l.id}: ${l.scale} no es de ${l.style}`);
    const scale = scalePcs(LICK_KEY, l.scale);
    for (const x of lickMidis(l)) {
      assert.ok(scale.includes(mod12(x.midi)), `${l.id}: nota ${x.midi}`);
      if (x.arrival !== undefined) assert.ok(scale.includes(mod12(x.arrival)), `${l.id}: llegada ${x.arrival}`);
    }
  }
});

test('la última nota es la fundamental de su objetivo, y cada lick tiene de 3 a 8 notas', () => {
  for (const l of LICKS) {
    assert.ok(l.notes.length >= 3 && l.notes.length <= 8, l.id);
    assert.ok(['I', 'IV', 'V'].includes(l.target), l.id);
    assert.ok(resolvesOnTarget(l), `${l.id}: termina en ${mod12(lickMidis(l).at(-1).midi)}, no en ${targetRoot(l)}`);
  }
  // En La: I = La, IV = Re, V = Mi.
  assert.deepEqual(['L1', 'L4', 'L5'].map((id) => targetRoot(getLick(id))), [A, D, E]);
});

test('ligados, deslizamientos y estiramientos cumplen sus reglas (5.5)', () => {
  let count = 0;
  for (const l of LICKS) {
    l.notes.forEach((n, i) => {
      const next = l.notes[i + 1];
      const t = n.tech?.type;
      if (t === 'hammer') { assert.ok(next && next.string === n.string && next.fret > n.fret, `${l.id} nota ${i}: ligado ascendente`); count += 1; }
      if (t === 'pull') { assert.ok(next && next.string === n.string && next.fret < n.fret, `${l.id} nota ${i}: ligado descendente`); count += 1; }
      if (t === 'slide') { assert.ok(next && next.string === n.string && next.fret !== n.fret, `${l.id} nota ${i}: deslizamiento`); count += 1; }
      if (t === 'bend' || t === 'prebend') { assert.ok([0.5, 1].includes(n.tech.amount), `${l.id} nota ${i}: ½ o 1 tono`); count += 1; }
    });
  }
  assert.ok(count >= 10);
});

test('el nivel declarado coincide con las técnicas que usa el lick', () => {
  assert.equal(techLevel(undefined), 'basico');
  assert.equal(techLevel({ type: 'slide' }), 'basico');
  assert.equal(techLevel({ type: 'vibrato' }), 'intermedio'); // decisión de la Fase 6
  assert.equal(techLevel({ type: 'bend', amount: 1 }), 'intermedio');
  assert.equal(techLevel({ type: 'bend', amount: 1, release: true }), 'avanzado');
  assert.equal(techLevel({ type: 'prebend', amount: 1 }), 'avanzado');
  for (const l of LICKS) assert.equal(l.level, lickLevel(l), l.id);
});

test('al menos 3 licks de cada estilo y licks de los 3 niveles', () => {
  for (const style of LICK_STYLES) assert.ok(LICKS.filter((l) => l.style === style).length >= 3, style);
  for (const level of ['basico', 'intermedio', 'avanzado']) assert.ok(LICKS.some((l) => l.level === level), level);
  assert.equal(new Set(LICKS.map((l) => l.id)).size, LICKS.length);
  // Filtro de la preparación: por estilo y hasta el nivel elegido.
  assert.ok(licksFor(LICKS, { style: 'rock', level: 'intermedio' }).every((l) => l.style === 'rock' && l.level !== 'avanzado'));
  assert.equal(licksFor(LICKS, { level: 'basico' }).length, LICKS.filter((l) => l.level === 'basico').length);
});

test('blues y rock sobre la caja 1 de La menor; country sobre la pentatónica mayor de los trastes 2–5', () => {
  const box1 = [...minorPentatonicBox(A, 1), ...blueNotes(A, 1)].map((p) => `${p.string}:${p.fret}`);
  const country = majorPentatonicBox(A, 1).map((p) => `${p.string}:${p.fret}`);
  for (const l of LICKS) {
    const box = l.style === 'country' ? country : box1;
    for (const n of l.notes) assert.ok(box.includes(`${n.string}:${n.fret}`), `${l.id}: ${n.string}:${n.fret} fuera de su caja`);
  }
});

test('la tablatura de cada lick coincide nota a nota con sus datos (cuerda, traste y técnica)', () => {
  for (const l of LICKS) {
    const tab = lickTab(l);
    assert.deepEqual(validateTab(tab), [], l.id);
    assert.equal(tab.events.length, l.notes.length);
    tab.events.forEach((ev, i) => {
      assert.equal(ev.notes.length, 1);
      const [note] = ev.notes;
      assert.equal(note.string, l.notes[i].string);
      assert.equal(note.fret, l.notes[i].fret);
      assert.deepEqual(note.tech ?? null, l.notes[i].tech ?? null);
      assert.equal(ev.dur, l.notes[i].dur);
    });
  }
  // Forma en texto plano de algunos (6.7).
  assert.equal(plainText(lickTab(getLick('L7'))), '7b9 5 7~');
  assert.equal(plainText(lickTab(getLick('R2'))), '8p5 8p5 7p5 7');
  assert.equal(plainText(lickTab(getLick('C1'))), '2 4 2/4 2 2');
});

test('los estiramientos suenan exactamente lo que dicen: ½ tono = 1 semitono, 1 tono = 2', () => {
  for (const l of LICKS) {
    for (const pluck of tabTimeline(lickTab(l), { bpm: 80, tuning: STANDARD_TUNING })) {
      const t = pluck.tech;
      if (t?.type !== 'bend' && t?.type !== 'prebend') continue;
      const curve = pitchCurve(pluck);
      const max = Math.max(...curve);
      assert.ok(Math.abs(max - t.amount * 2) < 1e-6, `${l.id}: sube ${max} semitonos`);
      // Al soltar, vuelve a la nota pulsada.
      if (t.release) assert.ok(Math.abs(curve.at(-1)) < 1e-6, `${l.id}: no vuelve`);
      // El estiramiento previo ya suena estirado desde el principio.
      if (t.type === 'prebend') assert.ok(Math.abs(curve[0] - t.amount * 2) < 1e-6, `${l.id}: estiramiento previo`);
    }
  }
});

test('transportables: en La, Mi, Sol, Do y Re siguen en su escala, resuelven en su objetivo y se pueden tocar', () => {
  for (const key of [A, E, G, C, D]) {
    for (const l of LICKS) {
      const t = lickIn(l, key);
      const scale = scalePcs(key, t.scale);
      for (const x of lickMidis(t)) {
        assert.ok(scale.includes(mod12(x.midi)), `${l.id} en ${key}`);
        if (x.arrival !== undefined) assert.ok(scale.includes(mod12(x.arrival)), `${l.id} en ${key}: llegada`);
      }
      assert.ok(resolvesOnTarget(t, key), `${l.id} en ${key}`);
      // Misma forma: todos los trastes se mueven lo mismo, y ninguno queda fuera del mástil.
      const shift = t.notes[0].fret - l.notes[0].fret;
      t.notes.forEach((n, i) => assert.equal(n.fret - l.notes[i].fret, shift));
      assert.ok(t.notes.every((n) => n.fret >= 0 && n.fret <= 17), `${l.id} en ${key}`);
      // En una cuerda al aire no se puede estirar, deslizar ni hacer vibrato.
      assert.ok(t.notes.every((n) => n.fret > 0 || !['bend', 'prebend', 'slide', 'vibrato'].includes(n.tech?.type)), `${l.id} en ${key}`);
      assert.deepEqual(validateTab(lickTab(t)), []);
    }
  }
  assert.equal(transposeLick(getLick('L1'), A).notes[0].fret, 7);
});
