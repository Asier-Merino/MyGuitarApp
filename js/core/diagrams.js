// Esquemas de los conceptos (BUILD_PLAN 6.8), sin DOM: a partir de la descripción del
// esquema (`diagram` en concepts.js) se calculan los puntos con la teoría. Nunca se
// escriben a mano notas ni trastes que se puedan calcular.
//
// diagram (type 'fretboard'):
//   fromFret, toFret · tuning: id de afinación (estándar por defecto)
//   points: qué puntos se marcan
//     { select: 'naturals', strings?: [..] }   notas naturales en esas cuerdas (todas por defecto)
//     { select: 'open' }                       las 6 cuerdas al aire
//     { select: 'sound', string }              las notas de `sound.midi` del concepto, en esa cuerda
//                                              (la primera es el punto de partida)
//     { select: 'string', string }             todos los trastes del rango en esa cuerda
//     { select: 'frets', frets: [..] }         esos trastes en las 6 cuerdas
//     { select: 'unison', string, fret }       el punto y sus unísonos (mismo MIDI) en el rango
//     { select: 'octaves', string, fret }      el punto y, hacia agudos, sus formas de octava
//     { select: 'five-fret-rule' }             de la 6ª a la 2ª: el traste que suena como la
//                                              cuerda siguiente al aire, y esa cuerda al aire
//     { select: 'scale', key, strings? }       las notas de la escala mayor de esa tonalidad en el
//                                              rango, con su deletreo (Si♭ en Fa mayor)
//     { select: 'scale-position', key }        la posición de dos octavas de la escala (keys.js)
//     { select: 'intervals', string, fret, intervals: [{ semitones, string? }] }
//                                              un punto de partida y las notas a esos semitonos
//                                              por encima, en su cuerda o en la indicada
//     { select: 'box', key, box, scale }        una caja de la pentatónica (5.3): scale 'minorPentatonic'
//                                              (key = fundamental menor), 'blues' (con sus blue notes)
//                                              o 'majorPentatonic' (key = fundamental mayor)
//     { select: 'pentatonic-neck', key, scale } esa escala en todo el rango (mismas escalas)
//     { select: 'targets', key, box }          en una caja de La menor… (key = tonalidad del blues),
//                                              las fundamentales del I, el IV y el V, con su grado
//   highlight (opcional): 'natural-semitones' (Mi–Fa y Si–Do) · 'changed' (cuerdas que cambian
//     respecto a la estándar) · 'accidentals' (notas con sostenido o bemol) · 'start' (el
//     punto de partida de 'unison', 'octaves' o 'sound') · 'gap' (en 'five-fret-rule', las parejas
//     que no están a 5 trastes) · colorBy: 'function' (colores de R, 3 y 5 respecto a la nota
//     que da nombre a la afinación) · colorBy: 'scale' (fundamental de la tonalidad en coral y
//     el resto de la escala en gris, 4.5) · labels: 'intervals' (cada punto lleva su intervalo
//     desde el de partida: R, 2, b3, 3… 8)
//   showStringNumbers, showFretNumbers · caption (texto con marcado, opcional)
// diagram (type 'beats'): { beatsPerBar, bpm }  esquema de pulsos
// diagram (type 'chord'): { chord: id, compare?: id o lista (acordes al lado), colorBy?: 'function' }
// diagram (type 'strum'): { pattern: id de strum-patterns.js, chord?: id }  patrón de rasgueo
// diagram (type 'tab'): { tab (formato de js/core/tab.js), bpm? }
// diagram (type 'blues'): { key, variant }  la cuadrícula de 12 compases (5.4) con sus acordes
// diagram (type 'key'): { key, progressions?: [[grados]] }  los 7 acordes de la tonalidad con su
//   grado y, debajo, progresiones por grados que se pueden escuchar (keyDiagram)

import { mod12, noteFunction, intervalInfo } from './theory.js';
import { LETTER_PC } from './notation.js';
import { midiAt, unisonsOf, octavesOf, lowToHigh } from './fretboard-model.js';
import { getTuning, standardTuningOf } from '../data/tunings.js';
import { getChord } from '../data/chords.js';
import { keyScale, keyChords, majorScalePosition } from './keys.js';
import { keyProgression } from './progressions.js';
import { minorPentatonicBox, majorPentatonicBox, bluesScaleBox, scaleOnNeck, scaleSpellings } from './pentatonic.js';
import { bluesBars, bluesChord } from './blues.js';
import { majorScaleSpelling } from './notation.js';

export const DIAGRAM_TYPES = Object.freeze(['fretboard', 'chord', 'tab', 'beats', 'strum', 'key', 'blues']);

const NATURAL_PCS = Object.freeze(Object.values(LETTER_PC).sort((a, b) => a - b));

