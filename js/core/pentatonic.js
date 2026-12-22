// Cajas de la pentatónica y blue notes (BUILD_PLAN 5.3), sin DOM. Todo se calcula con la
// fórmula de la escala (core/theory.js) y la afinación estándar: ningún traste escrito a mano.
// Solo de guitarra (las cajas recorren las 6 cuerdas de la afinación estándar).

import { mod12, scalePcs, transpose } from './theory.js';
import { STANDARD_TUNING, lowToHigh, midiAt } from './fretboard-model.js';
import { majorKeyRootSpelling, majorScaleSpelling } from './notation.js';
import { spellAbove } from './keys.js';
import { PENTATONIC_BOXES, NOTES_PER_STRING, REFERENCE_KEY, REFERENCE_ROOT_FRET, BOX_FRETS } from '../data/scales.js';

const TUNING = STANDARD_TUNING;

/** Grado de la blue note: la b5 (6 semitonos sobre la fundamental, BUILD_PLAN 4.4). */
export const BLUE_NOTE_SEMITONES = 6;

/** Fundamental de la pentatónica menor relativa de una mayor (3 semitonos por debajo). */
export const relativeMinor = (majorRoot) => transpose(majorRoot, -3);

/**
 * Una caja en la tonalidad de referencia (La menor), tal como sale subiendo por el mástil:
 * la caja 1 empieza en la fundamental del traste 5 de la 6ª cuerda y cada caja siguiente,
 * en el grado siguiente (a veces por encima del traste 15; se normaliza después).
 */
function referenceBox(number) {
  const box = PENTATONIC_BOXES.find((b) => b.number === number);
  if (!box) throw new RangeError(`Caja no válida: ${number}`);
  const scale = scalePcs(REFERENCE_KEY, 'minorPentatonic');
  const strings = lowToHigh(TUNING);
  const lowest = strings[0];
  const rootMidi = TUNING[lowest] + REFERENCE_ROOT_FRET;
  // La primera nota: el grado de inicio, en la cuerda más grave, a partir de la fundamental.
  let midi = rootMidi + mod12(scale[box.startDegree] - REFERENCE_KEY);
  const next = (from) => {
    for (let m = from + 1; ; m++) if (scale.includes(mod12(m))) return m;
  };
  const positions = [];
  strings.forEach((string, i) => {
    for (let n = 0; n < NOTES_PER_STRING; n++) {
      if (i > 0 || n > 0) midi = next(midi);
      positions.push({ string, fret: midi - TUNING[string] });
    }
  });
  return positions;
}

/** Desplaza una caja octavas enteras hasta que quepa en el rango 0–15. */
function normalize(positions) {
  let shift = 0;
  const frets = positions.map((p) => p.fret);
  while (Math.min(...frets) + shift < BOX_FRETS.from) shift += 12;
  while (Math.max(...frets) + shift > BOX_FRETS.to) shift -= 12;
  if (Math.min(...frets) + shift < BOX_FRETS.from) throw new RangeError('La caja no cabe en el mástil');
  return positions.map((p) => ({ ...p, fret: p.fret + shift }));
}

/**
 * Semitonos que se mueve una caja desde La: el desplazamiento más corto (de −6 a +5), como
 * dice 5.3 («desplazar la diferencia de semitonos respecto a La»).
 */
export function keyShift(minorRoot) {
  const up = mod12(minorRoot - REFERENCE_KEY);
  return up > 5 ? up - 12 : up;
}

/**
 * Posiciones de una caja de la pentatónica menor en una tonalidad (fundamental menor):
 * [{ string, fret, midi, pc, degree }] de la cuerda más grave a la más aguda, dentro de 0–15.
 * degree: 1 a 5 (1 = fundamental).
 */
export function minorPentatonicBox(minorRoot, number) {
  const shift = keyShift(minorRoot);
  const scale = scalePcs(minorRoot, 'minorPentatonic');
  return normalize(normalize(referenceBox(number)).map((p) => ({ ...p, fret: p.fret + shift })))
    .map(({ string, fret }) => {
      const midi = midiAt(string, fret, TUNING);
      return { string, fret, midi, pc: mod12(midi), degree: scale.indexOf(mod12(midi)) + 1 };
    });
}

