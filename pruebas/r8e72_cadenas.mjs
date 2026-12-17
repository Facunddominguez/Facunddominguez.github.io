// Ronda 8, Etapa 72 (precios por cadena): pruebas en Node, sin red y sin dependencias, de herramientas/actualizar-precios.mjs (Q-01) y de datos/cadenas.json (Q-03).
// Imprime una línea "PASA R8-Q-0N …" o "FALLA R8-Q-0N …" por prueba. Uso:
//   node pruebas/r8e72_cadenas.mjs            corre todas
//   node pruebas/r8e72_cadenas.mjs R8-Q-01    corre solo las de ese ítem (la compuerta lo usa así: falla si no hay ninguna o si alguna falla)
import { deflateRawSync } from 'node:zlib';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerSepa, componer, validar, cadenaDeBandera, leerCadenas, cadenasConocidas, CADENA_MIN_OBS, CADENA_MIN_SUCURSALES, MAX_BYTES_JSON, CADENA_MIN_EAN_REGION } from '../herramientas/actualizar-precios.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const filtro = process.argv[2] || '';
let fallas = 0, corridas = 0;
const ok = (nombre, cond, det = '') => {
  if (filtro && !nombre.startsWith(filtro + ' ')) return;
  corridas++; console.log((cond ? 'PASA ' : 'FALLA ') + nombre + (det ? ' · ' + det : '')); if (!cond) fallas++;
};

