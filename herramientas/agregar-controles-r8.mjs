// Agrega a docs/validacion/criterios.json (una línea por control, a mano como el resto) los controles R8-<ID> de docs/ronda-8-lista.md y
// los R8-<N>-lista de las etapas 65 a 79. Se puede correr dos veces: no repite los que ya están.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = resolve(fileURLToPath(new URL('../', import.meta.url)));
const lista = readFileSync(join(RAIZ, 'docs', 'ronda-8-lista.md'), 'utf8').split('\n').filter(l => /^\| [A-Z]-\d+ \|/.test(l)).map(l => { const c = l.split('|').map(s => s.trim()); return { id: c[1], pedido: c[2], etapa: Number(c[3]) } });
const ruta = join(RAIZ, 'docs', 'validacion', 'criterios.json');
let raw = readFileSync(ruta, 'utf8');
const nuevos = [];
for (const f of lista) if (!raw.includes(`"id":"R8-${f.id}"`)) nuevos.push({ id: 'R8-' + f.id, etapa: f.etapa, hecho: `Ronda 8 · ${f.id}: ${f.pedido}`, tipo: 'prueba', prueba: 'R8-' + f.id });
for (let n = 65; n <= 79; n++) if (!raw.includes(`"id":"R8-${n}-lista"`)) nuevos.push({ id: `R8-${n}-lista`, etapa: n, hecho: `docs/ronda-8-lista.md: los ítems de la etapa ${n} están en ✅ con su prueba y su captura del después${n === 79 ? '; los 62 están en ✅ o en ⚠️ con motivo' : ''}.`, tipo: 'comando', comando: `node herramientas/controlar-lista-r8.mjs ${n}` });
if (!nuevos.length) { console.log('Nada que agregar'); process.exit(0) }
const fin = '\n  ]\n}';
if (!raw.trimEnd().endsWith(fin)) throw new Error('criterios.json no termina como se esperaba');
const cuerpo = raw.trimEnd().slice(0, -fin.length);
raw = cuerpo + ',\n' + nuevos.map(x => '    ' + JSON.stringify(x)).join(',\n') + fin + '\n';
JSON.parse(raw);
writeFileSync(ruta, raw);
console.log(`Se agregaron ${nuevos.length} controles`);
