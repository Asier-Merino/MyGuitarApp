// Piezas comunes del módulo Blues y slide: el blues (BUILD_PLAN 8, Fase 6), sin DOM: niveles
// (tabla de la Fase 6), cajas y escalas con su deletreo, y textos con marcado. Todo se calcula
// con js/core/pentatonic.js y js/core/blues.js: aquí no se escribe a mano ninguna nota.

import { minorPentatonicBox, majorPentatonicBox, bluesScaleBox, boxWindow, scaleSpellings, rootSpelling } from '../../core/pentatonic.js';
import { bluesChord } from '../../core/blues.js';
import { majorScaleSpelling } from '../../core/notation.js';
import { chordToken } from '../../core/keys.js';
import { interval, intervalInfo } from '../../core/theory.js';
import { noteToken, fillTemplate } from '../../core/glossary.js';
import { BLUES_KEYS } from '../../data/blues.js';
import { BOX_FRETS } from '../../data/scales.js';
import { UI_TEXTS } from '../../data/concepts.js';
import { joinAnd } from '../chords/common.js';

const T = UI_TEXTS.blues;

/** Cajas de cada nivel (tabla de la Fase 6): la 1; la 1 y la 2; las 5. */
export const BOX_LEVELS = Object.freeze({
  basico: Object.freeze([1]),
  intermedio: Object.freeze([1, 2]),
  avanzado: Object.freeze([1, 2, 3, 4, 5]),
});

/** Tiempos por pregunta (criterio de 7.5): sin límite en Básico. */
export const QUICK = Object.freeze({ basico: null, intermedio: 15, avanzado: 10 });

/** Niveles con las tonalidades y cajas de la tabla de la Fase 6, el tiempo y lo propio de cada ejercicio. */
export function bluesLevels(extra = {}) {
  return Object.freeze(Object.fromEntries(Object.keys(BLUES_KEYS).map((level) => [level, Object.freeze({
    keys: BLUES_KEYS[level],
    boxes: BOX_LEVELS[level],
    timeLimit: QUICK[level],
    ...(extra[level] ?? {}),
  })])));
}

/** Caja de una escala: pentatónica menor, escala blues (con sus blue notes) o pentatónica mayor. */
export function scaleBox(root, scale, box) {
  if (scale === 'majorPentatonic') return majorPentatonicBox(root, box);
  if (scale === 'blues') return bluesScaleBox(root, box);
  return minorPentatonicBox(root, box);
}

/** Trozo de mástil para enseñar una caja: un traste más a cada lado, dentro de 0–15. */
export function boxView(positions) {
  const { fromFret, toFret } = boxWindow(positions);
  return { fromFret: Math.max(BOX_FRETS.from, fromFret - 1), toFret: Math.min(BOX_FRETS.to, toFret + 1) };
}

/** Deletreo de una nota de la escala (o, si no es de ella, con la preferencia ♯/♭ del usuario). */
export function spellingIn(root, scale, pc, opts) {
  return scaleSpellings(root, scale, opts).find((n) => n.pc === pc)?.spelling ?? null;
}

/** Marcado de la fundamental: '{{A}}'. */
export const rootMarkup = (root, scale, opts) => noteToken(rootSpelling(root, scale, opts));

/** Marcado de una nota de la escala con su deletreo; si no es de la escala, '{{pc:N}}'. */
export function noteMarkup(root, scale, pc, opts) {
  const spelling = spellingIn(root, scale, pc, opts);
  return spelling ? noteToken(spelling) : `{{pc:${pc}}}`;
}

/** Las notas de la escala en marcado, con "y": '{{A}}, {{C}}, {{D}}, {{E}} y {{G}}'. */
export const scaleNotesMarkup = (root, scale, opts) => joinAnd(scaleSpellings(root, scale, opts).map((n) => noteToken(n.spelling)));

/** Nombre de la función de una nota en la escala: 'la fundamental', 'la 3ª menor', 'la blue note (b5)'. */
export function degreeText(root, pc) {
  const semis = interval(root, pc);
  if (semis === 0) return T.degreeRoot;
  if (semis === 6) return T.degreeBlue;
  return fillTemplate(T.degreeOther, { name: intervalInfo(semis).name });
}

/** Acorde de séptima de un grado del blues, con el deletreo de la tonalidad (para ChordLabel). */
export function bluesChordSpelled(key, roman, opts) {
  const chord = bluesChord(key, roman);
  return { ...chord, spelling: majorScaleSpelling(key, opts)[{ I: 0, IV: 3, V: 4 }[roman]] };
}

/** Marcado de un acorde de séptima del blues: '{{ch:A:dom7}}'. */
export const bluesChordMarkup = (key, roman, opts) => chordToken(bluesChordSpelled(key, roman, opts));

/** Marcado de la tonalidad del blues (la fundamental del I): '{{A}}'. */
export const bluesKeyMarkup = (key, opts) => noteToken(majorScaleSpelling(key, opts)[0]);