/** Trastes de la "regla de los 5 trastes" entre cuerdas vecinas (salvo 3ª–2ª, a 4). */
export const RULE_GAP = 5;

/** Naturales separadas de su vecina natural por un solo semitono: Mi, Fa, Si y Do. */
export function naturalSemitonePcs() {
  return NATURAL_PCS.filter((pc) => {
    const up = NATURAL_PCS.find((n) => n > pc) ?? NATURAL_PCS[0] + 12;
    const down = [...NATURAL_PCS].reverse().find((n) => n < pc) ?? NATURAL_PCS.at(-1) - 12;
    return up - pc === 1 || pc - down === 1;
  });
}

function selectPositions(diagram, concept, tuning, opts) {
  const { fromFret, toFret, points } = diagram;
  const allStrings = lowToHigh(tuning); // de la más grave a la más aguda
  const frets = [];
  for (let f = fromFret; f <= toFret; f++) frets.push(f);
  const strings = points.strings ?? (points.string ? [points.string] : allStrings);
  switch (points.select) {
    case 'naturals':
      return strings.flatMap((string) => frets
        .filter((fret) => NATURAL_PCS.includes(mod12(midiAt(string, fret, tuning))))
        .map((fret) => ({ string, fret })));
    case 'open':
      return allStrings.map((string) => ({ string, fret: 0 }));
    case 'string':
      return frets.map((fret) => ({ string: points.string, fret }));
    case 'sound':
      // La primera nota es el punto de partida (highlight 'start'), p. ej. en los intervalos.
      return (concept.sound?.midi ?? []).map((midi, i) => ({ string: points.string, fret: midi - tuning[points.string], start: i === 0 }));
    case 'frets':
      return allStrings.flatMap((string) => points.frets.map((fret) => ({ string, fret })));
    case 'unison':
      return [
        { string: points.string, fret: points.fret, start: true },
        ...unisonsOf(points.string, points.fret, { fromFret, toFret, tuning }),
      ];
    case 'octaves': {
      // Formas de octava hacia agudos, encadenadas (6ª → 4ª → 2ª… en la guitarra), sin repetir posiciones.
      const found = [{ string: points.string, fret: points.fret, start: true }];
      for (let i = 0; i < found.length; i++) {
        for (const o of octavesOf(found[i].string, found[i].fret, { minFret: fromFret, maxFret: toFret, tuning })) {
          if (o.direction === 'up' && !found.some((p) => p.string === o.string && p.fret === o.fret)) found.push({ string: o.string, fret: o.fret });
        }
      }
      return found;
    }
    case 'five-fret-rule':
      // Para cada cuerda (de la más grave a la 2ª), el traste que suena como la siguiente más aguda al aire.
      return allStrings.slice(0, -1).flatMap((string) => {
        const gap = tuning[string - 1] - tuning[string];
        return [{ string, fret: gap, gap }, { string: string - 1, fret: 0, gap }];
      });
    case 'scale': {
      const scale = keyScale(points.key, opts);
      return strings.flatMap((string) => frets.flatMap((fret) => {
        const note = scale.find((n) => n.pc === mod12(midiAt(string, fret, tuning)));
        return note ? [{ string, fret, spelling: note.spelling, start: note.degree === 1 }] : [];
      }));
    }
    case 'scale-position':
      return majorScalePosition(points.key, opts).notes.map((n) => ({ string: n.string, fret: n.fret, spelling: n.spelling, start: n.degree === 1 }));
    case 'box': {
      const spell = scaleSpellings(points.key, points.scale, opts);
      const box = points.scale === 'majorPentatonic' ? majorPentatonicBox(points.key, points.box)
        : points.scale === 'blues' ? bluesScaleBox(points.key, points.box) : minorPentatonicBox(points.key, points.box);
      return box.map((p) => ({ string: p.string, fret: p.fret, start: p.pc === points.key, blue: Boolean(p.blue), spelling: spell.find((x) => x.pc === p.pc).spelling }));
    }
    case 'pentatonic-neck': {
      const spell = scaleSpellings(points.key, points.scale, opts);
      return scaleOnNeck(points.key, points.scale, { fromFret, toFret }).map((p) => {
        const note = spell.find((x) => x.pc === p.pc);
        return { string: p.string, fret: p.fret, start: p.pc === points.key, blue: note.semitones === 6, spelling: note.spelling };
      });
    }
    case 'targets': {
      // Las fundamentales del I, el IV y el V (5.4) que caen en la caja de la pentatónica menor.
      const degrees = ['I', 'IV', 'V'].map((roman) => ({ roman, root: bluesChord(points.key, roman).root }));
      const spell = majorScaleSpelling(points.key, opts);
      return minorPentatonicBox(points.key, points.box).flatMap((p) => {
        const d = degrees.find((x) => x.root === p.pc);
        return d ? [{ string: p.string, fret: p.fret, text: d.roman, spelling: spell[[0, 3, 4][degrees.indexOf(d)]] }] : [];
      });
    }
    case 'intervals': {
      const startMidi = midiAt(points.string, points.fret, tuning);
      return [
        { string: points.string, fret: points.fret, start: true, semitones: 0 },
        ...points.intervals.map(({ semitones, string = points.string }) => ({ string, fret: startMidi + semitones - tuning[string], semitones })),
      ];
    }
    default:
      throw new Error(`Selección de puntos desconocida: ${points.select}`);
  }
}

