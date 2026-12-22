// Todos los textos explicativos de la app (BUILD_PLAN 6.8): fichas del glosario, ayudas "?"
// y palabras pulsables. Cada concepto se escribe una sola vez y se usa en todas partes.
//
// Marcado de los textos (lo interpreta js/core/glossary.js):
//   [[id|texto]] palabra pulsable · {{F#}} nota · {{tuning:id}} notas de una afinación
//   {{tname:id}} nombre de una afinación · *texto* cursiva
//
// Campos de cada concepto:
//   id, block, title, aliases (ES y EN, para el buscador), short (una línea),
//   summary (3–5 líneas), sound (opcional: qué suena con "Escuchar"),
//   diagram (esquema visual, obligatorio; formato en js/core/diagrams.js) o, solo si un
//   esquema no tiene sentido, noDiagramReason con el motivo,
//   lesson (opcional: ruta de la lección o pantalla relacionada), related (ids).
// sound: { midi: [notas en orden] } o { tuning: id } (las 6 cuerdas al aire, de la 6ª a la 1ª).

import { tabFromNotes } from '../core/tab.js';
import { warmupOutward } from '../core/warmup.js';
import { lickTab } from '../core/licks.js';
import { getLick } from './licks.js';

export const BLOCKS = Object.freeze([
  { id: 'notes', title: 'Notas' },
  { id: 'chords', title: 'Acordes' },
  { id: 'intervals', title: 'Intervalos' },
  { id: 'scales-keys', title: 'Escalas y tonalidad' },
  { id: 'blues-slide', title: 'Blues y slide' },
  { id: 'caged', title: 'CAGED' },
  { id: 'tunings', title: 'Afinaciones' },
  { id: 'rhythm-technique', title: 'Ritmo y técnica' },
  { id: 'tablature', title: 'Tablatura' },
].map(Object.freeze));

const NOTES_LESSON = '#/teoria/notas/aprender';
const TUNINGS_SCREEN = '#/afinaciones';
const METRONOME_SCREEN = '#/metronomo';
const CHORDS_LESSON = '#/teoria/acordes/aprender';
const CHANGES_SETUP = '#/practica/acordes/cambios';
const STRUM_SETUP = '#/practica/acordes/rasgueo';
const WARMUP_SETUP = '#/practica/calentamiento/cromatico';
const INTERVAL_SETUP = '#/teoria/oido/que-intervalo';
const PITCH_SETUP = '#/teoria/oido/agudo-grave';
const KEYS_LESSON = '#/teoria/tonalidad/aprender';
const BLUES_LESSON = '#/teoria/blues/aprender';

const c = (concept) => Object.freeze({ aliases: [], related: [], ...concept });

