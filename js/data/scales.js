// Cajas de la pentatónica (BUILD_PLAN 5.3), sin DOM. Las fórmulas de las escalas están en
// core/theory.js (4.4); aquí solo se describe cómo se forma cada caja, y core/pentatonic.js
// calcula sus trastes en cualquier tonalidad. Solo de guitarra: las cajas recorren 6 cuerdas.

/**
 * Las 5 cajas de la pentatónica menor. Cada una empieza en la cuerda más grave con un grado
 * de la escala (`startDegree`, 0 = la fundamental) y sigue subiendo con dos notas por cuerda.
 * Lo más habitual es numerarlas así, desde la que empieza en la fundamental; hay métodos que
 * las numeran de otra forma.
 */
export const PENTATONIC_BOXES = Object.freeze([1, 2, 3, 4, 5].map((number) => Object.freeze({ number, startDegree: number - 1 })));

/** Notas de cada caja en cada cuerda. */
export const NOTES_PER_STRING = 2;

/** Tonalidad de referencia de la tabla 5.3: La menor. */
export const REFERENCE_KEY = 9;

/** Traste de la fundamental de la caja 1 en la tonalidad de referencia (6ª cuerda, traste 5). */
export const REFERENCE_ROOT_FRET = 5;

/** Rango del mástil para las cajas (BUILD_PLAN 4.2: de 0 a 15 para CAGED y pentatónicas). */
export const BOX_FRETS = Object.freeze({ from: 0, to: 15 });
