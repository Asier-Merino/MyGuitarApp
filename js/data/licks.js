// Licks (BUILD_PLAN 5.5): originales y sencillos, de 3 a 8 notas, definidos en La y
// transportables. Nunca copiados de canciones. Solo de guitarra.
// Cada nota: { string, fret, dur (en corcheas, con swing al sonar), tech? } con las técnicas
// de la tablatura (6.7, js/core/tab.js). Cada lick declara:
//   target: acorde sobre el que resuelve (I, IV o V); su última nota es la fundamental.
//   scale: escala de todas sus notas · style: blues | rock | country · level: según sus técnicas.
// Blues y rock, sobre la caja 1 de La menor (trastes 5–8); country, sobre la pentatónica
// mayor de La en los trastes 2–5 (decisión de la Fase 6).

/** Tonalidad en la que están escritos: La. */
export const LICK_KEY = 9;

export const LICK_STYLES = Object.freeze(['blues', 'rock', 'country']);

const n = (string, fret, dur, tech) => Object.freeze(tech ? { string, fret, dur, tech: Object.freeze(tech) } : { string, fret, dur });
const lick = (id, props) => Object.freeze({ id, ...props, notes: Object.freeze(props.notes) });

const BEND = (amount, release = false) => (release ? { type: 'bend', amount, release } : { type: 'bend', amount });
const PREBEND = (amount, release = false) => (release ? { type: 'prebend', amount, release } : { type: 'prebend', amount });
const HAMMER = { type: 'hammer' };
const PULL = { type: 'pull' };
const SLIDE = { type: 'slide' };
const VIBRATO = { type: 'vibrato' };

export const LICKS = Object.freeze([
  // Licks de partida del plan (5.5): sin técnicas, Básico, estilo blues.
  lick('L1', { style: 'blues', level: 'basico', scale: 'minorPentatonic', target: 'I', notes: [n(3, 7, 2), n(3, 5, 2), n(4, 7, 4)] }),
  lick('L2', { style: 'blues', level: 'basico', scale: 'minorPentatonic', target: 'I', notes: [n(2, 5, 2), n(2, 8, 2), n(1, 5, 4)] }),
  lick('L3', { style: 'blues', level: 'basico', scale: 'blues', target: 'I', notes: [n(3, 5, 1), n(3, 7, 1), n(3, 8, 1), n(3, 7, 1), n(4, 7, 4)] }),
  lick('L4', { style: 'blues', level: 'basico', scale: 'minorPentatonic', target: 'IV', notes: [n(2, 8, 2), n(2, 5, 2), n(3, 7, 4)] }),
  lick('L5', { style: 'blues', level: 'basico', scale: 'minorPentatonic', target: 'V', notes: [n(1, 8, 1), n(1, 5, 1), n(2, 8, 2), n(2, 5, 4)] }),
  lick('L6', { style: 'blues', level: 'basico', scale: 'minorPentatonic', target: 'I', notes: [n(1, 5, 1), n(2, 8, 1), n(2, 5, 1), n(3, 7, 1), n(3, 5, 2), n(4, 7, 2)] }),
  // Blues con técnicas.
  lick('L7', { style: 'blues', level: 'intermedio', scale: 'minorPentatonic', target: 'I', notes: [n(3, 7, 2, BEND(1)), n(3, 5, 1), n(4, 7, 5, VIBRATO)] }),
  lick('L8', { style: 'blues', level: 'avanzado', scale: 'blues', target: 'I', notes: [n(2, 8, 2, PREBEND(1, true)), n(2, 5, 1), n(3, 8, 2, BEND(0.5)), n(3, 5, 1), n(4, 7, 4, VIBRATO)] }),
  // Rock: más estiramientos y notas repetidas.
  lick('R1', { style: 'rock', level: 'intermedio', scale: 'minorPentatonic', target: 'I', notes: [n(2, 8, 1, BEND(1)), n(1, 5, 1), n(2, 8, 1, BEND(1)), n(1, 5, 1), n(2, 5, 1), n(3, 7, 1), n(4, 7, 2)] }),
  lick('R2', { style: 'rock', level: 'intermedio', scale: 'minorPentatonic', target: 'I', notes: [n(1, 8, 1, PULL), n(1, 5, 1), n(2, 8, 1, PULL), n(2, 5, 1), n(3, 7, 1, PULL), n(3, 5, 1), n(4, 7, 2)] }),
  lick('R3', { style: 'rock', level: 'avanzado', scale: 'minorPentatonic', target: 'V', notes: [n(3, 7, 1, BEND(1, true)), n(3, 7, 1, BEND(1, true)), n(3, 5, 1), n(4, 7, 1), n(4, 5, 1), n(5, 7, 3)] }),
  // Country: pentatónica mayor de La, con ligados y deslizamientos.
  lick('C1', { style: 'country', level: 'basico', scale: 'majorPentatonic', target: 'I', notes: [n(4, 2, 1), n(4, 4, 1), n(3, 2, 1, SLIDE), n(3, 4, 1), n(2, 2, 1), n(3, 2, 3)] }),
  lick('C2', { style: 'country', level: 'intermedio', scale: 'majorPentatonic', target: 'I', notes: [n(5, 2, 1, HAMMER), n(5, 4, 1), n(4, 2, 1, HAMMER), n(4, 4, 1), n(3, 2, 4)] }),
  lick('C3', { style: 'country', level: 'intermedio', scale: 'majorPentatonic', target: 'I', notes: [n(2, 5, 1), n(3, 4, 2, BEND(1)), n(2, 2, 1), n(3, 4, 1, PULL), n(3, 2, 3)] }),
]);

export const getLick = (id) => LICKS.find((l) => l.id === id) ?? null;