export const CONCEPTS = Object.freeze([
  // ----- Notas -----
  c({
    id: 'note-names',
    block: 'notes',
    title: 'Nombres de las notas',
    aliases: ['notas', 'nombre de nota', 'notación', 'cifrado americano', 'cifrado inglés', 'letras', 'note names'],
    short: 'Cada nota tiene un nombre en español y otro en inglés, con letras.',
    summary: 'Cada nota tiene dos nombres: uno en español y otro en inglés, que usa letras. '
      + 'Las siete [[natural-notes|notas naturales]] son {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}} y {{B}}. '
      + 'Es la misma nota con dos nombres distintos. '
      + 'La app muestra siempre los dos: el que elijas en Ajustes, en grande, y el otro en pequeño.',
    noDiagramReason: 'Es una equivalencia de nombres, no un lugar del mástil; el esquema está en Notas naturales.',
    lesson: NOTES_LESSON,
    related: ['natural-notes', 'sharp-flat'],
  }),
  c({
    id: 'natural-notes',
    block: 'notes',
    title: 'Notas naturales',
    aliases: ['naturales', 'nota natural', 'teclas blancas', 'natural notes'],
    short: 'Las siete notas sin sostenido ni bemol.',
    summary: 'Son las siete notas sin [[sharp-flat|sostenido ni bemol]]: {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}} y {{B}}. '
      + 'Después de {{B}} se vuelve a empezar por {{C}}, una [[octave|octava]] más aguda. '
      + 'En un piano, son las teclas blancas.',
    sound: { midi: [48, 50, 52, 53, 55, 57, 59, 60] },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'naturals' } },
    lesson: NOTES_LESSON,
    related: ['note-names', 'natural-semitones', 'sharp-flat'],
  }),
  c({
    id: 'sharp-flat',
    block: 'notes',
    title: 'Sostenido y bemol',
    aliases: ['sostenido', 'bemol', 'alteración', 'alteraciones', 'sharp', 'flat', '#', '♯', '♭'],
    short: 'El sostenido (♯) sube un semitono y el bemol (♭) lo baja.',
    summary: 'Son las alteraciones. El sostenido (♯) sube una nota un [[semitone-tone|semitono]]: '
      + 'en la guitarra, un [[fret|traste]] hacia el cuerpo. '
      + 'El bemol (♭) la baja un semitono: un traste hacia la [[fret|cejuela]]. '
      + 'Así, {{F#}} está un traste por encima de {{F}}, y {{Bb}}, un traste por debajo de {{B}}.',
    sound: { midi: [53, 54] },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 5, points: { select: 'sound', string: 4 } },
    lesson: NOTES_LESSON,
    related: ['enharmonic', 'semitone-tone', 'natural-notes'],
  }),
  c({
    id: 'enharmonic',
    block: 'notes',
    title: 'Enarmónicos',
    aliases: ['enarmónico', 'enarmónica', 'enarmonía', 'misma nota', 'enharmonic'],
    short: 'Dos nombres para el mismo sonido.',
    summary: 'Son dos nombres para el mismo sonido. Por ejemplo, {{F#}} y {{Gb}} son la misma nota, '
      + 'en el mismo [[fret|traste]]. Cuál se usa depende de la escala o del acorde en que aparece; '
      + 'en Ajustes eliges si prefieres ver ♯ o ♭. '
      + 'En los ejercicios del mástil valen los dos nombres.',
    sound: { midi: [42] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 5, points: { select: 'sound', string: 6 },
      caption: '{{F#}} y {{Gb}}: el mismo traste y el mismo sonido.',
    },
    lesson: NOTES_LESSON,
    related: ['sharp-flat', 'semitone-tone'],
  }),
  c({
    id: 'semitone-tone',
    block: 'notes',
    title: 'Semitono y tono',
    aliases: ['semitono', 'tono', 'medio tono', 'semitone', 'half step', 'whole step', 'whole tone'],
    short: 'Un semitono es un traste; un tono, dos trastes.',
    summary: 'El semitono es la distancia más pequeña entre dos notas: '
      + 'en la guitarra, de un [[fret|traste]] al siguiente en la misma cuerda. '
      + 'Un tono son dos semitonos, es decir, dos trastes. '
      + 'De {{E}} a {{F}} hay un semitono; de {{G}} a {{A}}, un tono.',
    sound: { midi: [52, 53, 55, 57] },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 7, points: { select: 'sound', string: 4 } },
    lesson: NOTES_LESSON,
    related: ['natural-semitones', 'sharp-flat', 'fret'],
  }),
  c({
    id: 'natural-semitones',
    block: 'notes',
    title: 'Los dos semitonos naturales',
    aliases: ['mi fa', 'si do', 'e f', 'b c', 'semitonos naturales'],
    short: 'Entre {{E}} y {{F}}, y entre {{B}} y {{C}}, solo hay un semitono.',
    summary: 'Entre casi todas las [[natural-notes|notas naturales]] hay un [[semitone-tone|tono]] (dos trastes). '
      + 'Solo hay dos excepciones, con un semitono (un traste): {{E}}–{{F}} y {{B}}–{{C}}. '
      + 'Por eso no hay ninguna nota entre ellas: un traste por encima de {{E}} ya es {{F}}.',
    sound: { midi: [52, 53, 59, 60] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'naturals', strings: [5] }, highlight: 'natural-semitones',
      caption: 'En la 5ª cuerda, {{B}} y {{C}} están en trastes vecinos, igual que {{E}} y {{F}}.',
    },
    lesson: NOTES_LESSON,
    related: ['semitone-tone', 'natural-notes'],
  }),
  c({
    id: 'octave',
    block: 'notes',
    title: 'Octava',
    aliases: ['octava', 'octavas', '8ª', 'traste 12', 'octave'],
    short: 'La misma nota, más aguda o más grave: 12 trastes.',
    summary: 'Es la misma nota, más aguda o más grave: suenan tan parecidas que llevan el mismo nombre. '
      + 'Entre una nota y su octava hay 12 [[semitone-tone|semitonos]], así que en cada cuerda '
      + 'el traste 12 es la octava de la [[open-string|cuerda al aire]]. '
      + 'Por ejemplo, la 5ª cuerda al aire es {{A}}, y en el traste 12 vuelve a sonar {{A}}, una octava más aguda.',
    sound: { midi: [45, 57] },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'sound', string: 5 } },
    lesson: NOTES_LESSON,
    related: ['open-string', 'natural-notes', 'string-numbers'],
  }),
  c({
    id: 'string-numbers',
    block: 'notes',
    title: 'Numeración de las cuerdas',
    aliases: ['cuerdas', 'número de cuerda', 'primera cuerda', 'sexta cuerda', '1ª cuerda', '6ª cuerda', 'cuerda aguda', 'cuerda grave', 'string numbers'],
    short: 'De la 1ª (la más fina y aguda) a la 6ª (la más gruesa y grave).',
    summary: 'Las cuerdas se numeran de la más aguda a la más grave. '
      + 'La 1ª es la más fina, la que queda más cerca del suelo al tocar; la 6ª es la más gruesa. '
      + 'En [[standard-tuning|afinación estándar]], de la 6ª a la 1ª, suenan {{tuning:standard}}.',
    sound: { tuning: 'standard' },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 4, points: { select: 'open' }, showStringNumbers: true },
    lesson: NOTES_LESSON,
    related: ['standard-tuning', 'open-string'],
  }),
  c({
    id: 'fret',
    block: 'notes',
    title: 'Traste y cejuela',
    aliases: ['traste', 'trastes', 'cejuela', 'mástil', 'diapasón', 'fret', 'nut', 'fretboard'],
    short: 'Cada traste sube la nota un semitono; la cejuela es el comienzo del mástil.',
    summary: 'Los trastes son las barritas de metal del mástil. Al pisar una cuerda justo detrás de un traste, '
      + 'suena más aguda: cada traste sube un [[semitone-tone|semitono]]. '
      + 'La cejuela (*nut*) es la pieza del comienzo del mástil, junto a las clavijas. '
      + 'Los trastes se cuentan desde ella: el traste 1 es el más cercano.',
    diagram: { type: 'fretboard', fromFret: 0, toFret: 5, points: { select: 'string', string: 1 }, showFretNumbers: true },
    lesson: NOTES_LESSON,
    related: ['semitone-tone', 'open-string'],
  }),
  c({
    id: 'open-string',
    block: 'notes',
    title: 'Cuerda al aire',
    aliases: ['al aire', 'cuerda al aire', 'cuerdas al aire', 'traste 0', 'open string'],
    short: 'Una cuerda que se toca sin pisarla: traste 0.',
    summary: 'Es una cuerda que se toca sin pisarla. En los diagramas y en la tablatura se escribe 0 (traste 0). '
      + 'Cada cuerda al aire da la nota de su [[tuning|afinación]]: '
      + 'en la [[standard-tuning|estándar]], la 5ª cuerda al aire es {{A}}.',
    diagram: { type: 'fretboard', fromFret: 0, toFret: 4, points: { select: 'open' } },
    lesson: NOTES_LESSON,
    related: ['tuning', 'fret', 'string-numbers'],
  }),
  c({
    id: 'unison',
    block: 'notes',
    title: 'Unísono',
    aliases: ['unísono', 'unísonos', 'misma nota', 'la misma nota exacta', 'unison'],
    short: 'La misma nota exacta, a la misma altura, en dos sitios distintos.',
    summary: 'Dos notas están al unísono cuando suenan exactamente igual: mismo nombre y misma altura. '
      + 'En la guitarra, casi todas las notas se pueden tocar en más de una cuerda. '
      + 'Por ejemplo, la 6ª cuerda en el traste 5 suena {{A}}, igual que la 5ª cuerda al aire. '
      + 'No es lo mismo que una [[octave|octava]], que tiene el mismo nombre pero suena más aguda o más grave.',
    sound: { midi: [45, 45] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, points: { select: 'unison', string: 6, fret: 5 }, highlight: 'start',
      caption: 'El punto ámbar (6ª cuerda, traste 5) y el gris (5ª cuerda al aire) son la misma nota exacta.',
    },
    lesson: NOTES_LESSON,
    related: ['five-fret-rule', 'octave', 'string-numbers'],
  }),
  c({
    id: 'five-fret-rule',
    block: 'notes',
    title: 'Regla de los 5 trastes (4 entre la 3ª y la 2ª)',
    aliases: ['regla de los 5 trastes', 'regla del quinto traste', 'traste 5', 'sol si', 'g b', 'afinar por el quinto traste', 'five fret rule'],
    short: 'El traste 5 de una cuerda suena como la siguiente al aire; de la 3ª a la 2ª, el traste 4.',
    summary: 'En la [[standard-tuning|afinación estándar]], el traste 5 de una cuerda suena igual que la siguiente cuerda más aguda al aire: es su [[unison|unísono]]. '
      + 'Vale para todas las parejas menos una: de la 3ª ({{G}}) a la 2ª ({{B}}) es el traste 4, porque entre ellas hay 4 [[semitone-tone|semitonos]] y no 5. '
      + 'Así, la misma nota en la cuerda grave de al lado está 5 trastes más allá (4 si pasas de la 2ª a la 3ª). '
      + 'En otras [[tuning|afinaciones]] las distancias cambian.',
    sound: { midi: [59, 59] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 5, points: { select: 'five-fret-rule' }, highlight: 'gap',
      caption: 'Cada nota pisada suena igual que la cuerda de al lado al aire: llevan el mismo nombre. En ámbar, la pareja de la 3ª y la 2ª, en el traste 4.',
    },
    lesson: NOTES_LESSON,
    related: ['unison', 'standard-tuning', 'octave-shapes'],
  }),
  c({
    id: 'octave-shapes',
    block: 'notes',
    title: 'Formas de octava',
    aliases: ['forma de octava', 'formas de octava', 'octavas en el mástil', 'octave shapes'],
    short: 'Dibujos fijos para encontrar la octava de una nota en otra cuerda, sin contar trastes.',
    summary: 'Para encontrar la [[octave|octava]] de una nota sin contar trastes se usan unas formas fijas. '
      + 'Desde la 6ª cuerda, la octava está en la 4ª, dos trastes más allá; desde la 5ª, en la 3ª, también dos trastes más allá. '
      + 'Desde la 4ª y la 3ª, en la 2ª y la 1ª, tres trastes más allá, porque la forma cruza la pareja de la 3ª y la 2ª ([[five-fret-rule|regla de los 5 trastes]]). '
      + 'Y la 6ª y la 1ª cuerda dan la misma nota en el mismo traste, dos octavas más aguda.',
    sound: { midi: [43, 55, 67] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 8, points: { select: 'octaves', string: 6, fret: 3 }, highlight: 'start',
      caption: 'Desde el punto ámbar (6ª cuerda, traste 3), sus octavas con las formas: 4ª cuerda, traste 5; 2ª, traste 8; y 1ª, traste 3.',
    },
    lesson: NOTES_LESSON,
    related: ['octave', 'five-fret-rule', 'string-numbers'],
  }),

  // ----- Intervalos (Fase 4: los de oído) -----
  c({
    id: 'interval',
    block: 'intervals',
    title: 'Intervalo',
    aliases: ['intervalo', 'intervalos', 'distancia entre notas', 'intervalo melódico', 'intervalo armónico', 'interval', 'intervals'],
    short: 'La distancia entre dos notas, contada en semitonos.',
    summary: 'Un intervalo es la distancia entre dos notas, contada en [[semitone-tone|semitonos]]: en una misma cuerda, cada [[fret|traste]] es un semitono. '
      + 'Cada distancia tiene su nombre; por ejemplo, 4 semitonos son una [[third-interval|3ª mayor]], 7 una [[perfect-fifth|5ª justa]] y 12 una [[octave|octava]]. '
      + 'Si las dos notas suenan una detrás de otra, el intervalo es melódico; si suenan a la vez, armónico. '
      + 'Con práctica, cada intervalo se reconoce de oído.',
    sound: { midi: [45, 52] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'sound', string: 5 }, highlight: 'start',
      caption: 'En la 5ª cuerda, del punto ámbar (al aire) al gris hay 7 trastes: 7 semitonos, una 5ª justa.',
    },
    lesson: INTERVAL_SETUP,
    related: ['semitone-tone', 'third-interval', 'perfect-fifth', 'octave'],
  }),
  c({
    id: 'pitch',
    block: 'intervals',
    title: 'Agudo y grave',
    aliases: ['agudo', 'grave', 'altura', 'más agudo', 'más grave', 'subir', 'bajar', 'pitch', 'high', 'low'],
    short: 'Una nota es más aguda cuanto más rápido vibra, y más grave cuanto más despacio.',
    summary: 'La altura de una nota dice si es aguda o grave: cuanto más rápido vibra la cuerda, más aguda suena. '
      + 'En la guitarra, la 6ª cuerda es la más grave y la 1ª, la más aguda. '
      + 'En una misma cuerda, cada [[fret|traste]] hacia el cuerpo de la guitarra sube un [[semitone-tone|semitono]]. '
      + 'Ojo: «subir» una nota es hacerla más aguda, aunque la 1ª cuerda quede abajo cuando tocas.',
    sound: { midi: [40, 52] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'sound', string: 6 }, highlight: 'start',
      caption: 'En la 6ª cuerda, el traste 12 (gris) suena una octava más aguda que la cuerda al aire (ámbar).',
    },
    lesson: PITCH_SETUP,
    related: ['semitone-tone', 'string-numbers', 'interval'],
  }),
  c({
    id: 'third-interval',
    block: 'intervals',
    title: '3ª mayor y 3ª menor',
    aliases: ['intervalo de tercera', 'terceras', '3ª mayor', '3ª menor', 'tercera de oído', 'thirds'],
    short: 'Intervalos de 4 y 3 semitonos: los que deciden si un acorde es mayor o menor.',
    summary: 'La 3ª mayor son 4 [[semitone-tone|semitonos]] y la 3ª menor, 3: en una cuerda, 4 y 3 [[fret|trastes]]. '
      + 'Solo las separa un semitono, pero suenan muy distintas: la mayor se suele describir como luminosa y la menor, como triste. '
      + 'Son las que deciden si un acorde es mayor o menor ([[chord-third|la 3ª del acorde]]). '
      + 'Por ejemplo, desde la 5ª cuerda al aire, el traste 4 es su 3ª mayor y el traste 3, su 3ª menor.',
    sound: { midi: [45, 48, 49] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, points: { select: 'sound', string: 5 }, highlight: 'start',
      caption: 'Desde el punto ámbar (5ª cuerda al aire), 3 trastes más allá está su 3ª menor y 4 trastes más allá, su 3ª mayor.',
    },
    lesson: INTERVAL_SETUP,
    related: ['chord-third', 'interval', 'perfect-fifth'],
  }),
  c({
    id: 'perfect-fifth',
    block: 'intervals',
    title: '5ª justa',
    aliases: ['quinta', 'quinta justa', '5ª', 'acorde de quinta', 'power chord', 'perfect fifth', 'fifth'],
    short: 'Un intervalo de 7 semitonos, muy estable.',
    summary: 'La 5ª justa son 7 [[semitone-tone|semitonos]]: en una cuerda, 7 [[fret|trastes]]. '
      + 'Suena muy estable y abierta, y junto a la [[root|fundamental]] forma el acorde de quinta (*power chord*) del rock. '
      + 'En la [[standard-tuning|afinación estándar]], la 5ª de una nota está en la cuerda aguda de al lado, dos trastes más allá; desde la 3ª cuerda a la 2ª, tres trastes. '
      + 'Todos los acordes mayores y menores la llevan.',
    sound: { midi: [40, 47] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'sound', string: 6 }, highlight: 'start',
      caption: 'En la 6ª cuerda, del punto ámbar (al aire) al gris hay 7 trastes: una 5ª justa.',
    },
    lesson: INTERVAL_SETUP,
    related: ['interval', 'root', 'third-interval'],
  }),
  c({
    id: 'tritone',
    block: 'intervals',
    title: 'Tritono',
    aliases: ['tritono', '4ª aumentada', '5ª disminuida', 'cuarta aumentada', 'quinta disminuida', 'tritone'],
    short: 'Un intervalo de 6 semitonos: justo la mitad de la octava.',
    summary: 'El tritono son 6 [[semitone-tone|semitonos]], justo la mitad de una [[octave|octava]]. '
      + 'Se llama así porque son tres tonos seguidos, y también se le llama 4ª aumentada o 5ª disminuida. '
      + 'Suena muy tenso, como si pidiera moverse a otra nota. '
      + 'En la escala de blues, la *blue note* está a un tritono de la fundamental.',
    sound: { midi: [45, 51] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, points: { select: 'sound', string: 5 }, highlight: 'start',
      caption: 'En la 5ª cuerda, del punto ámbar (al aire) al gris hay 6 trastes: un tritono.',
    },
    lesson: INTERVAL_SETUP,
    related: ['interval', 'perfect-fifth', 'octave'],
  }),

  // ----- Intervalos (Fase 5: el resto de la tabla 4.3 y las formas entre cuerdas) -----
  c({
    id: 'second-interval',
    block: 'intervals',
    title: '2ª menor y 2ª mayor',
    aliases: ['segunda', 'segundas', '2ª menor', '2ª mayor', 'segunda menor', 'segunda mayor', 'second', 'minor second', 'major second'],
    short: 'Intervalos de 1 y 2 semitonos: uno y dos trastes.',
    summary: 'La 2ª menor es un [[semitone-tone|semitono]] y la 2ª mayor, un tono (2 semitonos): en una cuerda, 1 y 2 [[fret|trastes]]. '
      + 'Son los pasos con los que se construyen las [[scale|escalas]]. '
      + 'La 2ª menor suena muy tensa, con las dos notas casi pegadas.',
    sound: { midi: [48, 49, 50] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, points: { select: 'sound', string: 5 }, highlight: 'start',
      caption: 'En la 5ª cuerda, desde el punto ámbar: un traste más es una 2ª menor y dos trastes, una 2ª mayor.',
    },
    lesson: KEYS_LESSON,
    related: ['semitone-tone', 'interval', 'major-scale'],
  }),
  c({
    id: 'perfect-fourth',
    block: 'intervals',
    title: '4ª justa',
    aliases: ['cuarta', 'cuarta justa', '4ª', 'perfect fourth', 'fourth'],
    short: 'Un intervalo de 5 semitonos.',
    summary: 'La 4ª justa son 5 [[semitone-tone|semitonos]]: en una cuerda, 5 [[fret|trastes]]. '
      + 'En la [[standard-tuning|afinación estándar]], casi todas las cuerdas al aire están a una 4ª justa de la de al lado: por eso funciona la [[five-fret-rule|regla de los 5 trastes]]. '
      + 'Es la [[perfect-fifth|5ª justa]] dada la vuelta: una 4ª justa hacia arriba y una 5ª justa más llegan a la [[octave|octava]].',
    sound: { midi: [40, 45] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, points: { select: 'sound', string: 6 }, highlight: 'start',
      caption: 'En la 6ª cuerda, del punto ámbar (al aire) al gris hay 5 trastes: una 4ª justa. Suena igual que la 5ª cuerda al aire.',
    },
    lesson: KEYS_LESSON,
    related: ['five-fret-rule', 'perfect-fifth', 'interval'],
  }),
  c({
    id: 'sixth-interval',
    block: 'intervals',
    title: '6ª menor y 6ª mayor',
    aliases: ['sexta', 'sextas', '6ª menor', '6ª mayor', 'sexta menor', 'sexta mayor', 'sixth', 'minor sixth', 'major sixth'],
    short: 'Intervalos de 8 y 9 semitonos.',
    summary: 'La 6ª menor son 8 [[semitone-tone|semitonos]] y la 6ª mayor, 9: en una cuerda, 8 y 9 [[fret|trastes]]. '
      + 'Es más cómodo buscarlas en otra cuerda: en la [[standard-tuning|afinación estándar]], la 6ª mayor de una nota de la 6ª o la 5ª cuerda está dos cuerdas más aguda, un traste más atrás. '
      + 'Si se cruza la 2ª cuerda, la 6ª mayor queda en el mismo traste.',
    sound: { midi: [43, 51, 52] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, labels: 'intervals',
      points: { select: 'intervals', string: 6, fret: 3, intervals: [{ semitones: 8 }, { semitones: 9 }, { semitones: 9, string: 4 }] },
      caption: 'Desde R (6ª cuerda, traste 3): la 6ª menor (b6) y la 6ª mayor (6) en la misma cuerda, y otra vez la 6ª mayor dos cuerdas más aguda, un traste más atrás.',
    },
    lesson: KEYS_LESSON,
    related: ['interval', 'interval-shapes', 'third-interval'],
  }),
  c({
    id: 'seventh-interval',
    block: 'intervals',
    title: '7ª menor y 7ª mayor',
    aliases: ['séptima', 'septima', 'séptimas', '7ª menor', '7ª mayor', 'séptima menor', 'séptima mayor', 'seventh', 'minor seventh', 'major seventh'],
    short: 'Intervalos de 10 y 11 semitonos, justo antes de la octava.',
    summary: 'La 7ª menor son 10 [[semitone-tone|semitonos]] y la 7ª mayor, 11: en una cuerda, 10 y 11 [[fret|trastes]]. '
      + 'La 7ª mayor está a un solo semitono de la [[octave|octava]], y la 7ª menor, a un tono. '
      + 'La 7ª menor es la que lleva el acorde de [[dominant-seventh|séptima de dominante]].',
    sound: { midi: [45, 55, 56, 57] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, labels: 'intervals',
      points: { select: 'intervals', string: 5, fret: 0, intervals: [{ semitones: 10 }, { semitones: 11 }, { semitones: 12 }] },
      caption: 'En la 5ª cuerda, desde la cuerda al aire (R): a 10 trastes, la 7ª menor (b7); a 11, la 7ª mayor (7); a 12, la octava (8).',
    },
    lesson: KEYS_LESSON,
    related: ['interval', 'dominant-seventh', 'octave'],
  }),
  c({
    id: 'interval-shapes',
    block: 'intervals',
    title: 'Intervalos entre cuerdas',
    aliases: ['formas de los intervalos', 'intervalos en el mástil', 'intervalos entre cuerdas', 'interval shapes'],
    short: 'En la afinación estándar, cada intervalo tiene una forma fija entre cuerdas vecinas.',
    summary: 'Un [[interval|intervalo]] no tiene por qué tocarse en una sola cuerda. '
      + 'En la [[standard-tuning|afinación estándar]], desde una nota de la 6ª cuerda, su [[third-interval|3ª mayor]] está en la 5ª un traste más atrás, su [[perfect-fifth|5ª justa]] en la 5ª dos trastes más allá y su [[octave|octava]] en la 4ª, dos trastes más allá. '
      + 'Al cruzar de la 3ª cuerda a la 2ª, todo se corre un traste hacia el cuerpo de la guitarra, por la [[five-fret-rule|regla de los 5 trastes]].',
    sound: { midi: [43, 47, 50, 55] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, labels: 'intervals',
      points: { select: 'intervals', string: 6, fret: 3, intervals: [{ semitones: 4, string: 5 }, { semitones: 7, string: 5 }, { semitones: 12, string: 4 }] },
      caption: 'Desde R (6ª cuerda, traste 3): la 3ª mayor (3) y la 5ª justa (5) en la 5ª cuerda, y la octava (8) en la 4ª.',
    },
    lesson: KEYS_LESSON,
    related: ['interval', 'five-fret-rule', 'octave-shapes'],
  }),

  // ----- Escalas y tonalidad (Fase 5) -----
  c({
    id: 'scale',
    block: 'scales-keys',
    title: 'Escala',
    aliases: ['escala', 'escalas', 'scale', 'scales'],
    short: 'Una serie de notas ordenadas desde una fundamental, con un patrón fijo de distancias.',
    summary: 'Una escala es una serie de notas, de grave a agudo, que empieza y acaba en su [[root|fundamental]]. '
      + 'Lo que la define es el patrón de distancias entre nota y nota, en [[semitone-tone|tonos y semitonos]]: con el mismo patrón, la escala suena igual empiece donde empiece. '
      + 'La más importante es la [[major-scale|escala mayor]].',
    sound: { midi: [45, 47, 49, 50, 52, 54, 56, 57] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 12, colorBy: 'scale', points: { select: 'scale', key: 9, string: 5 },
      caption: 'La escala de {{key:9}} mayor en la 5ª cuerda.',
    },
    lesson: KEYS_LESSON,
    related: ['major-scale', 'root', 'semitone-tone'],
  }),
  c({
    id: 'major-scale',
    block: 'scales-keys',
    title: 'Escala mayor',
    aliases: ['escala mayor', 'escala diatónica', 'modo jónico', 'jónica', 'T T S T T T S', 'major scale', 'ionian'],
    short: 'Siete notas con el patrón T T S T T T S.',
    summary: 'La escala mayor tiene siete notas y sigue siempre el mismo patrón: tono, tono, semitono, tono, tono, tono, semitono (T T S T T T S). '
      + 'En una cuerda, un [[semitone-tone|tono]] son dos [[fret|trastes]] y un semitono, uno. '
      + 'Empezando en {{C}} salen las siete [[natural-notes|notas naturales]]; empezando en otra nota hacen falta [[sharp-flat|sostenidos o bemoles]] para respetar el patrón.',
    sound: { midi: [48, 50, 52, 53, 55, 57, 59, 60] },
    diagram: {
      type: 'fretboard', fromFret: 3, toFret: 15, colorBy: 'scale', points: { select: 'scale', key: 0, string: 5 },
      caption: 'La escala de {{key:0}} mayor en la 5ª cuerda: dos trastes en cada tono y uno en cada semitono.',
    },
    lesson: KEYS_LESSON,
    related: ['scale', 'key-spelling', 'scale-position'],
  }),
  c({
    id: 'key',
    block: 'scales-keys',
    title: 'Tonalidad',
    aliases: ['tonalidad', 'tonalidades', 'tonalidad mayor', 'key', 'major key'],
    short: 'Las notas y los acordes que giran alrededor de una fundamental.',
    summary: 'Una tonalidad es el conjunto de notas de una [[scale|escala]] y de los acordes que se forman con ellas. '
      + 'Su [[root|fundamental]] es la nota que suena a «casa», donde la música descansa. '
      + 'Una canción en {{key:7}} mayor usa sobre todo las notas de la [[major-scale|escala mayor]] de {{key:7}} y sus [[diatonic-chords|acordes]].',
    diagram: { type: 'key', key: 7, caption: 'Los 7 acordes de {{key:7}} mayor: toca uno para oírlo.' },
    lesson: KEYS_LESSON,
    related: ['major-scale', 'diatonic-chords', 'scale-degree'],
  }),
  c({
    id: 'scale-degree',
    block: 'scales-keys',
    title: 'Grado',
    aliases: ['grado', 'grados', 'números romanos', 'cifrado por grados', 'degree', 'scale degree', 'roman numerals'],
    short: 'El lugar de una nota o de un acorde dentro de la escala.',
    summary: 'Cada nota de la escala es un grado: la [[root|fundamental]] es el 1º, la siguiente el 2º, y así hasta el 7º. '
      + 'Los acordes que se forman sobre cada grado se escriben con números romanos: en mayúscula los mayores (I, IV, V), en minúscula los menores (ii, iii, vi) y con «°» el [[diminished-chord|disminuido]] (vii°). '
      + 'Así una [[progression|progresión]] se escribe sin decir la tonalidad: I–IV–V es la misma progresión en cualquiera.',
    diagram: { type: 'key', key: 0, caption: 'Los grados de {{key:0}} mayor, cada uno con su acorde.' },
    lesson: KEYS_LESSON,
    related: ['diatonic-chords', 'key', 'progression'],
  }),
  c({
    id: 'key-spelling',
    block: 'scales-keys',
    title: 'Una letra por grado',
    aliases: ['deletreo', 'letra por grado', 'alteraciones de la tonalidad', 'armadura', 'spelling', 'key signature'],
    short: 'En una escala, cada grado usa la letra siguiente, con la alteración que haga falta.',
    summary: 'Al escribir una escala, cada grado usa la letra siguiente, sin saltarse ninguna ni repetirla. '
      + 'Por eso en {{key:5}} mayor el 4º grado es {{Bb}} y no {{A#}}: suenan igual, pero después de {{A}} toca la letra {{B}}. '
      + 'Así cada tonalidad usa solo [[sharp-flat|sostenidos o solo bemoles]]: {{key:2}} mayor lleva {{F#}} y {{C#}}, y {{key:5}} mayor, {{Bb}}.',
    diagram: {
      type: 'fretboard', fromFret: 1, toFret: 13, colorBy: 'scale', points: { select: 'scale', key: 5, string: 6 },
      caption: 'La escala de {{key:5}} mayor en la 6ª cuerda: el 4º grado es {{Bb}}.',
    },
    lesson: KEYS_LESSON,
    related: ['major-scale', 'enharmonic', 'sharp-flat'],
  }),
  c({
    id: 'diatonic-chords',
    block: 'scales-keys',
    title: 'Acordes de la tonalidad',
    aliases: ['acordes de la tonalidad', 'acordes diatónicos', 'armonización de la escala', 'diatonic chords', 'chords of the key'],
    short: 'Los 7 acordes que salen de la escala: I ii iii IV V vi vii°.',
    summary: 'Sobre cada [[scale-degree|grado]] de la [[major-scale|escala mayor]] se forma una [[triad|tríada]] con notas de la escala, tomando una sí y una no. '
      + 'Salen siempre igual: mayores el I, el IV y el V; menores el ii, el iii y el vi; y [[diminished-chord|disminuido]] el vii°. '
      + 'En {{key:0}} mayor son {{deg:0:I}}, {{deg:0:ii}}, {{deg:0:iii}}, {{deg:0:IV}}, {{deg:0:V}}, {{deg:0:vi}} y {{deg:0:vii°}}.',
    diagram: { type: 'key', key: 0, progressions: [['I', 'V', 'vi', 'IV']], caption: 'Toca un acorde para oírlo, o escucha la progresión.' },
    lesson: KEYS_LESSON,
    related: ['scale-degree', 'triad', 'progression'],
  }),
  c({
    id: 'diminished-chord',
    block: 'scales-keys',
    title: 'Acorde disminuido',
    aliases: ['disminuido', 'acorde disminuido', 'dim', 'diminished', 'diminished chord'],
    short: 'Una tríada con 3ª menor y 5ª disminuida: el vii° de la tonalidad.',
    summary: 'El acorde disminuido es una [[triad|tríada]] con [[third-interval|3ª menor]] y 5ª disminuida: 3 y 6 [[semitone-tone|semitonos]] desde la [[root|fundamental]]. '
      + 'Su 5ª está a un [[tritone|tritono]] de la fundamental, y por eso suena tenso e inestable. '
      + 'En una tonalidad mayor es el acorde del 7º grado: en {{key:0}} mayor, {{deg:0:vii°}}, con {{B}}, {{D}} y {{F}}. '
      + 'Se escribe con «°» y, en inglés, también con «dim».',
    sound: { midi: [47, 50, 53] },
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 5, labels: 'intervals',
      points: { select: 'intervals', string: 5, fret: 2, intervals: [{ semitones: 3, string: 4 }, { semitones: 6, string: 4 }] },
      caption: 'Desde la fundamental (R) en la 5ª cuerda: la 3ª menor (b3) y la 5ª disminuida (b5) en la 4ª.',
    },
    lesson: KEYS_LESSON,
    related: ['diatonic-chords', 'tritone', 'triad'],
  }),
  c({
    id: 'scale-position',
    block: 'scales-keys',
    title: 'Posición de la escala',
    aliases: ['posición', 'posición de la escala', 'digitación', 'un dedo por traste', 'forma de mi', 'scale position', 'scale shape'],
    short: 'La escala tocada en una zona de 4 trastes, sin mover la mano.',
    summary: 'En lugar de recorrer una cuerda, la escala se puede tocar en una posición: una zona de pocos [[fret|trastes]] en la que caben dos [[octave|octavas]] sin mover la mano, con un dedo por traste. '
      + 'La de la app empieza con la [[root|fundamental]] en la 6ª cuerda y ocupa 4 trastes; lo más habitual es llamarla «forma de {{E}}», por el sistema CAGED. '
      + 'Es la misma en todas las tonalidades, así que basta con moverla: en {{key:7}} mayor, la fundamental está en el traste 3.',
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 7, colorBy: 'scale', points: { select: 'scale-position', key: 7 },
      caption: 'La posición de {{key:7}} mayor, del traste 2 al 5.',
    },
    lesson: KEYS_LESSON,
    related: ['major-scale', 'chromatic-warmup', 'octave-shapes'],
  }),

  // ----- Acordes (Fase 3) -----
  c({
    id: 'chord',
    block: 'chords',
    title: 'Acorde',
    aliases: ['acorde', 'acordes', 'chord', 'chords'],
    short: 'Tres o más notas distintas que suenan a la vez.',
    summary: 'Un acorde son tres o más notas distintas que suenan a la vez. '
      + 'En la guitarra se toca pisando varias cuerdas y rasgueándolas juntas. '
      + 'Su nombre dice su [[root|fundamental]] y su tipo: {{chord:Am}} es un acorde menor con fundamental {{A}}. '
      + 'Toca el diagrama para oírlo, o cada punto para oír su nota.',
    diagram: { type: 'chord', chord: 'C', colorBy: 'function' },
    lesson: CHORDS_LESSON,
    related: ['triad', 'root', 'chord-diagram'],
  }),
  c({
    id: 'triad',
    block: 'chords',
    title: 'Tríada',
    aliases: ['tríada', 'triada', 'triad', 'fundamental, 3ª y 5ª', 'r 3 5'],
    short: 'Acorde de tres notas: fundamental, 3ª y 5ª.',
    summary: 'Una tríada es un acorde de tres notas: la [[root|fundamental]], la [[chord-third|3ª]] y la 5ª. '
      + 'La 3ª está a 3 o 4 [[semitone-tone|semitonos]] de la fundamental, y la 5ª, a 7. '
      + 'En la guitarra se tocan más de tres cuerdas porque algunas notas se repiten en otra [[octave|octava]]: '
      + '{{chord:C}} suena con {{C}}, {{E}}, {{G}}, {{C}} y {{E}}.',
    diagram: { type: 'chord', chord: 'C', colorBy: 'function' },
    lesson: CHORDS_LESSON,
    related: ['chord', 'root', 'chord-third'],
  }),
  c({
    id: 'root',
    block: 'chords',
    title: 'Fundamental',
    aliases: ['fundamental', 'raíz', 'root', 'nota fundamental', 'bajo del acorde'],
    short: 'La nota que da nombre al acorde.',
    summary: 'La fundamental (R, de *root*) es la nota que da nombre al acorde: en {{chord:G}}, es {{G}}. '
      + 'En los [[open-chord|acordes abiertos]] de la app es también la nota más grave, la de la cuerda más gruesa que suena. '
      + 'En los esquemas se pinta en rojo coral, y con «Mostrar en los puntos: intervalos» lleva una R.',
    diagram: { type: 'chord', chord: 'G', colorBy: 'function' },
    lesson: CHORDS_LESSON,
    related: ['triad', 'chord-third'],
  }),
  c({
    id: 'chord-third',
    block: 'chords',
    title: 'La 3ª: mayor o menor',
    aliases: ['tercera', '3ª', 'tercera mayor', 'tercera menor', 'mayor o menor', 'acorde mayor', 'acorde menor', 'third', 'major third', 'minor third', 'major', 'minor'],
    short: 'La nota que decide si un acorde es mayor o menor.',
    summary: 'La 3ª es la nota que decide el carácter del acorde. '
      + 'Si está a 4 [[semitone-tone|semitonos]] de la [[root|fundamental]] (3ª mayor), el acorde es mayor; si está a 3 (3ª menor), es menor. '
      + 'El mayor se suele describir como más luminoso y el menor, como más triste. '
      + 'Por ejemplo, {{chord:E}} lleva {{G#}} y {{chord:Em}} lleva {{G}}: es la única nota que cambia.',
    diagram: { type: 'chord', chord: 'E', compare: 'Em', colorBy: 'function' },
    lesson: CHORDS_LESSON,
    related: ['triad', 'root', 'dominant-seventh'],
  }),
  c({
    id: 'chord-diagram',
    block: 'chords',
    title: 'Diagrama de acorde',
    aliases: ['diagrama', 'diagrama de acorde', 'digitación', 'dedos', 'chord diagram', 'chord chart', 'chord box'],
    short: 'El dibujo que dice dónde pisar y con qué dedo.',
    summary: 'Un diagrama de acorde es el mástil visto de frente y en vertical: las líneas verticales son las cuerdas (la 6ª a la izquierda) y las horizontales, los [[fret|trastes]], con la cejuela arriba. '
      + 'Los puntos dicen dónde pisar, y el número de dentro, con qué dedo: 1 índice, 2 corazón, 3 anular y 4 meñique. '
      + 'Una o encima es una [[open-string|cuerda al aire]], y una ×, una cuerda que no se toca.',
    diagram: { type: 'chord', chord: 'D' },
    lesson: CHORDS_LESSON,
    related: ['open-chord', 'fret', 'string-numbers'],
  }),
  c({
    id: 'open-chord',
    block: 'chords',
    title: 'Acorde abierto',
    aliases: ['acorde abierto', 'acordes abiertos', 'acordes de primera posición', 'open chord', 'open chords', 'cowboy chords'],
    short: 'Acorde con cuerdas al aire, cerca de la cejuela.',
    summary: 'Un acorde abierto usa [[open-string|cuerdas al aire]] y se toca en los primeros trastes, cerca de la cejuela. '
      + 'Son los primeros que se aprenden, y suenan amplios porque las cuerdas al aire vibran libres. '
      + '{{chord:Em}} es de los más sencillos: dos dedos y cuatro cuerdas al aire.',
    diagram: { type: 'chord', chord: 'Em' },
    lesson: CHORDS_LESSON,
    related: ['chord-diagram', 'barre-chord'],
  }),
  c({
    id: 'dominant-seventh',
    block: 'chords',
    title: 'Acorde de séptima de dominante',
    aliases: ['séptima', 'séptima de dominante', 'acorde de séptima', 'siete', 'dominant seventh', 'seventh chord', 'dom7'],
    short: 'Tríada mayor con la 7ª menor: el «7» del nombre.',
    summary: 'Un acorde de séptima de dominante (el «7» del nombre, como {{chord:A7}}) es una tríada mayor con una nota más: la 7ª menor, a 10 [[semitone-tone|semitonos]] de la [[root|fundamental]]. '
      + 'Esa nota le da un sonido con tensión, que pide pasar a otro acorde, y es la base del blues. '
      + '{{chord:A7}} sale de {{chord:A}} levantando el dedo de la 3ª cuerda, que pasa a sonar al aire: {{G}}. '
      + 'En los esquemas, la 7ª se pinta en rosa.',
    diagram: { type: 'chord', chord: 'A', compare: 'A7', colorBy: 'function' },
    lesson: CHORDS_LESSON,
    related: ['chord-third', 'triad'],
  }),
  c({
    id: 'barre-chord',
    block: 'chords',
    title: 'Cejilla',
    aliases: ['cejilla', 'hacer cejilla', 'barra', 'barre', 'barre chord', 'capo', 'capotraste'],
    short: 'Pisar varias cuerdas en el mismo traste con un solo dedo.',
    summary: 'Hacer cejilla es pisar varias cuerdas en el mismo traste con un solo dedo, normalmente el índice estirado. '
      + '{{chord:F-barre}} pisa las 6 cuerdas en el traste 1; {{chord:F-mini}} solo pisa así la 1ª y la 2ª. '
      + 'Al principio cuesta: apoya el dedo justo detrás del traste y gíralo un poco hacia su lado, que es más duro. '
      + 'Ojo: en España también se llama cejilla a la pieza que se pone en el mástil para subir el tono (*capo*).',
    diagram: { type: 'chord', chord: 'F-mini', compare: 'F-barre' },
    lesson: CHORDS_LESSON,
    related: ['open-chord', 'chord-diagram'],
  }),
  c({
    id: 'progression',
    block: 'chords',
    title: 'Progresión de acordes',
    aliases: ['progresión', 'progresiones', 'grados', 'números romanos', 'i iv v', 'progression', 'chord progression', 'degrees'],
    short: 'Una serie de acordes que se repite, escrita por grados.',
    summary: 'Una progresión es una serie de acordes que se repite, como la base de una canción. '
      + 'Se suele escribir por grados, con números romanos que dicen el lugar del acorde en la tonalidad: I es el primero, IV el cuarto y V el quinto, y en minúscula los menores (vi). '
      + 'Así, I–IV–V en {{G}} es {{chord:G}}–{{chord:C}}–{{chord:D}}, y en {{D}} es {{chord:D}}–{{chord:G}}–{{chord:A}}: la misma progresión en otra tonalidad.',
    diagram: { type: 'chord', chord: 'G', compare: ['C', 'D'] },
    lesson: CHANGES_SETUP,
    related: ['chord-changes', 'chord'],
  }),
  c({
    id: 'chord-changes',
    block: 'chords',
    title: 'Cambios de acorde',
    aliases: ['cambios', 'cambio de acorde', 'cambios en un minuto', 'dedo guía', 'chord changes', 'one minute changes'],
    short: 'Pasar de un acorde a otro a tiempo.',
    summary: 'Cambiar de acorde a tiempo es lo que más cuesta al empezar. '
      + 'Practica despacio y con metrónomo: mejor un cambio lento y a tiempo que uno rápido y a destiempo. '
      + 'Busca los dedos que no se mueven entre dos acordes: {{chord:C}} y {{chord:Am}} comparten los dedos 1 y 2, y solo se mueve el 3. '
      + 'Levanta los dedos a la vez, como una sola forma, y colócalos juntos en el acorde siguiente.',
    diagram: { type: 'chord', chord: 'C', compare: 'Am' },
    lesson: CHANGES_SETUP,
    related: ['progression', 'metronome'],
  }),

  // ----- Afinaciones -----
  c({
    id: 'tuning',
    block: 'tunings',
    title: 'Afinación',
    aliases: ['afinación', 'afinaciones', 'afinar', 'tuning'],
    short: 'Las notas en las que suenan las cuerdas al aire.',
    summary: 'Es la nota en la que suena cada [[open-string|cuerda al aire]]. '
      + 'Si cambia la afinación, cambian las notas de todo el mástil, pero la regla es la misma: '
      + 'cada [[fret|traste]] sube un [[semitone-tone|semitono]]. '
      + 'La app usa siete afinaciones, que puedes ver y escuchar en Afinaciones.',
    sound: { tuning: 'standard' },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 4, points: { select: 'open' } },
    lesson: TUNINGS_SCREEN,
    related: ['standard-tuning', 'lowered-tuning', 'drop-tuning', 'open-tuning'],
  }),
  c({
    id: 'standard-tuning',
    block: 'tunings',
    title: 'Afinación estándar',
    aliases: ['estándar', 'afinación estándar', 'mi estándar', 'standard tuning', 'eadgbe', 'mi la re sol si mi'],
    short: 'La afinación de referencia.',
    summary: 'Es la más habitual y la que usa la app si no eliges otra. '
      + 'De la 6ª a la 1ª cuerda: {{tuning:standard}}. '
      + 'Entre cuerdas vecinas hay 5 [[semitone-tone|semitonos]], salvo entre la 3ª y la 2ª, donde hay 4. '
      + 'Por eso algunas formas, como las de [[octave|octava]], cambian al llegar a la 2ª cuerda.',
    sound: { tuning: 'standard' },
    diagram: { type: 'fretboard', fromFret: 0, toFret: 4, points: { select: 'open' }, showStringNumbers: true },
    lesson: TUNINGS_SCREEN,
    related: ['tuning', 'string-numbers', 'lowered-tuning'],
  }),
  c({
    id: 'lowered-tuning',
    block: 'tunings',
    title: 'Afinación bajada',
    aliases: ['bajada', 'afinación bajada', 'medio tono abajo', 'un tono abajo', 're estándar', 'mib', 'eb', 'd standard', 'down tuning'],
    short: 'Todas las cuerdas más graves; las formas no cambian.',
    summary: 'Se bajan todas las cuerdas lo mismo: medio [[semitone-tone|tono]] ({{tname:half-down}}) '
      + 'o un tono ({{tname:d-standard}}). '
      + 'Las distancias entre cuerdas no cambian, así que los acordes y las escalas se tocan igual, '
      + 'pero todo suena más grave. Las cuerdas quedan menos tensas y cuesta menos estirarlas.',
    sound: { tuning: 'half-down' },
    diagram: { type: 'fretboard', tuning: 'half-down', fromFret: 0, toFret: 4, points: { select: 'open' } },
    lesson: TUNINGS_SCREEN,
    related: ['standard-tuning', 'tuning'],
  }),
  c({
    id: 'drop-tuning',
    block: 'tunings',
    title: 'Afinación drop',
    aliases: ['drop', 'drop d', 'drop re', 'afinación drop'],
    short: 'Solo la 6ª cuerda baja un tono.',
    summary: 'Se baja solo la 6ª cuerda un [[semitone-tone|tono]], de {{E}} a {{D}}; '
      + 'las demás quedan como en la [[standard-tuning|estándar]]. '
      + 'Así, al pisar con un solo dedo las tres cuerdas más graves en el mismo [[fret|traste]], '
      + 'suena un acorde potente muy usado en rock y metal.',
    sound: { tuning: 'drop-d' },
    diagram: {
      type: 'fretboard', tuning: 'drop-d', fromFret: 0, toFret: 4, points: { select: 'open' }, highlight: 'changed',
      caption: 'En ámbar, la 6ª cuerda: la única que cambia respecto a la estándar.',
    },
    lesson: TUNINGS_SCREEN,
    related: ['standard-tuning', 'tuning'],
  }),
  c({
    id: 'open-tuning',
    block: 'tunings',
    title: 'Afinación abierta',
    aliases: ['abierta', 'afinación abierta', 'sol abierto', 're abierto', 'mi abierto', 'open tuning', 'open g', 'open d', 'open e', 'slide'],
    short: 'Las cuerdas al aire forman un acorde mayor.',
    summary: 'Al tocar todas las [[open-string|cuerdas al aire]] suena un acorde mayor. '
      + 'Se usan mucho con *slide*: un tubo de metal o cristal que se pone en un dedo y se desliza sobre las cuerdas sin pisarlas. '
      + 'Apoyado en cualquier [[fret|traste]], suena otro acorde mayor; por ejemplo, en {{tname:open-g}}, en el traste 5 suena {{C}} mayor. '
      + 'La app incluye {{tname:open-g}}, {{tname:open-d}} y {{tname:open-e}}.',
    sound: { tuning: 'open-g' },
    diagram: { type: 'fretboard', tuning: 'open-g', fromFret: 0, toFret: 4, points: { select: 'open' }, colorBy: 'function' },
    lesson: TUNINGS_SCREEN,
    related: ['tuning', 'standard-tuning'],
  }),

  // ----- Ritmo y técnica -----
  c({
    id: 'metronome',
    block: 'rhythm-technique',
    title: 'Metrónomo, tempo y BPM',
    aliases: ['metrónomo', 'tempo', 'bpm', 'pulso', 'pulsos por minuto', 'compás', 'metronome', 'beats per minute', 'beat'],
    short: 'El metrónomo marca el pulso; el tempo es su velocidad, en BPM.',
    summary: 'El metrónomo marca el pulso con un clic regular, para tocar a tempo. '
      + 'El tempo es la velocidad de ese pulso y se mide en BPM (pulsos por minuto, *beats per minute*): '
      + 'a 60 BPM suena un clic por segundo, y a 120, dos. '
      + 'Los pulsos se agrupan en compases, y el primero de cada compás se acentúa: suena más agudo y más fuerte, y en la app se ve en ámbar. '
      + 'Para mejorar, empieza a un tempo lento en el que todo te salga limpio y súbelo poco a poco.',
    diagram: { type: 'beats', beatsPerBar: 4, bpm: 60 },
    lesson: METRONOME_SCREEN,
  }),
  c({
    id: 'strumming',
    block: 'rhythm-technique',
    title: 'Rasgueo y regla del péndulo',
    aliases: ['rasgueo', 'rasguear', 'péndulo', 'regla del péndulo', 'patrón de rasgueo', 'abajo arriba', 'strumming', 'strum', 'strumming pattern'],
    short: 'Tocar las cuerdas de un golpe, con la mano como un péndulo.',
    summary: 'Rasguear es tocar las cuerdas de un golpe con la mano derecha, hacia abajo (↓) o hacia arriba (↑). '
      + 'Regla del péndulo: la mano baja en cada tiempo y sube en cada «y», aunque no toque las cuerdas. '
      + 'Así, los golpes abajo caen siempre en 1, 2, 3 y 4, y los de arriba, en los «y». '
      + 'Cuando una casilla no suena (·), la mano pasa igual por el aire, y el ritmo no se descuadra.',
    diagram: { type: 'strum', pattern: 'pop', chord: 'G', bpm: 70 },
    lesson: STRUM_SETUP,
    related: ['accent', 'swing', 'metronome'],
  }),
  c({
    id: 'accent',
    block: 'rhythm-technique',
    title: 'Acento',
    aliases: ['acento', 'acentos', 'golpe fuerte', 'backbeat', 'accent'],
    short: 'Un golpe más fuerte que los demás.',
    summary: 'Un acento es un golpe más fuerte que los demás. '
      + 'En el pop y el rock se suelen acentuar los tiempos 2 y 4 (el *backbeat*), que es donde suena la caja de la batería. '
      + 'En los patrones de la app, el golpe acentuado lleva un > encima.',
    diagram: { type: 'strum', pattern: 'pop-acento', chord: 'G', bpm: 90 },
    lesson: STRUM_SETUP,
    related: ['strumming', 'swing'],
  }),
  c({
    id: 'swing',
    block: 'rhythm-technique',
    title: 'Swing',
    aliases: ['swing', 'shuffle', 'corcheas con swing', 'ritmo ternario', 'swung eighths'],
    short: 'Corcheas largas y cortas, en proporción 2:1.',
    summary: 'Con swing, las corcheas no duran lo mismo: la del tiempo es larga y la del «y», corta, en proporción 2:1, como un «taa-ta, taa-ta». '
      + 'Es el ritmo del blues, del jazz y del *shuffle*. '
      + 'Se cuenta igual, «1 y 2 y», pero cada «y» llega un poco más tarde.',
    diagram: { type: 'strum', pattern: 'swing', chord: 'G', bpm: 90 },
    lesson: STRUM_SETUP,
    related: ['strumming', 'accent'],
  }),
  c({
    id: 'chromatic-warmup',
    block: 'rhythm-technique',
    title: 'Calentamiento cromático',
    aliases: ['calentamiento', 'cromático', 'un dedo por traste', 'araña', '1-2-3-4', 'spider', 'chromatic exercise', 'warm up', 'warm-up'],
    short: 'Un dedo por traste, cuerda a cuerda, para soltar los dedos.',
    summary: 'El calentamiento cromático recorre los trastes uno tras otro, de [[semitone-tone|semitono]] en semitono, con un dedo por traste: el índice en el primero, el corazón en el segundo, el anular en el tercero y el meñique en el cuarto. '
      + 'Se toca de la 6ª cuerda a la 1ª y vuelta, con [[metronome|metrónomo]], para soltar los dedos y que trabajen cada uno por su lado. '
      + 'No tiene que sonar bonito, sino limpio y a tiempo: la app sube el tempo poco a poco. '
      + 'Si te duele la mano, para y descansa.',
    diagram: { type: 'tab', tab: tabFromNotes(warmupOutward('1234', 1).slice(0, 8).map(({ string, fret }) => ({ string, fret, dur: 1 }))), bpm: 70 },
    lesson: WARMUP_SETUP,
    related: ['metronome', 'tablature'],
  }),

  // ----- Tablatura (Fase 3) -----
  c({
    id: 'tablature',
    block: 'tablature',
    title: 'Tablatura',
    aliases: ['tablatura', 'tab', 'tabs', 'tablature', 'leer tablatura', 'cómo leer una tablatura'],
    short: 'Música para guitarra escrita con números de traste.',
    summary: 'La tablatura (*tab*) escribe la música para guitarra con números en lugar de notas. '
      + 'Tiene 6 líneas, una por cuerda: la de arriba es la 1ª, la más aguda, y la de abajo, la 6ª, como en el mástil en horizontal de la app. '
      + 'Cada número es el [[fret|traste]] que hay que pisar (0 es la [[open-string|cuerda al aire]]), y los números de una misma columna suenan a la vez. '
      + 'Se lee de izquierda a derecha; la separación entre números y el conteo de debajo marcan el ritmo.',
    diagram: {
      type: 'tab',
      tab: {
        beatsPerBar: 4,
        events: [
          { notes: [{ string: 6, fret: 0 }], dur: 1 },
          { notes: [{ string: 5, fret: 2 }], dur: 1 },
          { notes: [{ string: 4, fret: 2 }], dur: 2 },
          { notes: [{ string: 3, fret: 0 }, { string: 2, fret: 0 }, { string: 1, fret: 0 }], dur: 4 },
        ],
      },
    },
    related: ['string-numbers', 'fret', 'hammer-on'],
  }),
  c({
    id: 'hammer-on',
    block: 'tablature',
    title: 'Ligado ascendente (h)',
    aliases: ['ligado ascendente', 'ligado', 'martilleo', 'hammer-on', 'hammer on', 'hammer', 'h'],
    short: 'Hacer sonar una nota más aguda golpeando con otro dedo.',
    summary: 'Un ligado ascendente (*hammer-on*) hace sonar una nota sin pulsarla: tocas la primera y golpeas con otro dedo un traste más arriba, en la misma cuerda. '
      + 'Se escribe con una h entre los dos números, 5h7, y se dibuja con un arco. '
      + 'Solo se pulsa la primera nota: la segunda suena por el golpe del dedo, así que golpea fuerte y justo detrás del traste.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 3, fret: 5, dur: 2, tech: { type: 'hammer' } }, { string: 3, fret: 7, dur: 2 }]) },
    related: ['pull-off', 'trill', 'tapping'],
  }),
  c({
    id: 'pull-off',
    block: 'tablature',
    title: 'Ligado descendente (p)',
    aliases: ['ligado descendente', 'pull-off', 'pull off', 'pull', 'p'],
    short: 'Hacer sonar una nota más grave levantando el dedo.',
    summary: 'Un ligado descendente (*pull-off*) es lo contrario: con dos notas pisadas en la misma cuerda, tocas la más aguda y levantas ese dedo tirando un poco de la cuerda, y suena la más grave. '
      + 'Se escribe con una p, 7p5, y se dibuja con un arco. '
      + 'El dedo de la nota grave tiene que estar pisando antes de levantar el otro.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 3, fret: 7, dur: 2, tech: { type: 'pull' } }, { string: 3, fret: 5, dur: 2 }]) },
    related: ['hammer-on', 'trill'],
  }),
  c({
    id: 'slide-up',
    block: 'tablature',
    title: 'Deslizamiento hacia arriba (/)',
    aliases: ['deslizamiento', 'deslizar', 'arrastre', 'slide', 'slide up', 's', '/'],
    short: 'Cambiar de nota arrastrando el dedo hacia agudos.',
    summary: 'Un deslizamiento (*slide*) cambia de nota sin levantar el dedo: tocas una nota y arrastras el dedo por la cuerda hasta otro traste. '
      + 'Hacia arriba (hacia los agudos) se escribe con una barra, 5/7, y se dibuja con una línea que sube. '
      + 'Si la barra va delante, /7, se entra deslizando desde unos trastes más abajo, sin una nota de salida concreta. '
      + 'Algunas tablaturas usan una s en lugar de la barra.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([
        { string: 3, fret: 5, dur: 2, tech: { type: 'slide' } }, { string: 3, fret: 7, dur: 2 },
        { string: 3, fret: 7, dur: 4, tech: { type: 'slide-in', from: 'below' } },
      ]),
    },
    related: ['slide-down', 'hammer-on'],
  }),
  c({
    id: 'slide-down',
    block: 'tablature',
    title: 'Deslizamiento hacia abajo (\\)',
    aliases: ['deslizamiento hacia abajo', 'salir deslizando', 'slide down', '\\'],
    short: 'Cambiar de nota arrastrando el dedo hacia graves.',
    summary: 'Hacia abajo (hacia los graves), el deslizamiento se escribe con la barra invertida, 7\\5, y se dibuja con una línea que baja. '
      + 'Si la barra va detrás, 7\\, se sale deslizando: tocas la nota y arrastras el dedo hacia la cejuela mientras se apaga. '
      + 'Mantén la presión justa: si aprietas poco, la nota se corta, y si aprietas mucho, cuesta mover el dedo.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([
        { string: 3, fret: 7, dur: 2, tech: { type: 'slide' } }, { string: 3, fret: 5, dur: 2 },
        { string: 3, fret: 7, dur: 4, tech: { type: 'slide-out', to: 'down' } },
      ]),
    },
    related: ['slide-up'],
  }),
  c({
    id: 'bend',
    block: 'tablature',
    title: 'Estiramiento (b)',
    aliases: ['estiramiento', 'estirar', 'bending', 'bend', 'b', 'full', '^'],
    short: 'Subir la nota empujando la cuerda hacia un lado.',
    summary: 'Un estiramiento (*bend*) sube la nota empujando la cuerda hacia un lado con el dedo, sin cambiar de traste. '
      + 'Se escribe con una b y el traste cuyo sonido hay que alcanzar: 7b9 sube un tono, hasta lo que sonaría en el traste 9 (algunas tablaturas usan ^ en lugar de b). '
      + 'En la app se dibuja con una flecha curva hacia arriba y la cantidad encima: ½ es medio tono, 1 es un tono (en inglés, *full*) y 1½, tono y medio. '
      + 'Se hace sobre todo en la 2ª y la 3ª cuerda, empujando con varios dedos a la vez.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 3, fret: 7, dur: 4, tech: { type: 'bend', amount: 1 } }]) },
    related: ['release', 'pre-bend', 'vibrato'],
  }),
  c({
    id: 'release',
    block: 'tablature',
    title: 'Soltar el estiramiento (r)',
    aliases: ['soltar', 'soltar el estiramiento', 'release', 'bend and release', 'r'],
    short: 'Devolver la cuerda a su sitio tras un estiramiento.',
    summary: 'Soltar (*release*) es devolver la cuerda a su sitio después de un [[bend|estiramiento]], sin dejar de pisar: la nota baja hasta la original. '
      + 'Se escribe con una r, 7b9r7 (estiras hasta el sonido del traste 9 y vuelves al 7), y se dibuja con una flecha que sube y baja. '
      + 'Suelta despacio y con control, para que se oiga cómo baja.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 3, fret: 7, dur: 4, tech: { type: 'bend', amount: 1, release: true } }]) },
    related: ['bend', 'pre-bend'],
  }),
  c({
    id: 'pre-bend',
    block: 'tablature',
    title: 'Estiramiento previo (pb)',
    aliases: ['estiramiento previo', 'pre-bend', 'prebend', 'pb'],
    short: 'Estirar la cuerda antes de tocarla.',
    summary: 'En un estiramiento previo (*pre-bend*) estiras la cuerda antes de tocarla, así que la nota ya suena alta desde el principio. '
      + 'Se escribe pb, 7pb9, y se dibuja con una flecha vertical antes del número; si después se suelta, 7pb9r7, una flecha baja. '
      + 'Es difícil porque hay que acertar la altura sin oírla: compárala antes con la nota del traste 9.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 3, fret: 7, dur: 4, tech: { type: 'prebend', amount: 1, release: true } }]) },
    related: ['bend', 'release'],
  }),
  c({
    id: 'vibrato',
    block: 'tablature',
    title: 'Vibrato (~)',
    aliases: ['vibrato', 'vibrar', '~'],
    short: 'Hacer temblar la nota con pequeños estiramientos.',
    summary: 'El vibrato hace temblar la nota, subiéndola y bajándola un poco y muy deprisa con pequeños [[bend|estiramientos]] del dedo. '
      + 'Se escribe con una ~ detrás del número, 7~, y se dibuja con una línea ondulada encima. '
      + 'Se usa sobre todo en las notas largas, al final de una frase, para que canten.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 2, fret: 7, dur: 8, tech: { type: 'vibrato' } }]) },
    related: ['bend'],
  }),
  c({
    id: 'dead-note',
    block: 'tablature',
    title: 'Nota muerta (x)',
    aliases: ['nota muerta', 'nota apagada', 'golpe apagado', 'dead note', 'muted note', 'x'],
    short: 'Un golpe seco, sin altura.',
    summary: 'Una nota muerta suena como un golpe seco, sin altura: apoyas el dedo sobre la cuerda sin pisarla hasta el traste y la tocas. '
      + 'Se escribe con una x en lugar del número. '
      + 'Da ritmo y percusión, sobre todo en el rasgueo y en el funk.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([
        { string: 4, fret: 0, dur: 1, tech: { type: 'dead' } }, { string: 4, fret: 0, dur: 1, tech: { type: 'dead' } },
        { string: 4, fret: 2, dur: 2 },
      ]),
    },
    related: ['ghost-note', 'palm-mute'],
  }),
  c({
    id: 'ghost-note',
    block: 'tablature',
    title: 'Nota fantasma ( )',
    aliases: ['nota fantasma', 'ghost note', 'paréntesis', '( )'],
    short: 'Una nota muy suave, casi sin que se oiga.',
    summary: 'Una nota fantasma se toca muy suave, casi sin que se oiga: más que una nota, es un adorno del ritmo. '
      + 'Se escribe con el número entre paréntesis, (7). '
      + 'Algunas tablaturas usan los paréntesis para otras cosas, como una nota que sigue sonando: fíjate en la leyenda de cada una.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([{ string: 3, fret: 5, dur: 2 }, { string: 3, fret: 7, dur: 1, tech: { type: 'ghost' } }, { string: 3, fret: 5, dur: 1 }]),
    },
    related: ['dead-note'],
  }),
  c({
    id: 'palm-mute',
    block: 'tablature',
    title: 'Apagado con la palma (PM)',
    aliases: ['apagado con la palma', 'palm mute', 'palm muting', 'pm'],
    short: 'Notas cortas y apagadas con el canto de la mano.',
    summary: 'Para apagar con la palma (*palm mute*), apoyas el canto de la mano derecha sobre las cuerdas, justo encima del puente, mientras tocas: el sonido sale corto y apagado. '
      + 'Se escribe PM encima de las notas, con una línea discontinua que marca hasta dónde dura. '
      + 'Es el sonido típico de las guitarras rítmicas del rock.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([0, 0, 0, 0, 2, 2, 0, 0].map((fret) => ({ string: 6, fret, dur: 1 })), { spans: [{ type: 'pm', from: 0, to: 7 }] }),
      bpm: 100,
    },
    related: ['dead-note', 'let-ring'],
  }),
  c({
    id: 'natural-harmonic',
    block: 'tablature',
    title: 'Armónico natural (<12>)',
    aliases: ['armónico', 'armónico natural', 'armónicos', 'harmonic', 'natural harmonic', '<12>'],
    short: 'Un sonido agudo y limpio, rozando la cuerda sobre el traste.',
    summary: 'Un armónico natural es un sonido agudo y limpio, como de campana. '
      + 'Se hace rozando la cuerda justo encima del traste metálico, sin apretar, y levantando el dedo al pulsarla. '
      + 'Se escribe con el número entre < >: <12> suena una [[octave|octava]] más aguda que la cuerda al aire; <7>, una octava y una quinta; y <5>, dos octavas. '
      + 'Los más fáciles son los de los trastes 12, 7 y 5.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([12, 7, 5].map((fret) => ({ string: 3, fret, dur: 4, tech: { type: 'harmonic' } }))),
    },
    related: ['artificial-harmonic', 'octave'],
  }),
  c({
    id: 'artificial-harmonic',
    block: 'tablature',
    title: 'Armónico artificial y pellizcado (AH, PH)',
    aliases: ['armónico artificial', 'armónico pellizcado', 'pinch harmonic', 'artificial harmonic', 'ah', 'ph'],
    short: 'Armónicos sobre una nota pisada.',
    summary: 'Un armónico artificial (AH) se hace sobre una nota pisada: rozas la cuerda 12 trastes más arriba con un dedo de la mano derecha y pulsas con otro, y suena una [[octave|octava]] más aguda. '
      + 'El armónico pellizcado (PH) se hace al pulsar con la púa: el pulgar roza la cuerda justo después y sale un chillido agudo, típico del rock y del metal. '
      + 'Se escriben con AH o PH junto al número, por ejemplo 7 AH o 5 PH. '
      + 'Qué armónico sale en el PH depende del punto exacto en que pulses, así que en la app suena solo aproximado.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([{ string: 3, fret: 7, dur: 4, tech: { type: 'ah' } }, { string: 3, fret: 5, dur: 4, tech: { type: 'ph' } }]),
    },
    related: ['natural-harmonic'],
  }),
  c({
    id: 'tapping',
    block: 'tablature',
    title: 'Tapping (t)',
    aliases: ['tapping', 'tap', 'golpeo', 't'],
    short: 'Pisar una nota de golpe con un dedo de la mano derecha.',
    summary: 'En el *tapping* pisas una nota de golpe con un dedo de la mano derecha, como un [[hammer-on|ligado ascendente]], y la haces sonar sin pulsar. '
      + 'Se escribe con una t junto al número, 12t, y suele encadenarse con ligados hacia notas que pisa la mano izquierda, como 5h8. '
      + 'Golpea con la yema, justo detrás del traste.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes([{ string: 1, fret: 12, dur: 1, tech: { type: 'tap' } }, { string: 1, fret: 5, dur: 1, tech: { type: 'hammer' } }, { string: 1, fret: 8, dur: 2 }]),
    },
    related: ['hammer-on', 'pull-off'],
  }),
  c({
    id: 'trill',
    block: 'tablature',
    title: 'Trino (tr)',
    aliases: ['trino', 'trill', 'tr'],
    short: 'Alternar muy deprisa dos notas con ligados.',
    summary: 'Un trino alterna muy deprisa dos notas de la misma cuerda, con [[hammer-on|ligados ascendentes]] y [[pull-off|descendentes]] seguidos y sin volver a pulsar. '
      + 'Se escribe tr con las dos notas, 5tr7; en la app, tr encima y la nota de destino entre paréntesis. '
      + 'Empieza despacio y a tiempo, y acelera solo cuando salga limpio.',
    diagram: { type: 'tab', tab: tabFromNotes([{ string: 3, fret: 5, dur: 8, tech: { type: 'trill', to: 7 } }]) },
    related: ['hammer-on', 'pull-off'],
  }),
  c({
    id: 'let-ring',
    block: 'tablature',
    title: 'Dejar sonar (let ring)',
    aliases: ['dejar sonar', 'let ring', 'que suene'],
    short: 'Mantener las notas para que suenen unas sobre otras.',
    summary: '«Let ring» significa dejar sonar: mantienes pisadas las notas para que sigan sonando unas sobre otras, en lugar de apagarlas al tocar la siguiente. '
      + 'Se escribe let ring encima de las notas, con una línea discontinua hasta donde dura. '
      + 'Es típico en los arpegios de acordes abiertos.',
    diagram: {
      type: 'tab',
      tab: tabFromNotes(
        [[5, 3], [4, 2], [3, 0], [2, 1], [1, 0], [2, 1], [3, 0], [4, 2]].map(([string, fret]) => ({ string, fret, dur: 1 })),
        { spans: [{ type: 'letring', from: 0, to: 7 }] },
      ),
    },
    related: ['palm-mute', 'open-chord'],
  }),

  // ----- Blues y slide (Fase 6: el blues) -----
  c({
    id: 'minor-pentatonic',
    block: 'blues-slide',
    title: 'Pentatónica menor',
    aliases: ['pentatónica', 'pentatónica menor', 'escala pentatónica', 'minor pentatonic', 'pentatonic'],
    short: 'Cinco notas: 1, b3, 4, 5 y b7. La escala del blues y del rock.',
    summary: 'La pentatónica menor tiene cinco notas: la [[root|fundamental]], la [[third-interval|3ª menor]], la [[perfect-fourth|4ª justa]], la [[perfect-fifth|5ª justa]] y la [[seventh-interval|7ª menor]] (1, b3, 4, 5 y b7). '
      + 'En {{A}}: {{A}}, {{C}}, {{D}}, {{E}} y {{G}}. '
      + 'Entre sus notas no hay ningún semitono, y por eso suena bien sobre todo el blues. '
      + 'En la guitarra se toca por [[pentatonic-boxes|cajas]]; la más usada es la caja 1.',
    sound: { midi: [45, 48, 50, 52, 55, 57] },
    diagram: {
      type: 'fretboard', fromFret: 4, toFret: 9, colorBy: 'scale', points: { select: 'box', key: 9, box: 1, scale: 'minorPentatonic' },
      caption: 'La caja 1 de la pentatónica de {{A}} menor, del traste 5 al 8.',
    },
    lesson: BLUES_LESSON,
    related: ['pentatonic-boxes', 'blues-scale', 'major-pentatonic'],
  }),
  c({
    id: 'blues-scale',
    block: 'blues-slide',
    title: 'Escala blues',
    aliases: ['escala blues', 'escala de blues', 'blues scale'],
    short: 'La pentatónica menor más la blue note: 1, b3, 4, b5, 5 y b7.',
    summary: 'La escala blues es la [[minor-pentatonic|pentatónica menor]] con una nota más: la [[blue-note|blue note]], a un [[tritone|tritono]] de la fundamental (1, b3, 4, b5, 5 y b7). '
      + 'En {{A}}: {{A}}, {{C}}, {{D}}, {{Eb}}, {{E}} y {{G}}. '
      + 'La blue note suele tocarse de paso, entre la 4ª y la 5ª, y es la que da a la escala su sonido de blues.',
    sound: { midi: [45, 48, 50, 51, 52, 55, 57] },
    diagram: {
      type: 'fretboard', fromFret: 4, toFret: 9, colorBy: 'scale', points: { select: 'box', key: 9, box: 1, scale: 'blues' },
      caption: 'La caja 1 de la escala blues de {{A}}: la blue note ({{Eb}}), en morado.',
    },
    lesson: BLUES_LESSON,
    related: ['blue-note', 'minor-pentatonic', 'pentatonic-boxes'],
  }),
  c({
    id: 'blue-note',
    block: 'blues-slide',
    title: 'Blue note',
    aliases: ['blue note', 'blue notes', 'b5', 'quinta disminuida', 'flat five', 'flatted fifth'],
    short: 'La b5: la nota a un tritono de la fundamental.',
    summary: 'La blue note es la b5: la nota que está a un [[tritone|tritono]] (6 [[semitone-tone|semitonos]]) de la [[root|fundamental]]. '
      + 'En {{A}} es {{Eb}}: se escribe como 5ª disminuida, con la letra de la 5ª. '
      + 'Suena tensa, y es la que convierte la pentatónica menor en [[blues-scale|escala blues]]. '
      + 'En la caja 1 de {{A}} está dos veces: en la 5ª cuerda, traste 6, y en la 3ª, traste 8.',
    sound: { midi: [50, 51, 52] },
    diagram: {
      type: 'fretboard', fromFret: 4, toFret: 9, colorBy: 'scale', points: { select: 'box', key: 9, box: 1, scale: 'blues' },
      caption: 'En morado, las dos blue notes de la caja 1 de {{A}}.',
    },
    lesson: BLUES_LESSON,
    related: ['blues-scale', 'tritone', 'minor-pentatonic'],
  }),
  c({
    id: 'pentatonic-boxes',
    block: 'blues-slide',
    title: 'Cajas de la pentatónica',
    aliases: ['caja', 'cajas', 'posiciones de la pentatónica', 'box', 'boxes', 'pentatonic boxes', 'pentatonic shapes'],
    short: 'Las 5 zonas del mástil en las que se toca la pentatónica, con dos notas por cuerda.',
    summary: 'La [[minor-pentatonic|pentatónica]] se reparte por el mástil en 5 cajas: zonas de 4 o 5 [[fret|trastes]] con dos notas en cada cuerda. '
      + 'Lo más habitual es numerarlas desde la que empieza en la fundamental de la 6ª cuerda, la caja 1; hay métodos que las numeran de otra forma. '
      + 'Cada caja empieza donde acaba la anterior y comparten notas, así que juntas cubren todo el mástil; a partir del traste 12, todo se repite. '
      + 'Para otra tonalidad, se mueven todas a la vez.',
    diagram: {
      type: 'fretboard', fromFret: 0, toFret: 15, colorBy: 'scale', points: { select: 'pentatonic-neck', key: 9, scale: 'minorPentatonic' },
      caption: 'La pentatónica de {{A}} menor del traste 0 al 15: las 5 cajas, una detrás de otra.',
    },
    lesson: BLUES_LESSON,
    related: ['minor-pentatonic', 'major-pentatonic', 'octave'],
  }),
  c({
    id: 'major-pentatonic',
    block: 'blues-slide',
    title: 'Pentatónica mayor',
    aliases: ['pentatónica mayor', 'major pentatonic', 'escala country'],
    short: 'Cinco notas: 1, 2, 3, 5 y 6. La escala del country.',
    summary: 'La pentatónica mayor tiene cinco notas: 1, 2, 3, 5 y 6. En {{A}}: {{A}}, {{B}}, {{C#}}, {{E}} y {{F#}}. '
      + 'Son las mismas notas que las de la [[minor-pentatonic|pentatónica menor]] que está 3 [[semitone-tone|semitonos]] más abajo, su relativa: {{A}} mayor y {{F#}} menor. '
      + 'Por eso usa las mismas [[pentatonic-boxes|cajas]], pero con otra fundamental. '
      + 'Suena alegre, y es la base de los licks de country.',
    sound: { midi: [45, 47, 49, 52, 54, 57] },
    diagram: {
      type: 'fretboard', fromFret: 1, toFret: 6, colorBy: 'scale', points: { select: 'box', key: 9, box: 1, scale: 'majorPentatonic' },
      caption: 'La pentatónica de {{A}} mayor del traste 2 al 5 (la caja 1 de {{F#}} menor), con la fundamental {{A}}.',
    },
    lesson: BLUES_LESSON,
    related: ['minor-pentatonic', 'pentatonic-boxes', 'playing-styles'],
  }),
  c({
    id: 'twelve-bar-blues',
    block: 'blues-slide',
    title: 'Blues de 12 compases',
    aliases: ['12 compases', 'doce compases', 'blues de 12 compases', 'turnaround', 'quick change', '12-bar blues', 'twelve-bar blues'],
    short: 'Doce compases con tres acordes de séptima: I7, IV7 y V7.',
    summary: 'El blues de 12 compases es una [[progression|progresión]] de 12 compases con tres acordes de [[dominant-seventh|séptima de dominante]]: el I7, el IV7 y el V7. '
      + 'La forma estándar es I I I I · IV IV I I · V IV I V. En {{A}}: {{chord:A7}}, {{chord:D7}} y {{chord:E7}}. '
      + 'Los dos últimos compases son el *turnaround*, que prepara la vuelta al principio: en la forma estándar, el 12 es el V; sin turnaround, se queda en el I. '
      + 'En la variante *quick change*, el compás 2 ya pasa al IV.',
    diagram: { type: 'blues', key: 9, variant: 'standard', caption: 'El blues de 12 compases en {{A}}: toca un compás para oír su acorde.' },
    lesson: BLUES_LESSON,
    related: ['dominant-seventh', 'progression', 'target-note'],
  }),
  c({
    id: 'target-note',
    block: 'blues-slide',
    title: 'Nota objetivo',
    aliases: ['nota objetivo', 'notas objetivo', 'resolver', 'target note', 'target notes'],
    short: 'La nota en la que conviene terminar una frase: la fundamental del acorde que suena.',
    summary: 'Una nota objetivo es la nota en la que conviene terminar una frase. '
      + 'La más segura es la [[root|fundamental]] del acorde que suena en ese momento: sobre el I7, la del I; sobre el IV7, la del IV; y sobre el V7, la del V. '
      + 'Así la frase suena resuelta, aunque por el camino pase por notas con tensión. '
      + 'En la caja 1 de {{A}} están las tres: {{A}}, {{D}} y {{E}}.',
    diagram: {
      type: 'fretboard', fromFret: 4, toFret: 9, points: { select: 'targets', key: 9, box: 1 },
      caption: 'En ámbar, dentro de la caja 1 de {{A}}: las fundamentales del I ({{A}}), del IV ({{D}}) y del V ({{E}}).',
    },
    lesson: BLUES_LESSON,
    related: ['twelve-bar-blues', 'root', 'lick'],
  }),
  c({
    id: 'lick',
    block: 'blues-slide',
    title: 'Lick',
    aliases: ['lick', 'licks', 'frase', 'frases'],
    short: 'Una frase corta que se aprende y se reutiliza al improvisar.',
    summary: 'Un lick es una frase corta, de unas pocas notas, que se aprende de memoria y se reutiliza al improvisar. '
      + 'Los de la app son originales y están escritos en {{A}}; para otra tonalidad, se mueven por el mástil sin cambiar su forma. '
      + 'Cada uno termina en una [[target-note|nota objetivo]]: la fundamental de un acorde del blues. '
      + 'Escucha este, que baja por la caja 1 hasta {{A}}.',
    diagram: { type: 'tab', tab: lickTab(getLick('L6')), bpm: 80 },
    lesson: BLUES_LESSON,
    related: ['target-note', 'playing-styles', 'tablature'],
  }),
  c({
    id: 'playing-styles',
    block: 'blues-slide',
    title: 'Estilos: blues, rock y country',
    aliases: ['estilos', 'estilo', 'blues', 'rock', 'country', 'playing styles'],
    short: 'Los tres estilos de los licks de la app.',
    summary: 'Los licks de la app tienen tres estilos. '
      + 'Los de blues usan la [[blues-scale|escala blues]] o la [[minor-pentatonic|pentatónica menor]], a menudo con [[vibrato|vibrato]] en la nota final. '
      + 'Los de rock usan las mismas escalas, con más [[bend|estiramientos]] y notas repetidas. '
      + 'Los de country usan la [[major-pentatonic|pentatónica mayor]], con [[hammer-on|ligados]] y [[slide-up|deslizamientos]], y se tocan sobre el acorde mayor. '
      + 'Escucha este de country.',
    diagram: { type: 'tab', tab: lickTab(getLick('C2')), bpm: 90 },
    lesson: BLUES_LESSON,
    related: ['lick', 'major-pentatonic', 'blues-scale'],
  }),
]);

