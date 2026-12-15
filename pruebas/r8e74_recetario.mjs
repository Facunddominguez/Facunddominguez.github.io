// Ronda 8, Etapa 74 (recetario: formato): pruebas en Node de la validación del recetario al construir (B-01). Imprime "PASA R8-B-01 …" o "FALLA R8-B-01 …".
//   node pruebas/r8e74_recetario.mjs [R8-B-01]
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validarRecetario, ingredientesDelPaso, sinNombrar, vocabulario } from '../herramientas/validar-recetario.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const filtro = process.argv[2] || '';
let fallas = 0, corridas = 0;
const ok = (nombre, cond, det = '') => {
  if (filtro && !nombre.startsWith(filtro + ' ')) return;
  corridas++; console.log((cond ? 'PASA ' : 'FALLA ') + nombre + (det ? ' · ' + det : '')); if (!cond) fallas++;
};
const real = JSON.parse(readFileSync(join(RAIZ, 'datos/ideas.json'), 'utf8'));
const clon = () => JSON.parse(JSON.stringify(real));
const dir = mkdtempSync(join(tmpdir(), 'mpf-recetario-'));
const construir = (archivo, extra = []) => spawnSync(process.execPath, [join(RAIZ, 'herramientas/construir.mjs'), '--salida', join(dir, 'app'), '--ideas', archivo, ...extra], { cwd: RAIZ, encoding: 'utf8' });
try {
  const vocab = vocabulario();
  const errReal = validarRecetario(real, { vocab });
  ok('R8-B-01 el recetario de hoy cumple el formato (sin errores)', errReal.length === 0, errReal.slice(0, 3).map(e => e.receta + ': ' + e.motivo).join(' | '));
  const buena = join(dir, 'buena.json'); writeFileSync(buena, JSON.stringify(real));
  const b = construir(buena);
  ok('R8-B-01 la construcción con el recetario de hoy pasa', b.status === 0, (b.stderr || '').split('\n').find(l => /Error/.test(l)) || '');

  // Cada rotura: [qué se rompe, función que la hace sobre el clon, texto que tiene que decir el error]
  const i0 = d => d.ideas.find(i => i.tipo === 'plato' && i.prep !== undefined);
  const roturas = [
    ['minutos distinto de prep + coccion', d => { const i = i0(d); i.minutos += 5; return i }, /minutos \(\d+\) no es prep \+ coccion/],
    ['un paso de más de 220 caracteres', d => { const i = i0(d); i.pasos[0] = 'x'.repeat(230); return i }, /pasa de 220 caracteres/],
    ['un plato con menos de 4 pasos', d => { const i = i0(d); i.pasos = i.pasos.slice(0, 2); return i }, /de 4 a 12 pasos/],
    ['un desayuno con más de 6 pasos', d => { const i = d.ideas.find(x => x.tipo === 'desayuno' && x.prep !== undefined); i.pasos = Array(7).fill('Paso.'); return i }, /de 2 a 6 pasos/],
    ['un ingrediente que ningún paso nombra', d => { const i = i0(d); i.cantidades.push(['Zapallo', 100, 'g']); i.pasos = i.pasos.filter(p => !/zapallo/i.test(p)); return i }, /ningún paso nombra: Zapallo/],
    ['un nombre repetido', d => { const i = d.ideas[5]; d.ideas[6].text = i.text; return d.ideas[6] }, /nombre repetido/],
    ['una unidad inválida', d => { const i = i0(d); i.cantidades[0][2] = 'puñado'; return i }, /cantidad mal formada/],
    ['un estilo inválido', d => { const i = i0(d); i.estilo = 'gourmet'; return i }, /estilo debe ser equilibrado o casero/],
    ['un equipo inválido', d => { const i = i0(d); i.equipos = ['plancha']; return i }, /equipos: solo hornallas, horno, microondas y freidora/],
    ['un ingrediente sin datos de nutrición', d => { const i = i0(d); i.cantidades.push(['Ingrediente inventado', 50, 'g']); i.pasos[0] += ' Sumá el ingrediente inventado.'; return i }, /sin datos de nutrición: Ingrediente inventado/],
    ['una variante sin pasos', d => { const i = i0(d); i.variantes = [{ nombre: 'En freidora', equipos: ['freidora'], pasos: [] }]; return i }, /variante 1 \(En freidora\)/],
    ['una receta nueva sin fuente propia en `ingredientes`', d => { const i = i0(d); i.fuente = 'propia'; delete i.ingredientes; return i }, /ingredientes: grupos/]
  ];
  for (const [que, rompe, esperado] of roturas) {
    const d = clon(), receta = rompe(d), f = join(dir, 'rota.json');
    writeFileSync(f, JSON.stringify(d));
    const r = construir(f), msg = (r.stderr || '');
    ok(`R8-B-01 la construcción falla con ${que}, y dice la receta y el motivo`, r.status !== 0 && msg.includes(receta.text) && esperado.test(msg), msg.split('\n').filter(l => l.startsWith('  · ')).slice(0, 1).join('').trim());
  }
  ok('R8-B-01 el recetario viejo (v21.7.1) ya no pasa la validación, y con --congelado se construye para las pruebas viejas', (() => { const v = join(RAIZ, 'pruebas/fixtures/ideas-v21.7.1.json'); const sin = construir(v), con = construir(v, ['--congelado']); return sin.status !== 0 && con.status === 0 })());
  // La detección de ingredientes por paso (Node) es la misma que la de la app: casos fijos.
  const c = [['Tomate', 100, 'g'], ['Queso fresco', 30, 'g'], ['Queso rallado', 10, 'g'], ['Pan integral', 50, 'g']];
  ok('R8-B-01 un paso nombra a un ingrediente por su nombre o por su primera palabra, sin tildes ni plural, sin confundir ingredientes parecidos',
    JSON.stringify([ingredientesDelPaso('Cortá los tomates', c), ingredientesDelPaso('Sumá el queso fresco', c), ingredientesDelPaso('Espolvoreá con queso rallado', c), ingredientesDelPaso('Tostá el pan integral', c)]) === '[[0],[1],[2],[3]]');
  ok('R8-B-01 sinNombrar lista lo que ningún paso nombra', JSON.stringify(sinNombrar(c, ['Cortá el tomate', 'Serví'])) === '["Queso fresco","Queso rallado","Pan integral"]');
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(`${corridas - fallas}/${corridas}`);
if (filtro && corridas === 0) { console.log(`FALLA no hay pruebas ${filtro}`); process.exit(1) }
process.exit(fallas ? 1 : 0);
