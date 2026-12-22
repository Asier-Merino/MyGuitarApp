// Modelo del mástil (sin DOM). Una afinación es un objeto { 1..N: MIDI al aire }: la cuerda 1
// es la más aguda y la N, la más grave (en la guitarra, 1 = Mi aguda y 6 = Mi grave). El número
// de cuerdas se lee siempre de la afinación (Fase 5.5): nada de aquí da por hecho que haya 6.

import { mod12 } from './theory.js';

/** MIDI de cada cuerda al aire en afinación estándar de guitarra (BUILD_PLAN 4.2). */
export const STANDARD_TUNING = Object.freeze({ 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 });

/** Cuerdas de una afinación, de la 1 (aguda) a la N (grave): [1, 2, …, N]. */
export function stringsOf(tuning = STANDARD_TUNING) {
  const list = [];
  for (let s = 1; Number.isInteger(tuning?.[s]); s++) list.push(s);
  return list;
}

/** Número de cuerdas de una afinación. */
export const stringCount = (tuning = STANDARD_TUNING) => stringsOf(tuning).length;

/** Cuerdas de la más grave (N) a la más aguda (1). */
export const lowToHigh = (tuning = STANDARD_TUNING) => stringsOf(tuning).reverse();

/** Cuerdas de la guitarra en afinación estándar (1 a 6). */
export const STRINGS = Object.freeze(stringsOf(STANDARD_TUNING));

/**
 * Cuerdas de un nivel o una opción, según la afinación: 'all' (todas, de la grave a la aguda)
 * o { low: [desplazamientos] }, contando desde la más grave (0 = la más grave, 1 = la
 * siguiente…). En la guitarra, { low: [0, 1] } son la 6ª y la 5ª; en un bajo, la 4ª y la 3ª.
 */
export function resolveStrings(spec, tuning = STANDARD_TUNING) {
  const strings = lowToHigh(tuning);
  if (spec === 'all') return strings;
  if (Array.isArray(spec?.low)) return spec.low.map((offset) => strings[offset]).filter((s) => s !== undefined);
  throw new Error(`Cuerdas no válidas: ${JSON.stringify(spec)}`);
}

export const FRET_RANGE = Object.freeze({ from: 0, to: 12 });
/** Rango ampliado para CAGED y pentatónicas. */
export const EXTENDED_FRET_RANGE = Object.freeze({ from: 0, to: 15 });

/** Marcas del mástil: 3, 5, 7, 9, 15 y doble en 12. */
export const FRET_INLAYS = Object.freeze([
  { fret: 3, double: false },
  { fret: 5, double: false },
  { fret: 7, double: false },
  { fret: 9, double: false },
  { fret: 12, double: true },
  { fret: 15, double: false },
].map(Object.freeze));

function checkString(string, tuning = STANDARD_TUNING) {
  if (!Number.isInteger(string) || !Number.isInteger(tuning?.[string])) throw new RangeError(`Cuerda no válida: ${string}`);
}

export function midiAt(string, fret, tuning = STANDARD_TUNING) {
  checkString(string, tuning);
  if (!Number.isInteger(fret) || fret < 0) throw new RangeError(`Traste no válido: ${fret}`);
  return tuning[string] + fret;
}

export function pcAt(string, fret, tuning = STANDARD_TUNING) {
  return mod12(midiAt(string, fret, tuning));
}

/**
 * MIDI de una forma de acorde: frets de la cuerda 6 a la 1 (null = no se toca). Solo de
 * guitarra: los diagramas de acorde tienen siempre 6 cuerdas.
 * Devuelve las notas que suenan, de la más grave a la más aguda: [{ string, fret, midi }].
 */
export function shapeNotes(frets, tuning = STANDARD_TUNING) {
  if (!Array.isArray(frets) || frets.length !== 6) throw new RangeError('Una forma tiene 6 cuerdas');
  return frets
    .map((fret, i) => ({ string: 6 - i, fret }))
    .filter((n) => n.fret !== null && n.fret !== undefined)
    .map((n) => ({ ...n, midi: midiAt(n.string, n.fret, tuning) }));
}