// ----- Escritor mínimo de ZIP, con o sin ZIP64 -----
// z64: cada entrada lleva sus tamaños y su posición en el campo extra 0x0001 (valores 0xFFFFFFFF en los de 32 bits) y el final
// usa el registro ZIP64 con su localizador, como los ZIP de más de 4 GB o de más de 65.535 entradas.
function zip(entradas, { z64 = false } = {}) {
  const partes = [], cd = []; let off = 0;
  const b64 = n => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b };
  for (const e of entradas) {
    const nom = Buffer.from(e.nombre), dat = e.comprimir ? deflateRawSync(e.datos) : e.datos, metodo = e.comprimir ? 8 : 0;
    const exLocal = z64 ? Buffer.concat([Buffer.from([1, 0, 16, 0]), b64(e.datos.length), b64(dat.length)]) : Buffer.alloc(0);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(z64 ? 45 : 20, 4); h.writeUInt16LE(metodo, 8);
    h.writeUInt32LE(z64 ? 0xffffffff : dat.length, 18); h.writeUInt32LE(z64 ? 0xffffffff : e.datos.length, 22); h.writeUInt16LE(nom.length, 26); h.writeUInt16LE(exLocal.length, 28);
    partes.push(h, nom, exLocal, dat);
    const exCd = z64 ? Buffer.concat([Buffer.from([1, 0, 24, 0]), b64(e.datos.length), b64(dat.length), b64(off)]) : Buffer.alloc(0);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(z64 ? 45 : 20, 4); c.writeUInt16LE(z64 ? 45 : 20, 6); c.writeUInt16LE(metodo, 10);
    c.writeUInt32LE(z64 ? 0xffffffff : dat.length, 20); c.writeUInt32LE(z64 ? 0xffffffff : e.datos.length, 24); c.writeUInt16LE(nom.length, 28); c.writeUInt16LE(exCd.length, 30);
    c.writeUInt32LE(z64 ? 0xffffffff : off, 42);
    cd.push(c, nom, exCd); off += 30 + nom.length + exLocal.length + dat.length;
  }
  const cdb = Buffer.concat(cd), fin = Buffer.alloc(22); fin.writeUInt32LE(0x06054b50, 0);
  if (!z64) {
    fin.writeUInt16LE(entradas.length, 8); fin.writeUInt16LE(entradas.length, 10); fin.writeUInt32LE(cdb.length, 12); fin.writeUInt32LE(off, 16);
    return Buffer.concat([...partes, cdb, fin]);
  }
  const r64 = Buffer.alloc(56); r64.writeUInt32LE(0x06064b50, 0); r64.writeBigUInt64LE(44n, 4); r64.writeUInt16LE(45, 12); r64.writeUInt16LE(45, 14);
  r64.writeBigUInt64LE(BigInt(entradas.length), 24); r64.writeBigUInt64LE(BigInt(entradas.length), 32); r64.writeBigUInt64LE(BigInt(cdb.length), 40); r64.writeBigUInt64LE(BigInt(off), 48);
  const loc = Buffer.alloc(20); loc.writeUInt32LE(0x07064b50, 0); loc.writeBigUInt64LE(BigInt(off + cdb.length), 8); loc.writeUInt32LE(1, 16);
  fin.writeUInt16LE(0xffff, 8); fin.writeUInt16LE(0xffff, 10); fin.writeUInt32LE(0xffffffff, 12); fin.writeUInt32LE(0xffffffff, 16);
  return Buffer.concat([...partes, cdb, r64, loc, fin]);
}
const SUC = 'id_comercio|id_bandera|id_sucursal|sucursales_nombre|sucursales_tipo|sucursales_calle|sucursales_numero|sucursales_latitud|sucursales_longitud|sucursales_observaciones|sucursales_barrio|sucursales_codigo_postal|sucursales_localidad|sucursales_provincia|sucursales_lunes_horario_atencion|sucursales_martes_horario_atencion|sucursales_miercoles_horario_atencion|sucursales_jueves_horario_atencion|sucursales_viernes_horario_atencion|sucursales_sabado_horario_atencion|sucursales_domingo_horario_atencion';
const PROD = 'id_comercio|id_bandera|id_sucursal|id_producto|productos_ean|productos_descripcion|productos_cantidad_presentacion|productos_unidad_medida_presentacion|productos_marca|productos_precio_lista|productos_precio_referencia|productos_cantidad_referencia|productos_unidad_medida_referencia|productos_precio_unitario_promo1|productos_leyenda_promo1|productos_precio_unitario_promo2|productos_leyenda_promo2';
const COM = 'id_comercio|id_bandera|comercio_cuit|comercio_razon_social|comercio_bandera_nombre|comercio_bandera_url|comercio_ultima_actualizacion|comercio_version_sepa';
const suc = (com, id, cp, prov) => `${com}|1|${id}|S${id}|Supermercado|Calle|1|0|0||Barrio|${cp}|Loc|${prov}|||||||`;
const prod = (com, sucId, desc, p) => `${com}|1|${sucId}|779${com}${sucId}|1|${desc}|1.00|kg||${p}|${p}|1.00|kg||||`;
// Un comercio con `sucursales` sucursales de GBA, `porSuc` precios en cada una, y la bandera que dice comercio.csv (null = sin comercio.csv).
function comercio(com, bandera, sucursales, precios, porSuc) {
  const filas = [];
  for (let s = 1; s <= sucursales; s++) for (let k = 0; k < porSuc; k++) filas.push(prod(com, s, 'ZANAHORIA ELEGIDA', precios[(s + k) % precios.length]));
  const entradas = [
    { nombre: 'sucursales.csv', datos: Buffer.from([SUC, ...Array.from({ length: sucursales }, (_, i) => suc(com, i + 1, 'C1073AAQ', 'AR-C'))].join('\r\n') + '\r\n'), comprimir: true },
    { nombre: 'productos.csv', datos: Buffer.from([PROD, ...filas].join('\n') + '\n'), comprimir: true },
  ];
  if (bandera !== null) entradas.push({ nombre: 'comercio.csv', datos: Buffer.from([COM, `${com}|1|30-1|Razón ${com}|${bandera}|http://x|2026-11-02|1.0`].join('\r\n') + '\r\n'), comprimir: true });
  return zip(entradas, {});
}
const MAPA = { items: [{ n: 'Zanahoria', b: 'kg', sepa: { q: ['zanahoria'], ini: true, t: [0.9, 6] } }] };
const sepaZip = comercios => zip([
  { nombre: '2026-11-02/', datos: Buffer.alloc(0) },
  ...comercios.map((c, i) => ({ nombre: `2026-11-02/sepa_1_comercio-sepa-${i + 1}_2026-11-02_09-05-10.zip`, datos: comercio(...c) })),
], {});