export function getConcept(id) {
  return CONCEPTS.find((x) => x.id === id) ?? null;
}

export function getBlock(id) {
  return BLOCKS.find((b) => b.id === id) ?? null;
}

export function blockConcepts(blockId) {
  return CONCEPTS.filter((x) => x.block === blockId);
}

/** Bloques con al menos un concepto, en el orden de BLOCKS. */
export function nonEmptyBlocks() {
  return BLOCKS.filter((b) => blockConcepts(b.id).length > 0);
}

/**
 * Ayuda "?" de cada pantalla (BUILD_PLAN 6.8, punto 5). text admite el mismo marcado;
 * concepts: fichas que se ofrecen debajo.
 */
export const SCREEN_HELP = Object.freeze({
  teoria: {
    title: 'Teoría',
    text: 'Aquí se aprende sin la guitarra. Cada módulo tiene una lección corta (Aprender), '
      + 'una Consulta para mirar cuando quieras y ejercicios de pregunta y respuesta. '
      + '«Sesión mezclada» combina ejercicios de varios módulos. Los módulos en gris aún no están construidos.',
  },
  practica: {
    title: 'Práctica',
    text: 'Aquí se practica con la guitarra en las manos. La app te dice qué tocar, con letra grande, '
      + 'voz y cuenta atrás, y pasa sola a la siguiente consigna, así que no hace falta tocar la pantalla. '
      + 'Al terminar ves qué has hecho; no tienes que puntuarte. Los módulos en gris aún no están construidos.',
  },
  moduleTheory: {
    title: 'Módulo',
    text: 'Aprender es la lección del módulo, en tarjetas cortas: conviene hacerla antes de los ejercicios. '
      + 'Consulta sirve para mirar el mástil o los diagramas cuando quieras. '
      + 'Debajo están los ejercicios: toca uno para prepararlo.',
  },
  modulePractice: {
    title: 'Módulo',
    text: 'Toca un ejercicio para prepararlo: eliges el nivel y, si el ejercicio lo permite, la [[tuning|afinación]].',
  },
  setup: {
    title: 'Preparación',
    text: 'Elige el nivel: Básico, Intermedio o Avanzado. La app recuerda el último que usaste en cada ejercicio. '
      + 'Si el ejercicio lo permite, también puedes elegir la [[tuning|afinación]]. '
      + 'Este ejercicio aún no está construido: cuando llegue, este «?» te explicará cómo se juega y la teoría que trabaja.',
  },
  tunings: {
    title: 'Afinaciones',
    text: 'Cada ficha muestra las notas de las [[open-string|cuerdas al aire]], de la 6ª a la 1ª. '
      + 'Toca una nota para oírla, o «Tocar todas» para oírlas una a una, despacio, y afinar de oído. '
      + 'Las cuerdas que cambian respecto a la [[standard-tuning|estándar]] se marcan en ámbar, con una flecha y los [[semitone-tone|tonos]] que suben o bajan (½ es medio tono).',
    concepts: ['standard-tuning', 'lowered-tuning', 'drop-tuning', 'open-tuning'],
  },
  glossary: {
    title: 'Glosario',
    text: 'Busca cualquier concepto en español o en inglés; no importan las tildes ni las mayúsculas. '
      + 'También puedes entrar en un bloque y ver sus conceptos. '
      + 'En toda la app, las palabras subrayadas con puntos abren su ficha.',
  },
  settings: {
    title: 'Ajustes',
    text: 'Los cambios se guardan al momento. La notación principal se ve en grande y la otra, en pequeño. '
      + 'Tus datos viven solo en este dispositivo: exporta una copia de vez en cuando.',
  },
  profile: {
    title: 'Perfil',
    text: 'La racha son los días seguidos en que has practicado; si hoy aún no has practicado, cuenta hasta ayer. '
      + 'Los días practicados y el tiempo total suman todas tus rondas de ejercicios. '
      + 'Todo se guarda solo en este dispositivo.',
  },
  about: {
    title: 'Acerca de',
    text: 'El nombre de la app, la versión que tienes cargada y su autor. '
      + 'La versión sirve para comprobar que el iPhone tiene la última.',
  },
  dev: {
    title: 'Página de prueba',
    text: 'Sirve para comprobar que todo funciona: toca los puntos del mástil y los acordes para oírlos, '
      + 'y prueba la voz y el pulso.',
  },
  lesson: {
    title: 'Aprender',
    text: 'La lección va en tarjetas cortas, con una idea en cada una. '
      + 'Pasa de una a otra con «Siguiente» y «Anterior», o deslizando el dedo. '
      + 'Toca los puntos del mástil para oírlos y las palabras subrayadas para ver su ficha. '
      + 'Al llegar a la última tarjeta, la lección queda marcada como completada.',
  },
  referenceNotes: {
    title: 'Consulta',
    text: 'El mástil con todas las notas, de la [[open-string|cuerda al aire]] al traste 12. '
      + 'Elige una nota arriba para ver solo esa (por ejemplo, todas las posiciones de una misma nota) o «Todas» para verlas todas. '
      + 'Toca cualquier punto para oírlo.',
    concepts: ['natural-notes', 'octave', 'unison'],
  },
  referenceChords: {
    title: 'Consulta',
    text: 'La biblioteca de [[open-chord|acordes abiertos]]. Elige uno arriba para ver su [[chord-diagram|diagrama]] y sus notas, coloreadas según su función: '
      + '[[root|fundamental]], [[chord-third|3ª]], 5ª y 7ª. Escúchalo rasgueado o arpegiado, y activa «Ver en el mástil» para verlo sobre el mástil. '
      + 'Toca un punto para oír esa nota.',
    concepts: ['chord', 'chord-diagram', 'chord-third'],
  },
  referenceKeys: {
    title: 'Consulta',
    text: 'Elige una [[key|tonalidad]] arriba para ver su [[major-scale|escala mayor]], con cada nota bien escrita ([[key-spelling|una letra por grado]]), y sus 7 [[diatonic-chords|acordes]], con el [[scale-degree|grado]] de cada uno. '
      + 'Toca un acorde para oírlo; si tiene forma abierta, verás su diagrama. '
      + 'Abajo, las notas de la escala en el mástil: en todo el mástil o en la [[scale-position|posición]] de dos octavas.',
    concepts: ['key', 'major-scale', 'diatonic-chords'],
  },
  referenceBlues: {
    title: 'Consulta',
    text: 'Elige la escala ([[minor-pentatonic|pentatónica menor]], [[blues-scale|escala blues]] o [[major-pentatonic|pentatónica mayor]]), la tonalidad y una [[pentatonic-boxes|caja]] o todo el mástil. '
      + 'La fundamental va en coral y la [[blue-note|blue note]], en morado. '
      + 'Debajo, el [[twelve-bar-blues|blues de 12 compases]] de esa tonalidad, que suena al tocarlo, y los [[lick|licks]] en esa tonalidad, con su [[tablature|tablatura]]: escúchalos a la velocidad que quieras o míralos en el mástil.',
    concepts: ['minor-pentatonic', 'twelve-bar-blues', 'lick'],
  },
  progressions: {
    title: 'Mis progresiones',
    text: 'Una [[progression|progresión]] es una serie de acordes que se repite. Las predefinidas se calculan por grados. '
      + 'En «Mis progresiones» puedes guardar las tuyas, de 3 a 5 acordes de la biblioteca, con el nombre que quieras: se guardan al momento y van en la copia que exportas.',
    concepts: ['progression', 'chord-changes'],
  },
  soon: {
    title: 'Próximamente',
    text: 'Esta parte aún no está construida: la app se construye por fases. Mientras tanto, todo lo demás funciona.',
  },
});

