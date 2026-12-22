// Cuadrícula del blues de 12 compases (BUILD_PLAN 5.4 y 6B): tres filas de cuatro compases,
// cada uno con su número, su grado y su acorde, que suena al tocarlo. Los acordes se calculan
// en js/core/diagrams.js (bluesDiagram). Sirve para los esquemas, la Consulta y los ejercicios.
//
// BluesGrid(bars, { hidden, question, playable, label })
//   hidden: true para ocultar los acordes (salen «?») · question: índice (0–11) del compás que
//   se pregunta, en ámbar · Devuelve el elemento con reveal(index, state) y setActive(index).

import { h } from './components.js';
import { ChordLabel } from './note-label.js';
import { bluesChordMidis } from '../core/blues.js';
import { strum } from '../audio/synth.js';

export function BluesGrid(bars, { hidden = false, question = null, playable = true, label = 'Blues de 12 compases' } = {}) {
  const cells = bars.map((b, i) => {
    const chordEl = h('span', { class: 'blues-bar__chord' }, hidden ? '?' : ChordLabel(b));
    const romanEl = h('span', { class: 'blues-bar__roman' }, hidden ? '' : `${b.roman}7`);
    const attrs = {
      class: ['blues-bar', i === question && 'is-question'].filter(Boolean).join(' '),
      'aria-label': `Compás ${b.bar}`,
    };
    const content = [h('span', { class: 'blues-bar__num' }, String(b.bar)), romanEl, chordEl];
    const cell = playable && !hidden
      ? h('button', { type: 'button', ...attrs, class: `${attrs.class} btn btn--grey`, onClick: () => strum(bluesChordMidis(b), 'down') }, content)
      : h('li', attrs, content);
    cell.show = (state) => {
      chordEl.replaceChildren(ChordLabel(b));
      romanEl.textContent = `${b.roman}7`;
      cell.classList.add(state === 'correct' ? 'is-correct' : 'is-answer');
    };
    return cell;
  });
  const grid = h(playable && !hidden ? 'div' : 'ol', { class: 'blues-grid', role: 'group', 'aria-label': label }, cells);
  grid.reveal = (i, state) => cells[i]?.show(state);
  grid.setActive = (i) => cells.forEach((c, j) => c.classList.toggle('is-active', j === i));
  return grid;
}