/**
 * Caja de la pentatónica mayor: la misma que la de su menor relativa (Do mayor = La menor,
 * BUILD_PLAN 5.3); degree se cuenta desde la fundamental mayor.
 */
export function majorPentatonicBox(majorRoot, number) {
  const scale = scalePcs(majorRoot, 'majorPentatonic');
  return minorPentatonicBox(relativeMinor(majorRoot), number).map((p) => ({ ...p, degree: scale.indexOf(p.pc) + 1 }));
}

/** Trastes que ocupa una caja: { fromFret, toFret }. */
export function boxWindow(positions) {
  const frets = positions.map((p) => p.fret);
  return { fromFret: Math.min(...frets), toFret: Math.max(...frets) };
}

/**
 * Blue notes de una caja (BUILD_PLAN 5.3): las posiciones con pc = fundamental + 6 dentro de
 * la ventana de trastes de la caja, en todas las cuerdas. Se calculan, nunca se fijan a mano.
 */
export function blueNotes(minorRoot, number) {
  const { fromFret, toFret } = boxWindow(minorPentatonicBox(minorRoot, number));
  const bluePc = transpose(minorRoot, BLUE_NOTE_SEMITONES);
  const out = [];
  for (const string of lowToHigh(TUNING)) {
    for (let fret = fromFret; fret <= toFret; fret++) {
      const midi = midiAt(string, fret, TUNING);
      if (mod12(midi) === bluePc) out.push({ string, fret, midi, pc: bluePc });
    }
  }
  return out;
}

/** Caja de la escala blues: la caja de la pentatónica menor más sus blue notes, de grave a agudo. */
export function bluesScaleBox(minorRoot, number) {
  return [...minorPentatonicBox(minorRoot, number), ...blueNotes(minorRoot, number).map((p) => ({ ...p, blue: true }))]
    .sort((a, b) => a.midi - b.midi);
}

/**
 * Todas las posiciones de una escala en el mástil, en un rango de trastes (para «el mástil
 * completo» de la Consulta): [{ string, fret, midi, pc }].
 */
export function scaleOnNeck(root, scale, { fromFret = BOX_FRETS.from, toFret = BOX_FRETS.to } = {}) {
  const pcs = scalePcs(root, scale);
  const out = [];
  for (const string of lowToHigh(TUNING)) {
    for (let fret = fromFret; fret <= toFret; fret++) {
      const midi = midiAt(string, fret, TUNING);
      if (pcs.includes(mod12(midi))) out.push({ string, fret, midi, pc: mod12(midi) });
    }
  }
  return out;
}

/* ----- Deletreo (BUILD_PLAN 4.1: una letra por grado) ----- */

/**
 * Letras que avanza cada grado desde la fundamental: la pentatónica menor es 1 b3 4 5 b7, la
 * mayor 1 2 3 5 6 y la blue note, la b5 (5ª disminuida: se escribe con la letra de la 5ª).
 */
const LETTER_STEPS = Object.freeze({
  minorPentatonic: Object.freeze({ 0: 0, 3: 2, 5: 3, 7: 4, 10: 6 }),
  majorPentatonic: Object.freeze({ 0: 0, 2: 1, 4: 2, 7: 4, 9: 5 }),
  blues: Object.freeze({ 0: 0, 3: 2, 5: 3, 6: 4, 7: 4, 10: 6 }),
});

/** Deletreo de la fundamental: la de la tonalidad mayor, o el 6º grado de la relativa mayor. */
export function rootSpelling(root, scale, opts) {
  if (scale === 'majorPentatonic') return majorKeyRootSpelling(root, opts);
  return majorScaleSpelling(transpose(root, 3), opts)[5];
}

/**
 * Notas de una escala con su deletreo: [{ pc, semitones, spelling }] en orden. En La menor
 * blues: La, Do, Re, Mi♭ (no Re♯), Mi, Sol.
 */
export function scaleSpellings(root, scale, opts) {
  const from = rootSpelling(root, scale, opts);
  return Object.entries(LETTER_STEPS[scale]).map(([semis, steps]) => ({
    pc: transpose(root, Number(semis)),
    semitones: Number(semis),
    spelling: spellAbove(from, Number(semis), steps),
  }));
}