// Textos de "¿Qué nota es?": también los usan Contrarreloj y Rellena el mástil.
const POSITION_NOTE = Object.freeze({
  feedbackWrong: 'No es {{pc:%chosen%}}: es {{pc:%answer%}} (%string%ª cuerda, traste %fret%).',
  feedbackTimeout: 'Se acabó el tiempo: es {{pc:%answer%}} (%string%ª cuerda, traste %fret%).',
  whyOpen: 'Es la [[open-string|cuerda al aire]]: en esta afinación, la %string%ª cuerda al aire suena {{pc:%answer%}}.',
  whyFretted: 'En esta afinación, la %string%ª cuerda al aire es {{pc:%open%}}. '
    + 'Cada [[fret|traste]] sube un [[semitone-tone|semitono]], así que en el traste %fret% suena {{pc:%answer%}}.',
  whyChosen: ' {{pc:%chosen%}} estaría en el traste %chosenFret% de esa cuerda.',
  whyChosenOpen: ' {{pc:%chosen%}} es esa cuerda al aire (traste 0).',
  missLabel: '%string%ª cuerda · traste %fret%',
});

// Textos de "esta nota en esta cuerda" (Encuéntrala y Todas en una cuerda).
const NOTE_ON_STRING = Object.freeze({
  missLabel: '{{pc:%note%}} en la %string%ª cuerda',
  feedbackTimeout: 'Se acabó el tiempo: {{pc:%note%}} está en la %string%ª cuerda, %where%.',
  feedbackWrongString: 'Has tocado la %chosenString%ª cuerda: se pedía {{pc:%note%}} en la %string%ª (%where%).',
  feedbackWrong: 'En el traste %chosenFret% suena {{pc:%chosen%}}. {{pc:%note%}} está en la %string%ª cuerda, %where%.',
  whyOpen: 'La %string%ª cuerda al aire ya es {{pc:%note%}}: traste 0.',
  whyFretted: 'La %string%ª cuerda al aire es {{pc:%open%}}. Cada [[fret|traste]] sube un [[semitone-tone|semitono]]: '
    + 'contando desde ahí, {{pc:%note%}} cae en el traste %fret%.',
  whyOctave: ' Doce trastes más allá, en el traste %fret%, vuelve a sonar una [[octave|octava]] más aguda.',
  whyString: ' Fíjate en el número de la [[string-numbers|cuerda]]: la 1ª es la más fina y aguda, y la 6ª, la más gruesa y grave.',
});

