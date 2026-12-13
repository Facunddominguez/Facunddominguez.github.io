// Construye la app publicable (index.html y sw.js) a partir de las partes de fuente/.
// Uso:
//   node herramientas/construir.mjs                 → escribe index.html y sw.js
//   node herramientas/construir.mjs --verificar     → solo comprueba que index.html y sw.js estén al día
//   node herramientas/construir.mjs --salida <dir> [--version X] [--precios <archivo>]  → escribe en otra carpeta (pruebas);
//     --precios usa otro archivo de precios en vez de datos/precios.json (pruebas y capturas, con precios congelados);
//     --ideas hace lo mismo con el recetario (datos/ideas.json)
//   Topes de tamaño: index.html 1.600.000 bytes y 440.000 con gzip (Ronda 8, solo por el recetario; antes 1.200.000 y 340.000); datos/precios.json 100.000. --tope-html y --tope-gzip
//     solo pueden bajarlos (las pruebas los usan para comprobar que la construcción falla).
// Sin dependencias: requiere Node 18 o superior.
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2), arg = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null };
const leer = rel => readFile(join(RAIZ, rel), 'utf8');
const listar = async dir => (await readdir(join(RAIZ, dir))).filter(f => !f.startsWith('.')).sort();
const unaVez = (texto, marca, valor) => {
  const partes = texto.split(marca);
  if (partes.length !== 2) throw new Error(`La marca ${marca} debe aparecer exactamente una vez (aparece ${partes.length - 1}).`);
  return partes[0] + valor + partes[1];
};

const version = arg('--version') || JSON.parse(await leer('fuente/version.json')).version;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Versión inválida: ' + version);

// Cuerpo: encabezado, una parte por pantalla (en orden) y cierre.
const partesCuerpo = ['fuente/cuerpo/inicio.html', ...(await listar('fuente/cuerpo/pantallas')).map(f => 'fuente/cuerpo/pantallas/' + f), 'fuente/cuerpo/final.html'];
// Íconos de trazo (Ronda 7, V-03): fuente/iconos.json → un sprite SVG al principio de la página; cada ícono se usa con <use href="#i-NOMBRE">.
const iconos = JSON.parse(await leer('fuente/iconos.json'));
const sprite = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' + Object.entries(iconos).filter(([k]) => !k.startsWith('_')).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('') + '</svg>';
const cuerpo = unaVez((await Promise.all(partesCuerpo.map(leer))).map(t => t.replace(/\n+$/, '')).join('\n'), '{{ICONOS}}', sprite);

// Código: los archivos se concatenan en orden alfabético (el prefijo numérico define el orden de arranque).
// Los comentarios de línea completa (los que empiezan con //) quedan en fuente/ y no viajan en index.html: ahorran unos 100 KB sin tocar el código.
// En ningún archivo hay plantillas de varias líneas ni cadenas partidas, así que una línea que empieza con // siempre es un comentario (lo controla esta
// misma herramienta: si apareciera una plantilla de varias líneas, la construcción falla y hay que decidir de nuevo).
const sinComentarios = (t, f) => {
  if (t.split('\n').some(l => (l.match(/`/g) || []).length % 2 === 1 && !/\[[^\]]*`[^\]]*\]/.test(l))) throw new Error(f + ' tiene una plantilla de varias líneas: no se pueden quitar los comentarios de línea completa de forma segura.');
  return t.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
};
const codigo = (await Promise.all((await listar('fuente/codigo')).map(async f => sinComentarios(await leer('fuente/codigo/' + f), f)))).map(t => t.replace(/\n+$/, '')).join('\n');

// Datos de nutrición incluidos en la app (así funciona sin conexión y como archivo local).
const datos = JSON.stringify(JSON.parse(await leer('datos/nutricion.json')))
  .replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');

// Precios de INDEC incluidos en la app (misma idea que la nutrición).
if (arg('--precios') && !arg('--salida')) throw new Error('--precios solo se usa con --salida: index.html del repositorio siempre se construye con datos/precios.json.');
const archivoPrecios = arg('--precios') ? await readFile(resolve(arg('--precios')), 'utf8') : await leer('datos/precios.json');
const datosPrecios = JSON.stringify(JSON.parse(archivoPrecios))
  .replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');

// Envases típicos, básicos de alacena y gramajes por defecto (Ronda 2, Etapa 12).
const datosEnvases = JSON.stringify(JSON.parse(await leer('datos/envases.json')))
  .replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');

