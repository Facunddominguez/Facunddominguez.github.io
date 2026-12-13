// Validación del recetario (Ronda 8, Etapa 74, R8-B-01): el formato de docs/recetario.md. La usan construir.mjs (falla con el nombre de la
// receta y el motivo) y las pruebas. Uso suelto: node herramientas/validar-recetario.mjs [ruta a ideas.json]
// La detección de "qué ingrediente nombra un paso" es la de fuente/codigo/58-receta.js (Receta.ingredientesDelPaso); una prueba compara las dos.
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('../', import.meta.url)));

export const UNIDADES = ['g', 'kg', 'ml', 'l', 'unidad', 'taza', 'cucharada', 'cucharadita'];
export const EQUIPOS = ['hornallas', 'horno', 'microondas', 'freidora'];
export const ESTILOS = ['equilibrado', 'casero'];
export const DIFICULTADES = ['facil', 'media'];
export const GRUPOS = ['verduras', 'almidones', 'proteinas', 'legCarb', 'legProt'];
// Se pueden usar sin estar en `cantidades` mientras no pasen de 2 cucharadas (docs/recetario.md).
const LIBRES = ['sal', 'pimienta', 'agua', 'aceite'];

export const normalizar = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
export const palabras = t => normalizar(t).replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
const aparece = (paso, nombre) => {
  const p = ' ' + palabras(paso) + ' ', n = palabras(nombre);
  if (!n) return false;
  const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(^|[^a-z0-9ñ])' + esc.replace(/ /g, ' +') + '(s|es)?(?![a-z0-9ñ])').test(p);
};
const cabeza = nombre => palabras(nombre).split(' ').filter(x => x.length >= 4 && !['para', 'with'].includes(x))[0] || '';
// Las filas de `cantidades` (índices) que nombra el paso.
export function ingredientesDelPaso(paso, cantidades) {
  const completos = new Set(), cabezas = new Set();
  cantidades.forEach((f, i) => { if (aparece(paso, f[0])) completos.add(i) });
  const enteras = new Set([...completos].map(i => cabeza(cantidades[i][0])).filter(Boolean));
  cantidades.forEach((f, i) => {
    if (completos.has(i)) return;
    const c = cabeza(f[0]);
    if (c && c !== palabras(f[0]) && !enteras.has(c) && aparece(paso, c)) cabezas.add(i);
  });
  return [...completos, ...cabezas].sort((a, b) => a - b);
}
export function sinNombrar(cantidades, pasos) {
  const vistos = new Set();
  for (const p of pasos) ingredientesDelPaso(p, cantidades).forEach(i => vistos.add(i));
  return cantidades.map((f, i) => vistos.has(i) ? null : f[0]).filter(Boolean);
}

// Vocabulario de precios y nutrición (datos/precios-mapa.json, datos/nutricion-mapa.json, datos/envases.json): lo que se resuelve sin ayuda de la app.
const quitarPlural = t => palabras(t).split(' ').map(w => w.length > 4 && /es$/.test(w) && !/(ces|nes|res)$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w).join(' ');
export function vocabulario(raiz = RAIZ) {
  const j = r => JSON.parse(readFileSync(join(raiz, r), 'utf8'));
  const precio = new Set(), nutricion = new Set(), basicos = new Set();
  for (const x of j('datos/precios-mapa.json').items) precio.add(quitarPlural(x.n));
  for (const x of j('datos/nutricion-mapa.json').items) { nutricion.add(quitarPlural(x.nombre)); for (const s of x.sinonimos || []) nutricion.add(quitarPlural(s)) }
  for (const b of j('datos/envases.json').basicos) basicos.add(quitarPlural(b));
  return { precio, nutricion, basicos, resuelve: (n, set) => set.has(quitarPlural(n)) || [...set].some(s => quitarPlural(n).startsWith(s + ' ') || s.startsWith(quitarPlural(n) + ' ')) };
}

const esNum = x => typeof x === 'number' && Number.isFinite(x);
const esTexto = x => typeof x === 'string' && x.trim().length > 0;