// Etiqueta de fallo con la forma de un acorde ("¿Qué acorde es?" y "¿Mayor o menor?").
const CHORD_SHAPE = Object.freeze({ missLabel: 'Trastes %shape%' });

/**
 * Textos de cada ejercicio (BUILD_PLAN 6.8 y 7.1): howTo ("Cómo se juega") y las plantillas
 * con las que se genera la consigna, la corrección y el "¿Por qué?" a partir de las reglas.
 * Las plantillas usan %variable% (js/core/glossary.js, fillTemplate) y el marcado de siempre;
 * {{pc:%answer%}} escribe la nota con la preferencia ♯/♭ del usuario.
 */
export const EXERCISE_TEXTS = Object.freeze({
  // ----- Notas del mástil: Teoría -----
  'notas.teoria.que-nota': Object.freeze({
    prompt: '¿Qué nota es?',
    howTo: 'Se marca un punto del mástil con un «?». Elige qué nota suena en ese [[fret|traste]]. '
      + 'Si aciertas, pasa sola a la siguiente; si fallas, verás la corrección y el «¿Por qué?». '
      + 'Básico: solo [[natural-notes|notas naturales]], del traste 0 al 5, en las cuerdas que elijas, y sin tiempo. '
      + 'Intermedio: todas las cuerdas y notas, del traste 0 al 12, con 10 segundos por pregunta. Avanzado: 5 segundos.',
    ...POSITION_NOTE,
  }),
  'notas.teoria.contrarreloj': Object.freeze({
    howTo: 'Tienes 60 segundos para responder todas las preguntas de «¿Qué nota es?» que puedas. '
      + 'Al acertar pasa enseguida a la siguiente; al fallar ves la correcta un momento y sigue, porque el reloj no se para. '
      + 'Los fallos los repasas en el resumen. Tu récord es el número de aciertos en cada nivel. '
      + 'Los niveles cambian los trastes, las cuerdas y las notas, como en «¿Qué nota es?».',
  }),
  'notas.teoria.encuentrala': Object.freeze({
    prompt: 'Toca {{pc:%note%}} en la %string%ª cuerda',
    howTo: 'Te piden una nota en una [[string-numbers|cuerda]]. Tócala en el mástil, en esa cuerda. '
      + 'Si la nota está dos veces (al aire y en el traste 12, que es su [[octave|octava]]), vale cualquiera de las dos. '
      + 'Básico: [[natural-notes|naturales]], del traste 0 al 5, en las cuerdas que elijas, y sin tiempo. '
      + 'Intermedio: todas las cuerdas y notas, del traste 0 al 12, con 10 segundos. Avanzado: 5 segundos.',
    ...NOTE_ON_STRING,
  }),
  'notas.teoria.todas-en-una-cuerda': Object.freeze({
    prompt: 'Toca todos los {{pc:%note%}} de la %string%ª cuerda',
    howTo: 'Te piden una nota y una [[string-numbers|cuerda]]. Toca todas las veces que sale esa nota en la cuerda, del traste 0 al 12: '
      + 'cada acierto se pone en verde. Una nota se repite cada 12 trastes (su [[octave|octava]]), así que la nota de la cuerda al aire sale dos veces. '
      + 'Si tocas un traste equivocado, la pregunta cuenta como fallo y ves la solución. '
      + 'Básico: [[natural-notes|naturales]] en las cuerdas que elijas, sin tiempo. '
      + 'Intermedio: todas las cuerdas y notas, con 10 segundos por posición. Avanzado: 5 segundos.',
    ...NOTE_ON_STRING,
  }),
  'notas.teoria.octavas': Object.freeze({
    prompt: 'Toca una octava de esta nota',
    howTo: 'Se marca una nota en el mástil. Toca una de sus [[octave|octavas]] con una [[octave-shapes|forma de octava]]: '
      + 'desde la 6ª o la 5ª cuerda, dos cuerdas hacia la 1ª y dos trastes más allá; desde la 4ª o la 3ª, tres trastes más allá; '
      + 'o al revés, hacia las cuerdas graves. La 6ª y la 1ª cuerda en el mismo traste también valen (dos octavas). '
      + 'La misma nota en otro sitio que no sea una forma de octava no cuenta. '
      + 'Básico: [[natural-notes|naturales]] del traste 0 al 5, en las cuerdas que elijas, y sin tiempo. '
      + 'Intermedio: todas las cuerdas y notas, del traste 0 al 12, con 10 segundos. Avanzado: 5 segundos.',
    missLabel: '{{pc:%note%}} · %string%ª cuerda, traste %fret%',
    feedbackWrong: 'Esa no es una forma de octava. Desde la %string%ª cuerda, traste %fret%, valen: %targets%.',
    feedbackTimeout: 'Se acabó el tiempo. Desde la %string%ª cuerda, traste %fret%, valen: %targets%.',
    whyRule: 'Formas de octava: desde la 6ª y la 5ª cuerda, dos cuerdas hacia la 1ª y 2 trastes más; desde la 4ª y la 3ª, 3 trastes más, '
      + 'porque la forma cruza la pareja de la 3ª y la 2ª ([[five-fret-rule|regla de los 5 trastes]]). Hacia las cuerdas graves, se restan.',
    whySame: ' Has tocado la propia nota marcada.',
    whyUnison: ' Has tocado su [[unison|unísono]]: la misma nota exacta, no su octava.',
    whySameNote: ' Has tocado {{pc:%chosen%}}, la misma nota a otra altura, pero no con una forma de octava.',
    whyOther: ' Has tocado {{pc:%chosen%}}, que es otra nota.',
  }),
  'notas.teoria.unisonos': Object.freeze({
    prompt: 'Toca su unísono en la %target%ª cuerda',
    promptAll: 'Toca todos sus unísonos',
    howTo: 'Se marca un punto en el mástil. Busca su [[unison|unísono]]: la misma nota exacta, a la misma altura, en otra cuerda. '
      + 'Básico: el punto está en la 5ª o la 4ª cuerda y el unísono, en la cuerda grave de al lado: '
      + 'en [[standard-tuning|afinación estándar]], 5 trastes más allá ([[five-fret-rule|regla de los 5 trastes]]). '
      + 'Intermedio: cualquier cuerda, hacia la de al lado en las dos direcciones, incluida la pareja de la 3ª y la 2ª, con 10 segundos. '
      + 'Avanzado: todos los unísonos del punto entre los trastes 0 y 15, con 5 segundos por unísono. '
      + 'Funciona en cualquier [[tuning|afinación]]: la app calcula las notas a partir de ella.',
    missLabel: '{{pc:%note%}} · %string%ª cuerda, traste %fret%',
    feedbackWrong: 'No es ese. El unísono está en la %answers%.',
    feedbackTimeout: 'Se acabó el tiempo. El unísono está en la %answers%.',
    feedbackWrongAll: 'No es ese. Sus unísonos están en: %answers%.',
    feedbackTimeoutAll: 'Se acabó el tiempo. Sus unísonos están en: %answers%.',
    whyPoint: 'El punto es {{pc:%note%}} (%string%ª cuerda, traste %fret%). ',
    whyAll: 'Sus unísonos son todas las posiciones a la misma altura: %answers%. '
      + 'Cuanto más grave es una cuerda al aire, más trastes hay que pisar para llegar a esa nota.',
    whyLower: 'La %target%ª cuerda al aire suena %gap% [[semitone-tone|semitonos]] más grave que la %string%ª: '
      + 'para llegar a la misma nota hay que pisar %gap% trastes más, en el traste %answerFret%.',
    whyHigher: 'La %target%ª cuerda al aire suena %gap% [[semitone-tone|semitonos]] más aguda que la %string%ª: '
      + 'hacen falta %gap% trastes menos, así que la misma nota está en el traste %answerFret%.',
    whyChosenOctave: ' Lo que has tocado es {{pc:%chosen%}}, el mismo nombre pero a otra altura: es una [[octave|octava]], no un unísono.',
    whyChosenOther: ' En lo que has tocado suena {{pc:%chosen%}}.',
  }),
  'notas.teoria.rellena': Object.freeze({
    prompt: 'Rellena la %string%ª cuerda',
    promptTwo: 'Rellena la %a%ª y la %b%ª cuerda',
    howTo: 'Una cuerda vacía, del traste 0 al 12. Toca una casilla vacía y elige su nota en el teclado de abajo. '
      + 'Acierto en verde ✓; fallo en rojo ✗, con la nota correcta, el altavoz y el «¿Por qué?». '
      + 'Se cronometra y, si terminas sin fallos, se guarda tu mejor tiempo por cuerda y nivel. '
      + 'Básico: la 6ª o la 5ª cuerda, solo las [[natural-notes|naturales]], con los trastes 0, 5, 7 y 12 ya puestos. '
      + 'Intermedio: cualquier cuerda y todas las notas, con solo el traste 0 puesto (la [[open-string|cuerda al aire]]). '
      + 'Avanzado: sin pistas, a veces con dos cuerdas a la vez, y contrarreloj: 60 segundos por cuerda (90 con dos).',
    ...POSITION_NOTE,
  }),

  // ----- Notas del mástil: Práctica -----
  'notas.practica.todas-las-cuerdas': Object.freeze({
    howTo: 'La app dice una nota en voz alta. Tócala en las seis cuerdas, de la 6ª a la 1ª, antes de que acabe la cuenta atrás; '
      + 'los círculos de abajo se iluminan para marcarte el ritmo. '
      + 'Al acabarse el tiempo verás dónde estaba en cada cuerda (del traste 0 al 12) y la app pasa sola a la siguiente. '
      + '«Ver posiciones» te las enseña antes. Son 12 notas. '
      + 'Básico: solo [[natural-notes|naturales]], con 20 segundos por nota. Intermedio: todas las notas, con 12 segundos. Avanzado: 7 segundos.',
    instruction: 'Tócala en las 6 cuerdas',
  }),
  'notas.practica.cuerda-a-cuerda': Object.freeze({
    howTo: 'Eliges una [[string-numbers|cuerda]] en la preparación, o «Al azar». La app dice notas una a una y las tocas en esa cuerda '
      + 'antes de que acabe la cuenta atrás. Al acabarse el tiempo ves dónde estaba y pasa sola a la siguiente. Son 12 notas. '
      + 'Básico: [[natural-notes|naturales]] del traste 0 al 5, con 20 segundos. '
      + 'Intermedio: todas las notas, del traste 0 al 12, con 12 segundos. Avanzado: 7 segundos.',
    instruction: 'En la %string%ª cuerda',
  }),
  'notas.practica.paseo-octavas': Object.freeze({
    howTo: 'La app dice una nota y una cuerda. Tócala en esa cuerda y después su [[octave|octava]], con una [[octave-shapes|forma de octava]]. '
      + 'Al acabarse el tiempo verás la nota y sus octavas, marcadas con un 8, y pasa sola a la siguiente. Son 12 notas. '
      + 'Básico: [[natural-notes|naturales]] del traste 0 al 5, en la 6ª y la 5ª cuerda (o las que elijas), con 20 segundos. '
      + 'Intermedio: todas las cuerdas y notas, del traste 0 al 12, con 12 segundos. Avanzado: 7 segundos.',
    instruction: 'En la %string%ª cuerda, y después su octava',
    legend: 'En ámbar, la nota en esa cuerda; los puntos con un 8 son sus octavas.',
    speechEs: '%note%, %string% cuerda, y su octava',
    speechEn: '%note%, string %string%, and its octave',
  }),
  'notas.practica.unisonos': Object.freeze({
    howTo: 'La app dice un punto del mástil, por ejemplo «6ª cuerda, traste 7». Tócalo y después su [[unison|unísono]]: '
      + 'la misma nota exacta en otra cuerda. Al acabarse el tiempo verás los dos puntos y sonarán uno tras otro, para que oigas que son iguales. '
      + 'Básico: el punto está en la 5ª o la 4ª cuerda y el unísono, en la cuerda grave de al lado, con 20 segundos. '
      + 'Intermedio: cualquier cuerda, hacia la de al lado en las dos direcciones, con 12 segundos. '
      + 'Avanzado: todos sus unísonos entre los trastes 0 y 15, con 7 segundos. Son 12 puntos. '
      + 'Funciona en cualquier [[tuning|afinación]].',
    point: '%string%ª cuerda · traste %fret%',
    instruction: 'Tócalo y después su unísono en la %target%ª cuerda',
    instructionAll: 'Tócalo y después todos sus unísonos',
    legend: 'En ámbar, el punto de la consigna; en gris, la misma nota exacta en otra cuerda.',
    speechEs: '%string% cuerda, traste %fret%',
    speechEn: 'string %string%, fret %fret%',
  }),

  // ----- Acordes abiertos: Teoría -----
  'acordes.teoria.que-acorde': Object.freeze({
    prompt: '¿Qué acorde es?',
    howTo: 'Ves el [[chord-diagram|diagrama]] de un acorde, sin su nombre, y eliges cuál es entre 4 opciones. '
      + 'Fíjate en la nota más grave, que en los [[open-chord|acordes abiertos]] es la [[root|fundamental]], y en la [[chord-third|3ª]], que dice si es mayor o menor. '
      + 'Básico: los 8 acordes básicos, sin tiempo. '
      + 'Intermedio: además, {{chord:F-mini}} y los acordes de [[dominant-seventh|séptima]], con 15 segundos. '
      + 'Avanzado: también {{chord:F-barre}}, con 8 segundos.',
    ...CHORD_SHAPE,
    feedbackWrong: 'No es {{chord:%chosen%}}: es {{chord:%chord%}}.',
    feedbackTimeout: 'Se acabó el tiempo: es {{chord:%chord%}}.',
    whyName: 'Es {{chord:%chord%}}: suenan %tones%. ',
    whyChosen: ' {{chord:%chosen%}} tendría %chosenTones%.',
    whySameRoot: ' Tienen la misma fundamental: los distingue la 3ª.',
  }),
  'acordes.teoria.construyelo': Object.freeze({
    prompt: 'Construye {{chord:%chord%}}',
    howTo: 'Te piden un acorde: constrúyelo en el diagrama vacío. '
      + 'Toca una casilla para poner un punto en ese [[fret|traste]] (otra vez, para quitarlo), y toca encima de la cejuela para marcar cada cuerda al aire (o) o sin tocar (×); todas empiezan al aire. '
      + 'Cuando lo tengas, pulsa «Comprobar». No hace falta indicar los dedos. '
      + 'Básico: los 8 acordes básicos, sin tiempo. '
      + 'Intermedio: además, {{chord:F-mini}} y los de [[dominant-seventh|séptima]], con 30 segundos. '
      + 'Avanzado: también {{chord:F-barre}}, con 20 segundos.',
    missLabel: '{{chord:%chord%}}',
    feedbackWrong: 'Así no es. {{chord:%chord%}} se toca así: %shape% (de la 6ª cuerda a la 1ª).',
    feedbackTimeout: 'Se acabó el tiempo. {{chord:%chord%}} se toca así: %shape% (de la 6ª cuerda a la 1ª).',
    whyTones: '{{chord:%chord%}} tiene las notas %tones%.',
    whyString: ' En la %string%ª cuerda va %expected%, y has puesto %got%.',
    stringOpen: 'al aire (o)',
    stringMuted: 'sin tocar (×)',
    stringFret: 'el traste %fret% (%note%)',
  }),
  'acordes.teoria.que-notas': Object.freeze({
    prompt: '¿Qué %count% notas tiene {{chord:%chord%}}?',
    howTo: 'Ves un acorde con su diagrama. Elige en el teclado todas sus notas (3 en las [[triad|tríadas]] y 4 en los acordes de [[dominant-seventh|séptima]]) y pulsa «Comprobar». '
      + 'Da igual el orden y en qué cuerdas suenen. '
      + 'Truco: la [[root|fundamental]] da nombre al acorde; la [[chord-third|3ª]] está a 3 o 4 [[semitone-tone|semitonos]] de ella, y la 5ª, a 7. '
      + 'Básico: los 8 acordes básicos, sin tiempo. '
      + 'Intermedio: además, {{chord:F-mini}} y las séptimas, con 30 segundos. Avanzado: también {{chord:F-barre}}, con 20 segundos.',
    missLabel: 'Notas de {{chord:%chord%}}',
    feedbackWrong: '{{chord:%chord%}} tiene %tones%.',
    feedbackTimeout: 'Se acabó el tiempo. {{chord:%chord%}} tiene %tones%.',
    whyTriad: 'Su fundamental es %root%; la 3ª, %third%, está a %thirdSemis% semitonos (3ª %thirdKind%); y la 5ª, %fifth%, a 7.',
    whySeventh: ' Además lleva la 7ª, %seventh%, a 10 semitonos.',
    whyExtra: ' Sobra: %list%.',
    whyMissing: ' Falta: %list%.',
    thirdMajor: 'mayor',
    thirdMinor: 'menor',
  }),
  'acordes.teoria.mayor-menor': Object.freeze({
    prompt: '¿Mayor o menor?',
    howTo: 'Ves el diagrama de un acorde, sin su nombre, y decides si es mayor o menor. '
      + 'Busca la [[root|fundamental]] (la nota más grave) y su [[chord-third|3ª]]: a 4 [[semitone-tone|semitonos]], mayor; a 3, menor. '
      + 'Desde Intermedio hay una tercera opción, [[dominant-seventh|séptima de dominante]]: un acorde mayor con la 7ª menor añadida. '
      + 'Básico: los 8 acordes básicos, sin tiempo. Intermedio: además, {{chord:F-mini}} y las séptimas, con 15 segundos. '
      + 'Avanzado: también {{chord:F-barre}}, con 8 segundos.',
    ...CHORD_SHAPE,
    feedbackWrong: 'No es %chosen%: es %answer%. Es {{chord:%chord%}}.',
    feedbackTimeout: 'Se acabó el tiempo: es %answer%. Es {{chord:%chord%}}.',
    whyMajor: 'La fundamental es %root% (la nota más grave). Su 3ª, %third%, está a 4 semitonos: es una 3ª mayor, así que el acorde es mayor.',
    whyMinor: 'La fundamental es %root% (la nota más grave). Su 3ª, %third%, está a 3 semitonos: es una 3ª menor, así que el acorde es menor.',
    whyDom7: 'La fundamental es %root% (la nota más grave). Su 3ª, %third%, está a 4 semitonos (3ª mayor), y además suena %seventh%, la 7ª menor, a 10 semitonos: es un acorde de séptima de dominante.',
    whyWhere: ' En el diagrama, la 3ª suena en la %string%ª cuerda.',
  }),
  'acordes.teoria.nota-falta': Object.freeze({
    prompt: 'En {{chord:%chord%}}, ¿qué nota va en el «?»?',
    howTo: 'Ves el diagrama de un acorde con su nombre, pero a una cuerda le falta el punto: en su lugar hay un «?». Elige qué nota suena ahí. '
      + 'Cuenta desde la [[open-string|cuerda al aire]]: cada [[fret|traste]] sube un [[semitone-tone|semitono]]. Pista: tiene que ser una nota del acorde. '
      + 'Básico: los 8 acordes básicos, sin tiempo. Intermedio: además, {{chord:F-mini}} y las séptimas, con 15 segundos. '
      + 'Avanzado: también {{chord:F-barre}}, con 8 segundos.',
    missLabel: '{{chord:%chord%}} · %string%ª cuerda',
    feedbackWrong: 'No es {{pc:%chosen%}}: es %answer% (%string%ª cuerda, traste %fret%).',
    feedbackTimeout: 'Se acabó el tiempo: es %answer% (%string%ª cuerda, traste %fret%).',
    why: 'La %string%ª cuerda al aire es {{pc:%open%}}; %fret% %frets% más arriba suena %answer%, que es %function% de {{chord:%chord%}}.',
    fretOne: 'traste',
    fretMany: 'trastes',
    whyChosenTone: ' {{pc:%chosen%}} también es del acorde, pero suena en otra cuerda.',
    whyChosenOther: ' {{pc:%chosen%}} no es del acorde.',
  }),

  // ----- Acordes abiertos: Práctica -----
  'acordes.practica.cambios': Object.freeze({
    howTo: 'Elige una [[progression|progresión]]: una predefinida o una tuya («Mis progresiones»). '
      + 'La app enseña el acorde actual en grande, con su diagrama, y el siguiente en pequeño. '
      + 'Toca cada acorde al ritmo del [[metronome|metrónomo]] y cambia cuando toque: el último tiempo antes del cambio se marca en ámbar. '
      + 'La progresión se repite hasta que acabe la duración. '
      + 'Básico: 60 BPM, cambio cada 8 tiempos. Intermedio: 80 BPM, cada 4. Avanzado: 100 BPM, cada 2.',
  }),
  'acordes.practica.un-minuto': Object.freeze({
    howTo: 'Elige dos acordes y pasa de uno a otro tan rápido como puedas durante 60 segundos, tocando cada vez el acorde completo. '
      + 'Al acabar, anota cuántos cambios has hecho: cada paso de un acorde al otro cuenta uno. '
      + 'Se guarda tu récord para cada pareja, en cualquier orden. '
      + 'El nivel decide qué acordes puedes elegir: los 8 básicos; además, {{chord:F-mini}} y las séptimas; o también {{chord:F-barre}}.',
    countTitle: '¿Cuántos cambios has hecho?',
    countHint: 'Cada paso de un acorde al otro cuenta uno.',
    go: 'Ya',
  }),
  'acordes.practica.acorde-cantado': Object.freeze({
    howTo: 'La app dice un acorde en voz alta y lo enseña en grande. Tócalo antes de que acabe la cuenta atrás: al acabar verás su diagrama, y pasa sola al siguiente. '
      + 'Con «Mostrar diagramas» desactivado solo ves el nombre, para comprobar que te lo sabes de memoria. Son 12 acordes. '
      + 'Básico: los 8 básicos, con 12 segundos. Intermedio: además, {{chord:F-mini}} y las séptimas, con 8 segundos. '
      + 'Avanzado: también {{chord:F-barre}}, con 5 segundos.',
    instruction: 'Tócalo',
  }),
  'acordes.practica.rasgueo': Object.freeze({
    howTo: 'Elige una [[progression|progresión]] y un [[strumming|patrón de rasgueo]]: 8 casillas con ↓ (abajo), ↑ (arriba) o · (sin golpe). '
      + 'Puedes oírlo antes con «Escuchar el patrón». '
      + 'Durante el ejercicio, la casilla que toca se ilumina al ritmo del [[metronome|metrónomo]]: recuerda la regla del péndulo. '
      + 'Básico: 60–70 BPM y cambio de acorde cada 2 compases. Intermedio: 70–90 BPM y cambio en cada compás. '
      + 'Avanzado: 90–110 BPM, con patrones con [[accent|acento]] y con [[swing|swing]].',
  }),

  // ----- Oído (Fase 4) -----
  'oido.teoria.mayor-menor': Object.freeze({
    prompt: '¿Mayor o menor?',
    howTo: 'Suena un [[open-chord|acorde abierto]], sin que lo veas, y decides si es mayor o menor. '
      + 'Lo decide su [[chord-third|3ª]]: el mayor se suele describir como más luminoso y el menor, como más triste. '
      + 'Pulsa «Repetir sonido» para oírlo otra vez; el tiempo empieza cuando acaba de sonar. '
      + 'Básico: los 8 acordes básicos, rasgueados despacio, sin tiempo. '
      + 'Intermedio: además, {{chord:F-mini}}, arpegiados (nota a nota), con 15 segundos. '
      + 'Avanzado: también las séptimas y {{chord:F-barre}}, arpegiados y después rasgueados, con una tercera opción, '
      + '[[dominant-seventh|séptima de dominante]], y 10 segundos.',
    missLabel: 'Sonó {{chord:%chord%}}',
    feedbackWrong: 'No es %chosen%: es %answer%. Sonó {{chord:%chord%}}.',
    feedbackTimeout: 'Se acabó el tiempo: es %answer%. Sonó {{chord:%chord%}}.',
    whySoundMajor: ' Por eso se suele describir como luminoso.',
    whySoundMinor: ' Por eso se suele describir como más triste.',
    whySoundDom7: ' La 7ª le da un sonido con tensión, que pide pasar a otro acorde.',
  }),
  'oido.teoria.agudo-grave': Object.freeze({
    prompt: '¿La segunda nota es más aguda o más grave?',
    howTo: 'Suenan dos notas, una detrás de otra. Decide si la segunda es más aguda o más grave que la primera ([[pitch|agudo y grave]]). '
      + 'Pulsa «Repetir sonido» para oírlas otra vez; el tiempo empieza cuando acaban de sonar. '
      + 'Básico: las notas están muy separadas, de 5 a 12 [[semitone-tone|semitonos]], sin tiempo. '
      + 'Intermedio: de 2 a 4 semitonos, con 15 segundos. Avanzado: muy cerca, a 1 o 2 semitonos, con 10 segundos.',
    missLabel: 'Notas a %semis%',
    feedbackWrong: 'No: la segunda nota era %answer%.',
    feedbackTimeout: 'Se acabó el tiempo: la segunda nota era %answer%.',
    whyUp: 'La segunda nota estaba %semis% por encima de la primera. En una misma cuerda, eso son %frets% hacia el cuerpo de la guitarra: '
      + 'cuanto más cerca del cuerpo, más aguda.',
    whyDown: 'La segunda nota estaba %semis% por debajo de la primera. En una misma cuerda, eso son %frets% hacia la cejuela: '
      + 'cuanto más cerca de la cejuela, más grave.',
    whyClose: ' Con notas tan cerca cuesta más: tararéalas en voz baja y fíjate en si tu voz sube o baja.',
  }),
  'oido.teoria.que-intervalo': Object.freeze({
    promptUp: '¿Qué intervalo es? La segunda nota sube.',
    promptDown: '¿Qué intervalo es? La segunda nota baja.',
    howTo: 'Suenan dos notas, una detrás de otra, y eliges el [[interval|intervalo]] que hay entre ellas: cuántos [[semitone-tone|semitonos]] las separan. '
      + 'Pulsa «Repetir sonido» para oírlas otra vez; el tiempo empieza cuando acaban de sonar. '
      + 'Básico: [[third-interval|3ª mayor]], [[perfect-fifth|5ª justa]] y [[octave|octava]], siempre subiendo, sin tiempo. '
      + 'Intermedio: además, la 3ª menor, con 15 segundos. '
      + 'Avanzado: todos los intervalos de la 2ª menor a la octava, incluido el [[tritone|tritono]], subiendo o bajando, con 10 segundos.',
    missLabelUp: 'Desde {{pc:%first%}}, subiendo',
    missLabelDown: 'Desde {{pc:%first%}}, bajando',
    feedbackWrong: 'No es %chosen%: es %answer%.',
    feedbackTimeout: 'Se acabó el tiempo: es %answer%.',
    whyUp: 'La segunda nota estaba %semis% por encima de la primera: eso es %answer%. En una misma cuerda, son %frets% de distancia.',
    whyDown: 'La segunda nota estaba %semis% por debajo de la primera: eso es %answer%. En una misma cuerda, son %frets% de distancia.',
    whyChosen: ' Tú elegiste %chosen%, que son %semis%.',
    tipThird: ' Las dos 3ªs se parecen: la mayor se suele describir como más luminosa y la menor, como más triste, igual que los acordes mayores y menores.',
    tipOctave: ' La octava suena casi como la misma nota repetida, más aguda o más grave.',
    tipTritone: ' El tritono es justo la mitad de la octava y suena muy tenso, como si pidiera moverse.',
  }),
  'oido.practica.encuentra-la-nota': Object.freeze({
    howTo: 'Suena una nota. Búscala en tu guitarra hasta que suene igual: la misma nota exacta, a la misma altura, no una [[octave|octava]] más aguda o más grave. '
      + 'La nota vuelve a sonar a mitad del tiempo, y puedes pulsar «Repetir sonido» cuando quieras. '
      + 'Al acabar el tiempo, o con «Ver», el mástil enseña dónde estaba ([[unison|todos sus unísonos]]). '
      + 'Básico: [[natural-notes|notas naturales]] en la 6ª o la 5ª cuerda, del traste 0 al 5, y la pantalla te dice la cuerda; 30 segundos. '
      + 'Intermedio: naturales en cualquier [[string-numbers|cuerda]], del traste 0 al 12, también con la cuerda; 20 segundos. '
      + 'Avanzado: cualquier nota, también con [[sharp-flat|alteraciones]], sin decirte la cuerda; 15 segundos.',
    listen: 'Escucha',
    instructionHint: 'Búscala en la %string%ª cuerda',
    instruction: 'Búscala en tu guitarra',
    legendHint: 'En ámbar, la nota en la %string%ª cuerda. En gris, la misma nota exacta en otras cuerdas.',
    legendHintOnly: 'En ámbar, la nota en la %string%ª cuerda. Del traste 0 al 12, no está en ninguna otra cuerda.',
    legendAll: 'Todos los sitios en los que suena esta nota exacta, del traste 0 al 12.',
  }),
  'oido.practica.imita-el-acorde': Object.freeze({
    howTo: 'Suena un [[open-chord|acorde abierto]] rasgueado. Tócalo en tu guitarra hasta que suene igual. '
      + 'Escucha primero si es mayor o menor (lo decide [[chord-third|la 3ª]]) y busca la nota más grave, que en estos acordes es la [[root|fundamental]]. '
      + 'Vuelve a sonar a mitad del tiempo, y puedes pulsar «Repetir sonido» cuando quieras. '
      + 'Al acabar el tiempo, o con «Ver acorde», ves su nombre y su [[chord-diagram|diagrama]]. '
      + 'Básico: los 8 acordes básicos, 20 segundos. Intermedio: además, {{chord:F-mini}} y las séptimas, 15 segundos. '
      + 'Avanzado: también {{chord:F-barre}}, 12 segundos.',
    listen: 'Escucha',
    instruction: 'Tócalo en tu guitarra',
  }),

  // ----- Escala y tonalidad (Fase 5) -----
  // En los niveles, las tonalidades se escriben con {{key:N}}; un test comprueba que son las de KEY_LEVELS.
  'tonalidad.teoria.construye-escala': Object.freeze({
    howTo: 'Ves la [[root|fundamental]] de una [[key|tonalidad]] mayor y construyes su [[major-scale|escala]] grado a grado: elige la nota siguiente entre 4 botones. '
      + 'Recuerda las dos reglas: cada grado usa la letra siguiente ([[key-spelling|una letra por grado]]) y las distancias siguen la fórmula T T S T T T S. '
      + 'El primer fallo termina la pregunta. '
      + 'Básico: {{key:0}}, {{key:7}} y {{key:2}} mayor, con la fórmula a la vista, sin tiempo. '
      + 'Intermedio: además {{key:9}}, {{key:4}} y {{key:5}} mayor, con la fórmula a la vista, 60 segundos. '
      + 'Avanzado: las 12 tonalidades mayores, sin la fórmula, 45 segundos.',
    prompt: 'Construye la escala de %key% mayor',
    missLabel: 'Escala de %key% mayor',
    feedbackWrong: 'No es %chosen%: el %degree%º grado de %key% mayor es %answer%.',
    feedbackTimeout: 'Se acabó el tiempo. La escala de %key% mayor es %scale%.',
    whySameSound: '%chosen% suena igual que %answer%, pero en una escala cada grado usa la letra siguiente: después de %prev% va la letra %letter%, así que se escribe %answer%.',
    whyOtherLetter: 'En una escala cada grado usa la letra siguiente: después de %prev% va la letra %letter%, así que no puede ser %chosen%. Es %answer%.',
    whyStep: 'Del %degreeBefore%º al %degree%º grado de la escala mayor hay %step%: de %prev% a %answer% hay %semis%.',
    whyChosenSemis: ' De %prev% a %chosen% hay %chosenSemis%.',
    whyChosenSame: ' %chosen% suena igual que %prev%.',
    whyTimeout: 'La escala mayor usa una letra por grado y sigue la fórmula T T S T T T S. Desde %key%, sale %scale%.',
    whyFormula: ' La fórmula completa es T T S T T T S.',
    stepTone: 'un tono',
    stepSemitone: 'un semitono',
  }),
  'tonalidad.teoria.que-grado': Object.freeze({
    howTo: 'Ves un acorde y una [[key|tonalidad]] mayor, y eliges qué [[scale-degree|grado]] es ese acorde en esa tonalidad, en números romanos. '
      + 'Busca en qué lugar de la escala está su fundamental, contando desde la de la tonalidad, que es el I. '
      + 'Los [[diatonic-chords|acordes de la tonalidad]] siguen siempre el patrón I ii iii IV V vi vii°. '
      + 'Básico: {{key:0}}, {{key:7}} y {{key:2}} mayor, 4 opciones, sin tiempo. '
      + 'Intermedio: además {{key:9}}, {{key:4}} y {{key:5}} mayor, los 7 grados, 15 segundos. '
      + 'Avanzado: las 12 tonalidades mayores, los 7 grados, 10 segundos.',
    prompt: '¿Qué grado es %chord% en %key% mayor?',
    missLabel: '%chord% en %key% mayor',
    feedbackWrong: 'No es el %chosen%: %chord% es el %answer% de %key% mayor.',
    feedbackTimeout: 'Se acabó el tiempo: %chord% es el %answer% de %key% mayor.',
    why: 'La escala de %key% mayor es %scale%. %root% es su %degree%º grado, y sobre él se forma %chord%, un acorde %quality%: por eso es el %answer%.',
    whyChosen: ' El %chosen% de %key% mayor es %chosenChord%.',
  }),
  'tonalidad.teoria.que-acordes': Object.freeze({
    howTo: 'Ves una [[key|tonalidad]] mayor y marcas sus 7 [[diatonic-chords|acordes]] entre los botones; después pulsa «Comprobar». '
      + 'Los que sobran tienen la misma fundamental que uno de la tonalidad, pero otra calidad. '
      + 'Recuerda el patrón: mayores el I, el IV y el V; menores el ii, el iii y el vi; y [[diminished-chord|disminuido]] el vii°. '
      + 'Básico: {{key:0}}, {{key:7}} y {{key:2}} mayor, 10 botones, sin tiempo. '
      + 'Intermedio: además {{key:9}}, {{key:4}} y {{key:5}} mayor, 10 botones, 30 segundos. '
      + 'Avanzado: las 12 tonalidades mayores, 12 botones, 20 segundos.',
    prompt: 'Marca los 7 acordes de %key% mayor',
    missLabel: 'Acordes de %key% mayor',
    feedbackWrong: 'Los acordes de %key% mayor son %chords%.',
    feedbackTimeout: 'Se acabó el tiempo. Los acordes de %key% mayor son %chords%.',
    why: 'Sobre cada grado de la escala de %key% mayor (%scale%) se forma una tríada con notas de la escala, y salen siempre con el patrón I ii iii IV V vi vii°.',
    whyExtra: ' %chosen% no es de la tonalidad: sobre %root% se forma %correct%, el %roman%.',
    whyMissingOne: ' Te faltó %list%.',
    whyMissingMany: ' Te faltaron %list%.',
  }),
  'tonalidad.teoria.que-intervalo': Object.freeze({
    howTo: 'Ves dos puntos en el mástil, 1 y 2, y eliges el [[interval|intervalo]] que hay entre ellos; el 2 es siempre la nota más aguda. '
      + 'Cuenta los [[semitone-tone|semitonos]]: en una misma cuerda, cada [[fret|traste]] es uno; entre cuerdas, piensa en las [[interval-shapes|formas de los intervalos]]. '
      + 'Básico: [[second-interval|2ª menor y mayor]], [[third-interval|3ª menor y mayor]], [[perfect-fifth|5ª justa]] y [[octave|octava]], en la misma cuerda, sin tiempo. '
      + 'Intermedio: además, [[perfect-fourth|4ª justa]] y [[sixth-interval|6ª menor y mayor]], también en cuerdas vecinas, 15 segundos. '
      + 'Avanzado: todos, con el [[tritone|tritono]] y las [[seventh-interval|7ªs]], en cualquier cuerda, 10 segundos.',
    prompt: '¿Qué intervalo hay del punto 1 al 2?',
    missLabel: '%from% → %to%',
    position: '%string%ª cuerda, traste %fret%',
    feedbackWrong: 'No es %chosen%: es %answer%.',
    feedbackTimeout: 'Se acabó el tiempo: es %answer%.',
    whySame: 'Del punto 1 al 2 hay %frets% en la misma cuerda: %semis%, que son %answer%.',
    whyOther: 'Del punto 1 al 2 hay %semis%, que son %answer%. En la cuerda del punto 1, el punto 2 estaría en el traste %eqFret%: %frets% más allá.',
    whyExample: ' Escrito con notas: desde %from%, %name% es %to%.',
    whyTritoneBoth: ' Escrito con notas, el tritono tiene dos nombres: desde %from%, %to% es la 4ª aumentada y %to2%, la 5ª disminuida. Suenan igual.',
    whyChosen: ' Tú elegiste %chosen%: %chosenSemis%.',
  }),
  'tonalidad.teoria.completa-progresion': Object.freeze({
    howTo: 'Ves una [[progression|progresión]] por [[scale-degree|grados]] en una [[key|tonalidad]] mayor, con un acorde que falta («?»), y eliges cuál va ahí. '
      + 'El grado que falta se ve siempre: busca esa nota en la escala y recuerda si en ese grado el acorde es mayor, menor o disminuido. '
      + 'Las progresiones son I–IV–V, I–V–vi–IV, I–vi–IV–V, vi–IV–I–V y ii–V–I. '
      + 'Básico: {{key:0}}, {{key:7}} y {{key:2}} mayor, sin tiempo. '
      + 'Intermedio: además {{key:9}}, {{key:4}} y {{key:5}} mayor, 15 segundos. '
      + 'Avanzado: las 12 tonalidades mayores, 10 segundos.',
    prompt: 'Completa la progresión en %key% mayor',
    missLabel: '%degrees% en %key% mayor',
    feedbackWrong: 'No es %chosen%: el %roman% de %key% mayor es %answer%.',
    feedbackTimeout: 'Se acabó el tiempo: el %roman% de %key% mayor es %answer%.',
    why: 'El %roman% es el acorde del %degree%º grado. En %key% mayor, el %degree%º grado es %root%, y en ese grado el acorde es siempre %quality%: %answer%.',
    whyChosenIn: ' %chosen% es el %chosenRoman% de la tonalidad.',
    whyChosenOut: ' %chosen% no es de la tonalidad.',
  }),
  'tonalidad.practica.escala': Object.freeze({
    howTo: 'Tocas la [[major-scale|escala mayor]] en una [[scale-position|posición]] de dos octavas, con la fundamental en la 6ª cuerda, subiendo y bajando al ritmo del [[metronome|metrónomo]]. '
      + 'La [[tablature|tablatura]] enseña una vuelta, y la nota que toca se ilumina en ámbar; en la preparación puedes escuchar la subida a la velocidad que quieras. '
      + 'Usa un dedo por traste, con el índice en el primer traste de la posición. Cambia el tempo con − y + cuando quieras. '
      + 'Tu récord es el tempo más alto al que terminas una vuelta entera, en cada nivel. '
      + 'Básico: {{key:0}}, {{key:7}} y {{key:2}} mayor, en negras, de 50 a 80 BPM. '
      + 'Intermedio: además {{key:9}}, {{key:4}} y {{key:5}} mayor, en corcheas, de 60 a 100 BPM. '
      + 'Avanzado: las 12 tonalidades mayores, en corcheas, de 80 a 120 BPM.',
    heading: '%key% mayor · traste %fret%',
    tabLabel: 'Tablatura de una vuelta de la escala: sube dos octavas y baja',
    previewLabel: 'Tablatura de la subida',
    preview: 'Escala',
  }),
  'tonalidad.practica.progresion': Object.freeze({
    howTo: 'Eliges una [[progression|progresión]] por [[scale-degree|grados]] y una [[key|tonalidad]] (o «Al azar»). '
      + 'La app enseña el acorde actual en grande, con su grado y su diagrama, y el siguiente en pequeño. '
      + 'Toca cada acorde al ritmo del [[metronome|metrónomo]] y cambia cuando toque: el último tiempo antes del cambio se marca en ámbar. '
      + 'Si un acorde no tiene forma abierta, verás sus notas: lo habitual es tocarlo con [[barre-chord|cejilla]]. '
      + 'Básico: {{key:0}}, {{key:7}} y {{key:2}} mayor, solo las progresiones que se tocan enteras con acordes abiertos, 60 BPM y cambio cada 8 tiempos. '
      + 'Intermedio: además {{key:9}}, {{key:4}} y {{key:5}} mayor, 80 BPM y cambio cada 4. '
      + 'Avanzado: las 12 tonalidades mayores, 100 BPM y cambio cada 2.',
    heading: '%degrees% · %key% mayor',
  }),

  // ----- Blues y slide: el blues (Fase 6) -----
  // En los niveles, las tonalidades se escriben con {{A}}…; un test comprueba que son las de BLUES_KEYS.
  'blues.teoria.que-acorde': Object.freeze({
    howTo: 'Ves la cuadrícula de un [[twelve-bar-blues|blues de 12 compases]] con los acordes ocultos y un compás en ámbar. '
      + 'Elige qué acorde va en ese compás: el I7, el IV7 o el V7. Recuerda la forma estándar: I I I I · IV IV I I · V IV I V. '
      + 'Básico: sin *turnaround* (el compás 12 se queda en el I), en {{A}}, sin tiempo. '
      + 'Intermedio: la forma estándar, en {{A}} y {{E}}, 15 segundos. '
      + 'Avanzado: la estándar o el *quick change* (el enunciado dice cuál), también en {{G}}, {{C}} y {{D}}, 10 segundos.',
    prompt: '¿Qué acorde va en el compás %bar%? (%variant%, en %key%)',
    missLabel: 'Compás %bar% · %variant% en %key%',
    feedbackWrong: 'No es %chosen%: en el compás %bar% va %answer%, el %roman%7.',
    feedbackTimeout: 'Se acabó el tiempo: en el compás %bar% va %answer%, el %roman%7.',
    why: 'La forma «%variant%» es %form%. El compás %bar% es el %roman%7, y en %key% el %roman%7 es %answer%.',
    whyTurnaround: ' Los dos últimos compases son el *turnaround*: el V prepara la vuelta al principio.',
    whyNoTurnaround: ' Sin *turnaround*, el compás 12 se queda en el I.',
    whyQuickChange: ' En el *quick change*, el compás 2 ya pasa al IV y en el 3 vuelve al I.',
    whyNineTen: ' En los compases 9 y 10, el V baja al IV antes de volver al I.',
    whyChosen: ' %chosen% es el %chosenRoman%7.',
  }),
  'blues.teoria.es-de-la-escala': Object.freeze({
    howTo: 'Ves un punto en el mástil y decides si su nota es de la escala que se pide: «Sí» o «No». '
      + 'Cuenta los [[semitone-tone|semitonos]] desde la fundamental, o piensa en qué [[pentatonic-boxes|caja]] cae. '
      + 'Básico: [[minor-pentatonic|pentatónica menor]] de {{A}}, cerca de la caja 1, sin tiempo. '
      + 'Intermedio: también la [[blues-scale|escala blues]], en {{A}} y {{E}}, cerca de las cajas 1 y 2, 15 segundos. '
      + 'Avanzado: también la [[major-pentatonic|pentatónica mayor]], en {{A}}, {{E}}, {{G}}, {{C}} y {{D}}, cerca de cualquier caja, 10 segundos.',
    prompt: '¿Es de la %scale% de %root%?',
    missLabel: '%string%ª cuerda, traste %fret% · %scale% de %root%',
    feedbackIn: 'Sí es de la escala: %note% es %degree%.',
    feedbackOut: 'No es de la escala: %note% no está en la %scale% de %root%.',
    feedbackTimeoutIn: 'Se acabó el tiempo. Sí es de la escala: %note% es %degree%.',
    feedbackTimeoutOut: 'Se acabó el tiempo. No es de la escala: %note% no está en la %scale% de %root%.',
    whyNotes: 'La %scale% de %root% tiene %notes% (%formula%).',
    whyIn: ' El punto suena %note%, a %semis% de la fundamental: es %degree%.',
    whyOut: ' El punto suena %note%, a %semis% de la fundamental, y ninguna nota de la escala está ahí.',
    whyBlue: ' Ojo: %note% es la [[blue-note|blue note]], que está en la escala blues pero no en la pentatónica.',
  }),
  'blues.teoria.completa-la-caja': Object.freeze({
    howTo: 'Ves una [[pentatonic-boxes|caja]] de la [[minor-pentatonic|pentatónica menor]] a la que le falta una nota. '
      + 'Cada caja tiene dos notas en cada cuerda: busca la cuerda que solo tiene una y toca en el mástil dónde va la otra. '
      + 'Básico: la caja 1, en {{A}}, sin tiempo. '
      + 'Intermedio: las cajas 1 y 2, en {{A}} y {{E}}, 15 segundos. '
      + 'Avanzado: las 5 cajas, en {{A}}, {{E}}, {{G}}, {{C}} y {{D}}, 10 segundos.',
    prompt: 'Completa la caja %box% de %root% menor',
    missLabel: 'Caja %box% de %root% menor',
    feedbackWrong: 'Ahí no: falta %note%, en la %string%ª cuerda, traste %fret%.',
    feedbackTimeout: 'Se acabó el tiempo: falta %note%, en la %string%ª cuerda, traste %fret%.',
    why: 'Cada caja tiene dos notas de la escala en cada cuerda (%notes%). En la %string%ª cuerda solo estaba %present%; la otra nota de la caja en esa cuerda es %note%, en el traste %fret%.',
    whyChosenIn: ' En el traste %chosenFret% de la %chosenString%ª cuerda suena %chosen%, que es de la escala, pero no es la nota que falta en esta caja.',
    whyChosenOut: ' En el traste %chosenFret% de la %chosenString%ª cuerda suena %chosen%, que no es de la escala.',
  }),
  'blues.teoria.blue-note': Object.freeze({
    howTo: 'Ves una [[pentatonic-boxes|caja]] de la [[minor-pentatonic|pentatónica menor]]. Toca todas sus [[blue-note|blue notes]]: '
      + 'las notas a un [[tritone|tritono]] (6 semitonos) de la fundamental que caen dentro de la caja. '
      + 'La b5 está justo entre la 4ª y la 5ª: un traste por encima de la 4ª, o uno por debajo de la 5ª, en la misma cuerda. '
      + 'Básico: la caja 1, en {{A}}, sin tiempo. '
      + 'Intermedio: las cajas 1 y 2, en {{A}} y {{E}}, 15 segundos. '
      + 'Avanzado: las 5 cajas, en {{A}}, {{E}}, {{G}}, {{C}} y {{D}}, 10 segundos por cada blue note.',
    prompt: 'Toca las blue notes de la caja %box% de %root% menor',
    missLabel: 'Blue notes · caja %box% de %root% menor',
    feedbackWrong: 'Ahí suena %chosen%. La blue note de %root% es %blue%: %where%.',
    feedbackTimeout: 'Se acabó el tiempo. La blue note de %root% es %blue%: %where%.',
    why: 'La blue note es la b5: 6 semitonos por encima de la fundamental. En %root%, %blue%. En esta caja está %where%.',
  }),

  // ----- Calentamiento -----
  'calentamiento.practica.cromatico': Object.freeze({
    howTo: 'Un dedo por traste, de la 6ª cuerda a la 1ª y vuelta, en la posición que elijas (desde el traste 1 o desde el 5), con la [[tablature|tablatura]] en pantalla y [[metronome|metrónomo]]. '
      + 'La nota que toca se ilumina en ámbar. El tempo sube 4 BPM en cada vuelta completa (ida y vuelta) en Básico, y cada 2 vueltas en el resto; «Bajar» resta 8 BPM y detiene la subida. '
      + 'Tu récord es el tempo más alto al que terminas una vuelta entera, para cada variante y nivel. '
      + 'Básico: negras, con 1-2-3-4, desde 60 BPM. Intermedio: corcheas, con 4-3-2-1 y 1-3-2-4 además, desde 70. '
      + 'Avanzado: semicorcheas y también la araña (dedos 1 y 3 en una cuerda y 2 y 4 en la de al lado), desde 80.',
  }),
});

