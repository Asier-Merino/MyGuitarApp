// Secciones y módulos de la app (BUILD_PLAN 1 y 6.6.2), sin DOM.
// `phase`: fase en la que se construye. Mientras no esté construido, se muestra como "Próximamente".
// `instruments`: instrumentos para los que vale cada módulo, ejercicio y herramienta (Fase 5.5);
// por defecto, solo la guitarra.

import { DEFAULT_INSTRUMENT } from './tunings.js';

const GUITAR = Object.freeze(['guitar']);
const GUITAR_AND_BASS = Object.freeze(['guitar', 'bass']);

export const SECTIONS = Object.freeze({
  teoria: Object.freeze({ id: 'teoria', title: 'Teoría', subtitle: 'Sin guitarra' }),
  practica: Object.freeze({ id: 'practica', title: 'Práctica', subtitle: 'Guitarra en mano' }),
});

export const SECTION_IDS = Object.freeze(Object.keys(SECTIONS));

export const LEVELS = Object.freeze([
  { id: 'basico', title: 'Básico' },
  { id: 'intermedio', title: 'Intermedio' },
  { id: 'avanzado', title: 'Avanzado' },
].map(Object.freeze));

export const LEVEL_IDS = Object.freeze(LEVELS.map((l) => l.id));

const m = (slug, props) => Object.freeze({ slug, lesson: false, reference: null, instruments: GUITAR, ...props });

export const MODULES = Object.freeze([
  m('notas', { title: 'Notas del mástil', icon: 'note', phase: 2, instruments: GUITAR_AND_BASS, lesson: true, reference: 'El mástil con todas las notas' }),
  m('acordes', { title: 'Acordes abiertos', practiceTitle: 'Acordes abiertos (con rasgueo)', icon: 'chord', phase: 3, lesson: true, reference: 'Biblioteca de acordes' }),
  m('oido', { title: 'Oído', icon: 'ear', phase: 4, instruments: GUITAR_AND_BASS }),
  m('tonalidad', { title: 'Escala y tonalidad', icon: 'scale', phase: 5, instruments: GUITAR_AND_BASS, lesson: true, reference: 'Escala y acordes de cada tonalidad' }),
  m('blues', { title: 'Blues y slide', icon: 'blues', phase: 6, lesson: true, reference: 'Cajas y 12 compases' }),
  m('caged', { title: 'CAGED', icon: 'caged', phase: 8, lesson: true, reference: 'Explorador de las 5 formas' }),
  m('calentamiento', { title: 'Calentamiento', icon: 'warmup', phase: 3, instruments: GUITAR_AND_BASS }),
]);

/** Orden de los módulos en cada sección (BUILD_PLAN 6.6.2). */
export const SECTION_MODULES = Object.freeze({
  teoria: Object.freeze(['notas', 'acordes', 'oido', 'tonalidad', 'blues', 'caged']),
  practica: Object.freeze(['calentamiento', 'notas', 'acordes', 'oido', 'tonalidad', 'blues', 'caged']),
});

/** Fase en la que llega la sesión mezclada. */
export const MIXED_SESSION_PHASE = 9;

/**
 * Ejercicios previstos (BUILD_PLAN 8). Solo nombre y frase de la preparación: el ejercicio
 * en sí (con howTo, concepts, check y why) se registra en su fase. `tunings` sigue 7.6.
 * `instruments`: los que usan acordes o formas propias de la guitarra se quedan en GUITAR.
 */
const x = (module, section, slug, title, description, { tunings = 'standard', phase, instruments = GUITAR }) =>
  Object.freeze({ id: `${module}.${section}.${slug}`, module, section, slug, title, description, tunings, phase, instruments });

/** La Fase 6 se hace en dos partes (6A y 6B): lo de la 6B queda como «Próximamente» hasta entonces. */
const PHASE_6B = 6.1;

