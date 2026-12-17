// Actualiza datos/precios.json desde el archivo de precios promedio de INDEC (IPC, "precios promedio de una selección de
// alimentos según regiones"): un .xls binario (BIFF8 dentro de un contenedor OLE) con las hojas "Nacional" y "GBA".
// Uso: node herramientas/actualizar-precios.mjs [--archivo ruta.xls] [--salida ruta.json] [--hoy AAAA-MM-DD]
//      node herramientas/actualizar-precios.mjs --verificar [--archivo-json ruta.json]   (sin red)
// - Sin --archivo baja el .xls a una carpeta temporal nueva (fuera del repositorio) y lo trata como dato no confiable: se
//   lee como bytes, nunca se ejecuta nada de lo que trae.
// - Procesa, arma el JSON, lo valida y recién entonces lo escribe (de forma atómica). Si algo falla sale con código 1 y
//   deja datos/precios.json como estaba: se conserva el último archivo.
// - Sin dependencias: requiere Node 18 o superior. El lector del .xls es mínimo y solo sirve para este archivo.
import { readFile, writeFile, rename, mkdtemp, mkdir, rm } from 'node:fs/promises';
import { existsSync, readFileSync, createReadStream, createWriteStream, openSync, closeSync, readSync, fstatSync } from 'node:fs';
import { createInflateRaw } from 'node:zlib';
import { createInterface } from 'node:readline';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from "node:url";

const RAIZ = new URL('../', import.meta.url);
const DESCARGA = 'https://www.indec.gob.ar/ftp/cuadros/economia/sh_ipc_precios_promedio.xls';
const INFORME = 'https://www.indec.gob.ar/indec/web/Nivel4-Tema-3-5-31';
const REGIONES = ['GBA', 'Pampeana', 'Noreste', 'Noroeste', 'Cuyo', 'Patagonia'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MAX_BYTES = 5 * 1024 * 1024;
const args = process.argv.slice(2), arg = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null };
const ruta = rel => new URL(rel, RAIZ);
const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
const redondeo = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

// ---------- Lector mínimo de OLE + BIFF8 ----------
function leerOle(buf) {
  if (buf.length < 512 || buf.readUInt32BE(0) !== 0xD0CF11E0) throw new Error('El archivo no es un .xls (cabecera OLE ausente)');
  const u32 = o => buf.readUInt32LE(o), u16 = o => buf.readUInt16LE(o);
  const ss = 1 << u16(30), mss = 1 << u16(32), FIN = 0xFFFFFFFA;
  if (ss !== 512 && ss !== 4096) throw new Error('Tamaño de sector OLE inesperado');
  const nFat = u32(44), dirIni = u32(48), corte = u32(56), miniIni = u32(60), difIni = u32(68), nDif = u32(72);
  const sec = i => { const o = (i + 1) * ss; if (o + ss > buf.length) throw new Error('Sector OLE fuera del archivo'); return buf.subarray(o, o + ss) };
  const difat = [];
  for (let i = 0; i < 109; i++) { const v = u32(76 + i * 4); if (v < FIN) difat.push(v) }
  for (let d = difIni, k = 0; k < nDif && d < FIN; k++) { const s = sec(d); for (let i = 0; i < ss / 4 - 1; i++) { const v = s.readUInt32LE(i * 4); if (v < FIN) difat.push(v) } d = s.readUInt32LE(ss - 4) }
  const fat = [];
  for (const f of difat.slice(0, nFat)) { const s = sec(f); for (let i = 0; i < ss / 4; i++) fat.push(s.readUInt32LE(i * 4)) }
  const cadena = (ini, tabla, get) => { const out = []; let c = ini, n = 0; while (c < FIN) { out.push(get(c)); c = tabla[c]; if (c === undefined || ++n > 1e6) throw new Error('Cadena de sectores OLE inválida') } return Buffer.concat(out) };
  const dir = cadena(dirIni, fat, sec), ents = [];
  for (let o = 0; o + 128 <= dir.length; o += 128) { const nl = dir.readUInt16LE(o + 64); ents.push({ name: dir.toString('utf16le', o, o + Math.max(0, nl - 2)), type: dir[o + 66], start: dir.readUInt32LE(o + 116), size: dir.readUInt32LE(o + 120) }) }
  const raiz = ents[0];
  const mini = [], miniBuf = miniIni < FIN ? cadena(miniIni, fat, sec) : Buffer.alloc(0);
  for (let i = 0; i < miniBuf.length; i += 4) mini.push(miniBuf.readUInt32LE(i));
  const miniStream = raiz.size ? cadena(raiz.start, fat, sec) : Buffer.alloc(0);
  const leer = e => e.size < corte
    ? cadena(e.start, mini, c => miniStream.subarray(c * mss, (c + 1) * mss)).subarray(0, e.size)
    : cadena(e.start, fat, sec).subarray(0, e.size);
  const libro = ents.find(e => e.type === 2 && (e.name === 'Workbook' || e.name === 'Book'));
  if (!libro) throw new Error('El .xls no tiene el flujo "Workbook"');
  return leer(libro);
}
// Devuelve [{ nombre, celdas: Map("fila,columna" -> número | texto) }]
function leerLibro(wb) {
  const recs = []; // registros BIFF con su posición
  for (let o = 0; o + 4 <= wb.length;) { const id = wb.readUInt16LE(o), len = wb.readUInt16LE(o + 2); if (o + 4 + len > wb.length) break; recs.push({ id, d: wb.subarray(o + 4, o + 4 + len), o }); o += 4 + len }
  const sst = [], hojas = [];
  const rk = v => { let n; if (v & 2) n = v >> 2; else { const b = Buffer.alloc(8); b.writeUInt32LE((v & 0xFFFFFFFC) >>> 0, 4); n = b.readDoubleLE(0) } return v & 1 ? n / 100 : n };
  for (let i = 0; i < recs.length; i++) {
    const r = recs[i];
    if (r.id === 0x00FC) { // SST con sus CONTINUE
      const trozos = [r.d]; for (let j = i + 1; j < recs.length && recs[j].id === 0x003C; j++) trozos.push(recs[j].d);
      const total = r.d.readUInt32LE(4); let ci = 0, pos = 8;
      const actual = () => trozos[ci];
      const pasar = () => { if (pos >= actual().length && ci < trozos.length - 1) { ci++; pos = 0; return true } return false };
      for (let k = 0; k < total; k++) {
        pasar(); if (pos + 3 > actual().length) break;
        const cch = actual().readUInt16LE(pos); pos += 2; const fl = actual()[pos++]; let rt = 0, ex = 0;
        if (fl & 8) { rt = actual().readUInt16LE(pos); pos += 2 } if (fl & 4) { ex = actual().readUInt32LE(pos); pos += 4 }
        let ancho = fl & 1, resto = cch, s = '';
        while (resto > 0) {
          if (pos >= actual().length) { if (ci >= trozos.length - 1) break; ci++; pos = 0; ancho = actual()[pos++] & 1 }
          const bytes = ancho ? 2 : 1, n = Math.min(resto, Math.floor((actual().length - pos) / bytes));
          s += ancho ? actual().toString('utf16le', pos, pos + n * 2) : actual().toString('latin1', pos, pos + n);
          pos += n * bytes; resto -= n;
        }
        pos += rt * 4 + ex; sst.push(s);
      }
    }
    if (r.id === 0x0085) { const cch = r.d[6], fl = r.d[7]; hojas.push({ off: r.d.readUInt32LE(0), nombre: fl & 1 ? r.d.toString('utf16le', 8, 8 + cch * 2) : r.d.toString('latin1', 8, 8 + cch) }) }
  }
  return hojas.map(h => {
    const celdas = new Map(), pon = (f, c, v) => celdas.set(f + ',' + c, v);
    let i = recs.findIndex(r => r.o === h.off);
    if (i < 0) throw new Error(`Hoja "${h.nombre}" fuera del archivo`);
    for (i++; i < recs.length && recs[i].id !== 0x000A; i++) {
      const { id, d } = recs[i];
      if (id === 0x00FD) pon(d.readUInt16LE(0), d.readUInt16LE(2), sst[d.readUInt32LE(6)]);
      else if (id === 0x0203) pon(d.readUInt16LE(0), d.readUInt16LE(2), d.readDoubleLE(6));
      else if (id === 0x027E) pon(d.readUInt16LE(0), d.readUInt16LE(2), rk(d.readUInt32LE(6)));
      else if (id === 0x00BD) { const f = d.readUInt16LE(0), c1 = d.readUInt16LE(2), c2 = d.readUInt16LE(d.length - 2); for (let c = c1, p = 4; c <= c2; c++, p += 6) pon(f, c, rk(d.readUInt32LE(p + 2))) }
      else if (id === 0x0006 && !(d[12] === 0xFF && d[13] === 0xFF)) pon(d.readUInt16LE(0), d.readUInt16LE(2), d.readDoubleLE(6));
      else if (id === 0x0204) { const cch = d.readUInt16LE(6); pon(d.readUInt16LE(0), d.readUInt16LE(2), d[8] & 1 ? d.toString('utf16le', 9, 9 + cch * 2) : d.toString('latin1', 9, 9 + cch)) }
    }
    return { nombre: h.nombre, celdas };
  });
}

// ---------- Interpretación de las hojas ----------
// Columnas de meses: el año se arrastra desde la última celda con "Año NNNN" o un número de 4 cifras.
function columnasMes(celdas, filaAnio, primera) {
  const cols = []; let anio = null;
  for (let c = primera; c < 400; c++) {
    const a = celdas.get(filaAnio + ',' + c), m = norm(celdas.get((filaAnio + 1) + ',' + c));
    if (a !== undefined) { const t = /(\d{4})/.exec(String(a)); if (t) anio = Number(t[1]) }
    const mes = MESES.indexOf(m);
    if (mes >= 0 && anio) cols.push({ c, anio, mes: mes + 1, clave: anio * 100 + mes + 1 });
  }
  if (cols.length < 12) throw new Error('No se reconocieron las columnas de meses del encabezado');
  return cols;
}
function leerHoja(hoja, { primeraCol, regionCol }) {
  const { celdas } = hoja, texto = (f, c) => { const v = celdas.get(f + ',' + c); return typeof v === 'string' ? v : '' };
  let enc = -1; for (let f = 0; f < 15; f++) if (['región', 'region', 'variedad'].includes(norm(texto(f, 0)))) { enc = f; break }
  if (enc < 0) throw new Error(`Hoja "${hoja.nombre}": no se encontró el encabezado "Región" o "Variedad"`);
  const cols = columnasMes(celdas, enc, primeraCol), filas = new Map();
  for (let f = enc + 3; f < enc + 200; f++) {
    const region = regionCol ? texto(f, 0).trim() : 'GBA', producto = norm(texto(f, regionCol ? 1 : 0)), unidad = norm(texto(f, regionCol ? 2 : 1));
    if (!producto) { if (!texto(f, 0).trim() && f > enc + 5 && !celdas.has(f + ',' + primeraCol)) continue; else continue }
    if (regionCol && !REGIONES.includes(region)) continue;
    const valores = new Map(); for (const k of cols) { const v = celdas.get(f + ',' + k.c); if (typeof v === 'number' && Number.isFinite(v)) valores.set(k.clave, v) }
    filas.set(region + '|' + producto, { unidad, valores });
  }
  return { cols, filas };
}

