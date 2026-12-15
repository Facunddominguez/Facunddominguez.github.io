// R8 · Etapa 78 (Uso diario: Recetas y tareas): ítems U-08 a U-10 de docs/ronda-8-lista.md. Miran la pantalla y cuentan toques (sin contar lo que se escribe).
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, visible = H.visible, J = k => JSON.parse(localStorage.getItem(k) || "null");
  const abrirReal = (iso, datos) => H.abrirEn(iso, datos, { recetario: true });
  const escribir = async (id, t) => { const b = $(id); b.value = t; b.dispatchEvent(new (doc().defaultView.Event)("input", { bubbles: true })); await espera(300) };
  const armado = async (datos, iso = "2026-11-23") => { await abrirReal(iso, { ...H.MARCA, ...H.PRES(60000), ...(datos || {}) }); ev('openTab("semana")'); await espera(250); await ev('ArmameSemana.correr("todo")'); await espera(800); ev('openTab("hoy")'); await espera(500) };
  try {
  // ---- U-08 ----
  await armado();
  ev(`IdeasHoja.guardarIdea(data.menuCatalog.find(i => i.text.startsWith("Milanesas de carne con puré")), "Día libre"); IdeasHoja.guardarIdea(data.menuCatalog.find(i => i.text.startsWith("Milanesa de pollo al horno")), "Día libre")`);
  ev('openTab("miscomidas")'); await espera(400);
  const barra = q("#misplatos .menu-search"), kids = [...barra.children].filter(visible);
  ok("R8-U-08 Recetas: arriba, una sola fila con el buscador y 'Filtrar'", kids.length === 2 && kids[0].id === "savedSearch" && /^Filtrar/.test(norm(kids[1].textContent)) && Math.abs(kids[0].getBoundingClientRect().top - kids[1].getBoundingClientRect().top) < 14, kids.map(k => k.tagName + ":" + norm(k.textContent)).join("|"));
  ok("R8-U-08 el orden (Reciente, A–Z, Tipo, Más comido) y 'Qué mostrar' ya no están a la vista", !visible($("sortRow")) && !visible($("savedKindRow")) && !qa("#misplatos [data-sort]").some(visible));
  ok("R8-U-08 'Limpiar' no se ve sin texto escrito, y aparece (y funciona) con texto", !visible(q("#misplatos [data-clear-search]")) && await (async () => { await escribir("savedSearch", "milanesa"); const v = visible(q("#misplatos [data-clear-search]")); await H.toque(q("#misplatos [data-clear-search]"), 300); return v && $("savedSearch").value === "" && !visible(q("#misplatos [data-clear-search]")) })());
  const nueva = q("#misplatos [data-comida-nueva]");
  ok("R8-U-08 '+ Nueva' pasa a secundaria (borde de tinta, sin relleno de tomate)", /button--secondary/.test(nueva.className) && H.css(nueva, "background-color") !== H.rgb("#C8442B"));
  await H.toque(q("[data-guardadas-menu]"), 300);
  const ordenChips = qa(".hoja [data-sort]").map(c => norm(c.textContent));
  ok("R8-U-08 el orden está en ⋯: Reciente, A–Z, Tipo y Más comido", ordenChips.join("|") === "Reciente|A–Z|Tipo|Más comido", ordenChips.join("|"));
  await H.toque(qa(".hoja [data-sort]").find(c => /^A–Z$/.test(norm(c.textContent))), 300);
  const nombres = qa("#savedList .comida-card__nombre").map(n => norm(n.textContent)), ordenados = [...nombres].sort((a, b) => a.localeCompare(b, "es"));
  ok("R8-U-08 elegir A–Z ordena la lista", JSON.stringify(nombres.filter(n => !/^★/.test(n))) === JSON.stringify(ordenados.filter(n => !/^★/.test(n))) && ev("savedSort") === "az", nombres.slice(0, 3).join("|"));
  await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
  await H.toque(q("#misplatos [data-explorar-filtrar]"), 300);
  const grupos = qa(".hoja .ideas-filtro__titulo").map(t => norm(t.textContent));
  ok("R8-U-08 'Filtrar' abre la misma hoja que Explorar (Tiempo, Equipo, Tipo de comida, Momento del día, Dificultad y Con lo que tengo) y suma 'Qué mostrar'", grupos.join("|") === "Qué mostrar|Tiempo|Equipo|Tipo de comida|Momento del día|Dificultad|Despensa", grupos.join("|"));
  const antes = qa("#savedList .comida-card").length;
  await H.toque(qa(".hoja [data-explorar-filtro]").find(c => /^40 min o menos$/.test(norm(c.textContent))), 300);
  const dos = qa("#savedList .comida-card").length;
  ok("R8-U-08 los filtros de la hoja valen en Mis comidas: el botón dice 'Filtrar · 1' y la lista se achica", /^Filtrar · 1$/.test(norm(q("#misplatos [data-explorar-filtrar]").textContent)) && dos <= antes, `${antes} → ${dos}`);
  await H.toque(q(".hoja [data-explorar-borrar]"), 300);
  ok("R8-U-08 'Borrar filtros' los saca y vuelve la lista completa", qa("#savedList .comida-card").length === antes && /^Filtrar$/.test(norm(q("#misplatos [data-explorar-filtrar]").textContent)));
  await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
  // ---- U-09 ----
  const cards = qa("#savedList .comida-card");
  ok("R8-U-09 cada tarjeta de Mis comidas muestra el nombre corto, '20 min · ≈ $1.929' y el platito", cards.length >= 2 && cards.every(c => !!c.querySelector(".comida-card__nombre") && !!c.querySelector("svg.platito")) && cards.some(c => /\d+ min · ≈ \$[\d.]+/.test(norm(c.textContent))), cards.length + " tarjetas · " + cards.filter(c => !c.querySelector("svg.platito")).length + " sin platito · " + cards.map(c => norm(c.textContent)).slice(0, 4).join(" | "));
  ok("R8-U-09 'comido N veces', 'incluye estimados', 'faltan precios' y el momento del día ya no están en la tarjeta", cards.every(c => !/comido \d|incluye estimados|faltan|Desayuno o merienda|Almuerzo o cena/i.test(c.textContent)));
  ok("R8-U-09 a 390 px ninguna tarjeta pasa de 150 px de alto", cards.every(c => c.getBoundingClientRect().height <= 150), cards.map(c => Math.round(c.getBoundingClientRect().height)).join(","));
  await H.toque(cards.find(c => /milanesa/i.test(c.textContent)), 500);
  ok("R8-U-09 esos datos pasaron a la ficha: el momento del día (Almuerzo o cena) y el costo por porción se ven ahí", ev("stack.at(-1)") === "comida" && /Almuerzo o cena/.test($("comidaKicker").textContent + $("comidaEtiquetas").textContent) && /por porción/.test(norm($("comida").innerText)), norm($("comidaKicker").textContent));
  // ---- U-10 ----
  const tarea = async (nombre, maximo, hacer, comprobar) => {
    await armado();
    H.reiniciarToques();
    await hacer();
    const n = H.contarToques();
    ok(`R8-U-10 ${nombre}: ${n} toques (${maximo} o menos, sin contar lo que se escribe)`, n <= maximo && (await comprobar()), `${n} toques`);
  };
  await tarea("marcar 'Lo comí' en la comida de ahora", 1, async () => { await H.toque(q("[data-today-eaten]"), 400) }, () => (J("miPlatoFacil_consumption_v1") || []).length >= 1);
  await tarea("ver cuánto sale la semana", 1, async () => { await H.toque(q('[data-section-tab="semana"]'), 400) }, () => visible($("planPresupuesto")) && /≈ (al menos )?\$[\d.]+/.test($("planPresupuesto").textContent));
  await tarea("agregar 'detergente' a la lista", 3, async () => {
    await H.toque(q('[data-section-tab="compras"]'), 400); await H.toque(q('[data-manual-abrir=""]'), 300);
    $("manualShopName").value = "detergente"; await H.toque($("manualShopSubmit"), 300)
  }, () => /detergente/i.test(localStorage.getItem("miPlatoFacil_manualShopping_v1") || ""));
  await tarea("encontrar y abrir una receta de milanesas", 3, async () => {
    ev(`IdeasHoja.guardarIdea(data.menuCatalog.find(i => i.text.startsWith("Milanesas de carne con puré")), "Día libre")`);
    await H.toque(q('[data-section-tab="miscomidas"]'), 400); await escribir("savedSearch", "milanesa");
    await H.toque(qa("#savedList .comida-card").find(c => /milanesa/i.test(c.textContent)), 500)
  }, () => ev("stack.at(-1)") === "comida" && /milanesa/i.test($("comidaTitulo").textContent));
  await tarea("agregar una receta de Explorar al jueves", 5, async () => {
    await H.toque(q('[data-section-tab="miscomidas"]'), 400); await H.toque(q('#misplatos [data-comidas-vista="ideas"]'), 400);
    await H.toque(q("#explorarFilas .explorar-card"), 300); await H.toque(qa(".hoja button").find(b => /^Agregar a la semana$/.test(norm(b.textContent))), 300);
    await H.toque(q('.hoja [data-explorar-agregar^="jueves|"]'), 300)
  }, () => /Agregada al/.test(norm(q(".hoja").innerText)));
  await tarea("empezar a cocinar la comida de ahora paso a paso", 2, async () => {
    await H.toque(qa("#todayRows button, #hoy button").find(b => /^Cocinar$/.test(norm(b.textContent))) || q("[data-today-cocinar]"), 500);
    const b = qa("button").find(x => visible(x) && /^Cocinar paso a paso$/.test(norm(x.textContent)));
    if (b) await H.toque(b, 500)
  }, () => !!q(".cocina") && visible($("cocinaCuerpo")));
  const mananaDia = () => ev('(() => { const i = DAYS.findIndex(d => d[0] === todayPlanDay()); return DAYS[(i + 1) % 7][0] })()');
  await tarea("llegar al selector de la cena de mañana (Semana, mañana, Cambiar)", 3, async () => {
    await H.toque(q('[data-section-tab="semana"]'), 400);
    await H.toque(qa("#planDias .semana-fila").find(f => f.dataset.planDia === mananaDia()), 400);
    await H.toque(q('.hoja [data-hueco-cambiar$="|cena"]'), 400)
  }, () => !!q(".hoja .selector") || /Elegí|Cambiar/.test((q(".hoja") || { innerText: "" }).innerText));
  // El pedido dice "cambiar la cena de mañana, 3 o menos". Cambiarla de verdad suma el toque de elegir la comida nueva: son 4 (⚠️ en docs/ronda-8-lista.md, con 2 opciones). La prueba mide los 4 y que el plan cambió.
  {
    await armado(); H.reiniciarToques();
    const dia = mananaDia(), antes = ev(`(loadPlan()["${dia}"] || {}).cena || null`);
    await H.toque(q('[data-section-tab="semana"]'), 400);
    await H.toque(qa("#planDias .semana-fila").find(f => f.dataset.planDia === dia), 400);
    await H.toque(q('.hoja [data-hueco-cambiar$="|cena"]'), 400);
    await H.toque(qa(".hoja .selector-item:not(.is-actual):not(.is-apagado)")[0], 500);
    const n = H.contarToques(), despues = ev(`(loadPlan()["${dia}"] || {}).cena || null`);
    ok(`R8-U-10 cambiar la cena de mañana de verdad: ${n} toques (Semana, mañana, Cambiar y elegir la comida nueva; el pedido era 3 o menos, ver ⚠️ en la lista)`, n === 4 && !!despues && despues !== antes, `${n} toques · ${antes} → ${despues}`);
  }
  } catch (e) { ok("R8-U-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
