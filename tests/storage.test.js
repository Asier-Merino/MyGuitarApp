import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, migrate, SCHEMA_VERSION, STORAGE_KEY } from '../js/storage.js';
import { createSettings, normalizeSettings, defaultSettings, isValidSetting } from '../js/settings.js';

function fakeBackend(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

function throwingBackend() {
  const fail = () => { throw new Error('QuotaExceededError'); };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test('almacén nuevo con datos por defecto', () => {
  const store = createStore({ backend: fakeBackend() });
  assert.equal(store.persistent, true);
  assert.deepEqual(store.data, {
    schemaVersion: SCHEMA_VERSION, settings: {}, stats: {}, history: [],
    records: {}, lessons: {}, progressions: [], setups: {}, tools: {},
  });
});

test('guarda y vuelve a leer (se conserva al cerrar y abrir)', () => {
  const backend = fakeBackend();
  const a = createStore({ backend });
  assert.equal(a.update((d) => { d.settings.notation = 'en'; }), true);
  const b = createStore({ backend });
  assert.equal(b.data.settings.notation, 'en');
  assert.equal(JSON.parse(backend.map.get(STORAGE_KEY)).schemaVersion, SCHEMA_VERSION);
});

test('datos corruptos: arranca con valores por defecto y guarda copia', () => {
  const backend = fakeBackend({ [STORAGE_KEY]: '{no es json' });
  const store = createStore({ backend });
  assert.deepEqual(store.data.settings, {});
  assert.ok(store.lastError);
  assert.equal(backend.map.get(`${STORAGE_KEY}.backup`), '{no es json');
});

test('si localStorage falla no se rompe nada', () => {
  const store = createStore({ backend: throwingBackend() });
  assert.deepEqual(store.data.stats, {});
  assert.equal(store.update((d) => { d.stats.x = 1; }), false);
  assert.equal(store.data.stats.x, 1); // sigue en memoria
});

test('sin localStorage usa memoria', () => {
  const store = createStore({ backend: null });
  assert.equal(store.persistent, false);
  assert.equal(store.update((d) => { d.stats.y = 2; }), true);
});

test('migrate: datos sin versión y de versión futura', () => {
  const m = migrate({ settings: { theme: 'dark' }, stats: { 'note:s6f5': {} } });
  assert.equal(m.schemaVersion, SCHEMA_VERSION);
  assert.equal(m.settings.theme, 'dark');
  assert.ok(m.stats['note:s6f5']);
  assert.deepEqual(m.history, []);
  assert.throws(() => migrate({ schemaVersion: SCHEMA_VERSION + 1 }), /más nueva/);
  assert.throws(() => migrate([]));
  assert.throws(() => migrate(null));
});

test('exportar e importar JSON', () => {
  const a = createStore({ backend: fakeBackend() });
  a.update((d) => { d.settings.notation = 'en'; d.stats.k = { ok: 3 }; d.history.push({ t: 1 }); });
  const json = a.exportJSON();
  const parsed = JSON.parse(json);
  assert.equal(parsed.app, 'myguitarapp');
  assert.ok(parsed.exportedAt);

  const b = createStore({ backend: fakeBackend() });
  assert.deepEqual(b.importJSON(json), { ok: true });
  assert.deepEqual(b.data, a.data);
});

test('importar archivos no válidos no toca los datos', () => {
  const store = createStore({ backend: fakeBackend() });
  store.update((d) => { d.stats.keep = true; });
  assert.equal(store.importJSON('hola').ok, false);
  assert.equal(store.importJSON('[1,2]').ok, false);
  assert.equal(store.importJSON(JSON.stringify({ app: 'otra-app' })).ok, false);
  assert.equal(store.importJSON(JSON.stringify({ schemaVersion: 999 })).ok, false);
  assert.equal(store.data.stats.keep, true);
});

test('borrar progreso conserva los ajustes, las progresiones y la preparación', () => {
  const store = createStore({ backend: fakeBackend() });
  store.update((d) => {
    d.settings.notation = 'en'; d.stats.a = 1; d.history.push(1);
    d.records.r = 5; d.lessons.notas = true; d.progressions.push({ name: 'Blues' }); d.setups.x = { level: 'avanzado' };
  });
  store.clearProgress();
  assert.deepEqual(store.data.stats, {});
  assert.deepEqual(store.data.history, []);
  assert.deepEqual(store.data.records, {});
  assert.deepEqual(store.data.lessons, {});
  assert.equal(store.data.settings.notation, 'en');
  assert.equal(store.data.progressions.length, 1);
  assert.equal(store.data.setups.x.level, 'avanzado');
});

test('migración 2 → 3 añade los ajustes de las herramientas y conserva el resto', () => {
  const v2 = { schemaVersion: 2, settings: { notation: 'en' }, history: [{ t: 1 }], setups: { s: { level: 'avanzado' } } };
  const m = migrate(v2);
  assert.equal(m.schemaVersion, SCHEMA_VERSION);
  assert.deepEqual(m.tools, {});
  assert.deepEqual(m.setups, v2.setups);
  assert.deepEqual(m.history, [{ t: 1, instrument: 'guitar' }]);
  // clearProgress conserva los ajustes de las herramientas.
  const store = createStore({ backend: fakeBackend({ [STORAGE_KEY]: JSON.stringify({ ...v2, tools: { metronome: { bpm: 90 } } }) }) });
  store.clearProgress();
  assert.equal(store.data.tools.metronome.bpm, 90);
});

test('migración 3 → 4 (Fase 5.5): las rondas guardadas pasan a ser de guitarra y no cambia nada más', () => {
  assert.equal(SCHEMA_VERSION, 4);
  const entry = { date: '2026-11-10T10:00:00.000Z', ex: 'notas.teoria.que-nota', section: 'teoria', level: 'basico', tuning: 'standard', seconds: 40, done: true, ok: 8, total: 10 };
  const v3 = {
    schemaVersion: 3, settings: { theme: 'light' }, stats: { 'note:s6f5': { n: 3 } }, history: [entry, { ...entry, instrument: 'guitar' }],
    records: { r: { value: 1 } }, lessons: { notas: true }, progressions: [{ name: 'P' }], setups: { s: { level: 'avanzado' } }, tools: { metronome: { bpm: 90 } },
  };
  const m = migrate(v3);
  assert.equal(m.schemaVersion, 4);
  assert.deepEqual(m.history, [{ ...entry, instrument: 'guitar' }, { ...entry, instrument: 'guitar' }]);
  for (const k of ['settings', 'stats', 'records', 'lessons', 'progressions', 'setups', 'tools']) assert.deepEqual(m[k], v3[k], k);
  // Una copia exportada con la versión 3 se importa bien.
  const store = createStore({ backend: fakeBackend() });
  assert.equal(store.importJSON(JSON.stringify({ app: 'myguitarapp', ...v3 })).ok, true);
  assert.equal(store.data.history[0].instrument, 'guitar');
});

test('migración 1 → 2 conserva los datos de la Fase 0', () => {
  const v1 = { schemaVersion: 1, settings: { theme: 'system', notation: 'en' }, stats: { k: 1 }, history: [{ t: 1 }] };
  const m = migrate(v1);
  assert.equal(m.schemaVersion, SCHEMA_VERSION);
  assert.deepEqual(m.settings, v1.settings);
  assert.deepEqual(m.stats, v1.stats);
  assert.deepEqual(m.history, [{ t: 1, instrument: 'guitar' }]);
  assert.deepEqual(m.progressions, []);
  assert.deepEqual(m.setups, {});
  // Quien eligió "Sistema" en la Fase 0 lo conserva (ahora se llama Automático).
  assert.equal(normalizeSettings(m.settings).theme, 'system');
});

test('la exportación incluye todos los datos', () => {
  const a = createStore({ backend: fakeBackend() });
  a.update((d) => { d.records.r = 1; d.lessons.notas = true; d.progressions.push({ name: 'P' }); d.setups.s = {}; });
  const parsed = JSON.parse(a.exportJSON());
  for (const k of ['settings', 'stats', 'history', 'records', 'lessons', 'progressions', 'setups', 'tools']) assert.ok(k in parsed, k);
});

test('ajustes: valores por defecto y validación', () => {
  const d = defaultSettings();
  assert.equal(d.notation, 'es');
  assert.equal(d.accidentals, 'sharp');
  assert.equal(d.theme, 'dark');
  assert.equal(d.defaultTuning, 'standard');
  assert.equal(d.askTuning, false);
  assert.equal(isValidSetting('defaultTuning', 'open-g'), true);
  assert.equal(isValidSetting('defaultTuning', 'open-c'), false);
  assert.equal(isValidSetting('notation', 'fr'), false);
  assert.equal(isValidSetting('volume', 1.5), false);
  assert.equal(isValidSetting('sound', false), true);
  const n = normalizeSettings({ notation: 'en', theme: 'pink', unknown: 1 });
  assert.equal(n.notation, 'en');
  assert.equal(n.theme, 'dark');
  assert.ok(!('unknown' in n));
});

test('ajustes: set guarda, avisa y persiste', () => {
  const backend = fakeBackend();
  const settings = createSettings(createStore({ backend }));
  const calls = [];
  const off = settings.subscribe((_, key) => calls.push(key));
  settings.set('notation', 'en');
  settings.set('notation', 'en'); // sin cambios: no avisa
  assert.deepEqual(calls, ['notation']);
  assert.throws(() => settings.set('notation', 'fr'));
  off();
  settings.set('accidentals', 'flat');
  assert.deepEqual(calls, ['notation']);

  const reopened = createSettings(createStore({ backend }));
  assert.equal(reopened.get('notation'), 'en');
  assert.equal(reopened.get('accidentals'), 'flat');
});

test('ajuste interno «instrument» (Fase 5.5): guitarra por defecto y sin valores de instrumentos sin afinaciones', () => {
  assert.equal(defaultSettings().instrument, 'guitar');
  assert.equal(isValidSetting('instrument', 'guitar'), true);
  assert.equal(isValidSetting('instrument', 'bass'), false);
  assert.equal(normalizeSettings({ instrument: 'bass' }).instrument, 'guitar');
  // Unos ajustes guardados antes de la Fase 5.5 (sin instrumento) se leen como guitarra.
  assert.equal(normalizeSettings({ notation: 'en' }).instrument, 'guitar');
});