// ---------- Armado ----------
export function armar(libro, mapa, hoy) {
  const porNombre = n => libro.find(h => norm(h.nombre) === norm(n));
  const hn = porNombre('Nacional'), hg = porNombre('GBA');
  if (!hn) throw new Error('El .xls no tiene la hoja "Nacional"'); if (!hg) throw new Error('El .xls no tiene la hoja "GBA"');
  const nac = leerHoja(hn, { primeraCol: 3, regionCol: true }), gba = leerHoja(hg, { primeraCol: 2, regionCol: false });
  const clavesNac = new Set(nac.cols.map(k => k.clave)), ultima = Math.max(...gba.cols.map(k => k.clave).filter(k => clavesNac.has(k)));
  const meses = [...clavesNac].filter(k => k < ultima).sort((a, b) => a - b), previa = meses.at(-1);
  const items = [];
  const buscar = (hoja, region, [producto, unidad], ingrediente, nombreHoja) => {
    const f = hoja.filas.get(region + '|' + norm(producto));
    if (!f) throw new Error(`Falta el producto "${producto}" en la hoja ${nombreHoja} de INDEC (se usa para "${ingrediente}")`);
    if (f.unidad !== norm(unidad)) throw new Error(`INDEC cambió la unidad de "${producto}" (${nombreHoja}): ahora "${f.unidad}" y se esperaba "${norm(unidad)}"`);
    const v = f.valores.get(ultima), p = f.valores.get(previa);
    if (!(v > 0)) throw new Error(`"${producto}" (${nombreHoja}, ${region}) no tiene precio en el último mes (${ultima})`);
    if (p > 0 && (v / p > 3 || v / p < 1 / 3)) throw new Error(`"${producto}" (${nombreHoja}, ${region}) cambió más de 3 veces contra el mes anterior (${p} → ${v}): se revisa a mano`);
    return v;
  };
  for (const m of mapa.items.filter(x => x.gba)) {
    const o = { n: m.n, b: m.b, i: m.gba[0], p: {} };
    o.p.GBA = redondeo(buscar(gba, 'GBA', m.gba, m.n, 'GBA') / m.envase);
    if (m.nac) for (const r of REGIONES) {
      const v = buscar(nac, r, m.nac, m.n, 'Nacional');
      if (r === 'GBA' && Math.abs(v - buscar(gba, 'GBA', m.gba, m.n, 'GBA')) > 0.01) throw new Error(`"${m.nac[0]}" no coincide entre las hojas GBA y Nacional`);
      o.p[r] = redondeo(v / m.envase);
    }
    if (m.aprox) o.a = true;
    if (m.densidad) o.d = m.densidad;
    items.push(o);
  }
  const mes = String(Math.floor(ultima / 100)) + '-' + String(ultima % 100).padStart(2, '0');
  return {
    version: 1, revisado: hoy, mes,
    fuente: {
      nombre: 'INDEC · Precios promedio de una selección de alimentos, bebidas y otros artículos de la canasta del IPC, según regiones',
      informe: INFORME, url: DESCARGA,
      atribucion: 'Fuente: INDEC, Dirección Nacional de Estadísticas de Precios, Dirección de Índices de Precios de Consumo.',
      nota: 'Son precios promedio para un conjunto de bienes de la canasta. Comparar regiones puede no ser válido porque los productos no tienen especificaciones armonizadas. Son aproximados: no son los precios de tu comercio.',
    },
    regiones: REGIONES, items,
  };
}

// ---------- Validación (sin red) ----------
export async function catalogoNutricion() {
  return new Set(JSON.parse(await readFile(ruta('datos/nutricion.json'), 'utf8')).items.map(i => i.n));
}
export const CATEGORIAS_PRECIO = ['frutas', 'verduras', 'carnes', 'pescados', 'lácteos', 'huevos', 'almacén', 'panadería', 'legumbres', 'cereales'];
export function validar(d, { catalogo, mapa = null, hoy = new Date().toISOString().slice(0, 10) }) {
  const e = [], url = u => typeof u === 'string' && /^https:\/\/[^\s]+$/.test(u) && u.length < 300, txt = (s, max) => typeof s === 'string' && s.trim() && s.length <= max;
  if (!d || typeof d !== 'object') return ['No es un objeto'];
  if (d.version !== 1) e.push('version debe ser 1');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(d.mes || '')) e.push('mes con formato AAAA-MM'); else if (d.mes > hoy.slice(0, 7)) e.push('mes en el futuro: ' + d.mes);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.revisado || '')) e.push('revisado con formato AAAA-MM-DD');
  const f = d.fuente || {};
  if (!txt(f.nombre, 300) || !txt(f.atribucion, 400) || !txt(f.nota, 600)) e.push('fuente sin nombre, atribución o nota');
  if (!url(f.informe) || !url(f.url)) e.push('fuente sin enlaces https al informe y al archivo');
  if (!Array.isArray(d.regiones) || !d.regiones.includes('GBA') || d.regiones.some(r => !REGIONES.includes(r))) e.push('regiones inválidas (GBA es obligatoria)');
  if (!Array.isArray(d.items) || !d.items.length || d.items.length > 500) return [...e, 'items vacío o demasiado grande'];
  const vistos = new Set();
  for (const it of d.items) {
    const n = it && it.n; if (typeof n !== 'string') { e.push('ítem sin nombre'); continue }
    if (vistos.has(n)) e.push('repetido: ' + n); vistos.add(n);
    if (!catalogo.has(n)) e.push(`"${n}" no está en el catálogo de nutrición`);
    if (!['kg', 'l', 'unidad'].includes(it.b)) e.push(`"${n}": unidad base inválida`);
    if (it.k !== undefined && !CATEGORIAS_PRECIO.includes(it.k)) e.push(`"${n}": categoría inválida`);
    const pg = it.p && typeof it.p === 'object' && it.p.GBA > 0, sg = it.s && typeof it.s === 'object' && it.s.GBA > 0;
    if (!pg && !sg) e.push(`"${n}": falta el precio de GBA (INDEC o SEPA)`);
    if (it.p !== undefined && (!it.p || typeof it.p !== 'object')) e.push(`"${n}": p inválido`);
    for (const [r, v] of Object.entries(it.p || {})) if (!REGIONES.includes(r) || !d.regiones.includes(r) || !Number.isFinite(v) || !(v > 0) || v >= 1e7) e.push(`"${n}": precio inválido en ${r}`);
    for (const [r, v] of Object.entries(it.s || {})) {
      const rr = it.r && it.r[r], cc = it.c && it.c[r];
      if (!REGIONES.includes(r) || !d.regiones.includes(r) || !Number.isFinite(v) || !(v > 0) || v >= 1e7) { e.push(`"${n}": precio SEPA inválido en ${r}`); continue }
      if (!Array.isArray(rr) || rr.length !== 2 || !rr.every(x => Number.isFinite(x) && x > 0 && x < 1e7) || rr[0] > v + 0.5 || rr[1] < v - 0.5) e.push(`"${n}": percentiles inválidos en ${r}`);
      if (!Array.isArray(cc) || cc.length !== 2 || !(cc[0] >= SEPA_MIN_OBS) || !(cc[1] >= SEPA_MIN_COMERCIOS)) e.push(`"${n}": SEPA en ${r} con menos de ${SEPA_MIN_OBS} observaciones o ${SEPA_MIN_COMERCIOS} comercios`);
      if (it.p && it.p[r] > 0 && (v / it.p[r] > 2 || v / it.p[r] < 0.5)) e.push(`"${n}": SEPA en ${r} fuera de 0,5 a 2 veces INDEC`);
    }
  }
  // Precio por cadena (opcional): un archivo sin este campo sigue siendo válido.
  if (d.cadenasIndice !== undefined) {
    const ids = new Set(cadenasConocidas().map(c => c.id));
    if (!d.cadenasIndice || typeof d.cadenasIndice !== 'object' || Array.isArray(d.cadenasIndice)) e.push('cadenasIndice debe ser un objeto');
    else for (const [r, m] of Object.entries(d.cadenasIndice)) {
      if (!REGIONES.includes(r) || !d.regiones.includes(r)) { e.push(`cadenasIndice: región inválida (${r})`); continue }
      if (!m || typeof m !== 'object' || Array.isArray(m) || !Object.keys(m).length) { e.push(`cadenasIndice: ${r} sin cadenas`); continue }
      for (const [cad, x] of Object.entries(m)) {
        if (!ids.has(cad)) { e.push(`cadenasIndice: ${r} tiene una cadena desconocida (${cad})`); continue }
        if (!Array.isArray(x) || x.length !== 2 || !x.every(Number.isFinite) || !(x[0] >= 0.5 && x[0] <= 2) || !(x[1] >= CADENA_MIN_EAN_REGION)) e.push(`cadenasIndice: ${r} · ${cad} tiene que ser [índice entre 0,5 y 2, productos comparados (${CADENA_MIN_EAN_REGION} o más)]`);
      }
    }
  }
  if (d.cadenas !== undefined) {
    const ids = new Set(cadenasConocidas().map(c => c.id)), porN = new Map(d.items.map(i => [i.n, i]));
    if (!d.cadenas || typeof d.cadenas !== 'object' || Array.isArray(d.cadenas)) e.push('cadenas debe ser un objeto');
    else for (const [n, porCad] of Object.entries(d.cadenas)) {
      const it = porN.get(n);
      if (!it) { e.push(`cadenas: "${n}" no es un ingrediente del archivo`); continue }
      if (!porCad || typeof porCad !== 'object' || Array.isArray(porCad) || !Object.keys(porCad).length) { e.push(`cadenas: "${n}" sin cadenas`); continue }
      for (const [cad, regs] of Object.entries(porCad)) {
        if (!ids.has(cad)) { e.push(`cadenas: "${n}" tiene una cadena desconocida (${cad})`); continue }
        if (!regs || typeof regs !== 'object' || Array.isArray(regs) || !Object.keys(regs).length) { e.push(`cadenas: "${n}" · ${cad} sin regiones`); continue }
        for (const [r, x] of Object.entries(regs)) {
          if (!REGIONES.includes(r) || !d.regiones.includes(r)) { e.push(`cadenas: "${n}" · ${cad} tiene una región inválida (${r})`); continue }
          if (!Array.isArray(x) || x.length !== 3 || !x.every(Number.isFinite) || !(x[0] > 0) || x[0] >= 1e7) { e.push(`cadenas: "${n}" · ${cad} · ${r} tiene que ser [precio, observaciones, sucursales]`); continue }
          if (!(x[1] >= CADENA_MIN_OBS) || !(x[2] >= CADENA_MIN_SUCURSALES)) e.push(`cadenas: "${n}" · ${cad} · ${r} con menos de ${CADENA_MIN_OBS} observaciones o ${CADENA_MIN_SUCURSALES} sucursales`);
          const ref = (it.s && it.s[r]) || (it.p && it.p[r]);
          if (ref > 0 && (x[0] / ref > 2.5 || x[0] / ref < 0.4)) e.push(`cadenas: "${n}" · ${cad} · ${r} fuera de 0,4 a 2,5 veces el precio de la región`);
        }
      }
    }
  }
  if (d.items.some(i => i.s)) {
    const s = d.sepa || {};
    if (!txt(s.nombre, 300) || !txt(s.atribucion, 400) || !txt(s.nota, 600) || s.licencia !== 'CC BY 4.0') e.push('sepa sin nombre, atribución, nota o licencia CC BY 4.0');
    if (!url(s.dataset) || !url(s.licenciaUrl)) e.push('sepa sin enlaces https al dataset y a la licencia');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.fecha || '') || s.fecha > hoy) e.push('sepa.fecha inválida o en el futuro');
  }
  if (mapa) {
    for (const m of mapa.items) {
      const it = d.items.find(x => x.n === m.n);
      if (m.gba && !it) e.push(`Falta "${m.n}" (está en precios-mapa.json)`);
      else if (m.gba && m.nac && it && REGIONES.some(r => !(it.p && it.p[r] > 0))) e.push(`"${m.n}": faltan regiones`);
    }
    const cb = coberturaAmbito(d, mapa);
    if (cb.total.total && cb.total.con / cb.total.total < 0.6) e.push(`cobertura demasiado baja: ${cb.total.con} de ${cb.total.total} ingredientes del catálogo (piso 60 %)`);
  }
  return e;
}
export function validarMapa(mapa, catalogo) {
  const e = [], vistos = new Set();
  if (!mapa || !Array.isArray(mapa.items) || !mapa.items.length) return ['precios-mapa.json sin ítems'];
  for (const m of mapa.items) {
    if (!catalogo.has(m.n)) e.push(`mapa: "${m.n}" no está en el catálogo de nutrición`);
    if (vistos.has(m.n)) e.push(`mapa: repetido ${m.n}`); vistos.add(m.n);
    if (!['kg', 'l', 'unidad'].includes(m.b)) e.push(`mapa: "${m.n}" unidad base inválida`);
    if (!CATEGORIAS_PRECIO.includes(m.cat)) e.push(`mapa: "${m.n}" sin categoría de precios (${CATEGORIAS_PRECIO.join(', ')})`);
    if (!m.gba && !m.sepa) e.push(`mapa: "${m.n}" sin INDEC ni SEPA`);
    if (m.gba && (!(m.envase > 0) || !Array.isArray(m.gba) || m.gba.length !== 2 || (m.nac && m.nac.length !== 2))) e.push(`mapa: "${m.n}" mal armado (INDEC)`);
    if (m.sepa) {
      const s = m.sepa, pal = a => Array.isArray(a) && a.every(w => typeof w === 'string' && /^[a-z0-9 ]{2,40}\*?$/.test(w) && w === w.trim());
      if (!pal(s.q) || (!s.q.length && !(s.ean && s.ean.length))) e.push(`mapa: "${m.n}" sepa.q inválido`);
      if (s.x !== undefined && !pal(s.x)) e.push(`mapa: "${m.n}" sepa.x inválido`);
      if (s.marca !== undefined && !pal(s.marca)) e.push(`mapa: "${m.n}" sepa.marca inválida`);
      if (s.ean !== undefined && !(Array.isArray(s.ean) && s.ean.every(w => /^\d{3,20}$/.test(w)))) e.push(`mapa: "${m.n}" sepa.ean inválido`);
      if (s.t !== undefined && !(Array.isArray(s.t) && s.t.length === 2 && s.t[0] > 0 && s.t[1] > s.t[0])) e.push(`mapa: "${m.n}" sepa.t inválido`);
      const xs = new Set((s.x || []).map(w => w.replace('*', '')));
      if ((s.q || []).some(f => f.split(' ').some(w => xs.has(w.replace('*', ''))))) e.push(`mapa: "${m.n}" tiene una palabra a la vez en q y en x`);
    }
  }
  return e;
}