// Devuelve la lista de errores [{receta, motivo}] de un archivo de ideas ya leído ({version, ideas}).
// opciones.catalogoViejo: cantidad de ideas de la v21.7.1 (las primeras, sin `fuente`); opciones.vocab: de vocabulario().
export function validarRecetario(archivo, opciones = {}) {
  const errores = [], vocab = opciones.vocab || vocabulario();
  const err = (r, motivo) => errores.push({ receta: r && r.text ? r.text : '(sin nombre)', motivo });
  if (!archivo || archivo.version !== 1 || !Array.isArray(archivo.ideas)) { err(null, 'el archivo no tiene la forma {version: 1, ideas: […]}'); return errores }
  const vistos = new Set();
  archivo.ideas.forEach((r, n) => {
    if (!r || typeof r !== 'object' || Array.isArray(r)) return err(null, `la idea ${n + 1} no es un objeto`);
    if (!esTexto(r.text)) return err(r, `la idea ${n + 1} no tiene text`);
    if (vistos.has(normalizar(r.text))) err(r, 'nombre repetido');
    vistos.add(normalizar(r.text));
    if (!esTexto(r.corto)) err(r, 'falta corto');
    if (r.tipo !== 'plato' && r.tipo !== 'desayuno') err(r, 'tipo debe ser plato o desayuno');
    const esPlato = r.tipo === 'plato';
    if (!esNum(r.minutos) || r.minutos <= 0) err(r, 'minutos debe ser un número mayor que 0');
    for (const k of ['prep', 'coccion']) if (r[k] !== undefined && (!esNum(r[k]) || r[k] < 0)) err(r, `${k} debe ser un número de minutos`);
    if (r.prep !== undefined && r.coccion !== undefined && esNum(r.minutos) && r.minutos !== r.prep + r.coccion) err(r, `minutos (${r.minutos}) no es prep + coccion (${r.prep + r.coccion})`);
    if ((r.prep === undefined) !== (r.coccion === undefined)) err(r, 'prep y coccion van juntos');
    if (r.porciones !== undefined && !(Number.isInteger(r.porciones) && r.porciones >= 1 && r.porciones <= 24)) err(r, 'porciones debe ser un entero de 1 a 24');
    if (r.equipos !== undefined && !(Array.isArray(r.equipos) && r.equipos.every(e => EQUIPOS.includes(e)) && new Set(r.equipos).size === r.equipos.length)) err(r, 'equipos: solo hornallas, horno, microondas y freidora, sin repetir');
    if (r.dificultad !== undefined && !DIFICULTADES.includes(r.dificultad)) err(r, 'dificultad debe ser facil o media');
    if (r.estilo !== undefined && !ESTILOS.includes(r.estilo)) err(r, 'estilo debe ser equilibrado o casero');
    if (r.etiquetas !== undefined && !(Array.isArray(r.etiquetas) && r.etiquetas.every(esTexto))) err(r, 'etiquetas debe ser una lista de textos');
    if (r.fuente !== undefined && r.fuente !== 'propia') err(r, 'fuente solo puede ser "propia"');
    if (r.forma !== undefined && !esTexto(r.forma)) err(r, 'forma debe ser un texto');
    // Cantidades
    const c = r.cantidades;
    if (!Array.isArray(c) || !c.length) { err(r, 'faltan las cantidades'); return }
    const nombres = new Set();
    const filaOk = f => Array.isArray(f) && f.length === 3 && esTexto(f[0]) && esNum(f[1]) && f[1] > 0 && UNIDADES.includes(f[2]);
    c.forEach(f => {
      if (!filaOk(f)) return err(r, `cantidad mal formada: ${JSON.stringify(f)} (nombre, número mayor que 0 y unidad ${UNIDADES.join('/')})`);
      if (nombres.has(normalizar(f[0]))) err(r, `ingrediente repetido: ${f[0]}`);
      nombres.add(normalizar(f[0]));
    });
    // Pasos
    const largo = (p, min, max, que) => {
      if (!Array.isArray(p) || p.length < min || p.length > max) return err(r, `${que}: de ${min} a ${max} pasos (hay ${Array.isArray(p) ? p.length : 'ninguno'})`);
      p.forEach((x, i) => { if (!esTexto(x)) err(r, `${que}: el paso ${i + 1} está vacío`); else if (x.length > 220) err(r, `${que}: el paso ${i + 1} pasa de 220 caracteres (${x.length})`) });
    };
    if (r.fuente === 'propia' || r.prep !== undefined || r.estilo !== undefined) largo(r.pasos, esPlato ? 4 : 2, esPlato ? 12 : 6, 'pasos');
    else if (!Array.isArray(r.pasos) || !r.pasos.length) err(r, 'faltan los pasos');
    const filasValidas = c.filter(filaOk);
    if (Array.isArray(r.pasos) && r.pasos.every(esTexto)) {
      const falta = sinNombrar(filasValidas, r.pasos);
      if (falta.length) err(r, `ningún paso nombra: ${falta.join(', ')}`);
    }
    // Variantes
    if (r.variantes !== undefined) {
      if (!Array.isArray(r.variantes) || !r.variantes.length) err(r, 'variantes debe ser una lista con elementos');
      else {
        const nv = new Set();
        r.variantes.forEach((v, i) => {
          const q = `variante ${i + 1}`;
          if (!v || !esTexto(v.nombre)) return err(r, `${q}: falta el nombre`);
          if (nv.has(v.nombre)) err(r, `${q}: nombre repetido`); nv.add(v.nombre);
          if (!Array.isArray(v.equipos) || !v.equipos.every(e => EQUIPOS.includes(e))) err(r, `${q} (${v.nombre}): equipos inválidos`);
          for (const k of ['prep', 'coccion']) if (v[k] !== undefined && !(esNum(v[k]) && v[k] >= 0)) err(r, `${q} (${v.nombre}): ${k} inválido`);
          largo(v.pasos, esPlato ? 3 : 2, esPlato ? 12 : 6, `${q} (${v.nombre}): pasos`);
          if (v.cantidades !== undefined && !(Array.isArray(v.cantidades) && v.cantidades.every(filaOk))) err(r, `${q} (${v.nombre}): cantidades mal formadas`);
          // los ingredientes de la forma resultante se nombran en sus pasos
          const mezcla = filasValidas.map(f => f.slice());
          for (const f of Array.isArray(v.cantidades) ? v.cantidades.filter(filaOk) : []) { const k = mezcla.findIndex(m => normalizar(m[0]) === normalizar(f[0])); if (k >= 0) mezcla[k] = f.slice(); else mezcla.push(f.slice()) }
          if (Array.isArray(v.pasos) && v.pasos.every(esTexto)) { const falta = sinNombrar(mezcla, v.pasos); if (falta.length) err(r, `${q} (${v.nombre}): ningún paso nombra ${falta.join(', ')}`) }
        });
      }
    }
    // Ingredientes del platito (las ideas nuevas lo traen; las primeras 100 lo traen en el catálogo del código)
    if (r.fuente === 'propia') {
      if (esPlato) {
        const i = r.ingredientes;
        if (!i || typeof i !== 'object' || Object.keys(i).some(k => !GRUPOS.includes(k)) || !GRUPOS.some(k => Array.isArray(i[k]) && i[k].length)) err(r, 'ingredientes: grupos verduras, almidones, proteinas, legCarb o legProt con nombres');
      } else if (!r.desayuno || typeof r.desayuno !== 'object' || !esTexto(r.desayuno.fruta) && !esTexto(r.desayuno.prot) && !esTexto(r.desayuno.cereal)) err(r, 'desayuno: fruta, prot o cereal con un nombre');
    }
    // Precio y nutrición
    for (const f of filasValidas) {
      const libre = LIBRES.some(l => normalizar(f[0]) === l || normalizar(f[0]).startsWith(l + ' '));
      const basico = vocab.resuelve(f[0], vocab.basicos);
      if (!libre && !vocab.resuelve(f[0], vocab.nutricion) && !basico) err(r, `sin datos de nutrición: ${f[0]}`);
    }
  });
  return errores;
}