const dir = mkdtempSync(join(tmpdir(), 'r8e72-'));
try {
  // ---------- Q-03: las banderas de SEPA y los nombres del armado ----------
  const cadenas = cadenasConocidas();
  const nombres = cadenas.map(c => c.nombre);
  ok('R8-Q-03 datos/cadenas.json traduce las banderas de SEPA a los nombres visibles del armado (Coto, Carrefour, Día, Jumbo, Disco, Vea, ChangoMás y La Anónima), sin logos', JSON.stringify(nombres) === JSON.stringify(['Coto', 'Carrefour', 'Día', 'Jumbo', 'Disco', 'Vea', 'ChangoMás', 'La Anónima']) && cadenas.every(c => !/logo|\.png|\.svg|http/i.test(JSON.stringify(c))), nombres.join());
  const casos = { 'COTO CICSA': 'coto', 'Hipermercado Carrefour': 'carrefour', 'Carrefour Express': 'carrefour', 'Día %': 'dia', 'DIA Argentina S.A.': 'dia', 'Jumbo': 'jumbo', 'Disco': 'disco', 'Vea': 'vea', 'Changomás': 'changomas', 'Chango Más': 'changomas', 'La Anónima': 'la-anonima', 'Diarco': null, 'Super Disconti': null, 'Mercado Central': null, '': null };
  const mal = Object.entries(casos).filter(([b, id]) => cadenaDeBandera(b) !== id).map(([b, id]) => `${b} → ${cadenaDeBandera(b)} (esperaba ${id})`);
  ok('R8-Q-03 cada bandera se reconoce por palabras enteras ("COTO CICSA" es Coto, "Día %" es Día; "Diarco" o "Disconti" no son de ninguna)', mal.length === 0, mal.join(' | '));
  ok('R8-Q-03 un datos/cadenas.json con una cadena rota, repetida o con banderas con tildes o mayúsculas se rechaza', ['{"version":1,"cadenas":[{"id":"Coto","nombre":"Coto","banderas":["coto"]}]}', '{"version":1,"cadenas":[{"id":"coto","nombre":"Coto","banderas":["Coto"]}]}', '{"version":1,"cadenas":[{"id":"coto","nombre":"Coto","banderas":["coto"]},{"id":"coto","nombre":"Coto","banderas":["coto"]}]}', '{"version":2,"cadenas":[]}'].every(t => { try { leerCadenas(t); return false } catch (e) { return true } }));

  // ---------- Q-01: la mediana por cadena ----------
  // Cuatro comercios: Coto (4 sucursales × 4 precios), Carrefour (solo 2 sucursales × 10 precios), Día (3 sucursales × 4) y uno sin bandera conocida.
  const archivo = join(dir, 'cadenas.zip');
  writeFileSync(archivo, sepaZip([[1, 'COTO CICSA', 4, [1800, 1900, 2000, 2100], 4], [2, 'Hipermercado Carrefour', 2, [2800, 3000, 3100], 10], [3, 'Día %', 3, [2400, 2500, 2600], 4], [4, 'Almacén de barrio', 3, [3500, 3600, 3700], 5]]));
  const r = await leerSepa(archivo, MAPA);
  const porCad = r.cadenas.get('Zanahoria');
  const coto = porCad && porCad.get('coto') && porCad.get('coto').get('GBA'), dia = porCad && porCad.get('dia') && porCad.get('dia').get('GBA');
  ok(`R8-Q-01 leerSepa saca la mediana por cadena (la bandera sale de comercio.csv) en cada región con ${CADENA_MIN_OBS} observaciones o más en ${CADENA_MIN_SUCURSALES} sucursales o más: Coto y Día sí`, !!coto && !!dia && coto.n === 16 && coto.suc === 4 && Math.abs(coto.med - 1950) <= 100 && dia.n === 12 && dia.suc === 3 && Math.abs(dia.med - 2500) <= 100, JSON.stringify({ coto, dia }));
  ok('R8-Q-01 una cadena con menos de 3 sucursales en la región (Carrefour, con 2) o sin bandera conocida no se publica, aunque tenga muchas observaciones', !(porCad && porCad.get('carrefour')) && porCad && porCad.size === 2, porCad ? [...porCad.keys()].join() : 'sin cadenas');
  ok('R8-Q-01 el precio general de la región no cambia por mirar las cadenas (la mediana de GBA sigue saliendo de todos los comercios)', r.items.get('Zanahoria').get('GBA').com === 4 && r.items.get('Zanahoria').get('GBA').n === 16 + 20 + 12 + 15, JSON.stringify(r.items.get('Zanahoria').get('GBA')));
  // Sin comercio.csv no hay cadenas, y el resto sigue andando.
  const sinCom = join(dir, 'sin-comercio.zip');
  writeFileSync(sinCom, sepaZip([[1, null, 4, [1800, 1900], 4], [2, null, 3, [2800, 3000], 4], [3, null, 3, [2400, 2500], 4]]));
  const r2 = await leerSepa(sinCom, MAPA);
  ok('R8-Q-01 un ZIP sin comercio.csv (sin nombres de bandera) no da ninguna cadena y los precios por región siguen igual', r2.cadenas.size === 0 && !!r2.items.get('Zanahoria') && r2.items.get('Zanahoria').has('GBA'));
  // El JSON: campo opcional "cadenas".
  const previo = JSON.parse(readFileSync(join(RAIZ, 'datos/precios.json'), 'utf8'));
  const base = { version: 1, mes: previo.mes, fuente: previo.fuente, items: [{ n: 'Zanahoria', b: 'kg', k: 'verduras', p: { GBA: 2500 } }], regiones: previo.regiones };
  const { datos } = componer({ previo: base, indec: null, sepa: r, mapa: { items: [{ n: 'Zanahoria', b: 'kg', cat: 'verduras' }] }, hoy: '2026-11-03' });
  const catalogo = new Set(['Zanahoria']);
  const c = datos.cadenas && datos.cadenas.Zanahoria;
  ok('R8-Q-01 componer() guarda las cadenas en el campo opcional "cadenas" de datos/precios.json: { ingrediente: { cadena: { región: [precio, observaciones, sucursales] } } }', !!c && Array.isArray(c.coto.GBA) && c.coto.GBA.length === 3 && c.coto.GBA[1] === 16 && c.coto.GBA[2] === 4 && Math.abs(c.coto.GBA[0] - 1950) <= 100 && !!c.dia && !c.carrefour, JSON.stringify(datos.cadenas));
  ok('R8-Q-01 el archivo con cadenas pasa las validaciones de siempre, y uno sin el campo (como el de hoy) sigue siendo válido', validar(datos, { catalogo, hoy: '2026-11-03' }).length === 0 && validar(JSON.parse(readFileSync(join(RAIZ, 'datos/precios.json'), 'utf8')), { catalogo: new Set(JSON.parse(readFileSync(join(RAIZ, 'datos/precios.json'), 'utf8')).items.map(i => i.n)), hoy: '2030-01-01' }).filter(x => /cadena/i.test(x)).length === 0, validar(datos, { catalogo, hoy: '2026-11-03' }).join(' | '));
  const clon = o => JSON.parse(JSON.stringify(o));
  const malo = f => { const d = clon(datos); f(d); return validar(d, { catalogo, hoy: '2026-11-03' }).filter(x => /cadenas/.test(x)).length > 0 };
  ok('R8-Q-01 las validaciones rechazan una cadena desconocida, una región inventada, menos de 10 observaciones o de 3 sucursales, un precio fuera de 0,4 a 2,5 veces el de la región, un ingrediente que no está y un formato roto',
    malo(d => { d.cadenas.Zanahoria.supermercadoX = d.cadenas.Zanahoria.coto }) && malo(d => { d.cadenas.Zanahoria.coto.Atlantida = [1900, 20, 5] }) && malo(d => { d.cadenas.Zanahoria.coto.GBA = [1900, 9, 5] }) && malo(d => { d.cadenas.Zanahoria.coto.GBA = [1900, 20, 2] })
    && malo(d => { d.cadenas.Zanahoria.coto.GBA = [9000, 20, 5] }) && malo(d => { d.cadenas.Papa = { coto: { GBA: [1900, 20, 5] } } }) && malo(d => { d.cadenas.Zanahoria.coto.GBA = 1900 }) && malo(d => { d.cadenas = [] }));
  // Sin red: si la fuente trae pocas cadenas la tarea sigue; si el archivo previo tenía cadenas y esta vez no hay SEPA, se conservan.
  const { datos: conservado } = componer({ previo: datos, indec: null, sepa: null, mapa: { items: [{ n: 'Zanahoria', b: 'kg', cat: 'verduras' }] }, hoy: '2026-11-10' });
  ok('R8-Q-01 si esa vez no se pudo bajar SEPA, se conservan las cadenas del archivo anterior', JSON.stringify(conservado.cadenas) === JSON.stringify(datos.cadenas));
  // El tope de tamaño: si las cadenas hacen pasar el archivo del tope, se sacan primero las de menos observaciones.
  const muchos = { ...datos, items: datos.items };
  ok(`R8-Q-01 el tope de tamaño del archivo es de ${MAX_BYTES_JSON} bytes y el archivo real sigue por debajo`, Buffer.byteLength(JSON.stringify(previo)) < MAX_BYTES_JSON - 1000, String(Buffer.byteLength(JSON.stringify(previo))));

  // ---------- v22.15.0: precio por cadena con los mismos productos y precio de la zona con cada empresa pesando igual ----------
  // Arroz en GBA: 21 productos con código de barras que venden cuatro empresas. Día (12 sucursales) los tiene al precio base, Coto un 10 % más,
  // Disco un 20 % más y un almacén sin bandera conocida un 15 % más. Disco vende además dos arroces premium (a más del doble) que nadie más tiene.
  const EANS = Array.from({ length: 21 }, (_, i) => [String(7790000000000 + i), 2000 + 50 * i]);
  const empresa = (com, bandera, sucursales, factor, extras = []) => {
    const filas = [];
    for (let su = 1; su <= sucursales; su++) {
      for (const [ean, base] of EANS) filas.push(`${com}|1|${su}|${ean}|1|ARROZ LARGO FINO 1 KG|1.00|kg||${Math.round(base * factor)}|${Math.round(base * factor)}|1.00|kg||||`);
      for (const [ean, precio] of extras) filas.push(`${com}|1|${su}|${ean}|1|ARROZ YAMANI PREMIUM 1 KG|1.00|kg||${precio}|${precio}|1.00|kg||||`);
    }
    const entradas = [
      { nombre: 'sucursales.csv', datos: Buffer.from([SUC, ...Array.from({ length: sucursales }, (_, i) => suc(com, i + 1, 'C1073AAQ', 'AR-C'))].join('\r\n') + '\r\n'), comprimir: true },
      { nombre: 'productos.csv', datos: Buffer.from([PROD, ...filas].join('\n') + '\n'), comprimir: true },
      { nombre: 'comercio.csv', datos: Buffer.from([COM, `${com}|1|30-1|Razón ${com}|${bandera}|http://x|2026-11-02|1.0`].join('\r\n') + '\r\n'), comprimir: true },
    ];
    return zip(entradas, {});
  };
  const PREMIUM = [['7799999000001', 6000], ['7799999000002', 6200], ['7799999000003', 6400]];
  const arrozZip = join(dir, 'arroz.zip');
  writeFileSync(arrozZip, zip([
    { nombre: '2026-11-02/', datos: Buffer.alloc(0) },
    { nombre: '2026-11-02/sepa_1_comercio-sepa-1_2026-11-02_09-05-10.zip', datos: empresa(1, 'Día %', 12, 1) },
    { nombre: '2026-11-02/sepa_1_comercio-sepa-2_2026-11-02_09-05-10.zip', datos: empresa(2, 'COTO CICSA', 4, 1.1) },
    { nombre: '2026-11-02/sepa_1_comercio-sepa-3_2026-11-02_09-05-10.zip', datos: empresa(3, 'Disco', 3, 1.2, PREMIUM) },
    { nombre: '2026-11-02/sepa_1_comercio-sepa-4_2026-11-02_09-05-10.zip', datos: empresa(4, 'Almacén de barrio', 3, 1.15) },
  ], {}));
  const MAPA_ARROZ = { items: [{ n: 'Arroz', b: 'kg', cat: 'almacén', sepa: { q: ['arroz'], ini: true, t: [0.9, 6] } }] };
  const ra = await leerSepa(arrozZip, MAPA_ARROZ);
  const ca = ra.cadenas.get('Arroz'), ix = id => ca && ca.get(id) && ca.get(id).get('GBA');
  const cerca = (a, b, t = 0.01) => Math.abs(a - b) <= t;
  // Referencia de cada producto: la mediana de las 4 empresas = 1,125 × base. Día 1/1,125 = 0,889; Coto 1,1/1,125 = 0,978; Disco 1,2/1,125 = 1,067.
  ok('V22150-cadenas cada cadena se compara con los mismos productos (mismo código de barras): Día 0,89, Coto 0,98 y Disco 1,07 del precio de referencia, con 21 productos cada una',
    !!ix('dia') && !!ix('coto') && !!ix('disco') && cerca(ix('dia').indice, 0.889) && cerca(ix('coto').indice, 0.978) && cerca(ix('disco').indice, 1.067) && ix('disco').eans === 21,
    JSON.stringify(['dia', 'coto', 'disco'].map(c => ix(c) && [c, ix(c).indice.toFixed(3), ix(c).eans])));
  const zona = ra.items.get('Arroz').get('GBA');
  // Medianas por empresa: Día 2500, Coto 2750, almacén 2875, Disco 3000 (sin los premium sería 3000 igual: son 3 de 24) → mediana de las 4 = 2812,5.
  const todas = []; for (const [, b] of EANS) { for (let k = 0; k < 12; k++) todas.push(b); for (let k = 0; k < 4; k++) todas.push(b * 1.1); for (let k = 0; k < 3; k++) todas.push(b * 1.2, b * 1.15) }
  todas.sort((a, b) => a - b);
  const medPorSucursal = (todas[(todas.length - 1) >> 1] + todas[todas.length >> 1]) / 2;
  ok('V22150-cadenas el precio de la zona es la mediana de las medianas de cada empresa: las 12 sucursales de Día ya no lo definen (antes daba ' + Math.round(medPorSucursal) + ')',
    cerca(zona.med, 2812.5, 30) && zona.med > medPorSucursal + 100 && zona.com === 4, Math.round(zona.med) + ' · ' + JSON.stringify({ n: zona.n, com: zona.com }));
  ok('V22150-cadenas el precio de la zona queda dentro del rango del 25 % al 75 % que se publica con él (si no, la validación rechaza el archivo)', zona.p25 <= zona.med && zona.med <= zona.p75, JSON.stringify([zona.p25, zona.med, zona.p75].map(Math.round)));
  // Tres empresas con 3 sucursales a ~5.000 y una con 30 sucursales a ~2.000: la mediana de las empresas (5.000) cae fuera del rango de todas
  // las observaciones (casi todas de la empresa grande) y queda en su borde.
  const bordeZip = join(dir, 'borde.zip');
  writeFileSync(bordeZip, sepaZip([[1, 'Día %', 30, [1900, 2000, 2100], 4], [2, 'COTO CICSA', 3, [4900, 5000, 5100], 4], [3, 'Disco', 3, [4900, 5000, 5100], 4], [4, 'Otro almacén', 3, [4900, 5000, 5100], 4]]));
  const zb = (await leerSepa(bordeZip, MAPA)).items.get('Zanahoria').get('GBA');
  ok('V22150-cadenas si la mediana de las empresas cae fuera de ese rango, queda en el borde (acá, en el 75 %)', zb.med === zb.p75 && zb.p25 <= zb.med, JSON.stringify([zb.p25, zb.med, zb.p75].map(Math.round)));
  const baseA = { version: 1, mes: previo.mes, fuente: previo.fuente, items: [{ n: 'Arroz', b: 'kg', k: 'almacén', p: { GBA: 2700 } }], regiones: previo.regiones };
  const { datos: da } = componer({ previo: baseA, indec: null, sepa: ra, mapa: MAPA_ARROZ, hoy: '2026-11-03' });
  const ref = da.items.find(i => i.n === 'Arroz').s.GBA, disco = da.cadenas.Arroz.disco.GBA[0];
  ok('V22150-cadenas los arroces premium que solo vende Disco no lo encarecen: su precio es el de la zona × 1,07, y no la mediana de lo que vende',
    cerca(disco / ref, 1.067, 0.02) && disco < ix('disco').med, `zona ${ref} · Disco ${disco} · mediana de Disco ${Math.round(ix('disco').med)}`);
  ok('V22150-cadenas componer() guarda el índice general de cada cadena por región en "cadenasIndice": { GBA: { dia: [0.89, 21], coto: [0.98, 21], disco: [1.07, 21] } }',
    !!da.cadenasIndice && JSON.stringify(da.cadenasIndice.GBA) === JSON.stringify({ dia: [0.89, 21], coto: [0.98, 21], disco: [1.07, 21] }), JSON.stringify(da.cadenasIndice));
  const catA = new Set(['Arroz']);
  const maloI = f => { const d = clon(da); f(d); return validar(d, { catalogo: catA, hoy: '2026-11-03' }).some(x => /cadenasIndice/.test(x)) };
  ok(`V22150-cadenas el índice pasa las validaciones y se rechaza uno fuera de 0,5 a 2, con menos de ${CADENA_MIN_EAN_REGION} productos, de una cadena desconocida o de una región inventada`,
    validar(da, { catalogo: catA, hoy: '2026-11-03' }).length === 0 && maloI(d => { d.cadenasIndice.GBA.dia = [3, 21] }) && maloI(d => { d.cadenasIndice.GBA.dia = [0.9, 5] })
    && maloI(d => { d.cadenasIndice.GBA.supermercadoX = [1, 30] }) && maloI(d => { d.cadenasIndice.Atlantida = { dia: [1, 30] } }), validar(da, { catalogo: catA, hoy: '2026-11-03' }).join(' | '));
  const { datos: daSin } = componer({ previo: da, indec: null, sepa: null, mapa: MAPA_ARROZ, hoy: '2026-11-10' });
  ok('V22150-cadenas si esa vez no se pudo bajar SEPA, se conserva el índice anterior', JSON.stringify(daSin.cadenasIndice) === JSON.stringify(da.cadenasIndice));
  // Sin productos iguales (verdura suelta): la mediana de la cadena se publica solo si no se aparta más de 1,5 veces de la región.
  const sueltaZip = join(dir, 'suelta.zip');
  writeFileSync(sueltaZip, sepaZip([[1, 'COTO CICSA', 4, [5000, 5200, 5400], 4], [2, 'Día %', 3, [2400, 2500, 2600], 4], [3, 'Almacén de barrio', 3, [2600, 2700, 2800], 5], [4, 'Otro almacén', 3, [2500, 2600, 2700], 4]]));
  const rs = await leerSepa(sueltaZip, MAPA);
  const { datos: ds } = componer({ previo: base, indec: null, sepa: rs, mapa: { items: [{ n: 'Zanahoria', b: 'kg', cat: 'verduras' }] }, hoy: '2026-11-03' });
  const zs = ds.items.find(i => i.n === 'Zanahoria').s.GBA, cs = (ds.cadenas && ds.cadenas.Zanahoria) || {};
  ok('V22150-cadenas sin productos iguales para comparar, una cadena a más de 1,5 veces de la zona no se publica (Coto a ~5.200 con la zona a ~2.650) y una cercana sí (Día)',
    !cs.coto && !!cs.dia && rs.cadenas.get('Zanahoria').get('coto') && !(rs.cadenas.get('Zanahoria').get('coto').get('GBA').indice), `zona ${zs} · ${JSON.stringify(cs)}`);
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(`${corridas - fallas}/${corridas}`);
if (filtro && corridas === 0) { console.log(`FALLA no hay pruebas ${filtro}`); process.exit(1) }
process.exit(fallas ? 1 : 0);