// ---------- SEPA (Precios Claros – Base SEPA) ----------
// El archivo no es de confianza: no se extrae nada a disco (el nombre de una entrada nunca se usa como ruta), solo se leen bytes.
const SEPA_PAQUETE = 'https://datos.produccion.gob.ar/api/3/action/package_show?id=sepa-precios';
const SEPA_DATASET = 'https://datos.produccion.gob.ar/dataset/sepa-precios';
const SEPA_LICENCIA = 'https://creativecommons.org/licenses/by/4.0/deed.es';
const SEPA_MAX_ZIP = 600 * 1024 * 1024;
const SEPA_MAX_CSV = 3 * 1024 * 1024 * 1024;
const SEPA_MAX_OBS = 200000;
export const SEPA_MIN_OBS = 10, SEPA_MIN_COMERCIOS = 3, MAX_BYTES_JSON = 90000;
// Precio por cadena (Ronda 8, Etapa 72): por región, una cadena entra con al menos 10 observaciones en 3 sucursales o más.
export const CADENA_MIN_OBS = 10, CADENA_MIN_SUCURSALES = 3;
// v22.15.0: el precio de cada cadena se calcula comparando los MISMOS productos (mismo código de barras) con las demás empresas. Hacen falta
// 3 productos iguales para un ingrediente, y 20 en toda la región para el índice general de la cadena (el que muestra el armado).
export const CADENA_MIN_EAN = 3, CADENA_MIN_EAN_REGION = 20;
// Sin productos iguales para comparar (verdura suelta, carne por kilo), la mediana de la cadena solo se publica si no se aparta más de 1,5 veces.
export const CADENA_TOPE_SIN_EAN = 1.5;
const MASA = { kg: 1, kgm: 1, kgr: 1, 'kg.': 1, kgs: 1, g: 0.001, gr: 0.001, grm: 0.001, 'gr.': 0.001, grs: 0.001, gs: 0.001 };
const VOLUMEN = { l: 1, lt: 1, ltr: 1, 'lt.': 1, lts: 1, 'l.': 1, ml: 0.001, 'ml.': 0.001, cm3: 0.001, cc: 0.001, 'cc.': 0.001 };
const CUENTA = new Set(['uni', 'ud', 'un', 'un.', 'uni.', 'unidad', 'ea', 'u', 'unid', 'unid.', 'ud.', 'cu']);
const PROVINCIA_REGION = {
  'AR-E': 'Pampeana', 'AR-L': 'Pampeana', 'AR-S': 'Pampeana', 'AR-X': 'Pampeana',
  'AR-H': 'Noreste', 'AR-N': 'Noreste', 'AR-P': 'Noreste', 'AR-W': 'Noreste',
  'AR-A': 'Noroeste', 'AR-F': 'Noroeste', 'AR-G': 'Noroeste', 'AR-K': 'Noroeste', 'AR-T': 'Noroeste', 'AR-Y': 'Noroeste',
  'AR-D': 'Cuyo', 'AR-J': 'Cuyo', 'AR-M': 'Cuyo',
  'AR-Q': 'Patagonia', 'AR-R': 'Patagonia', 'AR-U': 'Patagonia', 'AR-V': 'Patagonia', 'AR-Z': 'Patagonia',
};
const sinTildes = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const palabras = s => sinTildes(s).split(/[^a-z0-9]+/).filter(Boolean);
const numero = s => { const v = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(v) ? v : null };
const cerca = (a, b, t = 0.03) => a > 0 && b > 0 && Math.abs(a - b) / Math.max(a, b) <= t;
// GBA = CABA + Buenos Aires con código postal 1600 a 1899 (aproxima los partidos de INDEC); el resto de Buenos Aires es Pampeana.
export function regionDe(provincia, codigoPostal) {
  let p = String(provincia || '').trim();
  if (p === 'Buenos Aires') p = 'AR-B';
  if (p === 'AR-C') return 'GBA';
  if (p === 'AR-B') { const m = /(\d{4})/.exec(String(codigoPostal || '')); const n = m ? Number(m[1]) : 0; return n >= 1600 && n <= 1899 ? 'GBA' : 'Pampeana' }
  return PROVINCIA_REGION[p] || null;
}
export function compilarReglas(mapa) {
  const global = (mapa.sepaExcluir || []).map(sinTildes);
  const reglas = [], indice = new Map();
  for (const m of mapa.items) {
    if (!m.sepa) continue;
    const s = m.sepa, q = (s.q || []).map(f => palabras(f.replace(/\*/g, 'ZZSTAR')).map(w => w.replace(/zzstar/g, '*')));
    const propias = new Set(q.flat().map(w => w.replace('*', '')));
    const x = [...(s.x || []).map(sinTildes), ...global.filter(w => { const b = w.replace('*', ''); return ![...propias].some(o => o.startsWith(b) || b.startsWith(o)) })];
    const r = { n: m.n, b: m.b, q, ini: !!s.ini, t: s.t || null, u: s.u || null, marca: (s.marca || []).map(sinTildes), ean: new Set((s.ean || []).map(String)), a: !!s.a,
      xPref: x.filter(w => w.endsWith('*')).map(w => w.slice(0, -1)), xExac: new Set(x.filter(w => !w.endsWith('*'))) };
    reglas.push(r);
    const claves = new Set(q.map(f => f.reduce((a, b) => (b.length > a.length ? b : a), '').replace('*', '')).filter(Boolean));
    for (const k of claves) { if (!indice.has(k)) indice.set(k, []); indice.get(k).push(r) }
  }
  return { reglas, indice };
}
function coincide(r, t) {
  if (t.some(w => r.xExac.has(w) || r.xPref.some(p => w.startsWith(p)))) return false;
  const igual = (w, x) => (w.endsWith('*') ? x.startsWith(w.slice(0, -1)) : x === w);
  return r.q.some(f => (r.ini ? f.length <= t.length && f.every((w, i) => igual(w, t[i])) : f.every(w => t.some(x => igual(w, x)))));
}
// Tamaño del envase en la unidad base (kg, l o unidad) o null.
function tamano(b, c) {
  const up = c[7].trim().toLowerCase(), ur = c[12].trim().toLowerCase(), cp = numero(c[6]), cr = numero(c[11]);
  if (b === 'unidad') return CUENTA.has(up) && cp > 0 ? cp : null;
  const T = b === 'kg' ? MASA : VOLUMEN;
  if (T[up] && cp > 0) return cp * T[up];
  if (T[ur] && cr > 0) return cr * T[ur];
  return null;
}
// Precio por unidad base o null. Solo se acepta si precio de lista ÷ tamaño coincide con el precio de referencia (±3 %).
export function precioBase(b, c) {
  const pl = numero(c[9]), pr = numero(c[10]);
  if (!(pl > 0)) return null;
  const up = c[7].trim().toLowerCase(), ur = c[12].trim().toLowerCase(), cp = numero(c[6]), cr = numero(c[11]);
  if (b === 'unidad') {
    if (!(CUENTA.has(up) && cp > 0)) return null;
    const v = pl / cp;
    if (CUENTA.has(ur) && cr === 1 && pr > 0 && !cerca(pr, v, 0.05)) return null;
    return v;
  }
  const T = b === 'kg' ? MASA : VOLUMEN;
  const s1 = T[up] && cp > 0 ? cp * T[up] : null, s2 = T[ur] && cr > 0 ? cr * T[ur] : null;
  const A = s1 ? pl / s1 : null, B = s2 ? pl / s2 : null;
  if (pr > 0 && ((A && cerca(pr, A)) || (B && cerca(pr, B)))) return pr;
  if (A && B && cerca(A, B)) return A;
  if (A && !T[ur]) return A;
  return null;
}
// ----- ZIP (solo lectura de bytes; sin dependencias) -----
// Lee ZIP común y ZIP64 (Etapa 45, R6-P-01): cuando un campo de 32 bits vale 0xFFFFFFFF (o la cantidad 0xFFFF) el valor real está en el
// registro "ZIP64 end of central directory" o en el campo extra 0x0001 de la entrada.
const u64 = (b, o) => { const v = b.readBigUInt64LE(o); if (v > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('ZIP con un tamaño fuera de rango'); return Number(v) };
export function entradasZip(leer, tam, maxEntradas = 1000) {
  const n = Math.min(tam, 70000);
  if (n < 22) throw new Error('ZIP demasiado chico');
  const t = leer(tam - n, n), e = t.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (e < 0) throw new Error('ZIP sin directorio central');
  let cant = t.readUInt16LE(e + 10), cdTam = t.readUInt32LE(e + 12), cdOff = t.readUInt32LE(e + 16);
  if (cant === 0xffff || cdOff === 0xffffffff || cdTam === 0xffffffff) {
    // Localizador ZIP64 (20 bytes antes del fin de directorio) → registro ZIP64 con los valores de 64 bits.
    const abs = tam - n + e;
    if (abs < 20) throw new Error('ZIP64 sin localizador');
    const loc = leer(abs - 20, 20);
    if (loc.readUInt32LE(0) !== 0x07064b50) throw new Error('ZIP64 sin localizador');
    const off64 = u64(loc, 8);
    if (off64 + 56 > tam) throw new Error('ZIP64 con el registro fuera del archivo');
    const r = leer(off64, 56);
    if (r.readUInt32LE(0) !== 0x06064b50) throw new Error('ZIP64 con el registro dañado');
    cant = u64(r, 32); cdTam = u64(r, 40); cdOff = u64(r, 48);
  }
  if (cant > maxEntradas || cdTam > 64 * 1024 * 1024 || cdOff + cdTam > tam) throw new Error('Directorio ZIP inválido');
  const cd = leer(cdOff, cdTam), out = [];
  let p = 0;
  for (let i = 0; i < cant; i++) {
    if (p + 46 > cd.length || cd.readUInt32LE(p) !== 0x02014b50) throw new Error('Directorio ZIP dañado');
    const metodo = cd.readUInt16LE(p + 10); let csize = cd.readUInt32LE(p + 20), usize = cd.readUInt32LE(p + 24), off = cd.readUInt32LE(p + 42);
    const nl = cd.readUInt16LE(p + 28), el = cd.readUInt16LE(p + 30), cl = cd.readUInt16LE(p + 32), disco = cd.readUInt16LE(p + 34);
    const nombre = cd.toString('utf8', p + 46, p + 46 + nl);
    if (usize === 0xffffffff || csize === 0xffffffff || off === 0xffffffff) {
      // Campo extra 0x0001: trae, en este orden y solo los que valen 0xFFFFFFFF, tamaño original, tamaño comprimido y posición.
      const ex = cd.subarray(p + 46 + nl, p + 46 + nl + el);
      let q = 0, z = null;
      while (q + 4 <= ex.length) { const id = ex.readUInt16LE(q), len = ex.readUInt16LE(q + 2); if (id === 1) { z = ex.subarray(q + 4, q + 4 + len); break } q += 4 + len }
      if (!z) throw new Error('ZIP64 sin el campo extra de tamaños');
      let k = 0; const sig = () => { if (k + 8 > z.length) throw new Error('ZIP64 con el campo extra incompleto'); const v = u64(z, k); k += 8; return v };
      if (usize === 0xffffffff) usize = sig();
      if (csize === 0xffffffff) csize = sig();
      if (off === 0xffffffff) off = sig();
    }
    p += 46 + nl + el + cl;
    if (disco > 0 && disco !== 0xffff) throw new Error('ZIP en varios discos no soportado');
    out.push({ nombre, metodo, csize, usize, off });
  }
  return out;
}
// Entradas con datos (sin carpetas) con la posición real de los bytes comprimidos.
function directorioZip(leer, tam, maxEntradas = 1000) {
  const out = [];
  for (const e of entradasZip(leer, tam, maxEntradas)) {
    if (!e.csize) continue;
    if (e.metodo !== 0 && e.metodo !== 8) throw new Error('Método de compresión no soportado: ' + e.metodo);
    if (e.off + 30 > tam) throw new Error('Entrada ZIP fuera del archivo');
    const h = leer(e.off, 30);
    if (h.readUInt32LE(0) !== 0x04034b50) throw new Error('Entrada ZIP dañada');
    const datos = e.off + 30 + h.readUInt16LE(26) + h.readUInt16LE(28);
    if (datos + e.csize > tam) throw new Error('Entrada ZIP fuera del archivo');
    out.push({ nombre: e.nombre, metodo: e.metodo, csize: e.csize, usize: e.usize, datos });
  }
  return out;
}
function flujoEntrada(archivo, base, e, maxBytes = SEPA_MAX_CSV) {
  const crudo = createReadStream(archivo, { start: base + e.datos, end: base + e.datos + e.csize - 1 });
  const salida = e.metodo === 8 ? crudo.pipe(createInflateRaw()) : crudo;
  let total = 0;
  salida.on('data', d => { total += d.length; if (total > maxBytes) salida.destroy(new Error('Un CSV pasa del tope de tamaño')) });
  crudo.on('error', er => salida.destroy(er));
  return salida;
}
const BOM = /^﻿/;
async function* lineasCsv(flujo) {
  const rl = createInterface({ input: flujo, crlfDelay: Infinity });
  let primera = true;
  for await (const l of rl) { if (primera) { primera = false; continue } yield l.replace(BOM, '') }
}
function estadistica(v) {
  v.sort((a, b) => a - b);
  const q = f => { const i = (v.length - 1) * f, lo = Math.floor(i), hi = Math.ceil(i); return v[lo] + (v[hi] - v[lo]) * (i - lo) };
  return { med: q(0.5), p25: q(0.25), p75: q(0.75) };
}
const mediana = v => estadistica(v.slice()).med;
// v22.15.0: precio de la región con cada empresa pesando lo mismo (el id_comercio de SEPA: Disco, Jumbo y Vea son una sola, Cencosud).
// Antes era la mediana de todas las observaciones, y la empresa con más sucursales (Día, 429 en GBA) definía el precio de la zona.
// Hace falta que 3 empresas tengan 3 observaciones o más; si no, queda la mediana de todas.
export function medianaPorEmpresa(porCom, min, max) {
  const meds = [];
  for (const v of porCom.values()) { const w = v.filter(x => x >= min && x <= max); if (w.length >= 3) meds.push(mediana(w)) }
  return meds.length >= 3 ? mediana(meds) : null;
}
// v22.15.0: el índice de cada cadena para un ingrediente, con los productos que vende igual que otras empresas: para cada código de barras,
// el precio de referencia es la mediana entre empresas (cada una con su mediana) y la cadena se compara contra eso. El índice es la mediana
// de esas comparaciones. Devuelve Map(cadena → { indice, eans, razones }).
export function indicesPorEan(porEan) {
  const razones = new Map();
  for (const x of porEan.values()) {
    const meds = [...x.porCom.values()].filter(v => v.length).map(mediana);
    if (meds.length < 2) continue;
    const ref = mediana(meds);
    if (!(ref > 0)) continue;
    for (const [cad, v] of x.porCad) if (v.length) { let a = razones.get(cad); if (!a) razones.set(cad, a = []); a.push(mediana(v) / ref) }
  }
  const out = new Map();
  for (const [cad, r] of razones) if (r.length >= CADENA_MIN_EAN) out.set(cad, { indice: mediana(r), eans: r.length, razones: r });
  return out;
}
function sumarEan(mapa, n, reg, ean, com, cadena, valor) {
  let porReg = mapa.get(n); if (!porReg) mapa.set(n, porReg = new Map());
  let porEan = porReg.get(reg); if (!porEan) porReg.set(reg, porEan = new Map());
  let x = porEan.get(ean); if (!x) porEan.set(ean, x = { porCom: new Map(), porCad: new Map() });
  let a = x.porCom.get(com); if (!a) x.porCom.set(com, a = []);
  if (a.length < 40) a.push(valor);
  if (cadena) { let b = x.porCad.get(cadena); if (!b) x.porCad.set(cadena, b = []); if (b.length < 40) b.push(valor) }
}
// ---------- Cadenas (Ronda 8, Etapa 72) ----------
// datos/cadenas.json traduce las banderas de SEPA (o de Precios Claros) a los nombres de los súper del armado.
export function leerCadenas(texto) {
  const d = JSON.parse(texto);
  if (!d || d.version !== 1 || !Array.isArray(d.cadenas) || !d.cadenas.length) throw new Error('datos/cadenas.json no tiene la forma esperada');
  const ids = new Set();
  for (const c of d.cadenas) {
    if (!c || !/^[a-z0-9-]{1,30}$/.test(c.id || '') || ids.has(c.id) || typeof c.nombre !== 'string' || !c.nombre.trim() || !Array.isArray(c.banderas) || !c.banderas.length || c.banderas.some(b => typeof b !== 'string' || !b.trim() || b !== sinTildes(b).toLowerCase())) throw new Error('datos/cadenas.json: cadena inválida ' + JSON.stringify(c && c.id));
    ids.add(c.id);
  }
  return d.cadenas;
}
let CADENAS_CACHE = null;
export function cadenasConocidas() {
  if (!CADENAS_CACHE) CADENAS_CACHE = leerCadenas(readFileSync(fileURLToPath(new URL('datos/cadenas.json', RAIZ)), 'utf8'));
  return CADENAS_CACHE;
}
// El id de la cadena a la que corresponde el nombre de una bandera ("COTO CICSA" → "coto"), o null. Las frases se buscan como palabras enteras.
export function cadenaDeBandera(nombre, cadenas = cadenasConocidas()) {
  const t = ' ' + sinTildes(String(nombre || '')).toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim() + ' ';
  if (t.trim() === '') return null;
  let mejor = null, largo = 0;
  for (const c of cadenas) for (const b of c.banderas) if (t.includes(' ' + b + ' ') && b.length > largo) { mejor = c.id; largo = b.length }
  return mejor;
}
// Junta lo observado de una cadena en una región: { med, n, suc } o null si no llega a 10 observaciones en 3 sucursales.
function resumenCadena(a, medRegion) {
  const v = a.v.filter(x => x >= medRegion / 3 && x <= medRegion * 3);
  if (v.length < CADENA_MIN_OBS || a.suc.size < CADENA_MIN_SUCURSALES) return null;
  return { med: estadistica(v.slice()).med, n: a.vistos, suc: a.suc.size };
}
function sumarCadena(mapa, n, reg, cadena, valor, sucursal) {
  let porReg = mapa.get(n); if (!porReg) mapa.set(n, porReg = new Map());
  let porCad = porReg.get(reg); if (!porCad) porReg.set(reg, porCad = new Map());
  let a = porCad.get(cadena); if (!a) porCad.set(cadena, a = { v: [], vistos: 0, suc: new Set() });
  a.vistos++; a.suc.add(sucursal);
  if (a.v.length < 20000) a.v.push(valor);
}
// De lo acumulado por ingrediente, región y cadena a Map(ingrediente → Map(cadena → Map(región → {med, n, suc}))), con el piso de observaciones y sucursales.
function cadenasDeAcumulado(acum, medRegionDe, indicesDe = () => null) {
  const out = new Map();
  for (const [n, porReg] of acum) for (const [reg, porCad] of porReg) {
    const medReg = medRegionDe(n, reg); if (!(medReg > 0)) continue;
    const ind = indicesDe(n, reg);
    for (const [cad, a] of porCad) {
      const r = resumenCadena(a, medReg); if (!r) continue;
      // v22.15.0: con 3 productos iguales o más, la cadena lleva su índice (componer() lo aplica al precio de la región).
      const i = ind && ind.get(cad);
      if (i) { r.indice = i.indice; r.eans = i.eans }
      let m = out.get(n); if (!m) out.set(n, m = new Map());
      let mc = m.get(cad); if (!mc) m.set(cad, mc = new Map());
      mc.set(reg, r);
    }
  }
  return out;
}
// Lee el ZIP de SEPA (zip de zips) y devuelve { fecha, items: Map(nombre → Map(región → {med, p25, p75, n, com})), cuentas }.
export async function leerSepa(archivo, mapa) {
  const fd = openSync(archivo, 'r'), tam = fstatSync(fd).size;
  const leer = (o, l) => { const b = Buffer.alloc(l); readSync(fd, b, 0, l, o); return b };
  let externo, fecha = null;
  try {
    if (tam > SEPA_MAX_ZIP || tam < 100) throw new Error('El ZIP de SEPA tiene un tamaño inesperado: ' + tam);
    if (leer(0, 2).toString('latin1') !== 'PK') throw new Error('El archivo de SEPA no es un ZIP');
    const dirs = [];
    for (const e of entradasZip(leer, tam, 100000)) { const m = /^(\d{4}-\d{2}-\d{2})\//.exec(e.nombre); if (m) dirs.push(m[1]) }
    fecha = dirs[0] || null;
    externo = directorioZip(leer, tam, 100000).filter(e => /\.zip$/i.test(e.nombre));
    if (!externo.length) throw new Error('El ZIP de SEPA no trae ZIP por comercio');
    if (externo.length > 200) throw new Error('El ZIP de SEPA trae demasiados comercios');
    const { reglas, indice } = compilarReglas(mapa);
    const acum = new Map(reglas.map(r => [r.n, new Map()]));
    const acumCad = new Map(); // ingrediente → región → cadena → observaciones (Etapa 72)
    const acumEan = new Map(); // ingrediente → región → código de barras → { porCom, porCad } (v22.15.0)
    const cuentas = { filas: 0, validas: 0, sinCampos: 0, sinPrecio: 0, tamano: 0, sinRegion: 0, comercios: 0, sucursales: 0, zips: 0, pocos: [] };
    for (const ez of externo) {
      const dir = directorioZip((o, l) => leer(ez.datos + o, l), ez.csize);
      const csv = nom => dir.find(d => d.nombre === nom);
      const suc = csv('sucursales.csv'), prod = csv('productos.csv');
      if (!suc || !prod) continue;
      cuentas.zips++; cuentas.comercios++;
      // La bandera de cada sucursal: comercio.csv trae el nombre de cada bandera (id_comercio|id_bandera|…|comercio_bandera_nombre|…).
      const banderas = new Map(), com = csv('comercio.csv');
      if (com) for await (const l of lineasCsv(flujoEntrada(archivo, ez.datos, com))) {
        const c = l.split('|');
        if (c.length >= 5 && /^\d/.test(c[0])) banderas.set(c[0].trim() + '|' + c[1].trim(), c[4].trim());
      }
      const regionDeSuc = new Map();
      for await (const l of lineasCsv(flujoEntrada(archivo, ez.datos, suc))) {
        const c = l.split('|');
        if (c.length < 14 || !/^\d/.test(c[0])) continue;
        regionDeSuc.set(c[0].trim() + '|' + c[1].trim() + '|' + c[2].trim(), regionDe(c[13], c[11]));
      }
      cuentas.sucursales += regionDeSuc.size;
      for await (const l of lineasCsv(flujoEntrada(archivo, ez.datos, prod))) {
        cuentas.filas++;
        const c = l.split('|');
        if (c.length !== 17) { cuentas.sinCampos++; continue }
        const t = palabras(c[5]);
        let hit = null;
        for (const w of t) { const a = indice.get(w); if (a) { hit = hit || new Set(); for (const r of a) hit.add(r) } }
        if (!hit) continue;
        for (const r of hit) {
          if (!coincide(r, t)) continue;
          if (r.marca.length && !r.marca.includes(sinTildes(c[8]).trim())) continue;
          if (r.ean.size && !r.ean.has(c[3].trim())) continue;
          if (r.t) { const s = tamano(r.u || r.b, c); if (s === null || s < r.t[0] || s > r.t[1]) { cuentas.tamano++; continue } }
          const p = precioBase(r.u || r.b, c);
          if (p === null || !(p > 0)) { cuentas.sinPrecio++; continue }
          const reg = regionDeSuc.get(c[0].trim() + '|' + c[1].trim() + '|' + c[2].trim());
          if (!reg) { cuentas.sinRegion++; continue }
          const m = acum.get(r.n);
          let a = m.get(reg); if (!a) m.set(reg, a = { v: [], vistos: 0, sem: 12345, com: new Set(), porCom: new Map() });
          a.com.add(c[0].trim() + '|' + c[1].trim()); a.vistos++; cuentas.validas++;
          const cadena = cadenaDeBandera(banderas.get(c[0].trim() + '|' + c[1].trim()));
          if (cadena) sumarCadena(acumCad, r.n, reg, cadena, p, c[0].trim() + '|' + c[1].trim() + '|' + c[2].trim());
          // v22.15.0: lo de cada empresa (id_comercio) y, si el producto tiene código de barras, lo de cada código.
          { let pc = a.porCom.get(c[0].trim()); if (!pc) a.porCom.set(c[0].trim(), pc = []); if (pc.length < 5000) pc.push(p) }
          const ean = c[3].trim();
          if (c[4].trim() === '1' && /^\d{8,14}$/.test(ean)) sumarEan(acumEan, r.n, reg, ean, c[0].trim(), cadena, p);
          if (a.v.length < SEPA_MAX_OBS) a.v.push(p);
          else { a.sem = (a.sem * 1103515245 + 12345) & 0x7fffffff; const j = a.sem % a.vistos; if (j < SEPA_MAX_OBS) a.v[j] = p }
        }
      }
    }
    if (!cuentas.filas) throw new Error('El ZIP de SEPA no trae filas de producto');
    const items = new Map();
    for (const [n, porRegion] of acum) {
      const out = new Map();
      for (const [reg, a] of porRegion) {
        const bruto = estadistica(a.v);
        const v = a.v.filter(x => x >= bruto.med / 3 && x <= bruto.med * 3);
        if (v.length < SEPA_MIN_OBS || a.com.size < SEPA_MIN_COMERCIOS) { if (reg === 'GBA') cuentas.pocos.push(`${n}: ${v.length} obs, ${a.com.size} comercios`); continue }
        const e = estadistica(v);
        // Acotada al rango del 25 % al 75 % de todas las observaciones (el que se publica con ella): si una empresa con pocas sucursales
        // tira la mediana afuera, queda en el borde del rango.
        const porEmpresa = medianaPorEmpresa(a.porCom, bruto.med / 3, bruto.med * 3);
        const med = porEmpresa === null ? e.med : Math.min(e.p75, Math.max(e.p25, porEmpresa));
        out.set(reg, { med, p25: e.p25, p75: e.p75, n: a.vistos, com: a.com.size });
      }
      if (out.size) items.set(n, out);
    }
    // Lo mismo por cadena, contra la mediana de la región (sin las observaciones fuera de 1/3 a 3 veces).
    const indices = new Map(); // `${n}|${reg}` → Map(cadena → índice)
    const general = new Map(); // región → cadena → comparaciones (de todos los ingredientes)
    for (const [n, porReg] of acumEan) for (const [reg, porEan] of porReg) {
      const ind = indicesPorEan(porEan);
      if (!ind.size) continue;
      indices.set(n + '|' + reg, ind);
      let g = general.get(reg); if (!g) general.set(reg, g = new Map());
      for (const [cad, i] of ind) { let r = g.get(cad); if (!r) g.set(cad, r = []); r.push(...i.razones) }
    }
    const cadenas = cadenasDeAcumulado(acumCad, (n, reg) => { const a = acum.get(n) && acum.get(n).get(reg); return a && a.v.length ? estadistica(a.v.slice()).med : 0 }, (n, reg) => indices.get(n + '|' + reg) || null);
    // Índice general de cada cadena en cada región: la mediana de todas sus comparaciones con productos iguales (20 o más).
    const indicesCadena = new Map();
    for (const [reg, g] of general) for (const [cad, r] of g) if (r.length >= CADENA_MIN_EAN_REGION) {
      let m = indicesCadena.get(reg); if (!m) indicesCadena.set(reg, m = new Map());
      m.set(cad, { indice: mediana(r), productos: r.length });
    }
    return { fecha, items, cadenas, indicesCadena, cuentas };
  } finally { closeSync(fd) }
}
// Pedidos al portal de datos (Etapa 45, R6-P-02): el 17/11 y el 24/11 el paquete respondió "HTTP 403" desde los servidores de GitHub.
// Se reintenta con espera (5, 20 y 60 s) y con cabeceras de navegador; si sigue negándose, el error dice qué respondió el servidor.
export const CABECERAS_NAVEGADOR = {
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, application/zip, */*', 'Accept-Language': 'es-AR,es;q=0.9,en;q=0.5', Referer: SEPA_DATASET,
};
export const ESPERAS_SEPA = [5000, 20000, 60000];
const REINTENTABLES = new Set([403, 408, 425, 429, 500, 502, 503, 504]);
const dormir = ms => new Promise(r => setTimeout(r, ms));
export async function pedirConReintentos(url, { que, timeout = 30000, fetchFn = fetch, esperas = ESPERAS_SEPA, espera = dormir, cabeceras = CABECERAS_NAVEGADOR, log = console.warn } = {}) {
  let ultimo = null;
  for (let i = 0; i <= esperas.length; i++) {
    if (i > 0) { log(`SEPA: ${ultimo.corto}; reintento ${i} de ${esperas.length} en ${esperas[i - 1] / 1000} s`); await espera(esperas[i - 1]) }
    try {
      const r = await fetchFn(url, { headers: cabeceras, redirect: 'follow', signal: AbortSignal.timeout(timeout) });
      if (r.ok) return r;
      let cuerpo = ''; try { cuerpo = (await r.text()).replace(/\s+/g, ' ').trim().slice(0, 160) } catch { /* sin cuerpo */ }
      const h = n => (r.headers && r.headers.get && r.headers.get(n)) || '';
      const detalle = [h('server') && 'server: ' + h('server'), h('cf-ray') && 'cf-ray: ' + h('cf-ray'), h('content-type') && 'tipo: ' + h('content-type'), cuerpo && 'cuerpo: "' + cuerpo + '"'].filter(Boolean).join(', ');
      ultimo = { status: r.status, corto: `HTTP ${r.status} ${que}`, largo: `HTTP ${r.status} ${que} (${i + 1} intento${i ? 's' : ''}${detalle ? '; ' + detalle : ''})` };
      if (!REINTENTABLES.has(r.status)) break;
    } catch (e) { const antes = ultimo && ultimo.status ? `; antes respondió ${ultimo.corto}` : ''; ultimo = { status: 0, corto: `${que}: ${e.message}`, largo: `${que}: ${e.message} (${i + 1} intento${i ? 's' : ''}${antes})` } }
  }
  throw new Error(ultimo.largo);
}
export async function descargarSepa(opciones = {}) {
  const rp = await pedirConReintentos(SEPA_PAQUETE, { que: 'al pedir el paquete de SEPA', timeout: 30000, ...opciones });
  const texto = await rp.text();
  if (texto.length > 1e6) throw new Error('La respuesta de CKAN es más grande de lo esperado');
  const pkg = JSON.parse(texto).result;
  const zips = (pkg.resources || []).filter(r => String(r.format).toUpperCase() === 'ZIP' && /\/sepa_[a-z]+\.zip$/.test(String(r.url)) && String(r.url).startsWith('https://datos.produccion.gob.ar/'))
    .sort((a, b) => String(b.last_modified).localeCompare(String(a.last_modified)));
  if (!zips.length) throw new Error('El paquete de SEPA no trae ZIP diarios reconocibles');
  const r = await pedirConReintentos(zips[0].url, { que: 'al descargar SEPA', timeout: 15 * 60 * 1000, ...opciones });
  if (!r.body) throw new Error('La descarga de SEPA vino sin cuerpo');
  const carpeta = await mkdtemp(join(tmpdir(), 'sepa-')), archivo = join(carpeta, 'sepa.zip');
  let total = 0;
  const limite = new Transform({ transform(d, _e, cb) { total += d.length; cb(total > SEPA_MAX_ZIP ? new Error('El ZIP de SEPA supera el tope de 600 MB') : null, d) } });
  await pipeline(Readable.fromWeb(r.body), limite, createWriteStream(archivo));
  return { archivo, carpeta, recurso: zips[0].name };
}