// Los ingredientes que el mapa de precios no resuelve (sin contar los libres ni los básicos de alacena): [[receta, ingrediente], …]. La prueba R8-N-02 admite hasta el 5 %.
export function sinPrecio(archivo, vocab = vocabulario()) {
  const out = [];
  for (const r of archivo.ideas) for (const f of r.cantidades || []) {
    const libre = LIBRES.some(l => normalizar(f[0]) === l || normalizar(f[0]).startsWith(l + ' '));
    if (!libre && !vocab.resuelve(f[0], vocab.basicos) && !vocab.resuelve(f[0], vocab.precio) && !vocab.resuelve(f[0].replace(/\s+(integral|blanco|blanca|descremad[oa]|natural|entero|entera|light|rallado|rallada)\b/gi, ''), vocab.precio)) out.push([r.text, f[0]]);
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ruta = process.argv[2] || join(RAIZ, 'datos/ideas.json');
  const errores = validarRecetario(JSON.parse(readFileSync(ruta, 'utf8')));
  for (const e of errores) console.log(`✗ ${e.receta}: ${e.motivo}`);
  const sp = sinPrecio(JSON.parse(readFileSync(ruta, 'utf8')));
  if (sp.length) console.log(`· sin precio en el mapa (${sp.length}): ${[...new Set(sp.map(x => x[1]))].join(', ')}`);
  console.log(errores.length ? `${errores.length} errores` : 'Recetario válido');
  process.exit(errores.length ? 1 : 0);
}
