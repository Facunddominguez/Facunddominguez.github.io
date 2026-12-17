// Compara un datos/precios.json nuevo con el publicado: precio de la zona (GBA) de algunos ingredientes, el índice de cada cadena y los precios
// por cadena del arroz, la leche y el tomate. Solo imprime; no cambia nada. Uso: node herramientas/comparar-precios.mjs <nuevo.json> [<publicado.json>]
import { readFileSync } from 'node:fs';
const [nuevoArch, viejoArch = 'datos/precios.json'] = process.argv.slice(2);
if (!nuevoArch) { console.error('Uso: node herramientas/comparar-precios.mjs <nuevo.json> [<publicado.json>]'); process.exit(2) }
const nuevo = JSON.parse(readFileSync(nuevoArch, 'utf8')), viejo = JSON.parse(readFileSync(viejoArch, 'utf8'));
const porN = d => new Map(d.items.map(i => [i.n, i]));
const N = porN(nuevo), V = porN(viejo);
const zona = (i, r = 'GBA') => i && ((i.s && i.s[r]) || (i.p && i.p[r])) || null;
console.log(`SEPA publicado ${viejo.sepa && viejo.sepa.fecha} · nuevo ${nuevo.sepa && nuevo.sepa.fecha}`);
console.log('\n== Precio de la zona (GBA): publicado → nuevo');
const cambios = [];
for (const [n, i] of N) { const a = zona(V.get(n)), b = zona(i); if (a && b) cambios.push([n, a, b, b / a]) }
cambios.sort((x, y) => y[3] - x[3]);
const r = cambios.map(c => c[3]).sort((a, b) => a - b);
console.log(`ingredientes ${cambios.length} · cambio mediano ×${r[r.length >> 1].toFixed(2)} · p10 ×${r[Math.floor(r.length * 0.1)].toFixed(2)} · p90 ×${r[Math.floor(r.length * 0.9)].toFixed(2)}`);
for (const c of [...cambios.slice(0, 8), ...cambios.slice(-5)]) console.log(`  ${c[0]}: ${c[1]} → ${c[2]} (×${c[3].toFixed(2)})`);
for (const n of ['Arroz', 'Leche', 'Tomate', 'Papa', 'Huevo', 'Carne vacuna', 'Pollo', 'Fideos secos', 'Harina de trigo', 'Aceite']) { const a = zona(V.get(n)), b = zona(N.get(n)); if (a || b) console.log(`  · ${n}: ${a} → ${b}`) }
console.log('\n== Índice de cada cadena por región: lo que suele costar (ingredientes) · mismo producto');
for (const [reg, m] of Object.entries(nuevo.cadenasIndice || {})) console.log(`  ${reg}: ` + Object.entries(m).sort((a, b) => a[1][0] - b[1][0]).map(([c, x]) => `${c} ${x[0]} (${x[1]})${x.length === 3 ? ' · ' + x[2] : ''}`).join(' | '));
if (!nuevo.cadenasIndice) console.log('  (sin cadenasIndice)');
console.log('\n== Precio por cadena en GBA: publicado → nuevo');
for (const n of ['Arroz', 'Leche', 'Tomate', 'Fideos secos', 'Carne vacuna', 'Aceite', 'Yogur', 'Queso cremoso']) {
  const a = (viejo.cadenas || {})[n] || {}, b = (nuevo.cadenas || {})[n] || {};
  const ids = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  if (!ids.length) continue;
  console.log(`  ${n} (zona ${zona(N.get(n))}): ` + ids.map(c => `${c} ${(a[c] && a[c].GBA && a[c].GBA[0]) || '-'}→${(b[c] && b[c].GBA && b[c].GBA[0]) || '-'}`).join(' · '));
}
const cuenta = d => Object.values(d.cadenas || {}).reduce((t, x) => t + Object.values(x).reduce((u, y) => u + Object.keys(y).length, 0), 0);
console.log(`\nprecios por cadena publicados: ${cuenta(viejo)} → ${cuenta(nuevo)}`);
// Contra INDEC (relevado en todo tipo de comercios, independiente de SEPA): cuánto se aparta el precio de súper de cada uno, en los
// ingredientes que tienen los dos en GBA. Una mediana más chica quiere decir más parecido al promedio de INDEC.
const apartamiento = d => { const v = []; for (const i of d.items) if (i.s && i.s.GBA > 0 && i.p && i.p.GBA > 0) v.push([i.n, Math.abs(Math.log(i.s.GBA / i.p.GBA))]); return v };
const av = apartamiento(viejo), an = apartamiento(nuevo), med = v => { const s = v.map(x => x[1]).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN };
const comunes = an.filter(([n]) => av.some(x => x[0] === n));
const masCerca = comunes.filter(([n, x]) => x < av.find(y => y[0] === n)[1] - 0.01).length, masLejos = comunes.filter(([n, x]) => x > av.find(y => y[0] === n)[1] + 0.01).length;
console.log(`\n== Contra INDEC en GBA (${comunes.length} ingredientes con los dos): apartamiento mediano publicado ${(Math.exp(med(av)) * 100 - 100).toFixed(1)} % · nuevo ${(Math.exp(med(an)) * 100 - 100).toFixed(1)} % · más cerca ${masCerca}, más lejos ${masLejos}`);