// ---------- Precios Claros (v20.12): la misma base SEPA, consultada producto por producto ----------
// Desde el 17/11/2026 el portal de datos (datos.produccion.gob.ar) responde 403 a los servidores de GitHub y el ZIP diario no
// baja. Los mismos precios de SEPA se consultan en la API pública que usa el sitio preciosclaros.gob.ar (servida por CloudFront):
// 1) /sucursales: hasta PC_MAX_SUC sucursales cerca de puntos fijos de cada región; 2) /productos: búsqueda por las frases del mapa
// ("sepa.q"), filtrada con las mismas reglas que el ZIP (palabras, exclusiones, marca, EAN y tamaño); 3) /producto: el precio de
// lista de cada sucursal para los productos que más sucursales tienen. Con eso se arma lo mismo que leerSepa(): mediana y rango
// por región, cantidad de observaciones y de comercios. Solo lectura, pocas consultas por segundo, sin dependencias.
export const PC_API = 'https://d3e6htiiul5ek9.cloudfront.net/prod';
export const PC_SITIO = 'https://www.preciosclaros.gob.ar/';
export const PC_CABECERAS = {
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*', 'Accept-Language': 'es-AR,es;q=0.9,en;q=0.5', Origin: 'https://www.preciosclaros.gob.ar', Referer: PC_SITIO,
};
// Puntos de búsqueda de sucursales por región (centro y alrededores de las ciudades grandes de cada una).
export const PC_PUNTOS = {
  GBA: [[-34.6037, -58.3816], [-34.7609, -58.4004], [-34.5214, -58.542], [-34.6534, -58.6198], [-34.5872, -58.4342]],
  Pampeana: [[-31.4201, -64.1888], [-32.9468, -60.6393], [-34.9214, -57.9545], [-38.0055, -57.5426]],
  Noreste: [[-27.4692, -58.8306], [-27.4514, -58.9867], [-27.3621, -55.9008]],
  Noroeste: [[-26.8083, -65.2176], [-24.7821, -65.4232], [-27.7834, -64.2642]],
  Cuyo: [[-32.8895, -68.8458], [-31.5375, -68.5364], [-33.3017, -66.3378]],
  Patagonia: [[-38.9516, -68.0591], [-41.1335, -71.3103], [-45.8641, -67.4966]],
};
export const PC_MAX_SUC = 50, PC_DETALLES = 3, PC_BUSQUEDAS = 3, PC_PARALELO = 3, PC_PAUSA = 150;
const PC_PROVINCIAS_GBA = new Set(['AR-C', 'AR-B']);
const pcPausa = ms => new Promise(r => setTimeout(r, ms));
// Un pedido a la API con hasta 2 reintentos (429 y 5xx); devuelve el JSON o null si no se pudo.
async function pcPedir(url, { fetchFn = fetch, pausa = pcPausa, cuentas } = {}) {
  for (let i = 0; i < 3; i++) {
    if (i) await pausa(2000 * i);
    try {
      const r = await fetchFn(url, { headers: PC_CABECERAS, signal: AbortSignal.timeout(25000) });
      if (cuentas) cuentas.pedidos++;
      if (r.ok) { const t = await r.text(); if (t.length > 5e6) return null; return JSON.parse(t) }
      if (cuentas) cuentas.errores[r.status] = (cuentas.errores[r.status] || 0) + 1;
      if (!(r.status === 429 || r.status >= 500)) return null;
    } catch (e) { if (cuentas) cuentas.errores.red = (cuentas.errores.red || 0) + 1 }
  }
  return null;
}
// Tamaño del envase en la unidad base a partir de "presentacion" ("155.0 gr", "1.0 lt", "6.0 un") o null.
export function tamanoPresentacion(b, presentacion) {
  const m = /^\s*([\d.,]+)\s*([a-z.]+)/i.exec(String(presentacion || ''));
  if (!m) return null;
  const n = numero(m[1]), u = m[2].toLowerCase();
  if (!(n > 0)) return null;
  if (b === 'unidad') return CUENTA.has(u) ? n : null;
  const T = b === 'kg' ? MASA : VOLUMEN;
  return T[u] ? n * T[u] : null;
}
const pcNumero = v => { const n = typeof v === 'number' ? v : numero(v); return n > 0 ? n : null };
// Las sucursales de cada región: hasta PC_MAX_SUC, sin repetir, de la provincia que corresponde.
export async function sucursalesPorRegion(opciones = {}) {
  const out = {};
  for (const [reg, puntos] of Object.entries(opciones.puntos || PC_PUNTOS)) {
    const vistas = new Map();
    for (const [lat, lng] of puntos) {
      if (vistas.size >= PC_MAX_SUC) break;
      const j = await pcPedir(`${PC_API}/sucursales?lat=${lat}&lng=${lng}&limit=30`, opciones);
      for (const s of (j && Array.isArray(j.sucursales) ? j.sucursales : [])) {
        const id = String(s.id || [s.comercioId, s.banderaId, s.sucursalId].join('-'));
        if (!/^\d+-\d+-\d+$/.test(id) || vistas.has(id)) continue;
        const prov = String(s.provincia || '').trim();
        const regProv = reg === 'GBA' ? (PC_PROVINCIAS_GBA.has(prov) ? 'GBA' : null) : (prov === 'AR-B' ? 'Pampeana' : PROVINCIA_REGION[prov] || null);
        if (prov && regProv !== reg) continue;
        vistas.set(id, { id, comercio: id.split('-')[0], bandera: String(s.banderaDescripcion || s.bandera || s.banderaNombre || '') });
        if (vistas.size >= PC_MAX_SUC) break;
      }
      await (opciones.pausa || pcPausa)(PC_PAUSA);
    }
    if (vistas.size) out[reg] = [...vistas.values()];
  }
  return out;
}
// Lee los precios de Precios Claros y devuelve lo mismo que leerSepa(): { fecha, items, cuentas }.
export async function leerPreciosClaros(mapa, { hoy, fetchFn = fetch, pausa = pcPausa, puntos, regiones, log = () => {}, limiteMs = 15 * 60 * 1000 } = {}) {
  const inicio = Date.now();
  const cuentas = { filas: 0, validas: 0, sinCampos: 0, sinPrecio: 0, tamano: 0, sinRegion: 0, comercios: 0, sucursales: 0, zips: 0, pocos: [], pedidos: 0, errores: {} };
  const op = { fetchFn, pausa, cuentas, puntos };
  const suc = await sucursalesPorRegion(op);
  const regs = Object.keys(suc).filter(r => !regiones || regiones.includes(r));
  if (!suc.GBA || suc.GBA.length < 5) throw new Error(`Precios Claros: no respondió con sucursales de GBA (${cuentas.pedidos} pedidos, errores ${JSON.stringify(cuentas.errores)})`);
  const comerciosTodos = new Set();
  for (const r of regs) { cuentas.sucursales += suc[r].length; for (const s of suc[r]) comerciosTodos.add(s.comercio) }
  cuentas.comercios = comerciosTodos.size;
  const { reglas } = compilarReglas(mapa);
  const acum = new Map(reglas.map(r => [r.n, new Map()]));
  const acumCad = new Map(), banderaDe = new Map();
  for (const r of regs) for (const s of suc[r]) if (s.bandera) banderaDe.set(s.id, s.bandera);
  const tareas = [];
  for (const r of reglas) for (const reg of regs) tareas.push([r, reg]);
  let hechas = 0;
  const trabajar = async ([r, reg]) => {
    const ids = suc[reg].map(s => s.id).join(','), comercioDe = new Map(suc[reg].map(s => [s.id, s.comercio]));
    const cand = new Map();
    const frases = (mapa.items.find(m => m.n === r.n).sepa.q || []).map(f => f.replace(/\*/g, '').trim()).filter(Boolean).slice(0, PC_BUSQUEDAS);
    for (const f of frases) {
      const j = await pcPedir(`${PC_API}/productos?string=${encodeURIComponent(f)}&array_sucursales=${ids}&offset=0&limit=100&sort=-cant_sucursales_disponible`, op);
      await pausa(PC_PAUSA);
      for (const p of (j && Array.isArray(j.productos) ? j.productos : [])) {
        cuentas.filas++;
        const ean = String(p.id || '').trim(), t = palabras(p.nombre);
        if (!ean || !t.length || cand.has(ean)) continue;
        if (!coincide(r, t)) continue;
        if (r.marca.length && !r.marca.includes(sinTildes(p.marca).trim())) continue;
        if (r.ean.size && !r.ean.has(ean)) continue;
        const tam = tamanoPresentacion(r.u || r.b, p.presentacion);
        if (tam === null || (r.t && (tam < r.t[0] || tam > r.t[1]))) { cuentas.tamano++; continue }
        cand.set(ean, { ean, tam, suc: Number(p.cantSucursalesDisponible) || 0 });
      }
      if (cand.size >= PC_DETALLES * 2) break;
    }
    const elegidos = [...cand.values()].sort((a, b) => b.suc - a.suc).slice(0, PC_DETALLES);
    for (const c of elegidos) {
      const j = await pcPedir(`${PC_API}/producto?id_producto=${c.ean}&array_sucursales=${ids}`, op);
      await pausa(PC_PAUSA);
      for (const s of (j && Array.isArray(j.sucursales) ? j.sucursales : [])) {
        const pp = s.preciosProducto || s;
        const precio = pcNumero(pp.precioLista) || pcNumero(pp.precio);
        if (!precio) { cuentas.sinPrecio++; continue }
        const id = String(s.id || [s.comercioId, s.banderaId, s.sucursalId].join('-'));
        const com = comercioDe.get(id) || (s.comercioId != null ? String(s.comercioId) : id.split('-')[0]);
        const v = precio / c.tam;
        const m = acum.get(r.n); let a = m.get(reg); if (!a) m.set(reg, a = { v: [], vistos: 0, com: new Set() });
        a.v.push(v); a.vistos++; a.com.add(com); cuentas.validas++;
        const cadena = cadenaDeBandera(banderaDe.get(id));
        if (cadena) sumarCadena(acumCad, r.n, reg, cadena, v, id);
      }
    }
    hechas++;
    if (hechas % 100 === 0) log(`Precios Claros: ${hechas} de ${tareas.length} consultas de ingrediente y región`);
  };
  // Unos pocos trabajos en paralelo (PC_PARALELO), cada uno con su pausa entre pedidos.
  let i = 0;
  // Tope de tiempo (la tarea de GitHub corta a los 25 minutos): primero va GBA, después el resto de las regiones.
  tareas.sort((x, y) => (x[1] === 'GBA' ? 0 : 1) - (y[1] === 'GBA' ? 0 : 1));
  await Promise.all(Array.from({ length: PC_PARALELO }, async () => { while (i < tareas.length && Date.now() - inicio < limiteMs) await trabajar(tareas[i++]) }));
  if (i < tareas.length) log(`Precios Claros: se cortó por tiempo con ${hechas} de ${tareas.length} consultas hechas`);
  const items = new Map();
  for (const [n, porRegion] of acum) {
    const out = new Map();
    for (const [reg, a] of porRegion) {
      const bruto = estadistica(a.v.slice());
      const v = a.v.filter(x => x >= bruto.med / 3 && x <= bruto.med * 3);
      if (v.length < SEPA_MIN_OBS || a.com.size < SEPA_MIN_COMERCIOS) { if (reg === 'GBA') cuentas.pocos.push(`${n}: ${v.length} obs, ${a.com.size} comercios`); continue }
      const e = estadistica(v);
      out.set(reg, { med: e.med, p25: e.p25, p75: e.p75, n: a.vistos, com: a.com.size });
    }
    if (out.size) items.set(n, out);
  }
  if (!cuentas.validas) throw new Error(`Precios Claros: ningún precio válido (${cuentas.pedidos} pedidos, errores ${JSON.stringify(cuentas.errores)})`);
  const cadenas = cadenasDeAcumulado(acumCad, (n, reg) => { const a = acum.get(n) && acum.get(n).get(reg); return a && a.v.length ? estadistica(a.v.slice()).med : 0 });
  return { fecha: hoy || new Date().toISOString().slice(0, 10), items, cadenas, cuentas, recurso: 'Precios Claros (consulta por producto)' };
}