export const PLANNED_EXERCISES = Object.freeze([
  x('notas', 'teoria', 'que-nota', '¿Qué nota es?', 'Se ilumina un traste y respondes qué nota es.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'teoria', 'encuentrala', 'Encuéntrala', 'Te piden una nota en una cuerda y la tocas en el mástil.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'teoria', 'todas-en-una-cuerda', 'Todas en una cuerda', 'Encuentras todas las posiciones de una nota en una cuerda, del traste 0 al 12.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'teoria', 'octavas', 'Octavas', 'Ves una nota marcada en el mástil y tocas su octava con la forma correcta.', { phase: 2 }),
  x('notas', 'teoria', 'unisonos', 'Unísonos', 'Ves un punto marcado y tocas la misma nota exacta en la cuerda indicada.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'teoria', 'rellena', 'Rellena el mástil', 'Completas una cuerda vacía, del traste 0 al 12.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'teoria', 'contrarreloj', 'Contrarreloj', 'Todos los aciertos que puedas en 60 segundos.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'practica', 'todas-las-cuerdas', 'Nota por todas las cuerdas', 'La app dice una nota y la tocas en las 6 cuerdas antes de que acabe el tiempo.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'practica', 'cuerda-a-cuerda', 'Cuerda a cuerda', 'Eliges una cuerda y la app dice notas al azar para que las toques.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('notas', 'practica', 'paseo-octavas', 'Paseo de octavas', 'La app dice una nota y la tocas; después, su octava.', { phase: 2 }),
  x('notas', 'practica', 'unisonos', 'Unísonos', 'La app dice un punto del mástil; lo tocas y después su unísono en la cuerda de al lado.', { tunings: 'any', phase: 2, instruments: GUITAR_AND_BASS }),
  x('acordes', 'teoria', 'que-acorde', '¿Qué acorde es?', 'Ves un diagrama de acorde y eliges cuál es entre 4 opciones.', { phase: 3 }),
  x('acordes', 'teoria', 'construyelo', 'Constrúyelo', 'Te piden un acorde y lo construyes en un diagrama vacío.', { phase: 3 }),
  x('acordes', 'teoria', 'que-notas', '¿Qué notas tiene?', 'Eliges todas las notas que forman un acorde.', { phase: 3 }),
  x('acordes', 'teoria', 'mayor-menor', '¿Mayor o menor?', 'Ves un diagrama y decides si el acorde es mayor o menor.', { phase: 3 }),
  x('acordes', 'teoria', 'nota-falta', '¿Qué nota falta?', 'A un diagrama le falta un punto y eliges la nota que va ahí.', { phase: 3 }),
  x('acordes', 'practica', 'cambios', 'Cambios de acordes', 'Tocas una progresión con metrónomo, cambiando de acorde cada pocos tiempos.', { phase: 3 }),
  x('acordes', 'practica', 'un-minuto', 'Cambios en un minuto', 'Cambias entre dos acordes todo lo que puedas en 60 segundos.', { phase: 3 }),
  x('acordes', 'practica', 'acorde-cantado', 'Acorde cantado', 'La app dice un acorde al azar y tú lo tocas.', { phase: 3 }),
  x('acordes', 'practica', 'rasgueo', 'Rasgueo', 'Tocas una progresión con un patrón de rasgueo, al ritmo del metrónomo.', { phase: 3 }),
  x('oido', 'teoria', 'mayor-menor', '¿Mayor o menor?', 'Suena un acorde y decides si es mayor o menor.', { phase: 4 }),
  x('oido', 'teoria', 'agudo-grave', '¿Más agudo o más grave?', 'Suenan dos notas y decides si la segunda es más aguda o más grave.', { phase: 4, instruments: GUITAR_AND_BASS }),
  x('oido', 'teoria', 'que-intervalo', '¿Qué intervalo es?', 'Suenan dos notas, una detrás de otra, y eliges el intervalo que hay entre ellas.', { phase: 4, instruments: GUITAR_AND_BASS }),
  x('oido', 'practica', 'encuentra-la-nota', 'Encuentra la nota', 'Suena una nota y la buscas en tu guitarra.', { tunings: 'any', phase: 4, instruments: GUITAR_AND_BASS }),
  x('oido', 'practica', 'imita-el-acorde', 'Imita el acorde', 'Suena un acorde abierto y lo tocas en tu guitarra.', { phase: 4 }),
  x('tonalidad', 'teoria', 'construye-escala', 'Construye la escala', 'Ves la fundamental de una tonalidad y eliges, una a una, las notas de su escala mayor.', { phase: 5, instruments: GUITAR_AND_BASS }),
  x('tonalidad', 'teoria', 'que-grado', '¿Qué grado es?', 'Ves un acorde y una tonalidad, y eliges su grado en números romanos.', { phase: 5, instruments: GUITAR_AND_BASS }),
  x('tonalidad', 'teoria', 'que-acordes', '¿Qué acordes tiene la tonalidad?', 'Ves una tonalidad y marcas sus 7 acordes entre varios.', { phase: 5, instruments: GUITAR_AND_BASS }),
  x('tonalidad', 'teoria', 'que-intervalo', '¿Qué intervalo hay?', 'Ves dos puntos en el mástil y eliges el intervalo que hay entre ellos.', { phase: 5, instruments: GUITAR_AND_BASS }),
  x('tonalidad', 'teoria', 'completa-progresion', 'Completa la progresión', 'A una progresión por grados le falta un acorde y eliges cuál va.', { phase: 5, instruments: GUITAR_AND_BASS }),
  x('tonalidad', 'practica', 'escala', 'Escala con metrónomo', 'Tocas la escala mayor en una posición, subiendo y bajando, con tablatura y metrónomo.', { phase: 5 }),
  x('tonalidad', 'practica', 'progresion', 'Progresión de la tonalidad', 'Tocas una progresión por grados en una tonalidad, con metrónomo.', { phase: 5 }),
  // Blues (Fase 6): solo guitarra y afinación estándar. Los de Práctica llegan en la 6B.
  x('blues', 'teoria', 'que-acorde', '¿Qué acorde va en el compás?', 'Ves la cuadrícula del blues de 12 compases y eliges el acorde de un compás.', { phase: 6 }),
  x('blues', 'teoria', 'es-de-la-escala', '¿Es nota de la escala?', 'Ves un punto del mástil y decides si su nota es de la escala.', { phase: 6 }),
  x('blues', 'teoria', 'completa-la-caja', 'Completa la caja', 'A una caja de la pentatónica le falta una nota y tocas dónde va.', { phase: 6 }),
  x('blues', 'teoria', 'blue-note', '¿Dónde está la blue note?', 'Ves una caja de la pentatónica y tocas sus blue notes.', { phase: 6 }),
  x('blues', 'practica', 'base', 'Base de blues', 'Suena una base de blues de 12 compases y tocas encima, con la cuadrícula a la vista.', { phase: PHASE_6B }),
  x('blues', 'practica', 'improvisa', 'Improvisa sobre la base', 'Improvisas sobre la base con la caja elegida en el mástil.', { phase: PHASE_6B }),
  x('blues', 'practica', 'notas-objetivo', 'Notas objetivo', 'Mientras suena la base, el mástil marca la fundamental del acorde que suena.', { phase: PHASE_6B }),
  x('blues', 'practica', 'pregunta-respuesta', 'Pregunta-respuesta', 'La app toca un lick en un compás y tú lo repites en el siguiente.', { phase: PHASE_6B }),
  x('blues', 'practica', 'licks-por-acorde', 'Licks por acorde', 'Cada compás enseña un lick que resuelve en el acorde que suena.', { phase: PHASE_6B }),
  x('calentamiento', 'practica', 'cromatico', 'Un dedo por traste', 'Recorres las 6 cuerdas con un dedo por traste, con tablatura y metrónomo, y el tempo sube solo.', { tunings: 'any', phase: 3, instruments: GUITAR_AND_BASS }),
]);

export function getModule(slug) {
  return MODULES.find((mod) => mod.slug === slug) ?? null;
}

export function moduleTitle(mod, section) {
  return (section === 'practica' && mod.practiceTitle) || mod.title;
}

/** true si un módulo, ejercicio o herramienta vale para un instrumento. */
export const forInstrument = (item, instrument = DEFAULT_INSTRUMENT) => item.instruments.includes(instrument);

export function sectionModules(section, instrument = DEFAULT_INSTRUMENT) {
  return (SECTION_MODULES[section] ?? []).map(getModule).filter((mod) => forInstrument(mod, instrument));
}

export function moduleExercises(section, slug, instrument = DEFAULT_INSTRUMENT) {
  return PLANNED_EXERCISES.filter((e) => e.section === section && e.module === slug && forInstrument(e, instrument));
}

/** Herramientas sueltas para tocar (6.6.1), en la fila Herramientas del Inicio. */
export const TOOLS = Object.freeze([
  Object.freeze({ id: 'metronome', href: '#/metronomo', iconName: 'metronome', title: 'Metrónomo', instruments: GUITAR_AND_BASS }),
]);

/** Herramientas de un instrumento. */
export const toolsFor = (instrument = DEFAULT_INSTRUMENT) => TOOLS.filter((t) => forInstrument(t, instrument));

export function getPlannedExercise(section, slug, exerciseSlug) {
  return PLANNED_EXERCISES.find((e) => e.section === section && e.module === slug && e.slug === exerciseSlug) ?? null;
}

/** Última fase construida: lo de fases posteriores se muestra como "Próximamente". */
export const BUILT_THROUGH_PHASE = 6;

export const isAvailable = (item) => item.phase <= BUILT_THROUGH_PHASE;
