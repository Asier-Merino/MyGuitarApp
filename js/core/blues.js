// Blues de 12 compases (BUILD_PLAN 5.4), sin DOM: los acordes de cada compás en una
// tonalidad, calculados por grados con la escala mayor (core/theory.js).

import { scalePcs, chordPcs } from './theory.js';
import { BLUES_VARIANTS, BLUES_DEGREES } from '../data/blues.js';

export const BARS = 12;

export function getBluesVariant(id) {
  const variant = BLUES_VARIANTS.find((v) => v.id === id);
  if (!variant) throw new Error(`Variante de blues desconocida: ${id}`);
  return variant;
}

/** Acorde de séptima de dominante de un grado (I, IV o V) en una tonalidad: { roman, root, quality, pcs }. */
export function bluesChord(key, roman) {
  const degree = BLUES_DEGREES[roman];
  if (!degree) throw new Error(`Grado de blues desconocido: ${roman}`);
  const root = scalePcs(key, 'major')[degree - 1];
  return Object.freeze({ roman, root, quality: 'dom7', pcs: Object.freeze(chordPcs(root, 'dom7')) });
}

/** Los 12 compases de una variante en una tonalidad: [{ bar (1–12), roman, root, quality, pcs }]. */
export function bluesBars(key, variantId) {
  return getBluesVariant(variantId).bars.map((roman, i) => Object.freeze({ bar: i + 1, ...bluesChord(key, roman) }));
}

/** Los tres acordes del blues en una tonalidad (I7, IV7, V7). */
export const bluesChords = (key) => ['I', 'IV', 'V'].map((roman) => bluesChord(key, roman));

/** Nota más grave de los acordes que suenan en la cuadrícula: de La2 (MIDI 45) hacia arriba. */
export const BLUES_CHORD_LOW = 45;

/**
 * Notas MIDI de un acorde de séptima de dominante para hacerlo sonar: fundamental, 3ª mayor,
 * 5ª justa y 7ª menor, desde la fundamental entre MIDI 45 y 56 (registro grave de la guitarra).
 */
export function bluesChordMidis(chord) {
  const root = BLUES_CHORD_LOW + ((chord.root - BLUES_CHORD_LOW) % 12 + 12) % 12;
  return [0, 4, 7, 10].map((s) => root + s);
}
