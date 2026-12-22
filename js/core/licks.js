// Licks (BUILD_PLAN 5.5), sin DOM: nivel según las técnicas, notas que suenan, paso a otra
// tonalidad y tablatura. Los datos están en js/data/licks.js. Solo de guitarra.

import { mod12 } from './theory.js';
import { STANDARD_TUNING, midiAt } from './fretboard-model.js';
import { tabFromNotes, bendTarget } from './tab.js';
import { keyShift } from './pentatonic.js';
import { bluesChord } from './blues.js';
import { LICK_KEY } from '../data/licks.js';

export const LEVEL_ORDER = Object.freeze(['basico', 'intermedio', 'avanzado']);

/**
 * Nivel de una técnica (5.5 y decisión de la Fase 6): sin técnica o deslizamiento, Básico;
 * ligados, estiramientos de ½ o 1 tono y vibrato, Intermedio; combinaciones (estirar y
 * soltar, estiramiento previo), Avanzado.
 */
export function techLevel(tech) {
  if (!tech || tech.type === 'slide') return 'basico';
  if (tech.type === 'prebend' || (tech.type === 'bend' && tech.release)) return 'avanzado';
  if (['hammer', 'pull', 'bend', 'vibrato'].includes(tech.type)) return 'intermedio';
  throw new Error(`Técnica sin nivel: ${tech.type}`);
}

/** Nivel de un lick: el de su técnica más difícil. */
export const lickLevel = (lick) => LEVEL_ORDER[Math.max(...lick.notes.map((n) => LEVEL_ORDER.indexOf(techLevel(n.tech))))];

/** Técnicas que no se pueden hacer en una cuerda al aire (traste 0). */
const NEEDS_FRET = Object.freeze(['bend', 'prebend', 'slide', 'vibrato']);

/**
 * El lick en otra tonalidad (la del acorde I): todos los trastes se mueven la distancia más
 * corta desde La (como las cajas, 5.3). Si algo queda por debajo del traste 0, o una técnica
 * cae en una cuerda al aire, el lick entero sube una octava.
 */
export function transposeLick(lick, key) {
  let shift = keyShift(key);
  const moved = () => lick.notes.map((n) => ({ ...n, fret: n.fret + shift }));
  let notes = moved();
  if (notes.some((n) => n.fret < 0 || (n.fret === 0 && NEEDS_FRET.includes(n.tech?.type)))) {
    shift += 12;
    notes = moved();
  }
  return Object.freeze({ ...lick, key: mod12(key), notes: Object.freeze(notes.map(Object.freeze)) });
}

/** El lick en su tonalidad (La) o en otra. */
export const lickIn = (lick, key = LICK_KEY) => (mod12(key) === LICK_KEY ? { ...lick, key: LICK_KEY } : transposeLick(lick, key));

/**
 * Notas MIDI de un lick: [{ midi, arrival? }]. arrival: la nota a la que llega un estiramiento
 * (traste + 1 para ½ tono, + 2 para 1 tono; BUILD_PLAN 5.5).
 */
export function lickMidis(lick, tuning = STANDARD_TUNING) {
  return lick.notes.map((n) => {
    const midi = midiAt(n.string, n.fret, tuning);
    const bent = n.tech?.type === 'bend' || n.tech?.type === 'prebend';
    return bent ? { midi, arrival: midiAt(n.string, bendTarget(n.fret, n.tech.amount), tuning) } : { midi };
  });
}

/** Fundamental del acorde objetivo de un lick en una tonalidad (I, IV o V). */
export const targetRoot = (lick, key = LICK_KEY) => bluesChord(key, lick.target).root;

/** Tablatura del lick (6.7), con cada nota y su técnica. */
export const lickTab = (lick) => tabFromNotes(lick.notes);

/** Licks de un estilo ('all' = todos) hasta un nivel (incluidos los de niveles más fáciles). */
export function licksFor(licks, { style = 'all', level = 'avanzado' } = {}) {
  const max = LEVEL_ORDER.indexOf(level);
  return licks.filter((l) => (style === 'all' || l.style === style) && LEVEL_ORDER.indexOf(l.level) <= max);
}

/** true si la última nota del lick es la fundamental de su acorde objetivo en esa tonalidad. */
export const resolvesOnTarget = (lick, key = LICK_KEY) => mod12(lickMidis(lick).at(-1).midi) === targetRoot(lick, key);