/** Todas las posiciones de un pitch class en el rango dado, de la cuerda más grave a la más aguda. */
export function positionsOf(pc, {
  fromFret = FRET_RANGE.from,
  toFret = FRET_RANGE.to,
  tuning = STANDARD_TUNING,
  strings = stringsOf(tuning),
} = {}) {
  const target = mod12(pc);
  const result = [];
  for (const string of [...strings].sort((a, b) => b - a)) {
    const first = fromFret + mod12(target - (tuning[string] + fromFret));
    for (let fret = first; fret <= toFret; fret += 12) result.push({ string, fret });
  }
  return result;
}

/**
 * Una afinación es un objeto { 1..N: MIDI al aire }. Comprueba que tiene al menos una cuerda,
 * numeradas de la 1 a la N sin huecos, con MIDI válidos.
 */
export function isValidTuning(tuning) {
  if (!tuning || typeof tuning !== 'object') return false;
  const strings = stringsOf(tuning);
  return strings.length > 0
    && Object.keys(tuning).length === strings.length
    && strings.every((s) => tuning[s] >= 0 && tuning[s] <= 127);
}

/**
 * Cuerdas que cambian respecto a la afinación de referencia (la estándar de su instrumento):
 * [{ string, semitones }], de la más grave a la más aguda.
 */
export function tuningChanges(tuning, reference = STANDARD_TUNING) {
  if (stringCount(tuning) !== stringCount(reference)) throw new RangeError('La referencia tiene otro número de cuerdas');
  return lowToHigh(tuning)
    .map((string) => ({ string, semitones: tuning[string] - reference[string] }))
    .filter((c) => c.semitones !== 0);
}

const AMOUNT_TEXT = { 1: '½ tono', 2: '1 tono', 3: '1½ tonos', 4: '2 tonos' };

/** Semitonos expresados en tonos (2 semitonos = 1 tono): 1 → '½', 2 → '1', 3 → '1½'. */
export function toneAmount(semitones) {
  const n = Math.abs(semitones);
  const whole = Math.floor(n / 2);
  return n % 2 ? `${whole || ''}½` : String(whole);
}

/** Texto hablado o largo de una cantidad de semitonos, en tonos: 2 → '1 tono'. */
export const toneAmountText = (semitones) => AMOUNT_TEXT[Math.abs(semitones)] ?? `${toneAmount(semitones)} tonos`;

/**
 * Cambio de una cuerda respecto a la estándar, en tonos y con flecha, para las fichas de
 * Afinaciones: -2 → '↓1', -1 → '↓½', 2 → '↑1'; 0 → null. Usa la misma unidad que
 * formatTuningChanges, para que la ficha y la línea de cambios digan lo mismo.
 */
export function shiftInTones(semitones) {
  if (!semitones) return null;
  return `${semitones < 0 ? '↓' : '↑'}${toneAmount(semitones)}`;
}

