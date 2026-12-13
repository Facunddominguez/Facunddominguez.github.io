// R8 · Etapa 75 (Recetario: platos nuevos): ítems N-01 a N-04 de docs/ronda-8-lista.md. Miran el recetario incrustado en la app y lo que se ve en pantalla.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const abrirReal = (iso, datos) => H.abrirEn(iso, datos, { recetario: true }); // el recetario de hoy (las pruebas viejas usan el congelado de la v21.7.1)
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const viejo = (await (await fetch("/tests/fixtures/ideas-v21.7.1.json", { cache: "no-store" })).json()).ideas;
  try {
  await abrirReal("2026-11-23", { ...H.MARCA });
  const todas = JSON.parse(ev("JSON.stringify(IDEAS_DATOS.ideas)"));
  const nuevas = todas.slice(100);
  // ---- N-01 ----
  ok(`R8-N-01 hay ${nuevas.length} recetas nuevas (200 o más) con "fuente":"propia", después de las 100 de hoy, y ${todas.length} en total (300 o más)`,
    nuevas.length >= 200 && todas.length >= 300 && nuevas.every(i => i.fuente === "propia") && todas.slice(0, 100).every(i => i.fuente === undefined) && viejo.every((v, n) => todas[n].text === v.text), `${nuevas.length}/${todas.length}`);
  const platos = todas.filter(i => i.tipo === "plato"), des = todas.filter(i => i.tipo === "desayuno");
  const cuenta = [
    ["120 almuerzos o cenas equilibrados", platos.filter(i => i.estilo === "equilibrado").length, 120],
    ["60 clásicos de casa", platos.filter(i => i.estilo === "casero").length, 60],
    ["40 desayunos", des.filter(i => i.etiquetas.includes("desayuno")).length, 40],
    ["40 meriendas", des.filter(i => i.etiquetas.includes("merienda")).length, 40],
    ["30 vegetarianas", todas.filter(i => i.etiquetas.includes("vegetariano")).length, 30],
    ["30 de 20 minutos o menos", todas.filter(i => i.minutos <= 20).length, 30],
    ["25 solo con hornallas", todas.filter(i => i.equipos.length === 1 && i.equipos[0] === "hornallas").length, 25],
    ["15 de olla (6 porciones o más)", todas.filter(i => i.etiquetas.includes("de olla") && i.porciones >= 6).length, 15],
    ["20 para llevar", todas.filter(i => i.etiquetas.includes("para llevar")).length, 20]
  ];
  for (const [que, n, min] of cuenta) ok(`R8-N-01 el recetario tiene ${que} o más (hay ${n})`, n >= min, `${n}/${min}`);
  ok("R8-N-01 los clásicos de casa argentinos que pide la especificación están (milanesas, napolitana, empanadas, pizza, tartas, tortilla de papas, gramajo, guiso de lentejas, locro, carbonada, puchero, pastel de papa, polenta con estofado, ñoquis, ravioles, canelones, lasaña, arroz con pollo, pollo al horno con papas, bondiola, matambre a la pizza, hamburguesas, chop suey, salpicón)",
    ["milanesa", "napolitana", "empanada", "pizza", "tarta", "tortilla de papas", "gramajo", "lentejas", "locro", "carbonada", "puchero", "pastel de papa", "polenta", "ñoquis", "ravioles", "canelones", "lasa", "arroz con pollo", "pollo al horno con papas", "bondiola", "matambre", "hamburguesa", "chop suey", "salpicón"].every(p => todas.some(i => norm(i.text).includes(norm(p)))),
    ["milanesa", "napolitana", "empanada", "pizza", "tarta", "tortilla de papas", "gramajo", "lentejas", "locro", "carbonada", "puchero", "pastel de papa", "polenta", "ñoquis", "ravioles", "canelones", "lasa", "arroz con pollo", "pollo al horno con papas", "bondiola", "matambre", "hamburguesa", "chop suey", "salpicón"].filter(p => !todas.some(i => norm(i.text).includes(norm(p)))).join(","));
  ok("R8-N-01 los horneados caseros están (budín, scones, chipá, pan casero, bizcochuelo, alfajores de maicena, tortitas)", ["budín", "scones", "chipá", "pan casero", "bizcochuelo", "alfajores de maicena", "tortitas"].every(p => des.some(i => norm(i.text).includes(norm(p)))));
  // ---- N-02 ----
  const sinNombrar = JSON.parse(ev("JSON.stringify(IDEAS_DATOS.ideas.filter(i => Receta.sinNombrar(i.cantidades, i.pasos).length).map(i => i.text))"));
  const pasosMal = nuevas.filter(i => { const n = i.pasos.length; return i.pasos.some(p => p.length > 220 || !p.trim()) || (i.tipo === "plato" ? n < 4 || n > 12 : n < 2 || n > 6) }).map(i => i.text);
  ok("R8-N-02 todas las recetas nuevas tienen pasos con el largo y la cantidad pedidos (4 a 12 en platos, 2 a 6 en desayunos, 220 caracteres) y cada ingrediente está nombrado en algún paso", !sinNombrar.length && !pasosMal.length, sinNombrar.concat(pasosMal).slice(0, 3).join(" | "));
  const tiempos = nuevas.filter(i => !(Number.isFinite(i.prep) && Number.isFinite(i.coccion) && i.minutos === i.prep + i.coccion)).map(i => i.text);
  ok("R8-N-02 minutos es prep + coccion en todas, y ningún tiempo es imposible (de 3 minutos a 4 horas)", !tiempos.length && nuevas.every(i => i.minutos >= 3 && i.minutos <= 240), tiempos.slice(0, 3).join(" | "));
  const animales = /^(pollo|muslo de pollo|carne|merluza|salm|lenguado|caballa|sardina|at[uú]n|carr[eé]|asado|bondiola|vac[ií]o)/i;
  const rangos = nuevas.filter(i => i.tipo === "plato").flatMap(i => i.cantidades.filter(c => c[2] === "g").map(c => [i.text, c[0], c[1]]))
    .filter(([t, n, g]) => (animales.test(norm(n)) && (g < 50 || g > 250)) || (/^(fideos|arroz|polenta|quinoa|cuscus)/.test(norm(n)) && (g < 35 || g > 120)) || (g <= 0));
  ok("R8-N-02 las cantidades están en rangos plausibles por porción (proteína animal de 50 a 250 g, pasta, arroz y cereal seco de 35 a 120 g)", rangos.length === 0, rangos.slice(0, 3).map(r => r.join(":")).join(" | "));
  const equilibradasMal = JSON.parse(ev(`JSON.stringify(data.menuCatalog.filter(i => i.estilo === "equilibrado" && i.fuente === "propia").filter(i => { const g = i.ingredientes || {}; return !((g.verduras||[]).length && ((g.almidones||[]).length + (g.legCarb||[]).length) && ((g.proteinas||[]).length + (g.legProt||[]).length)) }).map(i => i.text))`));
  ok("R8-N-02 toda receta nueva 'equilibrada' tiene verduras, almidón y proteína en el platito", equilibradasMal.length === 0, equilibradasMal.slice(0, 3).join(" | "));
  const verd = JSON.parse(ev(`JSON.stringify((() => {
    const n1 = t => normalizeSearchText(String(t)).replace(/\\(.*$/, "").trim(), p1 = t => n1(t).split(" ")[0];
    const cl = (data.verduras || []).map(x => Array.isArray(x) ? x[0] : x).filter(x => !/^opcion/.test(n1(x))).map(x => [n1(x), p1(x)]);
    const esV = n => { const a = n1(n), p = p1(n); return cl.some(([b, q]) => a === b || (p && p === q)) };
    return data.menuCatalog.filter(i => i.estilo === "equilibrado").filter(i => i.cantidades.filter(c => esV(c[0])).reduce((t, c) => t + (c[2] === "g" ? c[1] : c[2] === "unidad" ? c[1] * 150 : 0), 0) < 150).map(i => i.text)
  })())`));
  ok("R8-N-02 todo plato equilibrado lleva 150 g o más de verdura", verd.length === 0, verd.slice(0, 3).join(" | "));
  // precio y nutrición para el 95 % de los ingredientes o más
  const cob = JSON.parse(ev(`JSON.stringify((() => {
    let filas = 0, conPrecio = 0, conNut = 0; const sinP = new Set(), sinN = new Set();
    for (const i of IDEAS_DATOS.ideas) for (const [name, quantity, unit] of i.cantidades) {
      if (esBasicoDeAlacena(name)) continue;
      filas++;
      const c = costoDeFilas([{ name, quantity, unit }], 1);
      if (c.sinPrecio === 0) conPrecio++; else sinP.add(name);
      const r = recipeNutrition({ rows: [{ name, quantity, unit }], yield: 1 });
      if (!r.missing.length) conNut++; else sinN.add(name);
    }
    return { filas, conPrecio, conNut, sinP: [...sinP], sinN: [...sinN] }
  })())`));
  ok(`R8-N-02 el ${(100 * cob.conPrecio / cob.filas).toFixed(1)} % de los ingredientes tiene precio y el ${(100 * cob.conNut / cob.filas).toFixed(1)} % tiene nutrición (95 % o más); sin precio: ${cob.sinP.join(", ")}`, cob.conPrecio / cob.filas >= 0.95 && cob.conNut / cob.filas >= 0.95, `sin nutrición: ${cob.sinN.join(", ")}`);
  const sinFuente = nuevas.filter(i => !/^[A-ZÁÉÍÓÚÑ]/.test(i.text) || i.text.length > 120).map(i => i.text);
  ok("R8-N-02 cada receta nueva tiene nombre, nombre corto y lleva 'fuente':'propia'; el texto está en voseo", !sinFuente.length && nuevas.every(i => i.corto && i.corto.length <= 60 && i.pasos.every(p => !/\b(mezcla|agrega|cocina|pon[eé]|corta|bate|hierve)\b\s/i.test(p.split(" ")[0] + " "))), sinFuente.slice(0, 3).join(" | "));
  // ---- N-03 ----
  const conVar = todas.filter(i => i.variantes);
  ok(`R8-N-03 hay ${conVar.length} recetas con variantes (40 o más)`, conVar.length >= 40);
  const malVar = [];
  for (const i of conVar) {
    const fs = JSON.parse(ev(`JSON.stringify(Receta.formas(data.menuCatalog.concat(data.desayunoCatalog).find(x => x.text === ${JSON.stringify(i.text)})))`));
    const base = fs[0];
    for (const f of fs.slice(1)) if (!f.pasos.length || JSON.stringify(f.pasos) === JSON.stringify(base.pasos) || !(f.minutos > 0) || JSON.stringify(f.equipos) === JSON.stringify(base.equipos) || !f.nombre) malVar.push(i.text + " / " + f.nombre);
  }
  ok("R8-N-03 cada variante tiene sus pasos, sus minutos y equipos distintos de la principal", malVar.length === 0, malVar.slice(0, 3).join(" | "));
  const sobre = ["milanesa", "papa", "pollo", "empanada", "tarta", "croqueta"].filter(p => !conVar.some(i => norm(i.text).includes(p)));
  ok("R8-N-03 las variantes cubren milanesas, papas, pollo, empanadas y croquetas (y formas de horno, sartén, freidora de aire y microondas)", sobre.length <= 1 && ["horno", "hornallas", "freidora", "microondas"].every(e => conVar.some(i => i.variantes.some(v => v.equipos.includes(e)))), sobre.join(","));
  // ---- N-04 ----
  const estacionN = JSON.parse(ev(`JSON.stringify(data.menuCatalog.concat(data.desayunoCatalog).filter(i => i.fuente === "propia" && Estacion.deLista(i.cantidades.map(c => c[0])).length).map(i => i.text))`));
  ok(`R8-N-04 ${estacionN.length} recetas nuevas llevan algo de estación en noviembre (la marca sale de sus cantidades, como en las de siempre)`, estacionN.length >= 40, String(estacionN.length));
  ev('openTab("semana"); abrirSelector("martes", "cena")'); await espera(700);
  const muestra = estacionN.filter(t => JSON.parse(ev(`JSON.stringify(data.menuCatalog.some(i => i.text === ${JSON.stringify(t)}))`))).slice(0, 3);
  let marcadas = 0;
  for (const t of muestra) {
    const b = $("selectorBuscar"); b.value = t.slice(0, 24); b.dispatchEvent(new (doc().defaultView.Event)("input", { bubbles: true })); await espera(450);
    const it = qa(".hoja .selector-item").find(x => norm(x.textContent).includes(norm(t.slice(0, 24))));
    if (it && it.querySelector(".marca-estacion")) marcadas++;
  }
  ok("R8-N-04 en el selector, una receta nueva con verdura o fruta de estación muestra la marca de siempre", muestra.length >= 2 && marcadas === muestra.length, `${marcadas}/${muestra.length}`);
  } catch (e) { ok("R8-N-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
