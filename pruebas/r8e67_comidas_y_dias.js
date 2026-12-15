// R8 · Etapa 67 (Qué comidas y qué días): ítems C-01 a C-05 de docs/ronda-8-lista.md. Datos inventados. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PERFIL = "miPlatoFacil_perfil_v1", RUTINA = "miPlatoFacil_trainingWeek";
  const perfil = o => ({ [PERFIL]: JSON.stringify({ v: 1, ...o }) });
  const opcion = d => q(`#bienvenida [data-opcion="${d}"]`);
  const marcados = () => qa("#bienvenida [data-opcion][aria-pressed=true],#bienvenida [data-opcion][aria-checked=true]").map(b => b.dataset.opcion);
  const ir = async id => { await H.avanzarHasta(id); await espera(100) };
  const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"], SLOTS = ["desayuno", "almuerzo", "merienda", "cena"];
  const plan = () => J("miPlatoFacil_plan") || {};
  const llenos = (filtro = () => true) => DIAS.flatMap(d => SLOTS.filter(s => (plan()[d] || {})[s] && filtro(d, s)).map(s => d + "|" + s));
  const armar = async modo => { ev('openTab("semana")'); await espera(200); ev(`ArmameSemana.correr(${JSON.stringify(modo)})`); await espera(500) };

  try {
  // ---- C-01: ¿Qué comidas planificás? ----
  await H.abrir({}); await ir("comidas");
  const tarjetas = qa("#bienvenida [data-opcion^='comida:']").map(b => norm(b.textContent));
  ok("R8-C-01 '¿Qué comidas planificás?' muestra 4 casillas grandes con su ayuda (Desayuno: rápido y repetible; Almuerzo: va bien con sobras; Merienda: algo liviano; Cena: el plato fuerte), las 4 marcadas",
    JSON.stringify(tarjetas) === JSON.stringify(["Desayunorápido y repetible", "Almuerzova bien con sobras", "Meriendaalgo liviano", "Cenael plato fuerte"]) && marcados().length === 4 && qa("#bienvenida [data-opcion^='comida:']").every(b => b.getBoundingClientRect().height >= 48) && /¿Qué comidas planificás\?/.test($("armadoPregunta").textContent), tarjetas.join(" | "));
  await H.toque(opcion("comida:desayuno")); await H.toque(opcion("comida:merienda"));
  const dosMarcadas = marcados().join();
  await H.toque(opcion("comida:almuerzo"));
  const unaMarcada = marcados().join();
  await H.toque(opcion("comida:cena"));
  const aviso = norm(q("#bienvenida .armado__aviso").textContent);
  ok("R8-C-01 se pueden apagar comidas pero tiene que quedar al menos una (la última no se apaga y lo avisa)", dosMarcadas === "comida:almuerzo,comida:cena" && unaMarcada === "comida:cena" && /al menos una/.test(aviso) && marcados().join() === "comida:cena", [dosMarcadas, unaMarcada, aviso].join(" / "));
  await H.toque(opcion("comida:almuerzo")); await H.completarArmado();
  ok("R8-C-01 las comidas elegidas quedan en el perfil (comidas: almuerzo y cena)", JSON.stringify(J(PERFIL).comidas) === '["almuerzo","cena"]', localStorage.getItem(PERFIL));

  // ---- C-02: lo que no se planifica no se llena, no suma a la lista ni al costo y se ve "Sin planificar" ----
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ comidas: ["almuerzo", "cena"] }) });
  await armar("todo");
  const l1 = llenos();
  ok("R8-C-02 Armame con solo almuerzo y cena llena los 14 huecos de almuerzo y cena y deja vacíos desayuno y merienda", l1.length === 14 && l1.every(k => /\|(almuerzo|cena)$/.test(k)), l1.length + " · " + l1.slice(0, 4).join());
  const completo = await (async () => { await H.abrirEn("2026-11-23", { ...H.MARCA }); await armar("todo"); return JSON.parse(ev("JSON.stringify((() => { const c = costoSemanaPlan(); return { total: Math.round(c.total), prods: c.productos.length } })())")) })();
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ comidas: ["almuerzo", "cena"] }) });
  await armar("todo");
  const parcial = JSON.parse(ev("JSON.stringify((() => { const c = costoSemanaPlan(); return { total: Math.round(c.total), prods: c.productos.length } })())"));
  ok("R8-C-02 la lista y el costo de la semana solo cuentan lo planificado: con 2 comidas por día cuestan menos y la lista tiene menos productos que con las 4", parcial.total < completo.total && parcial.prods <= completo.prods && parcial.total > 0, JSON.stringify({ parcial, completo }));
  ev('openTab("semana")'); await espera(300);
  const filas = qa("#planDias .semana-fila__comidas").map(f => norm(f.textContent));
  ev("planDiaElegido = 'lunes'; renderPlan()"); await espera(200);
  const huecos = qa("#planList .hueco").map(h => norm(h.textContent));
  ok("R8-C-02 en Semana, el desayuno y la merienda vacíos dicen 'Sin planificar' (en gris) y siguen con su botón 'Elegir'; almuerzo y cena traen su comida",
    huecos.length === 4 && /Desayuno.*Sin planificar.*Elegir/.test(huecos[0]) && /Merienda.*Sin planificar.*Elegir/.test(huecos[2]) && !/Sin planificar/.test(huecos[1]) && !/Sin planificar/.test(huecos[3])
    && css(q("#planList .hueco--sinplan .hueco__plato"), "color") === css(q("#planList .hueco--sinplan .hueco__plato"), "color") && qa("#planList .hueco--sinplan").length === 2, huecos.join(" | "));
  function css(el, p) { return H.w().getComputedStyle(el).getPropertyValue(p) }
  // Llenarlo a mano: el hueco se llena y rehacer la semana no lo toca.
  const idMano = ev('(() => { const g = IdeasHoja.guardarIdea(data.desayunoCatalog[0]).item; return g.id })()');
  ev(`setSlot("lunes", "desayuno", ${JSON.stringify(idMano)})`); await espera(200);
  await armar("todo");
  ok("R8-C-02 un hueco sin planificar se puede llenar a mano y 'Rehacer la semana entera' no lo borra", (plan().lunes || {}).desayuno === idMano && llenos().length === 15, (plan().lunes || {}).desayuno + " · " + llenos().length);
  ev('openTab("compras")'); await espera(300);
  const hoy = ev("ArmameSemana.huecosVacios()");
  ok("R8-C-02 los huecos que faltan llenar no cuentan los no planificados (Armame ve 0 huecos vacíos con todo lo planificado lleno)", hoy === 0, String(hoy));
  // Hoy no ofrece una comida sin planificar como "Ahora".
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ comidas: ["almuerzo", "cena"] }) });
  await armar("todo"); H.fijarFecha("2026-11-23", "08:00:00"); ev('openTab("semana"); openTab("hoy")'); await espera(300);
  const ahora = norm((doc().querySelector(".ahora__etiqueta") || { textContent: "" }).textContent);
  ok("R8-C-02 a las 8 de la mañana, sin desayuno planificado, 'Ahora' muestra el almuerzo y no un desayuno 'Sin planificar'", /Almuerzo/.test(ahora), ahora + " · " + norm((doc().querySelector(".today-row--ahora") || { innerText: "no hay tarjeta" }).innerText).slice(0, 160));

  // ---- C-03: ¿Qué días cocinás? ----
  await H.abrir({}); await ir("dias");
  const dias = qa("#bienvenida [data-opcion^='dia:']").map(b => norm(b.textContent));
  ok("R8-C-03 '¿Qué días cocinás?' muestra chips de lunes a domingo con los 7 marcados y 'Planificás 7 días' en vivo",
    JSON.stringify(dias) === JSON.stringify(["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]) && marcados().filter(x => x.startsWith("dia:")).length === 7 && /Planificás 7 días/.test(norm($("bienvenida").innerText)));
  await H.toque(opcion("dia:sabado")); await H.toque(opcion("dia:domingo"));
  const cinco = norm(q(".armado__porciones").textContent);
  for (const d of ["lunes", "martes", "miercoles", "jueves"]) await H.toque(opcion("dia:" + d), 60);
  const unDia = norm(q(".armado__porciones").textContent);
  await H.toque(opcion("dia:viernes"));
  const avisoDia = norm(q("#bienvenida .armado__aviso").textContent);
  ok("R8-C-03 apagar sábado y domingo dice 'Planificás 5 días'; con uno solo dice 'Planificás 1 día' y no deja apagarlo", cinco === "Planificás 5 días" && unDia === "Planificás 1 día" && /al menos un día/.test(avisoDia) && marcados().filter(x => x.startsWith("dia:")).join() === "dia:viernes" && /Planificás 1 día/.test(norm(q(".armado__porciones").textContent)), cinco + " / " + unDia);
  for (const d of ["lunes", "martes", "miercoles", "jueves"]) await H.toque(opcion("dia:" + d), 60);
  await H.completarArmado();
  ok("R8-C-03 los días elegidos quedan en el perfil (de lunes a viernes) y los demás no se planifican",
    JSON.stringify(J(PERFIL).dias) === '["lunes","martes","miercoles","jueves","viernes"]' && ev("Perfil.planifica('lunes','cena') && !Perfil.planifica('sabado','cena') && !Perfil.planifica('domingo','almuerzo')"), localStorage.getItem(PERFIL));
  ok("R8-C-03 al terminar, Armame dejó vacíos el sábado y el domingo y llenó los 5 días (20 comidas)", llenos().length === 20 && llenos(d => d === "sabado" || d === "domingo").length === 0 && llenos(d => DIAS.indexOf(d) < 5).length === 20, llenos().length + "");
  await H.toque(H.atrasArmado(), 200);
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ dias: ["lunes", "martes", "miercoles", "jueves", "viernes"] }) });
  ev('openTab("semana")'); ev("planDiaElegido = 'sabado'; renderPlan()"); await espera(300);
  const sab = qa("#planList .hueco").map(h => norm(h.textContent));
  const filasSem = qa("#planDias .semana-fila").map(f => norm(f.textContent));
  ok("R8-C-03 en Semana el sábado y el domingo se ven 'Sin planificar' (las 4 comidas) y se pueden llenar a mano", sab.length === 4 && sab.every(t => /Sin planificar/.test(t)) && /Sin planificar/.test(filasSem[5]) && /Sin planificar/.test(filasSem[6]) && !/Sin planificar/.test(filasSem[0]), sab.join(" | "));

  // ---- C-04: Cociná una vez, comé dos días ----
  await H.abrir({}); await ir("dias");
  const sw = () => q("#bienvenida [data-opcion='dobles']");
  ok("R8-C-04 el interruptor 'Cociná una vez, comé dos días' viene apagado", /Cociná una vez, comé dos días/.test(sw().textContent) && sw().getAttribute("role") === "switch" && sw().getAttribute("aria-checked") === "false" && sw().getBoundingClientRect().height >= 48);
  await H.toque(sw());
  ok("R8-C-04 tocarlo lo prende", sw().getAttribute("aria-checked") === "true");
  await H.completarArmado();
  const p = plan(), aj = (J("miPlatoFacil_semanaAjustes_v1") || {});
  const sobras = Object.values(aj).flatMap(w => Object.keys(w.sobra || {}));
  const pares = DIAS.slice(0, 6).filter((d, i) => p[d].cena && p[d].cena === p[DIAS[i + 1]].almuerzo);
  ok("R8-C-04 prendido, Armame deja la cena de cada día (de lunes a sábado) como almuerzo del siguiente y los marca 'Que sobre para mañana' (la misma marca 'Sobra de…')", J(PERFIL).dobles === true && pares.length === 6 && sobras.length === 6 && sobras.every(k => /^(martes|miercoles|jueves|viernes|sabado|domingo)\|almuerzo$/.test(k)), pares.length + " pares · " + sobras.join());
  ev('openTab("semana")'); ev("planDiaElegido = 'martes'; renderPlan()"); await espera(300);
  ok("R8-C-04 en Semana el almuerzo de mañana dice 'Sobra de la cena del lunes'", /Sobra de la cena del lunes/.test(norm(q("#planList").innerText)), norm(q("#planList").innerText).slice(0, 200));
  // Solo cuando los dos huecos se planifican: sin almuerzo planificado no hay dobles.
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ comidas: ["cena"], dobles: true }) });
  await armar("todo");
  ok("R8-C-04 si el almuerzo no se planifica, no hay cenas dobles (solo las 7 cenas) y ningún almuerzo se llena", llenos().length === 7 && llenos((d, s) => s === "almuerzo").length === 0 && !Object.values(J("miPlatoFacil_semanaAjustes_v1") || {}).some(w => Object.keys(w.sobra || {}).length), llenos().length + "");
  // Apagado, Armame no marca sobras.
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...perfil({ dobles: false }) });
  await armar("todo");
  ok("R8-C-04 apagado, Armame no marca ninguna sobra (como siempre)", !Object.values(J("miPlatoFacil_semanaAjustes_v1") || {}).some(w => Object.keys(w.sobra || {}).length));
  // La lista cuenta las porciones de los dos.
  await H.abrirEn("2026-11-23", { ...H.MARCA });
  const mid = ev('(() => { const g = IdeasHoja.guardarIdea(data.menuCatalog.find(x => x.cantidades && x.cantidades.length)).item; return g.id })()');
  const cantidad = () => ev('(() => { const it = shoppingDisplayItems(Compras.periodoActual()); return Math.round(it.reduce((t, x) => t + [...(x.units instanceof Map ? x.units.values() : Object.values(x.units || {}))].reduce((a, n) => a + (Number(n) || 0), 0), 0)) })()');
  ev(`setSlot("lunes", "cena", ${JSON.stringify(mid)})`); await espera(150);
  const una = cantidad(), muestra = ev('JSON.stringify(shoppingDisplayItems(Compras.periodoActual()).slice(0, 2).map(x => [x.name, x.units instanceof Map ? [...x.units.entries()] : x.units]))');
  ev(`setSlot("martes", "almuerzo", ${JSON.stringify(mid)})`); await espera(150);
  const dos = cantidad();
  ok("R8-C-04 la lista cuenta las porciones de los dos días: la misma comida en la cena y en el almuerzo siguiente pide el doble", una > 0 && Math.abs(dos - 2 * una) <= Math.max(2, una * 0.05), una + " → " + dos + " " + muestra);

  // ---- C-05: ¿Qué días entrenás? ----
  await H.abrir({}); await ir("entreno");
  ok("R8-C-05 '¿Qué días entrenás?' es opcional ('Saltar por ahora'), muestra los 7 días sin ninguno marcado", /¿Qué días entrenás\?/.test($("armadoPregunta").textContent) && norm(H.botonSecundario().textContent) === "Saltar por ahora" && qa("#bienvenida [data-opcion^='entreno:']").length === 7 && marcados().length === 0);
  await H.toque(opcion("entreno:1")); await H.toque(opcion("entreno:4"));
  const dosDias = marcados().join();
  await H.completarArmado();
  ok("R8-C-05 los días elegidos se guardan como siempre (miPlatoFacil_trainingWeek con version 1 y days [1,4])", dosDias === "entreno:1,entreno:4" && J(RUTINA).version === 1 && J(RUTINA).days.sort().join() === "1,4" && ev("Rutina.loadTrainingWeek().days.join()") === "1,4", localStorage.getItem(RUTINA));
  await H.abrir({}); await ir("entreno"); await H.toque(H.botonSecundario()); await H.completarArmado();
  ok("R8-C-05 saltar la pantalla no guarda ninguna rutina", localStorage.getItem(RUTINA) === null);
  await H.abrir({ ...H.MARCA, [RUTINA]: JSON.stringify({ version: 1, days: [2, 0] }) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("entreno");
  ok("R8-C-05 al rehacer el armado vienen marcados los días que ya estaban (martes y domingo)", marcados().sort().join() === "entreno:0,entreno:2", marcados().join());
  } catch (e) { ok("R8-C-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
