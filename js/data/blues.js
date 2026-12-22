// Blues de 12 compases (BUILD_PLAN 5.4), sin DOM: las variantes por grados, con acordes de
// séptima de dominante (I7, IV7 y V7). Los acordes de cada tonalidad los calcula core/blues.js.

/** Variantes de 12 compases, por grados (tabla 5.4). */
export const BLUES_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'standard',
    title: 'Estándar',
    bars: Object.freeze(['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V']),
  }),
  Object.freeze({
    id: 'quick-change',
    title: 'Quick change',
    bars: Object.freeze(['I', 'IV', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V']),
  }),
  Object.freeze({
    id: 'no-turnaround',
    title: 'Sin turnaround',
    bars: Object.freeze(['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'I']),
  }),
]);

/** Grados del blues: el número de grado de la escala mayor de la tonalidad. */
export const BLUES_DEGREES = Object.freeze({ I: 1, IV: 4, V: 5 });

/** Tonalidades (5.4 y tabla de niveles de la Fase 6): La en Básico; Intermedio añade Mi y Avanzado, Sol, Do y Re. */
export const BLUES_KEYS = Object.freeze({
  basico: Object.freeze([9]),
  intermedio: Object.freeze([9, 4]),
  avanzado: Object.freeze([9, 4, 7, 0, 2]),
});