// Ideas del catálogo con cantidades, pasos y tiempo (Ronda 4, Etapa 28).
// --ideas <archivo> (solo con --salida): otro recetario en vez de datos/ideas.json (las pruebas lo usan para comprobar que un recetario roto hace fallar la construcción).
if (arg('--ideas') && !arg('--salida')) throw new Error('--ideas solo se usa con --salida: index.html del repositorio siempre se construye con datos/ideas.json.');
const archivoIdeas = arg('--ideas') ? await readFile(resolve(arg('--ideas')), 'utf8') : await leer('datos/ideas.json');
if (Buffer.byteLength(archivoIdeas) > 450000) throw new Error('datos/ideas.json pesa más de 450.000 bytes: ' + Buffer.byteLength(archivoIdeas));
// El recetario cumple el formato de docs/recetario.md (Ronda 8, B-01): si no, la construcción falla con el nombre de la receta y el motivo.
// --congelado (solo con --salida --ideas): no valida; es el catálogo de la v21.7.1 que usan las pruebas viejas (pruebas/fixtures/ideas-v21.7.1.json).
if (!(args.includes('--congelado') && arg('--salida') && arg('--ideas'))) {
  const { validarRecetario } = await import('./validar-recetario.mjs');
  const errores = validarRecetario(JSON.parse(archivoIdeas));
  if (errores.length) throw new Error('datos/ideas.json no cumple docs/recetario.md:\n' + errores.slice(0, 15).map(e => `  · ${e.receta}: ${e.motivo}`).join('\n') + (errores.length > 15 ? `\n  … y ${errores.length - 15} más` : ''));
}
const datosIdeas = JSON.stringify(JSON.parse(archivoIdeas))
  .replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');

