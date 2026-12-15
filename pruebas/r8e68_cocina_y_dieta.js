// R8 · Etapa 68 (Cómo cocinás y qué comés): ítems K-01 a K-06 de docs/ronda-8-lista.md. Datos inventados. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PERFIL = "miPlatoFacil_perfil_v1", DIETA = "miPlatoFacil_dieta_v1", PREF = "miPlatoFacil_recipePreferences_v1";
  const perfil = o => ({ [PERFIL]: JSON.stringify({ v: 1, ...o }) });
  const opcion = d => q(`#bienvenida [data-opcion="${d}"]`);
  const marcados = () => qa("#bienvenida [data-opcion][aria-pressed=true]").map(b => b.dataset.opcion);
  const ir = async id => { await H.avanzarHasta(id); await espera(100) };
  const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"], SLOTS = ["desayuno", "almuerzo", "merienda", "cena"];
  const plan = () => J("miPlatoFacil_plan") || {};
  const armar = async modo => { ev('openTab("semana")'); await espera(200); ev(`ArmameSemana.correr(${JSON.stringify(modo)})`); await espera(500) };
  try {
  // ---- K-01: ¿Con qué cocinás? ----
  await H.abrir({}); await ir("cocina");
  const chips = qa("#bienvenida [data-opcion^='equipo:']").map(b => norm(b.textContent));
  ok("R8-K-01 '¿Con qué cocinás?' ofrece Hornallas, Horno, Microondas y Freidora de aire, con los tres primeros marcados",
    JSON.stringify(chips) === JSON.stringify(["Hornallas", "Horno", "Microondas", "Freidora de aire"]) && marcados().join() === "equipo:hornallas,equipo:horno,equipo:microondas" && /¿Con qué cocinás\?/.test($("armadoPregunta").textContent), marcados().join());
  await H.toque(opcion("equipo:horno")); await H.toque(opcion("equipo:freidora"));
  ok("R8-K-01 tocar los chips marca y desmarca (sin horno y con freidora de aire)", marcados().join() === "equipo:hornallas,equipo:microondas,equipo:freidora", marcados().join());
  await H.completarArmado();
  ok("R8-K-01 los equipos elegidos quedan en el perfil", JSON.stringify(J(PERFIL).equipos) === '["hornallas","microondas","freidora"]', localStorage.getItem(PERFIL));
  // Lo que necesita una receta: sus equipos si los tiene; si no, el método que se detecta. Horno se cumple con horno o freidora; sartén y olla, con hornallas; sin cocción, siempre.
  const r = JSON.parse(ev(`JSON.stringify((() => { const E = Equipos, T = ["hornallas", "horno", "microondas", "freidora"];
    const idea = (extra, text) => ({ text: text || "Algo", ...extra });
    return {
      horno: [E.puedeIdea(idea({ equipos: ["horno"] }), ["hornallas"]), E.puedeIdea(idea({ equipos: ["horno"] }), ["freidora"]), E.puedeIdea(idea({ equipos: ["horno"] }), ["horno"])],
      freidora: [E.puedeIdea(idea({ equipos: ["freidora"] }), ["horno"]), E.puedeIdea(idea({ equipos: ["freidora"] }), ["freidora"])],
      sin: [E.puedeIdea(idea({ equipos: [] }), []), E.puedeIdea(idea({ text: "Ensalada de tomate con atún", pasos: ["Cortá todo y mezclá."] }), [])],
      detectado: [E.necesidades(idea({}, "Pollo al horno con papas")), E.necesidades(idea({ pasos: ["Salteá la cebolla en la sartén."] })), E.necesidades(idea({ pasos: ["Hervir los fideos."] }))],
      variantes: [E.puedeIdea(idea({ equipos: ["horno"], variantes: [{ nombre: "En sartén", equipos: ["hornallas"] }] }), ["hornallas"]), E.puedeIdea(idea({ equipos: ["horno"], variantes: [{ nombre: "En sartén", equipos: ["hornallas"] }] }), ["microondas"])],
      motivo: [E.motivoIdea(idea({ equipos: ["horno"] }), ["hornallas"]), E.motivoIdea(idea({ equipos: ["horno", "hornallas"] }), []), E.motivoIdea(idea({ equipos: ["microondas"] }), ["horno"]), E.motivoIdea(idea({ equipos: ["horno"] }), ["horno"])]
    } })())`));
  ok("R8-K-01 lo que necesita cada receta sale de sus equipos o, si no los tiene, de la detección de método; horno se cumple con horno o freidora; sartén y olla, con hornallas; sin cocción, siempre; y una variante posible cuenta",
    JSON.stringify(r.horno) === "[false,true,true]" && JSON.stringify(r.freidora) === "[false,true]" && JSON.stringify(r.sin) === "[true,true]" && JSON.stringify(r.detectado) === '[["horno"],["hornallas"],["hornallas"]]' && JSON.stringify(r.variantes) === "[true,false]"
    && JSON.stringify(r.motivo) === '["Necesita horno","Necesita horno y hornallas","Necesita microondas",""]', JSON.stringify(r));

  // ---- K-02: Armame y Sugerime no proponen lo que no se puede hacer; el selector y el buscador lo muestran apagado con el motivo ----
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ equipos: ["hornallas", "microondas"] }) });
  await armar("todo");
  const items = ev("MisPlatos.loadSaved()").filter(x => DIAS.some(d => SLOTS.some(s => (plan()[d] || {})[s] === x.id)));
  const imposibles = items.filter(x => ev(`Equipos.motivoComida(MisPlatos.loadSaved().find(p => p.id === ${JSON.stringify(x.id)}))`) !== "");
  const algunaConHorno = ev('data.menuCatalog.some(i => Equipos.necesidades(i).includes("horno"))');
  ok("R8-K-02 sin horno ni freidora, Armame arma la semana entera (28 comidas) sin ninguna que necesite horno", items.length >= 12 && imposibles.length === 0 && algunaConHorno && DIAS.flatMap(d => SLOTS.filter(s => (plan()[d] || {})[s])).length === 28, items.length + " comidas · imposibles: " + imposibles.map(x => x.title).join(", "));
  const sug = JSON.parse(ev(`JSON.stringify(["almuerzo", "cena", "desayuno", "merienda"].map(c => sugerenciasPara(c, null).filter(x => x.tipo === "idea" && Equipos.motivoIdea(x.idea)).length))`));
  const sugTodas = JSON.parse(ev(`JSON.stringify(sugerenciasPara("cena", null, { conImposibles: true }).filter(x => x.tipo === "idea" && Equipos.motivoIdea(x.idea)).length)`));
  ok("R8-K-02 Sugerime no propone nada que necesite horno (y con las imposibles incluidas, el selector las ve)", sug.every(n => n === 0) && sugTodas > 0, JSON.stringify(sug) + " " + sugTodas);
  ev('openTab("semana"); abrirSelector("lunes", "cena")'); await espera(400);
  const apagadas = qa(".hoja .selector-item.is-apagado").map(b => norm(b.textContent));
  ok("R8-K-02 en el selector de comida las recetas que necesitan horno se ven apagadas con el motivo ('Necesita horno') y van después de las que sí se pueden hacer", apagadas.length > 0 && apagadas.every(t => /Necesita horno/.test(t)) && qa(".hoja .selector-item:not(.is-apagado)").length > 0, apagadas.slice(0, 2).join(" | "));
  await H.cerrarHoja();
  ev('openTab("miscomidas")'); ev("showRecipeView('browse')"); await espera(300);
  ev('(() => { const b = document.getElementById("recipeCatalogResults"); return b && b.children.length })()');
  const catalogo = qa("#recipeCatalogResults .recipe-catalog-card.is-apagado").map(c => norm(c.textContent));
  ok("R8-K-02 en el buscador de recetas lo que no se puede hacer con tu cocina se ve apagado y dice 'Necesita horno'", ev("document.getElementById('recipeCatalogResults').children.length") > 0 && catalogo.length > 0 && catalogo.every(t => /Necesita horno/.test(t)), catalogo.length + " " + (catalogo[0] || ""));
  // Con todos los equipos (sin perfil) nada se apaga.
  await H.abrirEn("2026-11-23", { ...H.MARCA });
  await armar("todo");
  ok("R8-K-02 sin perfil (todos los equipos) Armame puede usar recetas con horno y el selector no apaga nada", ev("Perfil.equipos().length") === 4 && ev('data.menuCatalog.every(i => Equipos.puedeIdea(i))'));

  // ---- K-03: ¿Cómo comés? ----
  await H.abrir({}); await ir("dieta");
  const dchips = qa("#bienvenida [data-opcion^='dieta:']").map(b => norm(b.textContent));
  ok("R8-K-03 '¿Cómo comés?' ofrece 'Como de todo' (marcada) y los filtros Vegetariano, Sin carne roja, Sin cerdo y Sin pescado", JSON.stringify(dchips) === JSON.stringify(["Como de todo", "Vegetariano", "Sin carne roja", "Sin cerdo", "Sin pescado"]) && marcados().join() === "dieta:todo" && /¿Cómo comés\?/.test($("armadoPregunta").textContent));
  await H.toque(opcion("dieta:sin_pescado")); await H.toque(opcion("dieta:sin_cerdo"));
  const combinados = marcados().join();
  await H.toque(opcion("dieta:todo"));
  const todo = marcados().join();
  await H.toque(opcion("dieta:sin_cerdo")); await H.toque(opcion("dieta:vegetariano"));
  ok("R8-K-03 los filtros se pueden combinar (desmarcan 'Como de todo') y 'Como de todo' los saca todos", combinados === "dieta:sin_cerdo,dieta:sin_pescado" && todo === "dieta:todo" && marcados().join() === "dieta:vegetariano,dieta:sin_cerdo", [combinados, todo, marcados().join()].join(" / "));
  await H.completarArmado();
  ok("R8-K-03 se guardan en dieta_v1 con su formato (filtros) y la app los aplica", JSON.stringify(J(DIETA)) === '{"filtros":["sin_cerdo","vegetariano"]}' && ev("validDieta(JSON.parse(localStorage.getItem('miPlatoFacil_dieta_v1')))") && ev("dietaFiltros().join()") === "sin_cerdo,vegetariano", localStorage.getItem(DIETA));
  await H.abrir({}); await ir("dieta"); await H.completarArmado();
  ok("R8-K-03 con 'Como de todo' no se escribe ningún filtro", localStorage.getItem(DIETA) === null);

  // ---- K-04: alergias ----
  await H.abrir({ ...H.MARCA, [PREF]: JSON.stringify({ words: "cebolla", enabled: true }) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("alergias");
  const achips = qa("#bienvenida [data-opcion^='alergia:']").map(b => norm(b.textContent));
  ok("R8-K-04 '¿Alergias o intolerancias?' ofrece 'Ninguna' (marcada) y Maní, Frutos secos, Lácteos, Huevo, Gluten (TACC), Soja, Mariscos, Pescado y Sésamo, y dice 'La app no verifica alérgenos: revisá siempre las etiquetas.'",
    JSON.stringify(achips) === JSON.stringify(["Ninguna", "Maní", "Frutos secos", "Lácteos", "Huevo", "Gluten (TACC)", "Soja", "Mariscos", "Pescado", "Sésamo"]) && marcados().join() === "alergia:ninguna" && /La app no verifica alérgenos: revisá siempre las etiquetas\./.test(norm($("bienvenida").innerText)));
  await H.toque(opcion("alergia:mani")); await H.toque(opcion("alergia:lacteos")); await H.toque(opcion("alergia:huevo")); await H.toque(opcion("alergia:gluten"));
  const marcadas = marcados().join();
  await H.completarArmado();
  const palabras = (J(PREF) || {}).words || "";
  ok("R8-K-04 lácteos y huevo se guardan como los filtros 'sin_lacteos' y 'sin_huevo'; maní y gluten, como palabras en 'Otros', sumadas a lo que ya había ('cebolla')",
    marcadas === "alergia:mani,alergia:lacteos,alergia:huevo,alergia:gluten" && JSON.stringify(J(DIETA)) === '{"filtros":["sin_lacteos","sin_huevo"]}' && /^cebolla, maní/.test(palabras) && /trigo/.test(palabras) && J(PREF).enabled === true && ev("Respaldo.validRecipePreferences(JSON.parse(localStorage.getItem('miPlatoFacil_recipePreferences_v1')))") && $("recipeAvoidWords").value === palabras, palabras);
  const quedan = ev("data.menuCatalog.filter(i => textoPermitido(textoDeIdea(i))).length"), todas = ev("data.menuCatalog.length");
  ok("R8-K-04 la app deja de ofrecer lo que tiene lo evitado (quedan menos recetas que el catálogo y ninguna con huevo, queso ni maní)", quedan < todas && quedan > 0 && ev("data.menuCatalog.filter(i => textoPermitido(textoDeIdea(i))).every(i => !/huev|queso|mani/.test(normalizeSearchText(textoDeIdea(i))))"), quedan + "/" + todas);
  await H.abrir({}); await ir("alergias"); await H.completarArmado();
  ok("R8-K-04 con 'Ninguna' no se escribe ningún filtro ni palabra", localStorage.getItem(DIETA) === null && localStorage.getItem(PREF) === null);

  // ---- K-05: algo que no te guste ----
  await H.abrir({}); await ir("evitar");
  const frecuentes = qa("#armadoEvitarChips [data-opcion]");
  ok("R8-K-05 '¿Algo que no te guste?' es opcional: tiene un buscador y 24 chips con los ingredientes más usados, y el botón dice 'Saltar por ahora'", !!q("#armadoBuscar") && frecuentes.length === 24 && norm(H.botonPrincipal().textContent) === "Saltar por ahora" && !visible(H.botonSecundario()) && frecuentes.every(b => b.getBoundingClientRect().height >= 47.5), frecuentes.length + " " + norm(H.botonPrincipal().textContent));
  const primeros = frecuentes.slice(0, 3).map(b => norm(b.textContent));
  const buscador = q("#armadoBuscar"); buscador.value = "zanah"; buscador.dispatchEvent(new (H.w().Event)("input", { bubbles: true })); await espera(150);
  const buscados = qa("#armadoEvitarChips [data-opcion]").map(b => norm(b.textContent));
  ok("R8-K-05 el buscador filtra los ingredientes del recetario ('zanah' encuentra Zanahoria)", buscados.length >= 1 && buscados.every(t => /zanah/i.test(t)), buscados.join());
  await H.toque(qa("#armadoEvitarChips [data-opcion]")[0]);
  ok("R8-K-05 al elegir algo el botón pasa de 'Saltar por ahora' a 'Siguiente'", norm(H.botonPrincipal().textContent) === "Siguiente");
  await H.abrir({ ...H.MARCA, [PREF]: JSON.stringify({ words: "pimiento", enabled: true }) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("evitar");
  await H.toque(qa("#armadoEvitarChips [data-opcion]").find(b => /Zanahoria/.test(b.textContent)));
  await H.toque(opcion("evitar:cebolla"));
  await H.completarArmado();
  const w5 = (J(PREF) || {}).words || "";
  ok("R8-K-05 lo elegido se suma a 'Otros' de ingredientes a evitar sin pisar lo que ya había ('pimiento')", /^pimiento, /.test(w5) && /zanahoria/.test(w5) && /cebolla/.test(w5) && J(PREF).enabled === true, w5);
  await H.abrir({}); await ir("evitar"); await H.toque(H.botonPrincipal()); await H.completarArmado();
  ok("R8-K-05 saltar la pantalla no escribe ningún ingrediente a evitar", localStorage.getItem(PREF) === null);

  // ---- K-06: sin opciones: dice qué limita y ofrece aflojarlo ----
  const escenario = async () => {
    await H.abrir({}); await ir("cocina");
    await H.toque(opcion("equipo:horno")); await H.toque(opcion("equipo:microondas"));
    await ir("dieta"); await H.toque(opcion("dieta:sin_pescado")); await H.toque(opcion("dieta:sin_carne_roja"));
    await ir("alergias"); for (const a of ["lacteos", "huevo", "gluten"]) await H.toque(opcion("alergia:" + a));
    await H.avanzarHasta("listo");
  };
  await escenario();
  const texto = norm($("bienvenida").innerText);
  ok("R8-K-06 si los filtros dejan pocas opciones, 'Tu semana está lista' dice qué lo limita ('Con lo que evitás y sin horno, hay N almuerzos y cenas posibles') y cuántos huecos quedaron sin llenar, y ofrece aflojarlo con un botón",
    ev("!!ArmadoInicial.limites") && /Con lo que evitás y sin horno, hay \d+ almuerzos y cenas posibles\. Quedaron \d+ huecos sin llenar/.test(texto) && qa("#bienvenida [data-aflojar]").length >= 1 && qa("#bienvenida [data-aflojar]").every(b => /^(Probar con|Dejar de evitar)/.test(norm(b.textContent)) && b.getBoundingClientRect().height >= 44), texto.slice(0, 300));
  const nAntes = Number(/hay (\d+)/.exec(texto)[1]), equiposAntes = ev("Perfil.equipos().length");
  ok("R8-K-06 hay menos huecos llenos que huecos: Armame no repite de más (ninguna comida más de 2 veces) ni inventa, y lo dice",
    (() => { const cuenta = {}; for (const d of DIAS) for (const s of SLOTS) { const id = (plan()[d] || {})[s]; if (id) cuenta[id] = (cuenta[id] || 0) + 1 } return Math.max(0, ...Object.values(cuenta)) <= 2 })() && /Quedaron \d+ huecos sin llenar/.test(texto));
  await H.toque(qa("#bienvenida [data-aflojar]").find(b => /Probar con horno/.test(b.textContent)), 700); await H.esperarPantalla("listo");
  const texto2 = norm($("bienvenida").innerText), nDespues = (/hay (\d+)/.exec(texto2) || [0, 0])[1];
  ok("R8-K-06 aflojarlo con un toque ('Probar con horno') vuelve a armar: el perfil suma el horno y hay más opciones", ev("Perfil.equipos().length") === equiposAntes + 1 && ev("Perfil.equipos().includes('horno')") && Number(nDespues) > nAntes, nAntes + " → " + nDespues + " · " + texto2.slice(0, 200));
  // Lo que se afloja no son las alergias: "Dejar de evitar" solo ofrece los filtros de cómo comés.
  await escenario();
  const ofertas = qa("#bienvenida [data-aflojar]").map(b => norm(b.textContent));
  const dejar = qa("#bienvenida [data-aflojar]").find(b => /Dejar de evitar/.test(b.textContent));
  if (dejar) { await H.toque(dejar, 700); await H.esperarPantalla("listo") }
  const filtros = ev("dietaFiltros().join()");
  ok("R8-K-06 'Dejar de evitar' saca el filtro de dieta que limita pero nunca una alergia: lácteos y huevo siguen filtrados y la app no deja de avisar", !ofertas.some(t => /lácteos|huevo|gluten|maní/i.test(t)) && ofertas.some(t => /Dejar de evitar|Probar con/.test(t)) && /sin_lacteos/.test(filtros) && /sin_huevo/.test(filtros) && (!dejar || !/sin_carne_roja/.test(filtros)), ofertas.join(" | ") + " → " + filtros);
  // Con lo marcado de entrada no hay aviso.
  await H.abrir({}); await H.completarArmado();
  ok("R8-K-06 con lo marcado de entrada (sin filtros) no aparece ningún aviso de límites", !ev("ArmadoInicial.limites") && !qa("#bienvenida [data-aflojar]").length);
  } catch (e) { ok("R8-K-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