/**
 * Puntos de un esquema de mástil: { tuning (MIDI por cuerda), points: [{ string, fret, midi, pc, color, root }] }.
 * color: 'neutral' | 'amber' | 'root' | 'third' | 'fifth' | … (tokens de 4.5).
 * Lanza un error si algún punto queda fuera del rango del esquema (lo detectan los tests).
 */
export function fretboardDiagramPoints(concept, opts = {}) {
  const diagram = concept.diagram;
  const tuningData = getTuning(diagram.tuning ?? 'standard');
  if (!tuningData) throw new Error(`${concept.id}: afinación ${diagram.tuning}`);
  const tuning = tuningData.midi;
  const reference = standardTuningOf(tuningData.instrument).midi;
  const semis = naturalSemitonePcs();
  const root = diagram.colorBy === 'function' ? tuningData.name.root : undefined;
  if (diagram.colorBy === 'function' && root === undefined) throw new Error(`${concept.id}: la afinación no tiene nota de nombre`);

  const points = selectPositions(diagram, concept, tuning, opts).map(({ string, fret, start, gap, spelling, semitones, blue, text }) => {
    if (!Number.isInteger(fret) || fret < diagram.fromFret || fret > diagram.toFret) {
      throw new RangeError(`${concept.id}: cuerda ${string}, traste ${fret} fuera del esquema`);
    }
    const midi = midiAt(string, fret, tuning);
    const pc = mod12(midi);
    let color = 'neutral';
    if (diagram.highlight === 'natural-semitones' && semis.includes(pc)) color = 'amber';
    if (diagram.highlight === 'changed' && tuning[string] !== reference[string]) color = 'amber';
    if (diagram.highlight === 'accidentals' && !NATURAL_PCS.includes(pc)) color = 'amber';
    if (diagram.highlight === 'start' && start) color = 'amber';
    if (diagram.highlight === 'gap' && gap !== undefined && gap !== RULE_GAP) color = 'amber';
    if (root !== undefined) color = noteFunction(root, pc);
    if (diagram.colorBy === 'scale') color = start ? 'root' : blue ? 'blue' : 'other';
    if (text) color = 'amber';
    const point = { string, fret, midi, pc, color, root };
    if (spelling) point.spelling = spelling;
    if (diagram.labels === 'intervals') point.text = semitones === 0 ? 'R' : intervalInfo(semitones).abbr;
    if (text) point.text = text;
    return point;
  });
  return { tuning, points };
}

/**
 * Funciones (R, 3, 5, 7) de las notas que suenan en un esquema de acorde, para su leyenda.
 * Lanza un error si el acorde no existe (lo detectan los tests).
 */
export function chordDiagramFunctions(diagram) {
  const ids = [diagram.chord, ...[].concat(diagram.compare ?? [])];
  return ids.flatMap((id) => {
    const chord = getChord(id);
    if (!chord) throw new Error(`Acorde desconocido: ${id}`);
    return chord.frets.map((fret, i) => (fret === null ? null : noteFunction(chord.root, midiAt(6 - i, fret))))
      .filter(Boolean);
  });
}

/**
 * Esquema de una tonalidad (type 'key'): { chords: los 7 acordes con su grado y su forma
 * abierta (o null), progressions: [{ degrees, chords }] }. Lanza un error si un grado no existe.
 */
export function keyDiagram(diagram, opts = {}) {
  const chords = keyProgression(diagram.key, keyChords(diagram.key, opts).map((c) => c.roman), opts);
  const progressions = (diagram.progressions ?? []).map((degrees) => ({ degrees, chords: keyProgression(diagram.key, degrees, opts) }));
  return { chords, progressions };
}

/**
 * Esquema de un blues de 12 compases (type 'blues'): [{ bar, roman, root, quality, spelling }],
 * con cada acorde escrito con el deletreo de la tonalidad (en La: La7, Re7 y Mi7).
 */
export function bluesDiagram(diagram, opts = {}) {
  const spell = majorScaleSpelling(diagram.key, opts);
  const index = { I: 0, IV: 3, V: 4 };
  return bluesBars(diagram.key, diagram.variant).map((b) => ({ ...b, spelling: spell[index[b.roman]] }));
}
