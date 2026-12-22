// Las 7 afinaciones de la app (BUILD_PLAN 4.2), validadas por el usuario.
// midi: nota MIDI de cada cuerda al aire (1 = la más aguda … N = la más grave). El número de
// cuerdas sale de aquí (Fase 5.5): la app no da por hecho que haya 6.
// instrument: 'guitar' o 'bass' (las 7 de ahora son de guitarra).
// Los nombres de las notas y la línea de cambios se calculan; aquí solo hay MIDI.
//
// name: el nombre se compone con la nota `root` (que se muestra con NoteLabel) y `suffix`,
// o es un texto fijo (`text`) cuando no lleva nota ("Medio tono abajo", "Drop D").
// accidentals: cómo se escriben habitualmente sus notas (la de medio tono abajo, con bemoles).
// concept: ficha de concepts.js que la explica.

import { noteName } from '../core/notation.js';

/** Instrumentos que admite el modelo (BUILD_PLAN, Fase 5.5): guitarra de 6 cuerdas y bajo de 4. */
export const INSTRUMENT_IDS = Object.freeze(['guitar', 'bass']);
export const DEFAULT_INSTRUMENT = 'guitar';

export const TUNING_GROUPS = Object.freeze([
  { id: 'standard', title: 'Estándar y bajadas' },
  { id: 'drop', title: 'Drop' },
  { id: 'open', title: 'Slide (abiertas)' },
].map(Object.freeze));

/** Afinación a partir de sus cuerdas al aire de la más grave a la más aguda (6→1 en la guitarra). */
const t = (id, group, name, lowToHigh, { accidentals = 'sharp', concept, instrument = DEFAULT_INSTRUMENT }) => Object.freeze({
  id,
  group,
  instrument,
  name: Object.freeze(name),
  midi: Object.freeze(Object.fromEntries(lowToHigh.map((midi, i) => [lowToHigh.length - i, midi]))),
  accidentals,
  concept,
});

export const TUNINGS = Object.freeze([
  t('standard', 'standard', { root: 4, suffix: 'estándar' }, [40, 45, 50, 55, 59, 64], { concept: 'standard-tuning' }),
  t('half-down', 'standard', { text: 'Medio tono abajo' }, [39, 44, 49, 54, 58, 63], { accidentals: 'flat', concept: 'lowered-tuning' }),
  t('d-standard', 'standard', { root: 2, suffix: 'estándar' }, [38, 43, 48, 53, 57, 62], { concept: 'lowered-tuning' }),
  t('drop-d', 'drop', { text: 'Drop D' }, [38, 45, 50, 55, 59, 64], { concept: 'drop-tuning' }),
  t('open-g', 'open', { root: 7, suffix: 'abierto' }, [38, 43, 50, 55, 59, 62], { concept: 'open-tuning' }),
  t('open-d', 'open', { root: 2, suffix: 'abierto' }, [38, 45, 50, 54, 57, 62], { concept: 'open-tuning' }),
  t('open-e', 'open', { root: 4, suffix: 'abierto' }, [40, 47, 52, 56, 59, 64], { concept: 'open-tuning' }),
]);

export const DEFAULT_TUNING_ID = 'standard';

export const TUNING_IDS = Object.freeze(TUNINGS.map((x) => x.id));

export function getTuning(id) {
  return TUNINGS.find((x) => x.id === id) ?? null;
}

export const STANDARD = getTuning('standard');

/** Instrumentos que ya tienen afinaciones en la app (los únicos que se pueden elegir). */
export const AVAILABLE_INSTRUMENTS = Object.freeze(INSTRUMENT_IDS.filter((i) => TUNINGS.some((x) => x.instrument === i)));

/** Afinaciones de un instrumento. */
export const instrumentTunings = (instrument = DEFAULT_INSTRUMENT) => TUNINGS.filter((x) => x.instrument === instrument);

/** Afinación de referencia de un instrumento: la primera del grupo "estándar" (Mi estándar en la guitarra). */
export function standardTuningOf(instrument = DEFAULT_INSTRUMENT) {
  return instrumentTunings(instrument).find((x) => x.group === 'standard') ?? null;
}

/** Nombre como texto plano (para títulos, voz y lectores de pantalla). */
export function tuningNameText(tuning, { notation = 'es', accidentals = 'sharp' } = {}) {
  const { name } = tuning;
  if (name.text) return name.text;
  return `${noteName(name.root, { notation, accidentals })} ${name.suffix}`;
}

/**
 * Afinaciones que admite un ejercicio con un instrumento: 'standard' (la de referencia del
 * instrumento) | 'any' (todas las del instrumento) | lista de ids (BUILD_PLAN 7.6).
 */
export function allowedTunings(spec = 'standard', instrument = DEFAULT_INSTRUMENT) {
  const own = instrumentTunings(instrument);
  if (spec === 'any') return own;
  if (Array.isArray(spec)) return own.filter((x) => spec.includes(x.id));
  const standard = standardTuningOf(instrument);
  return standard ? [standard] : [];
}
