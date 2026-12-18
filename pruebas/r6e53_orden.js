// R6 · Etapa 53 (Orden y limpieza): ítems O-01 a O-04 de docs/ronda-6-lista.md. Fecha fija: martes 24/11/2026.
(async () => {
  const H = R6H(), { ok, espera } = H;
  const tocar = async (el, ms) => { if (!el) throw new Error("no hay elemento para tocar · tras " + H.T.length + " pruebas"); return H.tocar(el, ms) };
  const ev = x => H.ev(x), doc = () => H.doc();
  const $ = id => doc().getElementById(id);
  const qa = s => [...doc().querySelectorAll(s)];
  const norm = H.norm, J = H.J, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;

  // ---- O-01: fechas bien escritas en toda la app ----
  // Revisa el texto de cada nodo visible (con text-transform: capitalize aplicado, como lo ve quien mira la pantalla; el uppercase no cuenta).
  const revisarFechas = nombre => H.w().eval(`(() => {
    const MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Setiembre", "Octubre", "Noviembre", "Diciembre"];
    const cap = t => t.replace(/(^|[\\s·(\\-/])(\\S)/g, (m, a, b) => a + b.toUpperCase());
    const malos = [];
    const visible = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !e.closest("[hidden]") && !e.closest("[aria-hidden=true]") };
    for (const raiz of document.querySelectorAll("section.screen.is-active, .hoja-fondo:not([hidden]), #todayPanel")) {
      const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        let t = n.textContent.replace(/\\s+/g, " ").trim();
        const el = n.parentElement;
        if (!t || !el || !visible(el)) continue;
        const st = getComputedStyle(el).textTransform;
        if (st === "uppercase") continue;
        if (st === "capitalize") t = cap(t);
        // Un mes con mayúscula en medio de un texto ("24 De Noviembre", "Noviembre De 2026"), o De/Del/Al con mayúscula después de otra palabra.
        const mes = MES.some(m => new RegExp("(\\\\d|\\\\bde|\\\\bDe) " + m + "\\\\b|^" + m + " [Dd]e \\\\d{4}").test(t));
        const pal = /[a-záéíóúñ0-9] (De|Del|Al)\\b/.test(t);
        if (mes || pal) malos.push(${JSON.stringify(nombre)} + ": " + t.slice(0, 70));
      }
    }
    return JSON.stringify(malos);
  })()`);
  await H.abrirEn("2026-11-24", normal());
  const pantallas = [["hoy", 'openTab("hoy")'], ["semana", 'openTab("semana")'], ["comidas", 'openTab("miscomidas")'], ["compras", 'openTab("compras")'], ["mas", 'openTab("mas")'], ["calendario de entrenamiento", 'openTab("mas"); go("trainingCalendar")'], ["registro", 'openTab("mas"); abrirRegistro()'], ["preferencias", 'openTab("mas"); go("preferencias")'], ["semanas anteriores", 'openTab("semana"); Semana.abrirSemanasAnteriores && Semana.abrirSemanasAnteriores()'], ["plan mensual", 'openTab("semana"); go("planHerramientas")']];
  const malos = [];
  for (const [n, c] of pantallas) { try { ev(c) } catch (e) { } await espera(350); malos.push(...JSON.parse(await revisarFechas(n))) }
  ok("R6-O-01 en el texto visible de Hoy, Semana, Comidas, Compras, Más, el calendario de entrenamiento, el Registro, Preferencias y el plan mensual, ningún mes ni 'de', 'del' o 'al' lleva mayúscula en medio de la fecha", malos.length === 0, JSON.stringify(malos.slice(0, 8)));
  ev('go("trainingCalendar")'); await espera(300);
  ok("R6-O-01 el calendario de entrenamiento dice 'noviembre de 2026' (mes en minúscula y 'de' en minúscula)", norm($("trainMonthTitle").textContent) === "noviembre de 2026" && getComputedStyleTransform($("trainMonthTitle")) !== "capitalize", norm($("trainMonthTitle").textContent));
  function getComputedStyleTransform(el) { return H.w().getComputedStyle(el).textTransform }
  ev('openTab("hoy")'); await espera(300);
  ok("R6-O-01 Hoy dice 'martes, 24 de noviembre' (con 'de' en minúscula; el encabezado va en mayúsculas por diseño)", /martes, 24 de noviembre/i.test(norm(qa("#todayPanel")[0] ? doc().querySelector("#home .screen__title, #home h2").textContent : "")) || /martes, 24 de noviembre/i.test(norm(doc().body.textContent)));

  // ---- O-02: ninguna comida dos veces en el selector ----
  const guardadas = Array.from({ length: 7 }, (_, i) => ({ id: "rp_ord" + i, savedAt: "2026-10-2" + i + "T10:00:00.000Z", type: "plato", title: "Plato de prueba " + i, lines: [], sig: "ord" + i, text: "Plato de prueba " + i, cooked: 0, state: { type: "plato", day: "Día libre", verduras: [{ name: "Zanahoria", portion: "1 unidad" }], almidones: [{ name: "Arroz", portion: "1/4 del plato" }], proteinas: [{ name: "Pollo", portion: "1/4 del plato" }] }, fav: i === 0 }));
  await H.abrirEn("2026-11-24", { ...H.MARCA, miPlatoFacil_saved: JSON.stringify(guardadas) });
  ev('openTab("semana"); Semana.elegirDiaPlan("miercoles"); renderPlan(); abrirSelector("miercoles", "almuerzo")'); await espera(500);
  const secciones = qa(".hoja [data-selector-seccion]").map(s => ({ clave: s.dataset.selectorSeccion, nombres: [...s.querySelectorAll(".selector-item__nombre")].map(x => norm(x.textContent).replace(/^[⭐📖💡\s]+/, "").replace(/ ⭐$/, "")) }));
  const todos = secciones.filter(s => ["recientes", "mias", "recetas"].includes(s.clave)).flatMap(s => s.nombres), repetidos = todos.filter((n, i) => todos.indexOf(n) !== i);
  ok("R6-O-02 al elegir una comida, ninguna aparece dos veces: Recientes va primero (4) y Mis comidas muestra el resto (3)", secciones[0].clave === "recientes" && secciones[0].nombres.length === 4 && secciones.find(s => s.clave === "mias").nombres.length === 3 && repetidos.length === 0 && todos.length === 7, JSON.stringify(secciones));
  await H.cerrarHoja();
  ev('abrirSelector("miercoles", "almuerzo")'); await espera(300);
  ev('(() => { const i = document.getElementById("selectorBuscar"); i.value = "pollo"; i.dispatchEvent(new Event("input", { bubbles: true })) })()'); await espera(400);
  const conBusqueda = qa(".hoja [data-selector-seccion=mias] .selector-item__nombre, .hoja [data-selector-seccion=recientes] .selector-item__nombre").map(x => norm(x.textContent)), dbg = [norm(($("selectorBuscar") || {}).value), qa(".hoja .selector-item").length, qa(".hoja [data-selector-seccion]").map(s => s.dataset.selectorSeccion + ":" + s.querySelectorAll("button").length).join()];
  ok("R6-O-02 con una búsqueda tampoco se repite ninguna (Recientes se esconde y salen las 7 de Mis comidas una sola vez)", conBusqueda.length === 7 && new Set(conBusqueda).size === 7, JSON.stringify([conBusqueda, dbg]));
  await H.cerrarHoja();
  await H.abrirEn("2026-11-24", { ...H.MARCA, miPlatoFacil_saved: JSON.stringify(guardadas.slice(0, 3)) });
  ev('openTab("semana"); abrirSelector("miercoles", "almuerzo")'); await espera(400);
  const pocas = qa(".hoja [data-selector-seccion]").map(s => s.dataset.selectorSeccion);
  ok("R6-O-02 con 4 comidas o menos no hay Recientes y Mis comidas las muestra a todas (3)", !pocas.includes("recientes") && qa(".hoja [data-selector-seccion=mias] .selector-item").length === 3);
  await H.cerrarHoja();

  // ---- O-03 y O-04: una sola acción principal por pestaña y cuántos botones hay ----
  const medir = tab => JSON.parse(H.w().eval(`(() => { const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !e.closest("[hidden]") }; const sc = document.querySelector("section.screen.is-active"); const bs = [...sc.querySelectorAll("button, [role=button]")].filter(vis); const pr = bs.filter(b => b.classList.contains("button--primary") || b.classList.contains("tool-button--primary")); return JSON.stringify({ botones: bs.length, principales: pr.map(b => (b.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 40)), alto: pr.map(b => Math.round(b.getBoundingClientRect().height)) }) })()`));
  const TABS = [["hoy", "hoy"], ["semana", "semana"], ["comidas", "miscomidas"], ["compras", "compras"], ["mas", "mas"]];
  // Ronda 7 (S-03, S-04 y S-05): Semana muestra las 7 filas y 2 botones abajo (más ‹ › ⋯ y los enlaces); Rehacer semana, Mis planes, Repetir, Copiar un día, Compartir y Empezar de nuevo están en ⋯ (los comprueba R7-S-05), así que cuenta 5 botones con datos y 4 sin datos.
  // Ronda 7 (H-06 y H-02): Hoy muestra una sola tarjeta "Ahora" con sus botones y los 6 atajos pasaron a la hoja de "¿Otra idea para hoy?" (los comprueba R7-H-06): Hoy cuenta 10 botones con el respaldo de ejemplo y 8 sin datos.
  // Ronda 7 (O-02): sin datos, Recetas oculta el buscador, "Limpiar", los filtros y el orden (10 botones: vuelven con la primera comida y se cuentan con datos) y Compras oculta el período y el interruptor (2); no se eliminó ninguno.
  // Ronda 8 (U-04 y U-06): la Lista pasa de 52 a 49 botones con datos: el ⓘ de cada renglón se vuelve el nombre (sigue siendo un botón por renglón) y el formulario y los botones de editar y borrar de "Otros productos" pasan a la hoja de "+ Agregar algo" (un toque); no se eliminó ninguna función.
  // Ronda 8 (U-08): Recetas pasa de 26 a 19 botones con datos: el orden (Reciente, A–Z, Tipo, Más comido) y "Qué mostrar" salen de la vista y están en el ⋯ y en la hoja de "Filtrar", a un toque; no se eliminó ninguna función.
  // v22.17.0: la Lista pasa de 49 a 51 botones con datos: la píldora del período (1 botón que abría una hoja) es ahora la barra de 3 partes (Esta semana, La próxima, Las dos) siempre a la vista; sin datos la barra sigue oculta (6). No se eliminó ninguna función.
  const ANTES = { normal: { hoy: 10, semana: 5, comidas: 19, compras: 51, mas: 9 }, vacio: { hoy: 8, semana: 4, comidas: 3, compras: 6, mas: 9 } };
  const PRINCIPAL = { normal: { hoy: /^(Cocinar|Lo comí)$/, semana: /^Repetir el plan$/, comidas: /^\+ Nueva$/, compras: /^Terminé$/, mas: /Registro/ }, vacio: { hoy: /^Armame la semana$/, semana: /^Armame la semana$/, comidas: /^\+ Nueva$/, compras: /^Armar mi semana$/, mas: /Registro/ } };
  for (const [estado, datos] of [["normal", normal()], ["vacio", {}]]) {
    await H.abrirEn("2026-11-24", datos);
    const r = {};
    for (const [n, tab] of TABS) { ev(`openTab("${tab}")`); await espera(400); r[n] = medir(tab) }
    ok(`R6-O-03 (${estado}) cada pestaña muestra una sola acción principal (botón verde lleno): ` + TABS.map(([n]) => n + " → " + r[n].principales.join(" | ")).join(" · "), TABS.every(([n]) => (estado === "normal" && n === "comidas") ? r[n].principales.length === 0 /* Ronda 8, U-08: con comidas guardadas, "+ Nueva" es secundaria y Recetas no tiene ninguna acción llena */ : r[n].principales.length === 1 && PRINCIPAL[estado][n].test(r[n].principales[0])), JSON.stringify(Object.fromEntries(TABS.map(([n]) => [n, r[n].principales]))));
    ok(`R6-O-03 (${estado}) la acción principal mide al menos 44 px de alto`, TABS.every(([n]) => r[n].alto.every(h => h >= 43.5)), JSON.stringify(Object.fromEntries(TABS.map(([n]) => [n, r[n].alto]))));
    ok(`R6-O-04 (${estado}) no se eliminó ninguna función: la cantidad de botones de cada pestaña es la de antes (` + TABS.map(([n]) => n + " " + ANTES[estado][n]).join(", ") + ")", TABS.every(([n]) => r[n].botones === ANTES[estado][n]), JSON.stringify(Object.fromEntries(TABS.map(([n]) => [n, r[n].botones]))));
  }
  // Compras: el botón principal va arriba de la lista (a la vista al abrir, sin bajar 3.000 px)
  await H.abrirEn("2026-11-24", normal());
  ev('openTab("compras")'); await espera(500);
  // Ronda 7 (L-05): Terminé va en la barra fija sobre las pestañas, a la vista al abrir.
  const lista = $("comprasList").getBoundingClientRect(), r = $("comprasBought").getBoundingClientRect(), fijo = H.w().getComputedStyle($("comprasBarra")).position === "fixed" && r.bottom <= $("sectionNav").getBoundingClientRect().top + 1 ? "arriba de la lista" : "debajo";
  ok("R6-O-03 en Compras 'Terminé' queda en la barra fija sobre las pestañas: a la vista al abrir aunque la lista sea larga", fijo === "arriba de la lista" && r.height >= 43.5 && r.bottom <= H.w().innerHeight && r.top >= 0, JSON.stringify([fijo, Math.round(r.top), Math.round(r.bottom), H.w().innerHeight]));
  // Semana con la pregunta de la semana nueva: solo "Repetir el plan" es principal
  await H.abrirEn("2026-11-30", normal());
  ev('openTab("semana")'); await espera(500);
  const nueva = medir("semana");
  ok("R6-O-03 Semana con la pregunta '¿Repetís el plan o empezás de cero?' tiene una sola principal: Repetir el plan (Rehacer/Armame pasa a secundaria)", /Repetir el plan/.test(JSON.stringify(nueva.principales)) && nueva.principales.length === 1, JSON.stringify(nueva.principales));
  // Hoy con la primera comida ya anotada: la principal pasa a la siguiente
  await H.abrirEn("2026-11-24", normal());
  ev('openTab("hoy")'); await espera(400);
  const antesP = qa("#todayRows .button--primary").map(b => norm(b.closest(".today-row").dataset.todaySlot));
  await tocar(doc().querySelector("[data-today-eaten]"), 500);
  const despuesP = qa("#todayRows .button--primary").map(b => norm(b.closest(".today-row").dataset.todaySlot));
  ok("R6-O-03 en Hoy la principal es 'Lo comí' de la primera comida por anotar y, al anotarla, pasa a la siguiente", antesP.length === 1 && despuesP.length === 1 && antesP[0] !== despuesP[0], JSON.stringify([antesP, despuesP]));
  return H.terminar();
})()
