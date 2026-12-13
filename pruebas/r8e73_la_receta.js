// R8 · Etapa 73 (La receta): ítems R-01 a R-05 de docs/ronda-8-lista.md. Datos inventados: una idea del catálogo con los campos nuevos del recetario
// (prep, coccion, dificultad, variantes) puestos en la página. Miran la pantalla y lo guardado, no el código.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const VAR = "miPlatoFacil_variantes_v1", PERFIL = "miPlatoFacil_perfil_v1";
  const TEXTO = 'Milanesa de pollo al horno';
  const IDEA = `data.menuCatalog.find(i => i.text.startsWith(${JSON.stringify(TEXTO)}))`;
  // Le pone a la idea los campos nuevos (una forma principal al horno y dos variantes) y abre su ficha. Devuelve el id de la comida y el texto de la idea.
  const preparar = async (extra, datos) => {
    await H.abrirEn("2026-11-23", { ...H.MARCA, ...(datos || {}) });
    const texto = ev(`(() => { const i = ${IDEA}; Object.assign(i, ${JSON.stringify(extra || {})}); return i.text })()`);
    const id = ev(`IdeasHoja.guardarIdea(${IDEA}, "Día libre").item.id`);
    return { id, texto };
  };
  const abrirFicha = async id => { ev('openTab("miscomidas")'); await espera(200); ev(`Comidas.abrirComida("plato", ${JSON.stringify(id)})`); await espera(300) };
  const COMPLETA = {
    prep: 15, coccion: 25, minutos: 40, dificultad: "facil",
    variantes: [
      { nombre: "En sartén", equipos: ["hornallas"], prep: 15, coccion: 20, pasos: ["Pasá las milanesas por huevo y pan rallado.", "Calentá una sartén con aceite a fuego medio.", "Doralas 5 minutos de cada lado, hasta que estén bien doradas.", "Escurrilas sobre papel y servilas."], cantidades: [["Aceite", 30, "ml"]] },
      { nombre: "En freidora de aire", equipos: ["freidora"], prep: 15, coccion: 15, pasos: ["Pasá las milanesas por huevo y pan rallado.", "Rociá las milanesas con aceite.", "Cocinalas en la freidora de aire a 200 grados durante 15 minutos, dándolas vuelta a la mitad."], cantidades: [["Aceite", 5, "ml"]] }
    ]
  };
  const filas = () => qa("#comidaPasosLista li");
  try {
  // ---- R-01: chips de ingredientes por paso ----
  let { id, texto } = await preparar(COMPLETA);
  await abrirFicha(id);
  const cant = JSON.parse(ev(`JSON.stringify(${IDEA}.cantidades)`)), pasos = JSON.parse(ev(`JSON.stringify(${IDEA}.pasos)`));
  const porPaso = filas().map(li => [...li.querySelectorAll(".paso-chip")].map(c => norm(c.textContent)));
  const nombrados = new Set(porPaso.flat());
  ok("R8-R-01 cada paso muestra como chips los ingredientes que nombra, con su cantidad para el hogar (Pollo · 140 g)", porPaso.length === pasos.length && nombrados.has("Pollo · 140 g") && porPaso.some(l => l.length > 0), JSON.stringify(porPaso));
  const sinNombrar = JSON.parse(ev(`JSON.stringify(Receta.sinNombrar(${IDEA}.cantidades, ${IDEA}.pasos))`));
  const chipDeCada = cant.filter(c => !sinNombrar.includes(c[0])).every(c => [...nombrados].some(n => n.startsWith(c[0] + " ·")));
  ok("R8-R-01 todo ingrediente que algún paso nombra aparece como chip en ese paso; el texto del paso no se modifica", chipDeCada && filas().every((li, i) => norm(li.querySelector(".paso-texto").textContent) === norm(pasos[i])), JSON.stringify(sinNombrar));
  const nombrePaso = ev('JSON.stringify([Receta.ingredientesDelPaso("Cortá el tomate y los pepinos en cubos", [["Tomate",100,"g"],["Pepino",80,"g"],["Queso fresco",30,"g"],["Queso rallado",10,"g"]]), Receta.ingredientesDelPaso("Sumá el queso fresco", [["Queso fresco",30,"g"],["Queso rallado",10,"g"]]), Receta.ingredientesDelPaso("Herví los fideos 9 minutos.", [["Fideos",90,"g"]])])');
  ok("R8-R-01 el chip reconoce el ingrediente sin importar plural ni tildes, y 'queso fresco' no confunde a 'queso rallado'", nombrePaso === "[[0,1],[0],[0]]", nombrePaso);
  // ---- R-02: Preparación y Cocción ----
  const titulos = qa("#comidaPasosLista h4").map(h => norm(h.textContent));
  const primerCoccion = ev(`${IDEA}.pasos.findIndex(p => Receta.usaCoccion(p))`);
  const antes = qa("#comidaPasosLista h4 + ol")[0];
  ok("R8-R-02 con prep y coccion los pasos se agrupan en 'Preparación' y 'Cocción', y la Cocción empieza en el primer paso que usa horno, sartén u olla", primerCoccion > 0 ? titulos.join("|") === "Preparación|Cocción" && qa("#comidaPasosLista h4 + ol")[0].querySelectorAll("li").length === primerCoccion : titulos.join("|") === "Cocción", titulos.join("|") + " / " + primerCoccion);
  ok("R8-R-02 la numeración sigue entre grupos (el primer paso de la Cocción lleva el número que sigue)", (() => { const ol = qa("#comidaPasosLista ol")[primerCoccion > 0 ? 1 : 0]; return ol.start === primerCoccion + 1 && ol.style.counterReset === `paso ${primerCoccion}` })());
  const g1 = ev('JSON.stringify(Receta.grupos(["Cortá la lechuga.", "Mezclá todo en un bol.", "Serví."]))'), g2 = ev('JSON.stringify(Receta.grupos(["Cortá la cebolla.", "Hervi el agua en una olla.", "Sumá los fideos."]))'), g3 = ev('JSON.stringify(Receta.grupos(["Horneá la tarta 25 minutos a 200 grados.", "Serví."]))'), g4 = ev('JSON.stringify(Receta.grupos(["Prendé el horno a 200 grados.", "Cortá las verduras.", "Horneá 25 minutos."]))');
  ok("R8-R-02 sin ningún paso que cocine queda la lista numerada de hoy (sin títulos); con un paso en olla empieza ahí la Cocción; si cocina desde el primero hay un solo grupo, Cocción; prender el horno es preparación",
    JSON.parse(g1).length === 1 && JSON.parse(g1)[0].titulo === null && JSON.parse(g2).map(g => g.titulo).join("|") === "Preparación|Cocción" && JSON.parse(g2)[1].desde === 2 && JSON.parse(g3).map(g => g.titulo).join("|") === "Cocción" && JSON.parse(g4).map(g => g.titulo).join("|") === "Preparación|Cocción" && JSON.parse(g4)[1].desde === 3, g1 + g2 + g3 + g4);
  // ---- R-03: nutrición por porción ----
  const nut = $("comidaNutricion");
  ok("R8-R-03 'Por porción: ≈ N kcal · N g de proteína (orientativo)' se ve cuando todos los ingredientes tienen datos", visible(nut) && /^Por porción: ≈ [\d.]+ kcal · \d+ g de proteína \(orientativo\)$/.test(norm(nut.textContent)), norm(nut.textContent));
  const sinDato = ev(`Receta.lineaNutricion(${IDEA}.cantidades.concat([["Ingrediente inventado sin datos", 50, "g"]]))`), sinCant = ev('Receta.lineaNutricion([])');
  ok("R8-R-03 si un ingrediente no tiene datos de nutrición, o no hay cantidades, la línea no aparece", sinDato === "" && sinCant === "", sinDato);
  ev(`${IDEA}.cantidades.push(["Ingrediente inventado sin datos", 50, "g"])`); await abrirFicha(id);
  ok("R8-R-03 en la ficha, con un ingrediente sin datos la línea de nutrición está oculta", !visible($("comidaNutricion")));
  ev(`${IDEA}.cantidades.pop()`);
  // ---- R-04: título corto, nombre largo y tiempos ----
  await abrirFicha(id);
  const corto = ev(`${IDEA}.corto`), largo = ev(`${IDEA}.text`);
  ok("R8-R-04 el título de la ficha es el nombre corto de la idea y el largo va debajo, en gris, cuando dice algo más", norm($("comidaTitulo").textContent) === corto && corto !== largo && visible($("comidaTextoLargo")) && norm($("comidaTextoLargo").textContent) === largo, `${$("comidaTitulo").textContent} / ${$("comidaTextoLargo").textContent}`);
  ok("R8-R-04 arriba de los ingredientes: 'Preparación 15 min · Cocción 25 min · Fácil'", norm($("comidaTiempos").textContent) === "Preparación 15 min · Cocción 25 min · Fácil" && $("comidaTiempos").compareDocumentPosition($("comidaIngCabeza")) & 4, norm($("comidaTiempos").textContent));
  ev(`${IDEA}.corto = ${IDEA}.text`); await abrirFicha(id);
  ok("R8-R-04 si el nombre corto es igual al largo, el largo no se repite", !visible($("comidaTextoLargo")));
  ev(`${IDEA}.corto = ${JSON.stringify(corto)}`);
  const sinTiempos = (await H.abrirEn("2026-11-23", { ...H.MARCA }), ev(`(() => { const i = ${IDEA}; delete i.prep; delete i.coccion; delete i.dificultad; return true })()`));
  const idSin = ev(`IdeasHoja.guardarIdea(${IDEA}, "Día libre").item.id`); await abrirFicha(idSin);
  ok("R8-R-04 sin datos de prep y cocción la línea de tiempos no aparece", sinTiempos && !visible($("comidaTiempos")));
  const tarjeta = await (async () => { ev('openTab("miscomidas"); showRecipeView("browse")'); await espera(300); return qa(".recipe-catalog-card strong").map(e => norm(e.textContent)) })();
  ok("R8-R-04 las tarjetas del catálogo de recetas muestran el nombre corto", tarjeta.length > 0 && tarjeta.every(t => JSON.parse(ev('JSON.stringify(data.menuCatalog.concat(data.desayunoCatalog).map(i => i.corto))')).includes(t)), tarjeta.slice(0, 3).join(" | "));
  // ---- R-05: variantes ----
  ({ id, texto } = await preparar(COMPLETA));
  await abrirFicha(id);
  const chips = () => qa("#comidaVariantes [data-comida-forma]");
  ok("R8-R-05 si la idea tiene variantes, la ficha muestra chips con las formas (Al horno, En sartén, En freidora de aire) y marca la primera", chips().map(c => norm(c.textContent)).join("|") === "Al horno|En sartén|En freidora de aire" && chips()[0].getAttribute("aria-pressed") === "true" && chips().every(c => c.getBoundingClientRect().height >= 44), chips().map(c => c.textContent).join("|"));
  ok("R8-R-05 nada se guarda en miPlatoFacil_variantes_v1 hasta elegir", localStorage.getItem(VAR) === null);
  const pasosHorno = filas().map(l => norm(l.querySelector(".paso-texto").textContent)), minHorno = norm($("comidaDatoTiempo").textContent), ingHorno = qa("#comidaComponentes li").map(l => norm(l.textContent));
  await H.toque(chips()[1], 300);
  const pasosSarten = filas().map(l => norm(l.querySelector(".paso-texto").textContent)), ingSarten = qa("#comidaComponentes li").map(l => norm(l.textContent));
  ok("R8-R-05 elegir otra forma cambia los pasos, los minutos, el tiempo y las cantidades que cambian (el aceite)", JSON.stringify(pasosSarten) === JSON.stringify(COMPLETA.variantes[0].pasos.map(norm)) && pasosSarten.join() !== pasosHorno.join() && /35 min/.test(norm($("comidaDatoTiempo").textContent)) && minHorno !== norm($("comidaDatoTiempo").textContent) && ingSarten.some(x => /^Aceite · \d+ ?ml$|^Aceite · 30 ml$/.test(x) || /Aceite/.test(x) && /30/.test(x)) && !ingHorno.some(x => /Aceite.*30 ?ml/.test(x)), JSON.stringify({ ingHorno, ingSarten }));
  ok("R8-R-05 la elegida queda marcada y la elección se guarda exactamente como pide la lista", chips()[1].getAttribute("aria-pressed") === "true" && chips()[0].getAttribute("aria-pressed") === "false" && JSON.stringify(J(VAR)) === JSON.stringify({ v: 1, elegidas: { [texto]: "En sartén" } }), localStorage.getItem(VAR));
  const enLista = ev(`JSON.stringify(cantidadesDePlatoArmado(MisPlatos.loadSaved().find(x => x.id === ${JSON.stringify(id)})).filter(c => c.name === "Aceite"))`);
  ok("R8-R-05 la lista y el costo usan las cantidades de la forma elegida", /"q":30/.test(enLista), enLista);
  // la elección sigue al volver a abrir la ficha
  await abrirFicha(id);
  ok("R8-R-05 al volver a abrir la ficha, sigue marcada la forma elegida", chips()[1].getAttribute("aria-pressed") === "true");
  // sin elección, con una cocina sin horno: viene marcada la primera que se puede hacer
  localStorage.removeItem(VAR); localStorage.setItem(PERFIL, JSON.stringify({ v: 1, equipos: ["hornallas", "microondas"] }));
  await abrirFicha(id);
  ok("R8-R-05 sin elección y sin horno, viene marcada la primera forma que se puede hacer con tu cocina (En sartén)", chips()[1].getAttribute("aria-pressed") === "true" && chips()[0].classList.contains("is-apagado") && chips()[2].classList.contains("is-apagado") && !chips()[1].classList.contains("is-apagado") && localStorage.getItem(VAR) === null);
  localStorage.setItem(PERFIL, JSON.stringify({ v: 1, equipos: ["hornallas", "horno", "microondas"] }));
  localStorage.removeItem(PERFIL); await abrirFicha(id);
  ok("R8-R-05 una receta sin elección y con todos los equipos usa la primera forma (la principal)", chips()[0].getAttribute("aria-pressed") === "true");
  // una elección de una forma que ya no existe se ignora
  localStorage.setItem(VAR, JSON.stringify({ v: 1, elegidas: { [texto]: "En microondas" } })); await abrirFicha(id);
  ok("R8-R-05 una elección que no corresponde a ninguna forma de la idea se ignora (vale la primera)", chips()[0].getAttribute("aria-pressed") === "true");
  // una idea sin variantes no muestra chips
  const { id: idSinVar } = await preparar({ variantes: undefined }); ev(`delete ${IDEA}.variantes`);
  await abrirFicha(idSinVar);
  ok("R8-R-05 una idea sin variantes no muestra chips y anda como hoy", !visible($("comidaVariantes")) && filas().length > 0);
  // validación y respaldo
  const v = o => ev(`Receta.validVariantes(${JSON.stringify(o)})`);
  ok("R8-R-05 miPlatoFacil_variantes_v1 se valida: acepta {v:1,elegidas:{…}} y rechaza otra versión, claves de más, valores que no son texto y arreglos",
    v({ v: 1, elegidas: { "a": "b" } }) && v({ v: 1 }) && !v({ v: 2, elegidas: {} }) && !v({ v: 1, elegidas: { a: 3 } }) && !v({ v: 1, elegidas: { a: "" } }) && !v({ v: 1, otro: 1 }) && !v({ v: 1, elegidas: [] }) && !v([]) && !v(null) && !ev('Receta.validVariantes(JSON.parse(\'{"v":1,"elegidas":{"__proto__":"x"}}\'))'));
  const R = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  await H.abrir({});
  let errBueno = null, errMalo = null, errViejo = null;
  try { ev("Respaldo.validateCompleteBackup(" + JSON.stringify({ ...R, data: { ...R.data, [VAR]: JSON.stringify({ v: 1, elegidas: { x: "y" } }) } }) + ")") } catch (e) { errBueno = e.message }
  try { ev("Respaldo.validateCompleteBackup(" + JSON.stringify({ ...R, data: { ...R.data, [VAR]: JSON.stringify({ v: 1, elegidas: { x: 3 } }) } }) + ")") } catch (e) { errMalo = e.message }
  try { ev("Respaldo.validateCompleteBackup(" + JSON.stringify(R) + ")") } catch (e) { errViejo = e.message }
  ok("R8-R-05 la clave es opcional en el respaldo: con una elección válida se acepta, con una inválida se rechaza y el respaldo viejo (v14.9.94) se acepta igual",
    errBueno === null && !!errMalo && /formas de preparación/i.test(errMalo) && errViejo === null && ev("COMPLETE_BACKUP_OPTIONAL_KEYS.includes('miPlatoFacil_variantes_v1') && COMPLETE_BACKUP_KEYS.includes('miPlatoFacil_variantes_v1')"), [errBueno, errMalo, errViejo].join(" | "));
  await H.abrir({ ...H.MARCA, [VAR]: JSON.stringify({ v: 1, elegidas: { [TEXTO]: "En sartén" } }) });
  const copia = JSON.parse(ev("JSON.stringify(completeBackupSnapshot(localStorage))"));
  localStorage.clear(); ev("Respaldo.restoreCompleteBackup(" + JSON.stringify(copia) + ", localStorage)");
  ok("R8-R-05 la elección se exporta y se restaura con el respaldo", JSON.stringify(J(VAR)) === JSON.stringify({ v: 1, elegidas: { [TEXTO]: "En sartén" } }));
  await H.abrir({ ...H.MARCA });
  ok("R8-R-05 sin la clave, la app hace lo de hoy: ninguna forma elegida y la forma de una idea sin variantes es la suya", ev(`JSON.stringify([Receta.elegidas(), Receta.forma(${IDEA}).principal, Receta.cantidades(${IDEA}).length === ${IDEA}.cantidades.length])`) === '[{},true,true]');
  } catch (e) { ok("R8-R-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