// ---------- Composición ----------
const redondeoPrecio = (v, b) => redondeo(v, b === 'unidad' && v < 100 ? 2 : 0);
// Junta INDEC (p) y SEPA (s, r, c) en un solo JSON. indec: salida de armar() o null (se usa lo guardado); sepa: salida de leerSepa() o null.
// Plausibilidad (Etapa 25, Ronda 4): el precio por kg o litro de un ingrediente no puede apartarse más de 4 veces de la mediana de
// su categoría y unidad base en la misma región, salvo que figure en 'excepcionesPlausibilidad' de datos/precios-notas.json.
// La comparación usa SEPA si hay y si no INDEC (igual que la prueba E19-plausibilidad) y exige al menos 5 ingredientes con
// precio en la categoría para que la mediana signifique algo. Sin 'solo', mira todas las regiones; con solo = ['GBA'], esa región.
// Devuelve [{ n, reg, precio, mediana, categoria }].
export const FACTOR_PLAUSIBLE = 4, MIN_ITEMS_CATEGORIA = 5, MIN_ITEMS_GBA = 100;
const valorPlausible = (it, reg) => it.s && it.s[reg] > 0 ? it.s[reg] : (it.p && it.p[reg] > 0 ? it.p[reg] : null);
export function fueraDeRango(items, excepciones = [], solo = null) {
  const exc = new Set(excepciones), regiones = new Set();
  for (const it of items) for (const f of [it.s, it.p]) if (f) for (const r of Object.keys(f)) if (!solo || solo.includes(r)) regiones.add(r);
  const fuera = [];
  for (const reg of regiones) {
    const por = new Map();
    for (const it of items) {
      const v = valorPlausible(it, reg);
      if (v === null || it.b === 'unidad' || !it.k) continue;
      const c = it.k + '/' + it.b; if (!por.has(c)) por.set(c, []); por.get(c).push([it, v]);
    }
    for (const [c, a] of por) {
      if (a.length < MIN_ITEMS_CATEGORIA) continue;
      const s = a.map(x => x[1]).sort((x, y) => x - y), m = s.length >> 1, med = s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
      for (const [it, v] of a) if ((v > FACTOR_PLAUSIBLE * med || v < med / FACTOR_PLAUSIBLE) && !exc.has(it.n)) fuera.push({ n: it.n, reg, precio: v, mediana: med, categoria: c });
    }
  }
  return fuera;
}
export function itemsEnGba(items) { return items.filter(i => (i.p && i.p.GBA > 0) || (i.s && i.s.GBA > 0)).length }
export function componer({ previo, indec, sepa, mapa, hoy, excepciones = [] }) {
  const base = indec || previo;
  if (!base || !base.fuente || !base.mes) throw new Error('Falta la base de INDEC (ni se pudo leer ni hay un datos/precios.json anterior)');
  const avisos = [];
  const deIndec = new Map((base.items || []).map(i => [i.n, i]));
  const previoPorN = new Map(((previo && previo.items) || []).map(i => [i.n, i]));
  const items = [], todos = [];
  let conSepaAntes = 0, saltos = 0;
  for (const m of mapa.items) {
    const o = { n: m.n, b: m.b };
    if (m.cat) o.k = m.cat;
    const ind = deIndec.get(m.n);
    if (ind && ind.p) { o.i = ind.i; o.p = ind.p; if (ind.a) o.a = true }
    if (m.densidad) o.d = m.densidad;
    const ant = previoPorN.get(m.n);
    const s = {}, r = {}, c = {};
    const nuevo = sepa && sepa.items.get(m.n);
    if (sepa) {
      if (nuevo) for (const [reg, e] of nuevo) { s[reg] = redondeoPrecio(e.med, m.b); r[reg] = [redondeoPrecio(e.p25, m.b), redondeoPrecio(e.p75, m.b)]; c[reg] = [e.n, e.com] }
    } else if (ant && ant.s) Object.assign(s, ant.s), Object.assign(r, ant.r || {}), Object.assign(c, ant.c || {});
    for (const reg of Object.keys(s)) {
      // Contra INDEC: si SEPA queda fuera de 0,5 a 2 veces, se prefiere INDEC y SEPA no se publica para esa región.
      const pi = o.p && o.p[reg];
      if (pi > 0 && (s[reg] / pi > 2 || s[reg] / pi < 0.5)) { avisos.push(`${m.n} (${reg}): SEPA ${s[reg]} contra INDEC ${pi}, se prefiere INDEC`); delete s[reg]; delete r[reg]; delete c[reg]; continue }
      // Salto semanal contra lo guardado.
      const pa = ant && ant.s && ant.s[reg];
      if (sepa && pa > 0) { conSepaAntes++; const k = s[reg] / pa; if (k > 2.5 || k < 0.4) { saltos++; avisos.push(`${m.n} (${reg}): salto de ${pa} a ${s[reg]}, se conserva el anterior`); s[reg] = pa; r[reg] = (ant.r || {})[reg] || r[reg]; c[reg] = (ant.c || {})[reg] || c[reg] } }
    }
    if (Object.keys(s).length) { o.s = s; o.r = r; o.c = c; if (m.sepa && m.sepa.a) o.sa = true }
    todos.push(o);
  }
  // Plausibilidad: el precio de SEPA que se aparta más de 4 veces de la mediana de su categoría no se publica (queda el de INDEC si existe).
  for (const x of fueraDeRango(todos, excepciones)) {
    const o = todos.find(i => i.n === x.n);
    if (!(o.s && o.s[x.reg] > 0)) continue;
    delete o.s[x.reg]; delete o.r[x.reg]; delete o.c[x.reg];
    if (!Object.keys(o.s).length) { delete o.s; delete o.r; delete o.c; delete o.sa }
    avisos.push(`Descartado por plausibilidad: ${x.n} ${x.reg} ${x.precio}`);
  }
  for (const o of todos) if ((o.p && o.p.GBA > 0) || (o.s && o.s.GBA > 0)) items.push(o);
  // Precio por cadena (Etapa 72): { ingrediente: { cadena: { región: [precio, observaciones, sucursales] } } }. Solo de ingredientes y regiones que se publican,
  // y a menos de 0,4 a 2,5 veces el precio de la región (si no, es un dato raro de esa cadena y no se publica).
  const cadenas = {};
  const deSepa = sepa && sepa.cadenas ? sepa.cadenas : null;
  const previoCad = !sepa && previo && previo.cadenas ? previo.cadenas : null;
  for (const o of items) {
    const m = mapa.items.find(x => x.n === o.n), porCad = {};
    if (deSepa && deSepa.get(o.n)) {
      for (const [cad, regs] of deSepa.get(o.n)) for (const [reg, e] of regs) {
        const ref = (o.s && o.s[reg]) || (o.p && o.p[reg]);
        if (!(ref > 0)) continue;
        // v22.15.0: con productos iguales, el precio de la región por el índice de la cadena (entre 0,5 y 2). Sin productos iguales, la mediana
        // de la cadena, solo si no se aparta más de 1,5 veces de la región (si no, la diferencia es de marcas o cortes, no de precio).
        let v;
        if (e.indice > 0) v = redondeoPrecio(ref * Math.min(2, Math.max(0.5, e.indice)), m.b);
        else { v = redondeoPrecio(e.med, m.b); if (v / ref > CADENA_TOPE_SIN_EAN || v / ref < 1 / CADENA_TOPE_SIN_EAN) continue }
        if (!(v > 0) || v / ref > 2.5 || v / ref < 0.4) continue;
        (porCad[cad] || (porCad[cad] = {}))[reg] = [v, e.n, e.suc];
      }
    } else if (previoCad && previoCad[o.n]) Object.assign(porCad, previoCad[o.n]);
    if (Object.keys(porCad).length) cadenas[o.n] = porCad;
  }
  // v22.15.0: índice general de cada cadena por región ({ región: { cadena: [índice, productos comparados] } }), para comparar súper en la app.
  const cadenasIndice = {};
  const idsCadena = new Set(cadenasConocidas().map(c => c.id));
  if (sepa && sepa.indicesCadena) {
    for (const [reg, m] of sepa.indicesCadena) {
      if (!REGIONES.includes(reg)) continue;
      for (const [cad, x] of m) if (idsCadena.has(cad) && x.indice >= 0.5 && x.indice <= 2) (cadenasIndice[reg] || (cadenasIndice[reg] = {}))[cad] = [Math.round(x.indice * 100) / 100, x.productos];
    }
  } else if (!sepa && previo && previo.cadenasIndice) Object.assign(cadenasIndice, previo.cadenasIndice);
  if (conSepaAntes >= 8 && saltos / conSepaAntes > 0.25) throw new Error(`Más de un cuarto de los precios de SEPA saltó contra la semana anterior (${saltos} de ${conSepaAntes}): probablemente cambió el formato`);
  const datos = { version: 1, revisado: hoy, mes: base.mes, fuente: base.fuente, regiones: REGIONES };
  const sp = sepa ? { fecha: sepa.fecha, recurso: sepa.recurso, productos: sepa.cuentas.filas, sucursales: sepa.cuentas.sucursales, comercios: sepa.cuentas.comercios } : (previo && previo.sepa);
  if (sp) datos.sepa = {
    nombre: 'Precios Claros – Base SEPA (Secretaría de Comercio, Ministerio de Economía de la Nación)',
    dataset: SEPA_DATASET, licencia: 'CC BY 4.0', licenciaUrl: SEPA_LICENCIA,
    atribucion: 'Fuente: Secretaría de Comercio, Ministerio de Economía de la Nación, Precios Claros – Base SEPA, licencia CC BY 4.0.',
    nota: 'Mediana (y rango del 25 % al 75 %) de lo que publican los comercios adheridos, calculada por Mi Plato Fácil. Las regiones se arman con la provincia de cada sucursal; GBA es CABA más el conurbano por código postal. No son los precios de tu comercio.',
    fecha: sp.fecha, recurso: sp.recurso, productos: sp.productos, sucursales: sp.sucursales, comercios: sp.comercios,
  };
  datos.items = items;
  if (Object.keys(cadenas).length) datos.cadenas = cadenas;
  if (Object.keys(cadenasIndice).length) datos.cadenasIndice = cadenasIndice;
  // Categoría y unidad base de los ingredientes del mapa SIN precio (los que tienen precio la traen en 'k'): la app estima los que no tienen precio con la mediana de su categoría (Etapa 20).
  datos.categorias = Object.fromEntries(mapa.items.filter(m => m.cat && !items.some(i => i.n === m.n)).map(m => [m.n, [m.cat, m.b]]));
  // Si con las cadenas el archivo pasa el tope de tamaño, se sacan primero las que tienen menos observaciones.
  if (datos.cadenas) {
    const bytes = () => Buffer.byteLength(JSON.stringify(datos));
    if (bytes() > MAX_BYTES_JSON - 1000) {
      const todas = [];
      for (const [n, porCad] of Object.entries(datos.cadenas)) for (const [c, regs] of Object.entries(porCad)) for (const [r, x] of Object.entries(regs)) todas.push([x[1], n, c, r]);
      todas.sort((a, b) => a[0] - b[0]);
      let quitadas = 0;
      for (const [, n, c, r] of todas) {
        if (bytes() <= MAX_BYTES_JSON - 1000) break;
        delete datos.cadenas[n][c][r]; quitadas++;
        if (!Object.keys(datos.cadenas[n][c]).length) delete datos.cadenas[n][c];
        if (!Object.keys(datos.cadenas[n]).length) delete datos.cadenas[n];
      }
      if (!Object.keys(datos.cadenas).length) delete datos.cadenas;
      avisos.push(`Precios por cadena: se sacaron ${quitadas} para que el archivo no pase de ${MAX_BYTES_JSON} bytes`);
    }
  }
  return { datos, avisos };
}
export function coberturaAmbito(d, mapa) {
  const amb = mapa.ambito || { nucleo: [], armado: [] };
  const tiene = n => { const it = d.items.find(x => x.n === n); return !!it && ((it.s && it.s.GBA > 0) || (it.p && it.p.GBA > 0)) };
  const aprox = n => { const it = d.items.find(x => x.n === n); return !!it && (it.s && it.s.GBA > 0 ? !!it.sa : !!it.a) };
  const cuenta = lista => ({ total: lista.length, con: lista.filter(tiene).length, aprox: lista.filter(n => tiene(n) && aprox(n)).length });
  return { nucleo: cuenta(amb.nucleo), armado: cuenta(amb.armado), total: cuenta([...amb.nucleo, ...amb.armado]) };
}

