// Sección Teoría o Práctica (BUILD_PLAN 6.6.2): Sesión mezclada arriba y la lista de módulos.

import { h, button, list, listRow } from '../ui/components.js';
import { renderScreen } from './screen.js';
import { SECTIONS, sectionModules, moduleTitle, moduleExercises, isAvailable, MIXED_SESSION_PHASE } from '../data/modules.js';
import { settings } from '../state.js';

const exercisesText = (n) => `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}`;

export function renderSection(view, { section }, nav) {
  const info = SECTIONS[section];
  renderScreen(view, {
    title: info.title,
    nav,
    help: section,
    content: [
      // En ámbar solo cuando existe (Fase 9): hasta entonces abre "Próximamente" y va en gris.
      button({
        label: 'Sesión mezclada',
        iconName: 'star',
        variant: isAvailable({ phase: MIXED_SESSION_PHASE }) ? 'primary' : undefined,
        href: `#/${section}/mezclada`,
        block: true,
      }),
      h('h2', { class: 'section-title' }, 'Módulos'),
      list(sectionModules(section, settings.get('instrument')).map((mod) => listRow({
        href: `#/${section}/${mod.slug}`,
        iconName: mod.icon,
        title: moduleTitle(mod, section),
        subtitle: isAvailable(mod) ? exercisesText(moduleExercises(section, mod.slug, settings.get('instrument')).length) : 'Próximamente',
        muted: !isAvailable(mod),
      }))),
    ],
  });
}