/** Piezas de texto de las posiciones y números de cuerda hablados (ejercicios de Notas). */
export const NOTES_TEXTS = Object.freeze({
  positions: Object.freeze({
    position: '%string%ª cuerda, traste %fret%',
    fretOne: 'traste %fret%',
    fretMany: 'trastes %list% y %last%',
    listOr: '%list%; o %last%',
    listAnd: '%list%; y %last%',
  }),
  spokenOrdinals: Object.freeze({ 1: 'primera', 2: 'segunda', 3: 'tercera', 4: 'cuarta', 5: 'quinta', 6: 'sexta' }),
});

/**
 * Lecciones de Aprender (BUILD_PLAN 6.6.4), por módulo: de 3 a 6 tarjetas con una idea cada
 * una (título y texto con marcado) y su esquema (mismo formato que los de los conceptos).
 */
export const LESSONS = Object.freeze({
  notas: Object.freeze({
    cards: Object.freeze([
      Object.freeze({
        id: 'semitonos',
        title: 'Cada traste, un semitono',
        text: 'Las notas del mástil van siempre en el mismo orden. Cada [[fret|traste]] sube la nota un [[semitone-tone|semitono]]. '
          + 'Si recorres una cuerda desde el aire, pasas por las 12 notas, una tras otra. Toca los puntos para oírlas.',
        diagram: { type: 'fretboard', fromFret: 0, toFret: 11, points: { select: 'string', string: 5 } },
      }),
      Object.freeze({
        id: 'naturales',
        title: 'Las 7 notas naturales',
        text: 'Siete de esas notas son las [[natural-notes|notas naturales]]: {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}} y {{B}}. '
          + 'Son las que no llevan [[sharp-flat|sostenido ni bemol]]. '
          + 'Aquí las tienes en la 6ª y la 5ª cuerda, las que más se usan para buscar notas.',
        diagram: { type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'naturals', strings: [6, 5] } },
      }),
      Object.freeze({
        id: 'mi-fa-si-do',
        title: 'Dos parejas a un solo traste',
        text: 'Entre dos naturales seguidas suele haber un [[semitone-tone|tono]]: dos trastes. '
          + 'Solo hay dos parejas a un semitono, un traste: {{E}}–{{F}} y {{B}}–{{C}}. '
          + 'Por eso entre ellas no hay ninguna otra nota.',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'naturals', strings: [5] }, highlight: 'natural-semitones',
          caption: 'En ámbar, {{B}}–{{C}} y {{E}}–{{F}}: en la 5ª cuerda, cada pareja en trastes vecinos.',
        },
      }),
      Object.freeze({
        id: 'alteraciones',
        title: 'Las notas de en medio',
        text: 'En los huecos de un tono queda una nota en medio. '
          + 'Se nombra a partir de una natural vecina: con [[sharp-flat|sostenido]] (♯), que sube un semitono la de abajo, o con bemol (♭), que baja un semitono la de arriba. '
          + 'Por ejemplo, {{F#}} y {{Gb}} son la misma nota con dos nombres: son [[enharmonic|enarmónicos]].',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'string', string: 5 }, highlight: 'accidentals',
          caption: 'En ámbar, las notas con sostenido o bemol: cada una está entre dos naturales separadas por un tono.',
        },
      }),
      Object.freeze({
        id: 'traste-12',
        title: 'El traste 12: vuelta a empezar',
        text: 'Después de 12 semitonos la nota se repite, más aguda: es su [[octave|octava]]. '
          + 'Por eso, en cada cuerda, el traste 12 da la misma nota que la [[open-string|cuerda al aire]], y a partir de ahí el mástil se repite. '
          + 'La marca doble del traste 12 te lo recuerda.',
        diagram: { type: 'fretboard', fromFret: 0, toFret: 12, points: { select: 'frets', frets: [0, 12] } },
      }),
      Object.freeze({
        id: 'formas-de-octava',
        title: 'Formas de octava',
        text: 'Para encontrar una octava sin contar trastes, usa las [[octave-shapes|formas de octava]]. '
          + 'Desde la 6ª o la 5ª cuerda: dos cuerdas hacia la 1ª y dos trastes más allá. '
          + 'Desde la 4ª o la 3ª: tres trastes más allá, porque la forma cruza la pareja de la 3ª y la 2ª ([[five-fret-rule|regla de los 5 trastes]]).',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 8, points: { select: 'octaves', string: 6, fret: 3 }, highlight: 'start',
          caption: 'Desde el punto ámbar (6ª cuerda, traste 3): 4ª cuerda, traste 5; 2ª, traste 8; y 1ª, traste 3.',
        },
      }),
    ]),
  }),
  acordes: Object.freeze({
    cards: Object.freeze([
      Object.freeze({
        id: 'acorde',
        title: 'Qué es un acorde',
        text: 'Un [[chord|acorde]] son varias notas distintas que suenan a la vez. '
          + 'El más sencillo es la [[triad|tríada]]: tres notas, que en la guitarra se reparten por varias cuerdas. '
          + 'Toca el diagrama para oír {{chord:C}} rasgueado, o cada punto para oír su nota.',
        diagram: { type: 'chord', chord: 'C', colorBy: 'function' },
      }),
      Object.freeze({
        id: 'fundamental',
        title: 'La fundamental',
        text: 'La [[root|fundamental]] es la nota que da nombre al acorde: en {{chord:G}}, {{G}}. '
          + 'En los [[open-chord|acordes abiertos]] es la nota más grave, así que la encontrarás en la cuerda más gruesa que suena. '
          + 'En los esquemas se pinta en rojo coral.',
        diagram: { type: 'chord', chord: 'G', colorBy: 'function' },
      }),
      Object.freeze({
        id: 'tercera',
        title: 'La 3ª decide: mayor o menor',
        text: 'Además de la fundamental, la tríada tiene una [[chord-third|3ª]] y una 5ª. '
          + 'Si la 3ª está a 4 [[semitone-tone|semitonos]] de la fundamental, el acorde es mayor; si está a 3, es menor. '
          + '{{chord:E}} y {{chord:Em}} solo se diferencian en esa nota: {{G#}} pasa a ser {{G}}.',
        diagram: { type: 'chord', chord: 'E', compare: 'Em', colorBy: 'function' },
      }),
      Object.freeze({
        id: 'otra-pareja',
        title: 'Mayor y menor, otra vez',
        text: 'Lo mismo pasa con {{chord:A}} y {{chord:Am}}: la 3ª baja un semitono, de {{C#}} a {{C}}. '
          + 'En el diagrama solo cambia la 2ª cuerda, del traste 2 al 1, aunque los dedos se colocan de otra forma. '
          + 'Escucha los dos y compara: el mayor suele sonar más luminoso, y el menor, más triste.',
        diagram: { type: 'chord', chord: 'A', compare: 'Am', colorBy: 'function' },
      }),
      Object.freeze({
        id: 'quinta-septima',
        title: 'La 5ª y la 7ª',
        text: 'La 5ª está a 7 semitonos de la fundamental, tanto en los acordes mayores como en los menores. '
          + 'Si a un acorde mayor le añades la 7ª menor, a 10 semitonos, tienes un acorde de [[dominant-seventh|séptima de dominante]], como {{chord:A7}}. '
          + 'Con esto ya puedes leer cualquier [[chord-diagram|diagrama de acorde]] y saber qué notas tiene.',
        diagram: { type: 'chord', chord: 'A', compare: 'A7', colorBy: 'function' },
      }),
    ]),
  }),
  tonalidad: Object.freeze({
    cards: Object.freeze([
      Object.freeze({
        id: 'tonos-semitonos',
        title: 'Tonos y semitonos',
        text: 'La distancia más pequeña entre dos notas es el [[semitone-tone|semitono]]: en la guitarra, un [[fret|traste]]. '
          + 'Un tono son dos semitonos, es decir, dos trastes. '
          + 'Con estas dos medidas se construyen todas las [[scale|escalas]].',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 7, highlight: 'start',
          points: { select: 'intervals', string: 5, fret: 3, intervals: [{ semitones: 1 }, { semitones: 2 }] },
          caption: 'Desde el punto ámbar, un traste más es un semitono y dos trastes, un tono.',
        },
      }),
      Object.freeze({
        id: 'intervalos-cuerda',
        title: 'Intervalos en una cuerda',
        text: 'Un [[interval|intervalo]] es la distancia entre dos notas, contada en semitonos. '
          + 'Cada distancia tiene su nombre: 3 semitonos son una [[third-interval|3ª menor]], 4 una 3ª mayor, 7 una [[perfect-fifth|5ª justa]] y 12 una [[octave|octava]]. '
          + 'Toca los puntos para oírlos desde la nota de partida (R).',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 12, labels: 'intervals',
          points: { select: 'intervals', string: 5, fret: 0, intervals: [{ semitones: 3 }, { semitones: 4 }, { semitones: 7 }, { semitones: 12 }] },
          caption: 'En la 5ª cuerda, desde la cuerda al aire (R): la 3ª menor (b3), la 3ª mayor (3), la 5ª justa (5) y la octava (8).',
        },
      }),
      Object.freeze({
        id: 'intervalos-cuerdas',
        title: 'Intervalos entre cuerdas',
        text: 'El mismo intervalo se puede tocar en otra cuerda: en la [[standard-tuning|afinación estándar]], cada uno tiene su [[interval-shapes|forma]]. '
          + 'Desde la 6ª cuerda, la 3ª mayor está en la 5ª un traste más atrás, la 5ª justa en la 5ª dos trastes más allá y la octava en la 4ª, también dos trastes más allá. '
          + 'Al cruzar de la 3ª cuerda a la 2ª, todo se corre un traste hacia el cuerpo de la guitarra.',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 7, labels: 'intervals',
          points: { select: 'intervals', string: 6, fret: 3, intervals: [{ semitones: 4, string: 5 }, { semitones: 7, string: 5 }, { semitones: 12, string: 4 }] },
          caption: 'Desde R (6ª cuerda, traste 3): la 3ª mayor (3) y la 5ª justa (5) en la 5ª cuerda, y la octava (8) en la 4ª.',
        },
      }),
      Object.freeze({
        id: 'escala-cuerda',
        title: 'La escala mayor en una cuerda',
        text: 'La [[major-scale|escala mayor]] sigue siempre el patrón T T S T T T S: tono, tono, semitono, tono, tono, tono, semitono. '
          + 'En una cuerda, eso son 2, 2, 1, 2, 2, 2 y 1 trastes. '
          + 'Aquí tienes la escala de {{key:9}} mayor en la 5ª cuerda, de la cuerda al aire al traste 12.',
        diagram: { type: 'fretboard', fromFret: 0, toFret: 12, colorBy: 'scale', points: { select: 'scale', key: 9, string: 5 } },
      }),
      Object.freeze({
        id: 'escala-posicion',
        title: 'La escala en una posición',
        text: 'Para no mover la mano, la escala se toca en una [[scale-position|posición]] de 4 trastes, con un dedo por traste. '
          + 'Esta empieza con la [[root|fundamental]] en la 6ª cuerda y sube dos [[octave|octavas]], hasta la 1ª. '
          + 'Es la misma en todas las tonalidades: aquí está en {{key:7}} mayor, del traste 2 al 5.',
        diagram: { type: 'fretboard', fromFret: 0, toFret: 7, colorBy: 'scale', points: { select: 'scale-position', key: 7 } },
      }),
      Object.freeze({
        id: 'acordes-tonalidad',
        title: 'Los acordes de la tonalidad',
        text: 'Sobre cada [[scale-degree|grado]] de la escala se forma un acorde: I, ii, iii, IV, V, vi y vii° (los [[diatonic-chords|acordes de la tonalidad]]). '
          + 'Las [[progression|progresiones]] famosas se escriben por grados, así que sirven en cualquier [[key|tonalidad]]. '
          + 'Aquí están en {{key:0}} mayor: toca un acorde o escucha cada progresión.',
        diagram: { type: 'key', key: 0, progressions: [['I', 'V', 'vi', 'IV'], ['I', 'IV', 'V'], ['ii', 'V', 'I']] },
      }),
    ]),
  }),
  blues: Object.freeze({
    cards: Object.freeze([
      Object.freeze({
        id: 'pentatonica',
        title: 'La pentatónica menor',
        text: 'La [[minor-pentatonic|pentatónica menor]] tiene cinco notas: 1, b3, 4, 5 y b7. En {{A}}: {{A}}, {{C}}, {{D}}, {{E}} y {{G}}. '
          + 'Se toca en la [[pentatonic-boxes|caja 1]], del traste 5 al 8, con dos notas en cada cuerda. Toca los puntos para oírla.',
        diagram: { type: 'fretboard', fromFret: 4, toFret: 9, colorBy: 'scale', points: { select: 'box', key: 9, box: 1, scale: 'minorPentatonic' } },
      }),
      Object.freeze({
        id: 'escala-blues',
        title: 'La escala blues',
        text: 'Si a la pentatónica le añades la [[blue-note|blue note]], la b5, tienes la [[blues-scale|escala blues]]. '
          + 'En {{A}} es {{Eb}}, entre {{D}} y {{E}}: suena tensa y se suele tocar de paso. '
          + 'En la caja 1 sale dos veces, en morado.',
        diagram: { type: 'fretboard', fromFret: 4, toFret: 9, colorBy: 'scale', points: { select: 'box', key: 9, box: 1, scale: 'blues' } },
      }),
      Object.freeze({
        id: 'cajas',
        title: 'Las 5 cajas',
        text: 'La pentatónica no se queda en una caja: se reparte en 5 [[pentatonic-boxes|cajas]] que se encadenan por todo el mástil. '
          + 'Cada caja empieza donde acaba la anterior, y comparten notas. Desde el traste 12, todo se repite.',
        diagram: {
          type: 'fretboard', fromFret: 0, toFret: 15, colorBy: 'scale', points: { select: 'pentatonic-neck', key: 9, scale: 'minorPentatonic' },
          caption: 'La pentatónica de {{A}} menor, del traste 0 al 15.',
        },
      }),
      Object.freeze({
        id: 'doce-compases',
        title: 'El blues de 12 compases',
        text: 'El [[twelve-bar-blues|blues de 12 compases]] usa tres acordes de [[dominant-seventh|séptima de dominante]]: I7, IV7 y V7. '
          + 'La forma estándar es I I I I · IV IV I I · V IV I V. En {{A}}: {{chord:A7}}, {{chord:D7}} y {{chord:E7}}. '
          + 'Toca un compás para oírlo.',
        diagram: { type: 'blues', key: 9, variant: 'standard' },
      }),
      Object.freeze({
        id: 'nota-objetivo',
        title: 'Notas objetivo',
        text: 'Al improvisar, termina cada frase en una [[target-note|nota objetivo]]: la [[root|fundamental]] del acorde que suena. '
          + 'Sobre {{chord:A7}}, {{A}}; sobre {{chord:D7}}, {{D}}; y sobre {{chord:E7}}, {{E}}. Así la frase suena resuelta. '
          + 'Las tres están dentro de la caja 1.',
        diagram: {
          type: 'fretboard', fromFret: 4, toFret: 9, points: { select: 'targets', key: 9, box: 1 },
          caption: 'En ámbar, las fundamentales del I ({{A}}), del IV ({{D}}) y del V ({{E}}).',
        },
      }),
    ]),
  }),
});