// Los súper del armado y cómo se llaman sus banderas en SEPA (Ronda 8, Etapa 72): se valida la forma antes de incrustarlos.
const archivoCadenas = JSON.parse(await leer('datos/cadenas.json'));
{
  const ids = new Set();
  if (archivoCadenas.version !== 1 || !Array.isArray(archivoCadenas.cadenas) || !archivoCadenas.cadenas.length || !archivoCadenas.cadenas.every(c => c && /^[a-z0-9-]{1,30}$/.test(c.id || '') && !ids.has(c.id) && ids.add(c.id) && typeof c.nombre === 'string' && c.nombre.trim() && Array.isArray(c.banderas) && c.banderas.length && c.banderas.every(b => typeof b === 'string' && b.trim() && b === b.toLowerCase())))
    throw new Error('datos/cadenas.json no tiene la forma esperada (version 1; cadenas con id, nombre y banderas en minúscula)');
}
const datosCadenas = JSON.stringify({ version: 1, cadenas: archivoCadenas.cadenas.map(c => ({ id: c.id, nombre: c.nombre })) }).replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');
// Palabras de los avisos "Para mañana" de Hoy (Ronda 6, Etapa 50). Se valida la forma antes de incrustarlas.
const archivoAvisos = JSON.parse(await leer('datos/avisos-hoy.json'));
{
  const lista = a => Array.isArray(a) && a.length > 0 && a.every(x => typeof x === 'string' && x.trim() && x === x.toLowerCase() && !/[\u0300-\u036f]/.test(x.normalize('NFD')));
  const pal = archivoAvisos.legumbres && archivoAvisos.legumbres.palabras;
  if (archivoAvisos.version !== 1 || !pal || typeof pal !== 'object' || !Object.entries(pal).every(([k, v]) => /^[a-z]+$/.test(k) && ['el', 'la', 'los', 'las'].includes(v))
    || !lista(archivoAvisos.legumbres.excluir) || !lista(archivoAvisos.legumbres.remojo) || !lista(archivoAvisos.congelados && archivoAvisos.congelados.palabras) || !lista(archivoAvisos.congelados.excluir) || !lista(archivoAvisos.pasos && archivoAvisos.pasos.palabras)) throw new Error('datos/avisos-hoy.json no tiene la forma esperada (palabras en minúscula y sin tildes)');
}
// Frutas y verduras de estación (Ronda 6, Etapa 54; v20.11): listas por estación con su fuente citada.
const archivoEstacion = JSON.parse(await leer('datos/estacion.json'));
{
  const f = archivoEstacion.fuente, est = ['verano', 'otono', 'invierno', 'primavera'], meses = est.flatMap(t => (archivoEstacion.meses || {})[t] || []);
  const lista = a => Array.isArray(a) && a.length > 0 && a.every(x => typeof x === 'string' && x.trim() && x === x.toLowerCase());
  if (archivoEstacion.version !== 1 || !f || !f.nombre || !/^https:\/\//.test(f.url || '') || !/^\d{4}-\d{2}-\d{2}$/.test(f.fecha || '')
    || meses.length !== 12 || new Set(meses).size !== 12 || !est.every(t => archivoEstacion.temporadas && archivoEstacion.temporadas[t] && lista(archivoEstacion.temporadas[t].frutas) && lista(archivoEstacion.temporadas[t].verduras)))
    throw new Error('datos/estacion.json no tiene la forma esperada (fuente con nombre, url y fecha; 12 meses; frutas y verduras por estación, en minúscula)');
}
const datosEstacion = JSON.stringify(archivoEstacion).replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');
const datosAvisos = JSON.stringify(archivoAvisos).replace(/<\//g, '<\\/').split('\u2028').join('\\u2028').split('\u2029').join('\\u2029');

if (Buffer.byteLength(datosPrecios) > 100000) throw new Error('datos/precios.json pesa más de 100.000 bytes: ' + Buffer.byteLength(datosPrecios));

let html = await leer('fuente/plantilla.html');
// Tipografía de los títulos (Ronda 7): Fraunces (licencia OFL, fuente/fuentes/Fraunces-OFL.txt), woff2 con el subconjunto latino, incrustada en base64 (sin internet).
let estilos = (await leer('fuente/estilos.css')).replace(/\n+$/, '');
for (const peso of ['500', '700']) {
  const marca = `__FUENTE_FRAUNCES_${peso}__`;
  if (estilos.includes(marca)) estilos = unaVez(estilos, marca, 'data:font/woff2;base64,' + (await readFile(join(RAIZ, `fuente/fuentes/fraunces-latin-${peso}-normal.woff2`))).toString('base64'));
}
html = unaVez(html, '{{ESTILOS}}', estilos);
html = unaVez(html, '{{CUERPO}}', cuerpo);
html = unaVez(html, '{{CODIGO}}', unaVez(unaVez(unaVez(unaVez(unaVez(unaVez(unaVez(codigo, '__DATOS_NUTRICION__', datos), '__DATOS_PRECIOS__', datosPrecios), '__DATOS_ENVASES__', datosEnvases), '__DATOS_IDEAS__', datosIdeas), '__DATOS_AVISOS_HOY__', datosAvisos), '__DATOS_ESTACION__', datosEstacion), '__DATOS_CADENAS__', datosCadenas));
html = unaVez(html, '{{VERSION}}', version);
const sw = unaVez(await leer('fuente/sw.js'), '{{VERSION}}', version);

// Controles: el código tiene que compilar y no pueden quedar marcas sin reemplazar.
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
new vm.Script(script, { filename: 'index.html' });
new vm.Script(sw, { filename: 'sw.js' });
if (/\{\{[A-Z]+\}\}|__DATOS_NUTRICION__|__DATOS_PRECIOS__|__DATOS_ENVASES__|__DATOS_IDEAS__|__DATOS_AVISOS_HOY__|__DATOS_ESTACION__|__DATOS_CADENAS__|__FUENTE_FRAUNCES_\d+__/.test(html)) throw new Error('Quedaron marcas sin reemplazar en index.html');

const topeHtml = Math.min(1600000, Number(arg('--tope-html')) || 1600000), topeGzip = Math.min(440000, Number(arg('--tope-gzip')) || 440000);
if (Buffer.byteLength(html) > topeHtml) throw new Error(`index.html pesa más de ${topeHtml.toLocaleString('es-AR')} bytes: ${Buffer.byteLength(html)}`);
const pesoGzip = gzipSync(html).length;
if (pesoGzip > topeGzip) throw new Error(`index.html pesa más de ${topeGzip.toLocaleString('es-AR')} bytes con gzip: ${pesoGzip}`);

const salidas = { 'index.html': html, 'sw.js': sw };
if (args.includes('--verificar')) {
  let ok = true;
  for (const [archivo, contenido] of Object.entries(salidas)) {
    const actual = await readFile(join(RAIZ, archivo), 'utf8').catch(() => null);
    if (actual !== contenido) { console.error(`✗ ${archivo} no está al día con fuente/. Corré: node herramientas/construir.mjs`); ok = false }
  }
  if (ok) console.log(`✓ index.html y sw.js al día (versión ${version})`);
  process.exit(ok ? 0 : 1);
}
const destino = arg('--salida') || RAIZ;
await mkdir(destino, { recursive: true });
for (const [archivo, contenido] of Object.entries(salidas)) await writeFile(join(destino, archivo), contenido);
console.log(`✓ versión ${version}: index.html (${Buffer.byteLength(html)} bytes) y sw.js en ${destino}`);