// ---------- Frescura (Etapa 45, R6-P-03) ----------
// Si SEPA no dio precios nuevos y los guardados tienen más de 10 días, la tarea falla (así GitHub avisa) en vez de decir "sin cambios".
export const MAX_DIAS_SIN_SEPA = 10;
export const diasEntre = (desde, hasta) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 864e5);
export function fechaDePrecios(d) { return d ? ((d.sepa && d.sepa.fecha) || d.revisado || null) : null }
export function controlarFrescura({ previo, sepa, hoy, errores = [] }) {
  if (sepa) return null;
  const fecha = fechaDePrecios(previo);
  if (!fecha) return null;
  const dias = diasEntre(fecha, hoy);
  if (!(dias > MAX_DIAS_SIN_SEPA)) return null;
  return `SEPA no dio precios nuevos y los guardados son de hace ${dias} días (del ${fecha}; el máximo es ${MAX_DIAS_SIN_SEPA}). La tarea falla para que GitHub avise y datos/precios.json queda como estaba.${errores.length ? ' Motivo: ' + errores.join(' · ') : ''}`;
}

// ---------- Programa ----------
async function descargar() {
  const r = await fetch(DESCARGA, { headers: { 'User-Agent': 'mi-plato-facil (GitHub Actions)' }, redirect: 'follow', signal: AbortSignal.timeout(90000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} al descargar el archivo de INDEC`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('El archivo de INDEC es más grande de lo esperado');
  const carpeta = await mkdtemp(join(tmpdir(), 'indec-')), archivo = join(carpeta, 'sh_ipc_precios_promedio.xls');
  await writeFile(archivo, buf);
  return { buf, archivo };
}
async function principal() {
  const leerJson = async rel => JSON.parse(await readFile(/^([a-z]:|[\/])/i.test(rel) ? rel : ruta(rel), 'utf8'));
  const catalogo = await catalogoNutricion(), mapa = await leerJson('datos/precios-mapa.json');
  const excepciones = ((await leerJson('datos/precios-notas.json')).excepcionesPlausibilidad || []).map(x => x.n);
  if (args.includes('--verificar')) {
    const fallas = [...validarMapa(mapa, catalogo)];
    const real = arg('--archivo-json') || 'datos/precios.json';
    const txtReal = await readFile(/^([a-z]:|[\/])/i.test(real) ? real : ruta(real), 'utf8');
    const dReal = JSON.parse(txtReal);
    fallas.push(...validar(dReal, { catalogo, mapa }).map(x => `${real}: ${x}`));
    for (const x of fueraDeRango(dReal.items, excepciones, ['GBA'])) fallas.push(`${real}: ${x.n} ${x.reg} ${x.precio} se aparta más de ${FACTOR_PLAUSIBLE} veces de la mediana de su categoría (${x.categoria}, ${Math.round(x.mediana)}) y no está en excepcionesPlausibilidad de datos/precios-notas.json`);
    if (itemsEnGba(dReal.items) < MIN_ITEMS_GBA) fallas.push(`${real}: solo ${itemsEnGba(dReal.items)} ingredientes con precio en GBA y el mínimo es ${MIN_ITEMS_GBA}`);
    if (Buffer.byteLength(JSON.stringify(dReal)) > MAX_BYTES_JSON) fallas.push(`${real}: pesa más de ${MAX_BYTES_JSON} bytes`);
    if (!arg('--archivo-json')) {
      fallas.push(...validar(await leerJson('datos/precios-ejemplo.json'), { catalogo }).map(x => `datos/precios-ejemplo.json: ${x}`));
      fallas.push(...validar(await leerJson('datos/precios-ejemplo-sepa.json'), { catalogo }).map(x => `datos/precios-ejemplo-sepa.json: ${x}`));
    }
    if (fallas.length) { console.error('Precios inválidos:\n- ' + fallas.join('\n- ')); process.exit(1) }
    const cb = coberturaAmbito(dReal, mapa);
    console.log(`Precios válidos. Núcleo ${cb.nucleo.con}/${cb.nucleo.total}, armado ${cb.armado.con}/${cb.armado.total}, total ${cb.total.con}/${cb.total.total} (${cb.total.aprox} aproximados); ${Buffer.byteLength(JSON.stringify(dReal))} bytes.`);
    return;
  }
  const hoy = arg('--hoy') || new Date().toISOString().slice(0, 10);
  const soloIndec = args.includes('--solo-indec'), soloSepa = args.includes('--solo-sepa');
  const salida = arg('--salida') ? resolve(arg('--salida')) : fileURLToPath(ruta('datos/precios.json'));
  // --previo y --indec-json son solo para pruebas: obligan a elegir --salida (así nunca pisan datos/precios.json) y un --previo ilegible falla.
  if ((arg('--previo') || arg('--indec-json')) && !arg('--salida')) throw new Error('--previo y --indec-json se usan con --salida: así no se pisa datos/precios.json');
  let previo = null;
  if (arg('--previo')) previo = JSON.parse(await readFile(resolve(arg('--previo')), 'utf8'));
  else try { previo = JSON.parse(await readFile(fileURLToPath(ruta('datos/precios.json')), 'utf8')) } catch { /* no existe */ }
  if (!previo && !arg('--previo')) try { previo = JSON.parse(await readFile(salida, 'utf8')) } catch { /* no existe */ }
  let indec = null, sepa = null, hashIndec = null;
  const errores = [];
  if (!soloSepa && arg('--indec-json')) indec = JSON.parse(await readFile(resolve(arg('--indec-json')), 'utf8')); // solo para pruebas: usa un JSON ya armado en lugar del .xls de INDEC
  else if (!soloSepa) {
    try {
      let buf, origen = arg('--archivo');
      if (origen) buf = await readFile(origen); else ({ buf, archivo: origen } = await descargar());
      indec = armar(leerLibro(leerOle(buf)), mapa, hoy);
      hashIndec = createHash('sha256').update(buf).digest('hex').slice(0, 16);
    } catch (e) { if (soloIndec) throw e; errores.push('INDEC: ' + e.message) }
  }
  const limpiar = [];
  if (!soloIndec) {
    try {
      let archivo = arg('--archivo-sepa'), recurso = 'archivo local';
      const t0 = Date.now();
      // v20.12: si el ZIP del portal no baja (403 desde GitHub desde el 17/11/2026), los mismos precios salen de Precios Claros.
      // --fuente preciosclaros va directo a esa API; --fuente zip usa solo el ZIP.
      const fuente = arg('--fuente') || 'auto';
      if (!archivo && fuente !== 'zip') {
        let errZip = null;
        if (fuente !== 'preciosclaros') { try { const d = await descargarSepa(); archivo = d.archivo; recurso = d.recurso; limpiar.push(d.carpeta) } catch (e) { errZip = e } }
        if (!archivo) {
          if (errZip) console.warn('Aviso: el ZIP de SEPA no bajó (' + errZip.message + '); se usan los mismos precios desde Precios Claros');
          sepa = await leerPreciosClaros(mapa, { hoy, log: m => console.log(m) });
        }
      } else if (!archivo) { const d = await descargarSepa(); archivo = d.archivo; recurso = d.recurso; limpiar.push(d.carpeta) }
      if (!sepa) { sepa = await leerSepa(archivo, mapa); sepa.recurso = recurso }
      if (!sepa.fecha || !/^\d{4}-\d{2}-\d{2}$/.test(sepa.fecha)) throw new Error('El ZIP de SEPA no trae la fecha del día');
      const dias = (Date.parse(hoy) - Date.parse(sepa.fecha)) / 864e5;
      if (!(dias >= -1 && dias <= 14)) throw new Error(`La fecha del archivo de SEPA (${sepa.fecha}) no es de las últimas dos semanas`);
      const c = sepa.cuentas;
      if (process.env.SEPA_DEBUG) console.log('Con pocos datos en GBA: ' + c.pocos.join(' | '));
      if (c.pedidos) console.log(`Precios Claros ${sepa.fecha}: ${c.pedidos} pedidos, ${c.sucursales} sucursales de ${c.comercios} comercios, ${c.filas} productos vistos, ${c.validas} precios, ${sepa.items.size} ingredientes${Object.keys(c.errores).length ? ', errores ' + JSON.stringify(c.errores) : ''}`);
      else if (c.sinCampos / c.filas > 0.4) throw new Error('Más del 40 % de las líneas de SEPA no tiene 17 columnas: cambió el formato');
      console.log(`SEPA ${sepa.fecha}: ${c.filas} filas, ${c.validas} con precio coherente, ${c.sinPrecio} descartadas por precio, ${c.tamano} por tamaño, ${c.sinRegion} sin región, ${sepa.items.size} ingredientes, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    } catch (e) { if (soloSepa) throw e; errores.push('SEPA: ' + e.message); sepa = null }
    finally { for (const c of limpiar) await rm(c, { recursive: true, force: true }).catch(() => {}) }
  }
  if (!indec && !sepa) throw new Error(errores.join(' · ') || 'No se pudo actualizar nada');
  if (!soloIndec) { const vencido = controlarFrescura({ previo, sepa, hoy, errores }); if (vencido) throw new Error(vencido) }
  for (const e of errores) console.warn('Aviso, se conserva lo anterior: ' + e);
  const { datos, avisos } = componer({ previo, indec, sepa, mapa, hoy, excepciones });
  for (const a of avisos) console.warn('Aviso: ' + a);
  const fallas = validar(datos, { catalogo, mapa, hoy });
  const bytes = Buffer.byteLength(JSON.stringify(datos));
  if (bytes > MAX_BYTES_JSON) fallas.push(`pesa ${bytes} bytes y el tope es ${MAX_BYTES_JSON}`);
  if (fallas.length) throw new Error('El resultado no pasa la validación:\n- ' + fallas.join('\n- '));
  const cb = coberturaAmbito(datos, mapa);
  const igual = previo && JSON.stringify({ ...previo, revisado: 0 }) === JSON.stringify({ ...datos, revisado: 0 });
  console.log(`Cobertura: núcleo ${cb.nucleo.con}/${cb.nucleo.total}, armado ${cb.armado.con}/${cb.armado.total}, total ${cb.total.con}/${cb.total.total} (${cb.total.aprox} aproximados) · ${datos.items.length} ingredientes · ${bytes} bytes${hashIndec ? ' · INDEC sha256 ' + hashIndec : ''} · ${igual ? 'sin cambios' : 'actualizado'}`);
  if (igual) return;
  const tmp = salida + '.tmp'; await writeFile(tmp, JSON.stringify(datos) + '\n'); await rename(tmp, salida);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().catch(e => { console.error('No se actualizaron los precios (se conserva el último archivo): ' + e.message); process.exit(1) });
}