/** Textos fijos de la interfaz que explican algo (BUILD_PLAN 6.9). */
export const UI_TEXTS = Object.freeze({
  storageNote: 'Tus datos se guardan solo en este dispositivo. Si borras la app, se borran. Exporta una copia de vez en cuando.',
  noStorage: 'Este navegador no permite guardar datos: los ajustes y el progreso se perderán al cerrar la app.',
  importConfirm: 'Importar sustituirá tu progreso y tus ajustes actuales por los de la copia.',
  clearConfirm: 'Se borrarán tus estadísticas, el historial, los récords y las lecciones completadas. '
    + 'Los ajustes y tus progresiones se conservan. No se puede deshacer.',
  soundOff: 'El sonido está desactivado en Ajustes.',
  // Rondas de ejercicio y resumen (BUILD_PLAN 6.6.7, 6.6.8 y 6.6.10).
  round: Object.freeze({
    exitTitle: '¿Salir de la ronda?',
    exitText: 'Lo que llevas hecho se guarda en tu historial.',
    finishTitle: '¿Terminar la ronda?',
    finishText: 'Verás el resumen de lo que has hecho.',
    missChosen: '%correct% (dijiste %chosen%)',
    missTapped: '%correct% (tocaste %chosen%)',
    missTimeout: '%correct% (se acabó el tiempo)',
    paused: 'En pausa',
    pausedHint: 'Toca «Seguir» para continuar. Mientras tanto, puedes ver la ayuda.',
    newRecord: 'Nuevo récord',
    getReady: 'Prepárate:',
    fillTime: 'Tiempo',
  }),
  scoreBands: Object.freeze({
    perfect: '¡Perfecto!',
    great: 'Muy bien',
    good: 'Vas bien',
    keepGoing: 'Sigue practicando',
    none: '',
  }),
  // Leyenda de los colores de función (BUILD_PLAN 4.5).
  functionNames: Object.freeze({
    root: 'Fundamental (R)',
    third: '3ª',
    fifth: '5ª',
    seventh: '7ª',
    blue: 'Blue note (b5)',
    other: 'Otras notas de la escala',
  }),
  // Enlace de cada ficha a su lección o pantalla (según el tipo de ruta de `lesson`).
  lessonLinks: Object.freeze({
    lesson: 'Ver la lección completa',
    tunings: 'Ir a Afinaciones',
    metronome: 'Abrir el Metrónomo',
    setup: 'Ir al ejercicio',
  }),
  // Oído (Fase 4).
  ear: Object.freeze({
    repeat: 'Repetir sonido',
    higher: 'Más aguda',
    lower: 'Más grave',
    pairLegend: 'En ámbar (1), la primera nota; en gris (2), la segunda. Las dos en la misma cuerda.',
    soundNeeded: 'Este ejercicio necesita sonido, y está desactivado en Ajustes.',
  }),
  // Acordes (Fase 3).
  chordQualities: Object.freeze({ major: 'Mayor', minor: 'Menor', dom7: 'Séptima de dominante' }),
  // Escala y tonalidad (Fase 5).
  keys: Object.freeze({
    qualities: Object.freeze({ major: 'mayor', minor: 'menor', diminished: 'disminuido' }),
    major: 'mayor',
    // Acorde sin forma abierta en la biblioteca, según cómo se suele tocar (noOpenKind, js/core/progressions.js).
    noOpen: Object.freeze({
      barre: 'Sin forma abierta: lo habitual es tocarlo con [[barre-chord|cejilla]].',
      diminished: 'Sin forma abierta: lo habitual es tocarlo con una forma de 4 cuerdas, sin [[barre-chord|cejilla]].',
    }),
    notes: 'Notas',
    random: 'Al azar',
    key: 'Tonalidad',
    progression: 'Progresión',
    scale: 'Escala',
    chords: 'Acordes de la tonalidad',
    onBoard: 'En el mástil',
    wholeNeck: 'Todo el mástil',
    position: 'Posición',
    positionHint: 'Dos octavas desde la 6ª cuerda, del traste %from% al %to%.',
    wholeHint: 'Todas las notas de la escala, del traste 0 al 12.',
    stepsLabel: 'Fórmula',
    pairLegend: 'En ámbar (1), la primera nota; en gris (2), la segunda, más aguda.',
    scaleLegend: 'Toca un acorde para oírlo.',
  }),
  // Blues y slide: el blues (Fase 6).
  blues: Object.freeze({
    yes: 'Sí',
    no: 'No',
    scaleNames: Object.freeze({ minorPentatonic: 'pentatónica menor', blues: 'escala blues', majorPentatonic: 'pentatónica mayor' }),
    scaleTitles: Object.freeze({ minorPentatonic: 'Pentatónica menor', blues: 'Escala blues', majorPentatonic: 'Pentatónica mayor' }),
    formulas: Object.freeze({ minorPentatonic: '1, b3, 4, 5 y b7', blues: '1, b3, 4, b5, 5 y b7', majorPentatonic: '1, 2, 3, 5 y 6' }),
    degreeRoot: 'la fundamental',
    degreeBlue: 'la blue note (b5)',
    degreeOther: 'la %name%',
    scale: 'Escala',
    key: 'Tonalidad',
    view: 'Vista',
    box: 'Caja %n%',
    wholeNeck: 'Todo el mástil',
    boxHint: 'Caja %box%: del traste %from% al %to%.',
    majorBoxHint: 'Caja %box% (la de %relative% menor, su relativa): del traste %from% al %to%.',
    wholeHint: 'Todas las notas de la escala, del traste 0 al 15.',
    grid: 'Blues de 12 compases',
    variant: 'Variante',
    gridHint: 'Toca un compás para oír su acorde.',
    licks: 'Licks',
    style: 'Estilo',
    styles: Object.freeze({ all: 'Todos', blues: 'Blues', rock: 'Rock', country: 'Country' }),
    lickTitle: '%id% · %style% · %level%',
    lickTarget: 'Resuelve en el %roman%7: %chord%.',
    reviewLegend: 'En ámbar, el punto de la pregunta; en coral, la fundamental; en gris, el resto de la escala; en morado, la blue note.',
    boxReviewLegend: 'En ámbar, la nota que faltaba; en coral, la fundamental; en gris, el resto de la caja.',
    blueReviewLegend: 'En morado, las blue notes; en coral, la fundamental; en gris, el resto de la caja.',
  }),
  chordFunctions: Object.freeze({ root: 'la fundamental', third: 'la 3ª', fifth: 'la 5ª', seventh: 'la 7ª' }),
  chordPractice: Object.freeze({
    next: 'Siguiente',
    showDiagrams: 'Mostrar diagramas',
    showDiagramsHint: 'Desactivado, solo ves los nombres.',
    check: 'Comprobar',
    slowDown: 'Bajar',
    speedUp: 'Subir',
    rampStopped: 'Subida de tempo detenida',
    listenPattern: 'Escuchar el patrón',
    stopPattern: 'Parar',
    newProgression: 'Nueva',
    editProgression: 'Editar',
    deleteProgression: 'Borrar',
    deleteTitle: '¿Borrar esta progresión?',
    deleteText: 'Se borrará de «Mis progresiones». No se puede deshacer.',
    editorTitle: 'Mis progresiones',
    howMany: 'Cuántos acordes',
    slotsLabel: 'Acordes',
    nameLabel: 'Nombre',
    namePlaceholder: 'Por ejemplo, Blues o Country',
    pickChord: 'Elige un acorde',
    save: 'Guardar',
    emptyCustom: 'Aún no has guardado ninguna. Toca «Nueva» para crear la tuya.',
    presets: 'Predefinidas',
    custom: 'Mis progresiones',
    pairFirst: 'Primer acorde',
    pairSecond: 'Segundo acorde',
    countSave: 'Guardar',
    record: 'Récord',
    noRecord: 'Aún sin récord',
    lapMax: 'Vuelta más rápida',
  }),
  hints: {
    notation: 'La otra se ve en pequeño. Ejemplo:',
    accidentals: 'Para las notas del mástil, fuera de una tonalidad.',
    theme: 'Automático sigue al del sistema.',
    orientation: 'Auto: vertical con el móvil en vertical.',
    voice: 'La app dice en voz alta la nota o el acorde.',
    defaultTuning: 'Con la que empiezan los ejercicios que la admiten.',
    dev: 'Para probar el mástil, el sonido, la voz y el pulso.',
  },
});
