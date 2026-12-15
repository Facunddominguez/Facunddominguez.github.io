// R8 · Etapa 74 (Recetario: formato y las 100 de hoy): ítems B-02 a B-05 de docs/ronda-8-lista.md (B-01 está en r8e74_recetario.mjs, que prueba la construcción).
// Miran lo que lleva la app (el recetario incrustado) y la pantalla. El recetario viejo está en pruebas/fixtures/ideas-v21.7.1.json.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const abrirReal = (iso, datos) => H.abrirEn(iso, datos, { recetario: true }); // el recetario de hoy (las pruebas viejas usan el congelado de la v21.7.1)
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PERFIL = "miPlatoFacil_perfil_v1";
  const viejo = (await (await fetch("/tests/fixtures/ideas-v21.7.1.json", { cache: "no-store" })).json()).ideas;
  try {
  await abrirReal("2026-11-23", { ...H.MARCA });
  const hoy = JSON.parse(ev("JSON.stringify(IDEAS_DATOS.ideas)"));
  // ---- B-01 (en la app): el mismo formato que valida la construcción ----
  const sinNombrar = ev("JSON.stringify(IDEAS_DATOS.ideas.filter(i => Receta.sinNombrar(i.cantidades, i.pasos).length).map(i => i.text))");
  const largos = hoy.filter(i => i.pasos.some(p => p.length > 220) || (i.tipo === "plato" ? i.pasos.length < 4 || i.pasos.length > 12 : i.pasos.length < 2 || i.pasos.length > 6)).map(i => i.text);
  ok("R8-B-01 en la app, en todas las recetas cada ingrediente lo nombra algún paso, los pasos tienen el largo y la cantidad pedidos y minutos es prep + coccion",
    sinNombrar === "[]" && !largos.length && hoy.every(i => i.prep !== undefined && i.coccion !== undefined && i.minutos === i.prep + i.coccion), sinNombrar + largos.join("|"));
  // ---- B-02: las 100 de hoy ----
  ok("R8-B-02 las 100 ideas de hoy conservan su text y su orden (las 100 primeras del recetario)", hoy.length >= 100 && viejo.every((v, n) => hoy[n].text === v.text && hoy[n].corto === v.corto && hoy[n].tipo === v.tipo), String(hoy.length));
  const platos = hoy.slice(0, 100).filter(i => i.tipo === "plato"), desayunos = hoy.slice(0, 100).filter(i => i.tipo === "desayuno");
  const media = platos.reduce((t, i) => t + i.pasos.length, 0) / platos.length;
  ok("R8-B-02 los platos tienen 6 pasos o más en promedio (y ninguno menos de 4); los desayunos, de 2 a 6", media >= 6 && platos.every(i => i.pasos.length >= 4) && desayunos.every(i => i.pasos.length >= 2 && i.pasos.length <= 6), media.toFixed(2));
  ok("R8-B-02 cada una trae prep, coccion, porciones, equipos, dificultad, etiquetas y estilo", hoy.slice(0, 100).every(i => Number.isFinite(i.prep) && Number.isFinite(i.coccion) && Number.isInteger(i.porciones) && Array.isArray(i.equipos) && ["facil", "media"].includes(i.dificultad) && Array.isArray(i.etiquetas) && ["equilibrado", "casero"].includes(i.estilo)));
  ok("R8-B-02 el tiempo total de cada una es el de siempre (los minutos no cambian)", viejo.every((v, n) => hoy[n].minutos === v.minutos));
  const perdidos = [], nuevos = [];
  viejo.forEach((v, n) => { const ahora = hoy[n].cantidades.map(c => c[0]); for (const c of v.cantidades) { const f = hoy[n].cantidades.find(x => x[0] === c[0]); if (!f || f[1] !== c[1] || f[2] !== c[2]) perdidos.push(v.text + ": " + c[0]) } for (const c of hoy[n].cantidades) if (!v.cantidades.some(x => x[0] === c[0])) nuevos.push(c[0]) });
  const noBasicos = [...new Set(nuevos)].filter(n => !ev(`esBasicoDeAlacena(${JSON.stringify(n)})`));
  ok("R8-B-02 ninguna pierde un ingrediente ni cambia una cantidad, y lo que suma son básicos de alacena (no entran en la lista ni en el costo)", !perdidos.length && !noBasicos.length, perdidos.slice(0, 3).join(" | ") + noBasicos.join(","));
  ok("R8-B-02 los desayunos y meriendas llevan la etiqueta de su momento del día (desayuno o merienda)", desayunos.every(i => i.etiquetas.includes("desayuno") || i.etiquetas.includes("merienda")));
  // ---- B-03: estilo ----
  const ideas = JSON.parse(ev(`JSON.stringify((() => {
    const norm1 = t => normalizeSearchText(String(t)).replace(/\\(.*$/, "").trim(), primera = t => norm1(t).split(" ")[0];
    const claves = (data.verduras || []).map(x => Array.isArray(x) ? x[0] : x).filter(x => !/^opcion/.test(norm1(x))).map(x => [norm1(x), primera(x)]);
    const esVerdura = n => { const a = norm1(n), p = primera(n); return claves.some(([b, q]) => a === b || (p && p === q)) };
    return data.menuCatalog.concat(data.desayunoCatalog).map(i => ({ text: i.text, estilo: i.estilo, tipo: i.desayuno ? "desayuno" : "plato", verdurasG: i.cantidades.filter(c => esVerdura(c[0])).reduce((t, c) => t + (c[2] === "g" ? c[1] : c[2] === "unidad" ? c[1] * 150 : 0), 0) }))
  })())`));
  ok("R8-B-03 todas las ideas llevan estilo (equilibrado o casero)", ideas.length >= 100 && ideas.every(i => ["equilibrado", "casero"].includes(i.estilo)), String(ideas.length));
  const tiene = (g, grupos) => grupos.some(x => g.includes(x));
  const equilibradosMal = ev(`JSON.stringify(data.menuCatalog.filter(i => i.estilo === "equilibrado").filter(i => { const g = i.ingredientes || {}; const v = (g.verduras || []).length, a = (g.almidones || []).length + (g.legCarb || []).length, p = (g.proteinas || []).length + (g.legProt || []).length; return !(v && a && p) || (i.pasos || []).some(s => /fr[ií]e|frita|fritura|aceite abundante/i.test(s)) }).map(i => i.text))`);
  ok("R8-B-03 todo lo que dice 'equilibrado' tiene verduras, almidón y proteína en el platito y no lleva fritura", equilibradosMal === "[]", equilibradosMal);
  const pocaVerdura = ideas.filter(i => i.tipo === "plato" && i.estilo === "equilibrado" && i.verdurasG < 150).map(i => i.text + " " + i.verdurasG);
  ok("R8-B-03 los platos equilibrados llevan verdura en cantidad (150 g o más, por las listas de la app)", pocaVerdura.length === 0, pocaVerdura.slice(0, 3).join(" | "));
  ok("R8-B-03 un 'casero' no se trata como malo: la tarjeta y la ficha dicen 'Clásico de casa'; un equilibrado, no",
    await (async () => {
      const t0 = ev("data.menuCatalog.find(i => i.text.startsWith('Milanesa de pollo al horno')).text"), t1 = ev("data.menuCatalog.find(i => i.text.startsWith('Tortilla de papas')).text");
      ev(`data.menuCatalog.find(i => i.text === ${JSON.stringify(t0)}).estilo = "casero"`);
      const id0 = ev(`IdeasHoja.guardarIdea(data.menuCatalog.find(i => i.text === ${JSON.stringify(t0)}), "Día libre").item.id`), id1 = ev(`IdeasHoja.guardarIdea(data.menuCatalog.find(i => i.text === ${JSON.stringify(t1)}), "Día libre").item.id`);
      ev('openTab("miscomidas")'); await espera(300);
      const tarjetas = qa(".comida-card").map(b => [b.dataset.comidaId, /Clásico de casa/.test(b.textContent)]);
      const c0 = tarjetas.find(t => t[0] === id0), c1 = tarjetas.find(t => t[0] === id1);
      ev(`Comidas.abrirComida("plato", ${JSON.stringify(id0)})`); await espera(300);
      const f0 = /Clásico de casa/.test($("comidaEtiquetas").textContent);
      ev(`Comidas.abrirComida("plato", ${JSON.stringify(id1)})`); await espera(300);
      const f1 = /Clásico de casa/.test($("comidaEtiquetas").textContent);
      ev('showRecipeView("browse")'); await espera(300);
      const cat = qa(".recipe-catalog-card").filter(c => /Clásico de casa/.test(c.textContent)).length;
      return !!c0 && c0[1] === true && !!c1 && c1[1] === false && f0 && !f1;
    })());
  // ---- B-04: ¿Qué tipo de comida? ----
  await abrirReal("2026-11-23", {});
  const orden = ev("JSON.stringify(ArmadoInicial.activas())");
  const ia = JSON.parse(orden).indexOf("dieta"), ie = JSON.parse(orden).indexOf("estilo");
  ok("R8-B-04 el armado tiene '¿Qué tipo de comida?' justo después de '¿Cómo comés?'", ie === ia + 1 && ie > 0, orden);
  await H.avanzarHasta("estilo");
  const tarjetas = qa("#bienvenida [data-opcion^='estilo:']");
  ok("R8-B-04 trae tres tarjetas con sus textos: Equilibrada, Equilibrada con gustos (marcada) y Comida de casa",
    tarjetas.length === 3 && /Equilibrada.*La mitad del plato, verduras\. Lo de siempre de la app\./.test(norm(tarjetas[0].textContent)) && /Equilibrada con gustos.*hasta 2 clásicos de casa por semana: milanesas, pizza, empanadas\./.test(norm(tarjetas[1].textContent))
    && /Comida de casa.*Equilibrada y clásicos de casa, sin límite\./.test(norm(tarjetas[2].textContent)) && tarjetas[1].getAttribute("aria-pressed") === "true" && tarjetas.every(t => t.getBoundingClientRect().height >= 48), tarjetas.map(t => norm(t.textContent)).join(" | "));
  ok("R8-B-04 nada se guarda hasta confirmar", localStorage.getItem(PERFIL) === null);
  await H.toque(tarjetas[2], 150);
  await H.completarArmado();
  ok("R8-B-04 la elección se guarda en perfil_v1.estilo (casera)", (J(PERFIL) || {}).estilo === "casera", localStorage.getItem(PERFIL));
  await abrirReal("2026-11-23", { ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, estilo: "casera" }) });
  ev('openTab("mas")'); await espera(200); await H.toque(q("#sectionSettings [data-open-mi-perfil]"), 300);
  const sec = q('#miPerfilSecciones [data-seccion="estilo"]');
  ok("R8-B-04 Mi perfil muestra la sección 'Tipo de comida' con lo elegido", !!sec && /Comida de casa/.test(norm(sec.textContent)));
  await H.toque(sec.querySelector("[data-perfil-cambiar]"), 250);
  await H.toque(q('#miPerfilSecciones [data-opcion="estilo:equilibrada"]'), 150);
  await H.toque(q('#miPerfilSecciones [data-perfil-guardar]'), 300);
  ok("R8-B-04 se cambia en Mi perfil (Guardar escribe perfil_v1.estilo)", (J(PERFIL) || {}).estilo === "equilibrada");
  await abrirReal("2026-11-23", { ...H.MARCA });
  ok("R8-B-04 sin perfil_v1 el estilo vale 'equilibrada'", ev("Perfil.estilo()") === "equilibrada");
  // ---- B-05: Armame y Sugerime respetan el estilo ----
  const marcarCaseros = n => ev(`(() => { const pl = data.menuCatalog.filter(i => ideaIngredientes(i).length); pl.forEach((i, k) => { i.estilo = k >= ${n} ? "casero" : "equilibrado" }); return pl.length })()`);
  const armar = async estilo => {
    await abrirReal("2026-11-23", { ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, estilo }) });
    marcarCaseros(20);
    ev('openTab("semana")'); await espera(200); await ev('ArmameSemana.correr("todo")'); await espera(600);
    const plan = JSON.parse(ev("JSON.stringify(loadPlan())")), saved = JSON.parse(ev("JSON.stringify(MisPlatos.loadSaved())"));
    const filas = [];
    for (const d of H.DIAS) for (const s of H.SLOTS) { const it = saved.find(x => x.id === (plan[d] || {})[s]); if (it) filas.push({ d, s, casero: ev(`Receta.esCasero(Receta.ideaDe(MisPlatos.loadSaved().find(x => x.id === ${JSON.stringify(it.id)})))`) }) }
    return filas;
  };
  const eq = await armar("equilibrada"), cg = await armar("con-gustos");
  const objetivos = norm($("planObjetivos").textContent);
  const ca = await armar("casera");
  const objetivosCasera = norm($("planObjetivos").textContent);
  ok("R8-B-05 con 'equilibrada' Armame no propone ningún clásico de casa", eq.length >= 20 && eq.every(f => !f.casero), JSON.stringify(eq.filter(f => f.casero)));
  const cgC = cg.filter(f => f.casero);
  ok("R8-B-05 con 'con gustos' propone 2 como máximo, de preferencia en cenas de viernes a domingo", cg.length >= 20 && cgC.length >= 1 && cgC.length <= 2 && cgC.every(f => f.s === "cena" && ["viernes", "sabado", "domingo"].includes(f.d)), JSON.stringify(cgC));
  ok("R8-B-05 el resumen de la Semana dice cuántos clásicos de casa hay ('2 clásicos de casa')", /\b2 clásicos de casa\b/.test(objetivos) || /\b1 clásico de casa\b/.test(objetivos), objetivos);
  const caC = ca.filter(f => f.casero && ["almuerzo", "cena"].includes(f.s)), caPlato = ca.filter(f => ["almuerzo", "cena"].includes(f.s)), caTodos = ca.filter(f => f.casero).length;
  ok("R8-B-05 con 'comida de casa' no hay tope, pero al menos la mitad de los almuerzos y cenas son equilibrados", caC.length > 2 && caC.length <= Math.floor(caPlato.length / 2) && caPlato.length - caC.length >= caPlato.length / 2, `${caC.length} de ${caPlato.length}`);
  ok("R8-B-05 el resumen de la Semana cuenta los clásicos de la comida de casa", new RegExp(caTodos + " clásicos de casa").test(objetivosCasera), objetivosCasera);
  // Sugerime y el selector
  await abrirReal("2026-11-23", { ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, estilo: "equilibrada" }) });
  marcarCaseros(20);
  const sug = e => { localStorage.setItem(PERFIL, JSON.stringify({ v: 1, estilo: e })); return JSON.parse(ev(`JSON.stringify(["almuerzo","cena"].flatMap(s => sugerenciasPara(s, "Día libre").filter(x => x.tipo === "idea").map(x => Receta.esCasero(x.idea))))`)) };
  ok("R8-B-05 Sugerime con 'equilibrada' no propone clásicos; con 'comida de casa' sí", !sug("equilibrada").some(Boolean) && sug("casera").some(Boolean));
  const sugGustos = sug("con-gustos");
  ok("R8-B-05 Sugerime con 'con gustos' propone clásicos mientras la semana tenga menos de 2, y ninguno cuando ya tiene 2", sugGustos.some(Boolean)
    && await (async () => {
      const ids = [0, 1].map(k => ev(`IdeasHoja.guardarIdea(data.menuCatalog.filter(i => i.estilo === "casero")[${k}], "Día libre").item.id`));
      ev(`(() => { const p = loadPlan(); p.lunes = p.lunes || {}; p.martes = p.martes || {}; p.lunes.almuerzo = ${JSON.stringify(ids[0])}; p.martes.almuerzo = ${JSON.stringify(ids[1])}; localStorage.setItem(PKEY, JSON.stringify(p)) })()`);
      const dos = ev("Receta.caserosEnLaSemana()");
      return dos === 2 && !sug("con-gustos").some(Boolean);
    })());
  await abrirReal("2026-11-23", { ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, estilo: "equilibrada" }) });
  marcarCaseros(20);
  ev('openTab("semana"); abrirSelector("miercoles", "cena")'); await espera(700);
  const casero = ev('data.menuCatalog.filter(i => i.estilo === "casero")[5].text');
  const buscar = $("selectorBuscar"); buscar.value = casero.slice(0, 22); buscar.dispatchEvent(new (doc().defaultView.Event)("input", { bubbles: true })); await espera(500);
  const textos = qa(".hoja .selector-item").map(b => norm(b.textContent));
  ok("R8-B-05 los clásicos de casa siempre se pueden elegir a mano: el selector los encuentra aunque el estilo sea 'equilibrada'", textos.some(t => t.includes(norm(casero))), textos.slice(0, 3).join(" | "));
  } catch (e) { ok("R8-B-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