function joinSpanish(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

/**
 * Texto de los cambios respecto a la estándar, calculado (BUILD_PLAN 4.2):
 * '6ª ↓ 1 tono', '6ª, 2ª y 1ª ↓ 1 tono; 3ª ↓ ½ tono', 'todas ↓ ½ tono' o '—'.
 * Agrupa las cuerdas que cambian lo mismo, en el orden en que aparecen de la más grave a la más aguda.
 */
export function formatTuningChanges(tuning, reference = STANDARD_TUNING) {
  const changes = tuningChanges(tuning, reference);
  if (!changes.length) return '—';
  const groups = new Map();
  for (const c of changes) {
    if (!groups.has(c.semitones)) groups.set(c.semitones, []);
    groups.get(c.semitones).push(c.string);
  }
  return [...groups].map(([semitones, strings]) => {
    const who = strings.length === stringCount(tuning) ? 'todas' : joinSpanish(strings.map((s) => `${s}ª`));
    return `${who} ${semitones < 0 ? '↓' : '↑'} ${toneAmountText(semitones)}`;
  }).join('; ');
}

/** Trastes que como mucho se desplaza una forma de octava: los que abarca la mano (un dedo por traste). */
export const MAX_OCTAVE_SHIFT = 4;

/**
 * Formas de octava de una afinación (BUILD_PLAN 4.3), hacia agudos, calculadas por MIDI:
 *  - dos cuerdas más agudas, con los trastes que falten para llegar a 12 semitonos (si caben
 *    en la mano: de 0 a MAX_OCTAVE_SHIFT trastes);
 *  - de la cuerda más grave a la más aguda en el mismo traste, si están a dos octavas.
 * En la guitarra estándar salen las 5 de 4.3: 6→4 y 5→3 con +2, 4→2 y 3→1 con +3 (por la
 * cuerda Si) y 6→1 en el mismo traste. En un bajo estándar, 4→2 y 3→1 con +2.
 */
export function octaveShapes(tuning = STANDARD_TUNING) {
  const strings = stringsOf(tuning);
  const shapes = [];
  for (const from of [...strings].reverse()) {
    const to = from - 2;
    if (!strings.includes(to)) continue;
    const fretShift = 12 - (tuning[to] - tuning[from]);
    if (fretShift >= 0 && fretShift <= MAX_OCTAVE_SHIFT) shapes.push({ from, to, fretShift, semitones: 12 });
  }
  const low = strings.length;
  if (low > 1 && tuning[1] - tuning[low] === 24) shapes.push({ from: low, to: 1, fretShift: 0, semitones: 24 });
  return Object.freeze(shapes.map(Object.freeze));
}

/** Las formas de octava de la guitarra en afinación estándar. */
export const OCTAVE_SHAPES = octaveShapes(STANDARD_TUNING);

/**
 * Octavas de (cuerda, traste) con las formas de octava de la afinación, en ambas direcciones.
 * Devuelve [{ string, fret, direction: 'up'|'down', semitones }] dentro del rango.
 */
export function octavesOf(string, fret, { minFret = 0, maxFret = EXTENDED_FRET_RANGE.to, tuning = STANDARD_TUNING } = {}) {
  checkString(string, tuning);
  const result = [];
  for (const shape of octaveShapes(tuning)) {
    if (shape.from === string) {
      result.push({ string: shape.to, fret: fret + shape.fretShift, direction: 'up', semitones: shape.semitones });
    }
    if (shape.to === string) {
      result.push({ string: shape.from, fret: fret - shape.fretShift, direction: 'down', semitones: -shape.semitones });
    }
  }
  return result.filter((p) => p.fret >= minFret && p.fret <= maxFret);
}

/**
 * Unísonos de (cuerda, traste): las posiciones de las otras cuerdas con el mismo MIDI
 * (la misma nota exacta, no solo el mismo nombre), dentro del rango, de la más grave a la más aguda.
 */
export function unisonsOf(string, fret, {
  fromFret = FRET_RANGE.from,
  toFret = FRET_RANGE.to,
  tuning = STANDARD_TUNING,
} = {}) {
  const midi = midiAt(string, fret, tuning);
  return lowToHigh(tuning)
    .filter((s) => s !== string)
    .map((s) => ({ string: s, fret: midi - tuning[s] }))
    .filter((p) => p.fret >= fromFret && p.fret <= toFret);
}

/** Unísono de (cuerda, traste) en otra cuerda concreta, o null si no cae en el rango. */
export function unisonOn(string, fret, toString, { fromFret = FRET_RANGE.from, toFret = FRET_RANGE.to, tuning = STANDARD_TUNING } = {}) {
  checkString(toString, tuning);
  const target = midiAt(string, fret, tuning) - tuning[toString];
  return target >= fromFret && target <= toFret ? { string: toString, fret: target } : null;
}
