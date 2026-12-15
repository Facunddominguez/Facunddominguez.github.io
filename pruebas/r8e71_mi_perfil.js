// R8 · Etapa 71 (Mi perfil): ítems Y-01 a Y-03 de docs/ronda-8-lista.md. Datos inventados. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PERFIL = "miPlatoFacil_perfil_v1", PREF = "miPlatoFacil_recipePreferences_v1", DIETA = "miPlatoFacil_dieta_v1";
  const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"], SLOTS = ["desayuno", "almuerzo", "merienda", "cena"];
  const plan = () => J("miPlatoFacil_plan") || {};
  const abrirPerfil = async datos => { await H.abrirEn("2026-11-23", { ...H.MARCA, ...(datos || {}) }); ev('openTab("mas")'); await espera(200); await H.toque(q("#sectionSettings [data-open-mi-perfil]"), 300) };
  const seccion = id => q(`#miPerfilSecciones [data-seccion="${id}"]`);
  const cambiar = async id => { await H.toque(seccion(id).querySelector("[data-perfil-cambiar]"), 250) };
  const guardar = async id => { await H.toque(seccion(id).querySelector("[data-perfil-guardar]"), 400) };
  const tocar = async d => { const b = doc().querySelector(`#miPerfilSecciones [data-opcion="${d}"]`); if (!b) throw new Error("no hay opción " + d + " en " + norm($("miPerfilSecciones").innerText).slice(0, 80)); await H.toque(b, 120) };
  try {
  // ---- Y-01: Más → Mi perfil ----
  await abrirPerfil();
  const titulos = qa("#miPerfilSecciones .perfil-seccion__titulo").map(t => norm(t.textContent));
  ok("R8-Y-01 Más tiene 'Mi perfil' y abre una pantalla con las secciones Dónde comprás, Quiénes comen, Comidas y días, Cocina, Tipo de comida, Dieta y alergias, No me gusta y Presupuesto, cada una con lo que hay hoy y un botón 'Cambiar'",
    ev("stack.at(-1)") === "miPerfil" && JSON.stringify(titulos) === JSON.stringify(["Dónde comprás", "Quiénes comen", "Comidas y días", "Cocina", "Tipo de comida", "Dieta y alergias", "No me gusta", "Presupuesto"]) && qa("#miPerfilSecciones [data-perfil-cambiar]").length === 8 && qa("#miPerfilSecciones .perfil-seccion__resumen").every(r => norm(r.textContent).length > 3), titulos.join());
  ok("R8-Y-01 los resúmenes dicen lo que hay hoy (sin perfil: GBA y verdulería, 2 adultos, las 4 comidas todos los días, hornallas, horno y microondas… y Equilibrada)", /GBA · verdura en la verdulería/.test(norm(seccion("donde").innerText)) && /todos los días/.test(norm(seccion("comidas").innerText)) && /Equilibrada$/.test(norm(seccion("estilo").querySelector(".perfil-seccion__resumen").textContent)) && /Sin presupuesto/.test(norm(seccion("gastar").innerText)) && /Nada anotado/.test(norm(seccion("evitar").innerText)));
  // Cambiar en el lugar: la cocina.
  const antes = H.claves().length;
  await cambiar("cocina");
  ok("R8-Y-01 'Cambiar' abre los controles en el lugar (con 'Guardar' y 'Cancelar') y no escribe nada hasta guardar", visible(seccion("cocina").querySelector("[data-perfil-guardar]")) && visible(seccion("cocina").querySelector("[data-perfil-cancelar]")) && qa("#miPerfilSecciones [data-opcion^='equipo:']").length === 4 && H.claves().length === antes);
  await tocar("equipo:horno"); await tocar("equipo:freidora");
  await H.toque(seccion("cocina").querySelector("[data-perfil-cancelar]"), 250);
  ok("R8-Y-01 'Cancelar' deja todo como estaba (nada escrito)", H.claves().length === antes && localStorage.getItem(PERFIL) === null && !qa("#miPerfilSecciones [data-perfil-guardar]").length);
  await cambiar("cocina"); await tocar("equipo:horno"); await tocar("equipo:freidora"); await guardar("cocina");
  ok("R8-Y-01 'Guardar' escribe solo esa sección: los equipos quedan en el perfil (hornallas, microondas y freidora) y el resumen se actualiza", JSON.stringify(J(PERFIL).equipos) === '["hornallas","microondas","freidora"]' && /hornallas, microondas, freidora de aire/.test(norm(seccion("cocina").innerText)) && J(PERFIL).estilo === "equilibrada" && /Guardado/.test(norm($("miPerfilEstado").textContent)), localStorage.getItem(PERFIL));
  // Otras secciones.
  await cambiar("quienes"); await tocar("mas:adultos"); await tocar("mas:chicos"); await guardar("quienes");
  await cambiar("donde"); await tocar("region:Cuyo"); await tocar("verduras:super"); await tocar("cadena:coto"); await guardar("donde");
  await cambiar("comidas"); await tocar("comida:desayuno"); await tocar("dia:domingo"); await tocar("dobles"); await guardar("comidas");
  await cambiar("estilo"); await tocar("estilo:casera"); await guardar("estilo");
  await cambiar("dieta"); await tocar("dieta:vegetariano"); await tocar("alergia:lacteos"); await tocar("alergia:mani"); await guardar("dieta");
  await cambiar("evitar"); await tocar("evitar:cebolla"); await guardar("evitar");
  await cambiar("gastar"); await H.toque($("armadoMonto"), 150);
  const campo = $("armadoMontoCampo"); campo.value = "48000"; campo.dispatchEvent(new (H.w().KeyboardEvent)("keydown", { key: "Enter", bubbles: true })); await espera(500);
  await guardar("gastar");
  const p = J(PERFIL);
  ok("R8-Y-01 cada sección guarda en sus claves de siempre: región y verdura, quiénes comen (comensales o hogar), comidas, días y 'cociná una vez' en el perfil, tipo de comida, dieta y alergias, lo que no gusta y el presupuesto",
    localStorage.getItem("miPlatoFacil_region_v1") === '{"region":"Cuyo"}' && localStorage.getItem("miPlatoFacil_dondeCompro_v1") === '{"version":1,"verduras":"super"}' && JSON.stringify(J("miPlatoFacil_comensales_v1")) === '{"adultos":3,"chicos":1,"porcionChico":0.5}'
    && JSON.stringify(p.comidas) === '["almuerzo","merienda","cena"]' && p.dias.length === 6 && !p.dias.includes("domingo") && p.dobles === true && p.cadena === "coto" && p.estilo === "casera"
    && JSON.stringify(J(DIETA)) === '{"filtros":["vegetariano","sin_lacteos"]}' && /maní/.test(J(PREF).words) && /cebolla/.test(J(PREF).words) && JSON.stringify(J("miPlatoFacil_shoppingBudget_v1")) === '{"currency":"ARS","limit":48000,"period":"semana"}', JSON.stringify(p) + " " + localStorage.getItem(PREF));
  ok("R8-Y-01 los resúmenes de todas las secciones muestran lo guardado", /Cuyo · verdura en el súper · Coto/.test(norm(seccion("donde").innerText)) && /3 adultos y 1 chico/.test(norm(seccion("quienes").innerText)) && /almuerzo, merienda, cena · 6 días · cociná una vez/.test(norm(seccion("comidas").innerText)) && /Comida de casa/.test(norm(seccion("estilo").innerText)) && /Vegetariano · Alergias: Maní, Lácteos/.test(norm(seccion("dieta").innerText)) && /cebolla/.test(norm(seccion("evitar").innerText)) && /\$48\.000 por semana/.test(norm(seccion("gastar").innerText)), norm($("miPerfilSecciones").innerText).slice(0, 400));
  // Desmarcar una alergia saca sus palabras.
  await cambiar("dieta"); await tocar("alergia:mani"); await guardar("dieta");
  await cambiar("evitar"); await tocar("evitar:cebolla"); await guardar("evitar");
  ok("R8-Y-01 al desmarcar una alergia o quitar algo de 'No me gusta' se sacan sus palabras de 'Otros' (y lácteos sigue filtrado)", !/maní/.test((J(PREF) || {}).words || "") && !/cebolla/.test((J(PREF) || {}).words || "") && /sin_lacteos/.test(localStorage.getItem(DIETA)), localStorage.getItem(PREF));
  // Armame usa lo nuevo la próxima vez que arma.
  await H.abrirEn("2026-11-23", { ...H.MARCA });
  await abrirPerfil(); await cambiar("comidas"); await tocar("comida:desayuno"); await tocar("comida:merienda"); await tocar("dia:sabado"); await tocar("dia:domingo"); await guardar("comidas");
  ev('openTab("semana")'); await espera(200); ev('ArmameSemana.correr("todo")'); await espera(500);
  const llenos = DIAS.flatMap(d => SLOTS.filter(s => (plan()[d] || {})[s]).map(s => d + "|" + s));
  ok("R8-Y-01 Armame usa lo nuevo la próxima vez que arma: con solo almuerzo y cena y de lunes a viernes arma 10 comidas", llenos.length === 10 && llenos.every(k => /^(lunes|martes|miercoles|jueves|viernes)\|(almuerzo|cena)$/.test(k)), llenos.length + "");

  // ---- Y-02: Rehacer el armado ----
  await abrirPerfil({ ...{ [PERFIL]: JSON.stringify({ v: 1, comidas: ["almuerzo", "cena"], estilo: "casera", cadena: "vea" }), miPlatoFacil_region_v1: '{"region":"Noroeste"}', miPlatoFacil_comensales_v1: JSON.stringify({ adultos: 3, chicos: 0, porcionChico: 0.5 }) } });
  await H.toque(q("#perfilRehacer"), 300);
  ok("R8-Y-02 'Rehacer el armado' (en Mi perfil) abre el armado desde la primera pantalla", H.pantallaArmado() === "hola" && ev("ArmadoInicial.rehacer") === true);
  const sinComidas = ev("ArmadoInicial.semanaTieneComidas()") === false && !ev("ArmadoInicial.activas().includes('semana')");
  const vistas = [];
  for (let n = 0; n < 30 && H.pantallaArmado() !== "listo"; n++) {
    const id = H.pantallaArmado();
    if (id === "armando") { await H.esperarPantalla("listo"); break }
    if (id === "donde") vistas.push("region=" + ev("ArmadoInicial.b.region"));
    if (id === "super") vistas.push("cadena=" + ev("ArmadoInicial.b.cadena"));
    if (id === "quienes") vistas.push("adultos=" + ev("ArmadoInicial.b.adultos"));
    if (id === "comidas") vistas.push("comidas=" + ev("ArmadoInicial.b.comidas.join('+')"));
    if (id === "estilo") vistas.push("estilo=" + ev("ArmadoInicial.b.estilo"));
    if (id === "semana") break;
    await H.toque(H.botonPrincipal(), 150);
  }
  ok("R8-Y-02 al rehacer, cada pantalla viene con la respuesta de ahora (Noroeste, súper Vea, 3 adultos, almuerzo y cena, comida de casa)", vistas.join() === "region=Noroeste,cadena=vea,adultos=3,comidas=almuerzo+cena,estilo=casera", vistas.join());
  // Sin comidas en la semana no hace falta preguntar.
  ok("R8-Y-02 sin comidas en la semana no se pregunta qué hacer con la semana (el armado sigue hasta 'Tu semana está lista')", sinComidas && H.pantallaArmado() === "listo", sinComidas + " " + H.pantallaArmado());
  // Con la semana armada: pregunta y no borra sin respuesta.
  await H.abrirEn("2026-11-23", { ...H.MARCA }); ev('openTab("semana")'); await espera(200); ev('ArmameSemana.correr("todo")'); await espera(500);
  const antesPlan = JSON.stringify(plan());
  ev('ArmadoInicial.abrir({ rehacer: true })'); await espera(200);
  await H.avanzarHasta("gastar"); await H.toque(H.botonPrincipal(), 200);
  const enSemana = H.pantallaArmado() === "semana", titulo = norm($("armadoPregunta").textContent), bloqueado = H.botonPrincipal().disabled, noEscribio = JSON.stringify(plan()) === antesPlan;
  ok("R8-Y-02 con la semana armada, al final pregunta '¿Completar los huecos o rehacer la semana?' (con las dos opciones), no deja seguir sin elegir y no cambió nada todavía", enSemana && /¿Completar los huecos o rehacer la semana\?/.test(titulo) && bloqueado && noEscribio && qa("#bienvenida [data-opcion^='semana:']").length === 2, titulo + " " + bloqueado);
  await H.toque(q("#bienvenida [data-opcion='semana:vacios']"), 150); await H.toque(H.botonPrincipal(), 200); await H.esperarPantalla("listo");
  ok("R8-Y-02 'Completar los huecos' no toca lo que ya estaba armado (la semana queda igual)", JSON.stringify(plan()) === antesPlan, "");
  await H.abrirEn("2026-11-23", { ...H.MARCA }); ev('openTab("semana")'); await espera(200); ev('ArmameSemana.correr("todo")'); await espera(500);
  const antes2 = JSON.stringify(plan());
  ev('ArmadoInicial.abrir({ rehacer: true })'); await espera(200);
  await H.avanzarHasta("semana"); await H.toque(q("#bienvenida [data-opcion='semana:todo']"), 150); await H.toque(H.botonPrincipal(), 200); await H.esperarPantalla("listo");
  const despues2 = JSON.stringify(plan());
  ok("R8-Y-02 'Rehacer la semana' arma todo de nuevo (28 comidas) y la Semana ofrece Deshacer", DIAS.flatMap(d => SLOTS.filter(s => (plan()[d] || {})[s])).length === 28 && despues2 !== antes2 && ev("!!deshacerPlan"), "");
  await H.abrirEn("2026-11-23", { ...H.MARCA }); ev('openTab("mas"); go("comoFunciona")'); await espera(250);
  await H.toque(q("#comoFunciona [data-ver-bienvenida]"), 250);
  ok("R8-Y-02 'Rehacer el armado' también está en Más → Cómo funciona y abre el armado", H.pantallaArmado() === "hola" && ev("ArmadoInicial.rehacer") === true);

  // ---- Y-03: Preferencias deja un enlace ----
  await H.abrirEn("2026-11-23", { ...H.MARCA }); ev('openTab("mas"); go("preferencias")'); await espera(300);
  const enlaces = qa("#preferencias [data-open-mi-perfil]").filter(visible);
  ok("R8-Y-03 en Preferencias lo que ahora está en Mi perfil (región, dónde comprás, quién come, ingredientes a evitar) trae el enlace 'Esto ahora está en Mi perfil'", enlaces.length >= 2 && enlaces.every(b => norm(b.textContent) === "Esto ahora está en Mi perfil" && b.getBoundingClientRect().height >= 44), enlaces.length + "");
  await H.toque(enlaces[0], 300);
  ok("R8-Y-03 el enlace abre Mi perfil", ev("stack.at(-1)") === "miPerfil" && visible($("miPerfil")));
  } catch (e) { ok("R8-Y-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
