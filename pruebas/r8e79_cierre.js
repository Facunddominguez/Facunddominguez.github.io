// R8 · Etapa 79 (Cierre): R8-FIN. El armado de punta a punta, como un usuario nuevo, con toques de verdad.
// 1) Con las respuestas que vienen marcadas: 16 pantallas, 32 toques o menos, sin escribir y "Tu semana está lista" con el total y la lista.
// 2) Con todo distinto (2 adultos y 2 chicos, solo almuerzo y cena, de lunes a viernes, sin horno, vegetariano, alergia al maní, "Comida de casa" y un presupuesto bajo):
//    lo armado respeta cada respuesta y lo guardado es lo que se eligió. Datos inventados; el recetario de hoy.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null");
  const opcion = d => q(`#bienvenida [data-opcion="${d}"]`);
  const pesos = t => { const m = /\$\s?([\d.]+)/.exec(t || ""); return m ? Number(m[1].replace(/\./g, "")) : null };
  const abrir = () => H.abrirEn("2026-11-12", {}, { recetario: true });
  const SLOTS = ["desayuno", "almuerzo", "merienda", "cena"], DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
  const costoTxt = () => norm($("armadoCosto").innerText).replace(/^lo que cuesta tu semana\s*/i, "");
  try {
    // ---- 1. Con todo lo marcado ----
    await abrir();
    let escrito = 0; const contar = () => { escrito++ }; doc().addEventListener("input", contar, true); doc().addEventListener("keydown", contar, true);
    H.reiniciarToques();
    const vistas = []; const nota = () => { const p = H.pantallaArmado(); if (p && vistas[vistas.length - 1] !== p) vistas.push(p) };
    nota();
    for (let n = 0; n < 40 && H.pantallaArmado() !== "listo"; n++) {
      if (H.pantallaArmado() === "armando") { await H.esperarPantalla("listo"); nota(); continue }
      const b = H.botonPrincipal();
      if (!b || b.disabled) throw new Error("no se puede avanzar desde " + H.pantallaArmado());
      await H.toque(b, 160); nota();
    }
    await espera(300);
    doc().removeEventListener("input", contar, true); doc().removeEventListener("keydown", contar, true);
    const toques = H.contarToques();
    ok(`R8-FIN con las respuestas marcadas el usuario nuevo llega a "Tu semana está lista" en 16 pantallas (${vistas.length})`, H.pantallaArmado() === "listo" && vistas.length === 16, vistas.join(" > "));
    ok(`R8-FIN y lo hace en 32 toques o menos (${toques}) y sin escribir nada (${escrito} teclas o campos)`, toques <= 32 && escrito === 0, `${toques} toques · ${escrito} escritos`);
    const total = costoTxt(), lista = norm($("armadoLista").innerText);
    ok("R8-FIN 'Tu semana está lista' muestra el total (≈ $…) y la lista (N productos)", /≈ \$[\d.]+/.test(total) && /Lista · \d+ productos?/.test(lista) && qa("#bienvenida .armado__dia").length > 0, total + " | " + lista);
    ok("R8-FIN con el armado terminado, la semana y la lista existen: comidas planificadas y productos en la lista", Object.keys(J("miPlatoFacil_plan") || {}).length === 7 && Number(ev("shoppingDisplayItems().length")) > 5, ev("shoppingDisplayItems().length") + " productos");

    // "Ver la semana" abre la semana que se acaba de armar (la de hoy), con sus comidas.
    await H.toque(H.botonSecundario(), 600);
    const rango = norm((doc().getElementById("planSemanaRango") || { textContent: "" }).textContent), filas = qa("#planDias .semana-fila");
    const conPlato = filas.filter(f => [...f.querySelectorAll(".semana-fila__almuerzo, .semana-fila__cena")].some(e => norm(e.textContent) && !/^(Elegir|Sin planificar)/.test(norm(e.textContent))));
    ok(`R8-FIN "Ver la semana" abre Semana con la semana armada: 7 días, ${conPlato.length} con comidas, y el rango incluye hoy`, doc().querySelector(".screen.is-active").id === "plan" && filas.length === 7 && conPlato.length >= 5 && !/Te pasás|empezás de cero/.test(norm((doc().getElementById("planVacia") || { innerText: "" }).innerText)), `${rango} · ${filas.length} filas · ${conPlato.length} con comidas · ${doc().querySelector(".screen.is-active").id}`);

    // ---- 2. Con todo distinto ----
    await abrir();
    H.reiniciarToques();
    await H.avanzarHasta("quienes");
    await H.toque(opcion("mas:chicos")); await H.toque(opcion("mas:chicos"));
    await H.avanzarHasta("comidas");
    await H.toque(opcion("comida:desayuno")); await H.toque(opcion("comida:merienda"));
    await H.avanzarHasta("dias");
    await H.toque(opcion("dia:sabado")); await H.toque(opcion("dia:domingo"));
    await H.avanzarHasta("cocina");
    await H.toque(opcion("equipo:horno"));
    await H.avanzarHasta("dieta");
    await H.toque(opcion("dieta:vegetariano"));
    await H.avanzarHasta("estilo");
    await H.toque(opcion("estilo:casera"));
    await H.avanzarHasta("alergias");
    await H.toque(opcion("alergia:mani"));
    await H.avanzarHasta("gastar");
    const d = $("armadoDeslizador"); d.value = d.min; d.dispatchEvent(new (H.w().Event)("input", { bubbles: true })); await espera(600);
    const presupuesto = pesos($("armadoMonto").textContent);
    await H.avanzarHasta("listo");
    await espera(300);
    const perfil = J("miPlatoFacil_perfil_v1") || {}, com = J("miPlatoFacil_comensales_v1") || {}, dieta = J("miPlatoFacil_dieta_v1") || {}, pres = J("miPlatoFacil_shoppingBudget_v1") || {};
    ok("R8-FIN lo guardado es lo que se eligió: solo almuerzo y cena, lunes a viernes, sin horno, comida de casa", JSON.stringify(perfil.comidas) === JSON.stringify(["almuerzo", "cena"]) && JSON.stringify(perfil.dias) === JSON.stringify(DIAS.slice(0, 5)) && perfil.equipos && !perfil.equipos.includes("horno") && !perfil.equipos.includes("freidora") && perfil.estilo === "casera", JSON.stringify(perfil));
    ok("R8-FIN 2 adultos y 2 chicos, vegetariano, alergia al maní y un presupuesto bajo (el mínimo del deslizador)", com.adultos === 2 && com.chicos === 2 && (dieta.filtros || []).includes("vegetariano") && /man[ií]/i.test(localStorage.getItem("miPlatoFacil_recipePreferences_v1") || "") && pres.limit === presupuesto && presupuesto > 0, JSON.stringify({ com, dieta, pres, presupuesto }));
    const r = JSON.parse(ev(`JSON.stringify((() => {
      const plan = loadPlan(), saved = MisPlatos.loadSaved(), byId = new Map(saved.map(p => [p.id, p])), huecos = [], fuera = [], malos = [];
      let casero = 0, equilibradas = 0;
      for (const [dia, slots] of Object.entries(plan)) for (const [slot, id] of Object.entries(slots || {})) {
        if (!id || !byId.has(id)) continue;
        huecos.push(dia + "|" + slot);
        const item = byId.get(id), idea = IdeasHoja.ideaDeComida(item);
        if (!idea) { malos.push(item.title + ": sin idea"); continue }
        if (!Equipos.puedeComida(item)) malos.push(idea.corto + ": necesita " + Equipos.necesidades(idea).join(","));
        const motivo = dietaMotivo(textoDeIdea(idea)); if (motivo) malos.push(idea.corto + ": " + motivo);
        if (Receta.esCasero(idea)) casero++; else equilibradas++;
      }
      return { huecos, malos, casero, equilibradas };
    })())`));
    const esperados = DIAS.slice(0, 5).flatMap(dd => ["almuerzo", "cena"].map(s => dd + "|" + s)).sort();
    ok(`R8-FIN lo armado ocupa solo los 10 almuerzos y cenas de lunes a viernes (${r.huecos.length}) y no llena el desayuno, la merienda ni el fin de semana`, JSON.stringify([...r.huecos].sort()) === JSON.stringify(esperados), r.huecos.join(","));
    ok("R8-FIN ninguna comida armada necesita horno ni rompe lo vegetariano ni lo que se evita (maní)", r.malos.length === 0, r.malos.join(" · "));
    ok(`R8-FIN con 'Comida de casa' al menos la mitad de los almuerzos y cenas son equilibrados (${r.equilibradas} de ${r.equilibradas + r.casero})`, r.equilibradas >= Math.floor((r.equilibradas + r.casero) / 2), JSON.stringify(r));
    const total2 = costoTxt();
    ok("R8-FIN con un presupuesto bajo la pantalla final dice el total contra el monto y cuánto sobra o falta", /≈ \$[\d.]+ de \$[\d.]+/.test(total2) && /(sobran|te pasás|pasás|Entra)/i.test(total2), total2);

    // Un botón del pie del armado que todavía no se puede tocar se ve apagado (antes se veía igual de activo).
    await abrir(); await H.avanzarHasta("donde");
    const sig = H.botonPrincipal(); sig.disabled = true; await espera(50);
    ok("R8-FIN un 'Siguiente' deshabilitado del armado se ve apagado (opacidad menor a 0,5, sin cursor de mano)", Number(H.css(sig, "opacity")) < 0.5 && H.css(sig, "cursor") === "default", H.css(sig, "opacity") + " " + H.css(sig, "cursor"));
    sig.disabled = false;
    // ---- Pendientes que la Etapa 76 dejó para el cierre ----
    await H.abrirEn("2026-11-12", { ...H.MARCA }, { recetario: true });
    ev('openTab("miscomidas")'); await espera(300);
    await H.toque(q('#misplatos [data-comidas-vista="ideas"]'), 400);
    const sal = JSON.parse(ev(`JSON.stringify((() => {
      const pal = t => Explorar.palabras(t), tiene = (i, f) => pal([i.text, i.corto || "", i.cantidades.map(c => c[0]).join(" "), (i.etiquetas || []).join(" "), (i.tags || []).join(" ")].join(" ")).some(f);
      const res = Explorar.buscar("sal"), soloEnsalada = Explorar.ideas().filter(i => tiene(i, w => w.includes("sal")) && !tiene(i, w => w.startsWith("sal")));
      return { total: res.length, malas: res.filter(i => !tiene(i, w => w.startsWith("sal"))).length, soloEnsalada: soloEnsalada.length, enRes: soloEnsalada.filter(i => res.includes(i)).length, mila: Explorar.buscar("mila").length, milanesas: Explorar.buscar("milanesas").length };
    })())`));
    ok("R8-FIN el buscador coincide por comienzo de palabra: 'sal' no trae lo que solo tiene 'ensalada'", sal.total > 0 && sal.malas === 0 && sal.soloEnsalada > 0 && sal.enRes === 0, JSON.stringify(sal));
    ok("R8-FIN y sigue encontrando por el comienzo ('mila') y por el plural ('milanesas')", sal.mila > 0 && sal.milanesas > 0, JSON.stringify(sal));
    await H.toque(q('#explorar [data-explorar-filtrar]'), 300);
    const chip = q('.hoja [data-explorar-filtro="tiempo:20"]'); chip.focus(); chip.click(); await espera(200);
    const foco = doc().activeElement;
    ok("R8-FIN al tocar un chip de la hoja de filtros el foco queda en ese chip", !!foco && foco.dataset.explorarFiltro === "tiempo:20", foco ? foco.outerHTML.slice(0, 80) : "sin foco");
    await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
    ev("Explorar.borrarFiltros()");
    ev("abrirIdeas(false)"); await espera(300);
    ev("Explorar.abrir()"); await espera(300);
    const pila = ev("stack.slice()");
    ok("R8-FIN volver a Explorar desde la búsqueda avanzada no apila otra pantalla", pila.filter(x => x === "explorar").length === 1 && pila[pila.length - 1] === "explorar", pila.join(">"));
    ev("Explorar.abrirIdea(Explorar.ideas()[0])"); await espera(300);
    ok("R8-FIN la hoja de una receta de Explorar avisa que 'Ver receta' la guarda en Mis comidas", /Ver receta la guarda en Mis comidas/.test(norm((q(".hoja") || { innerText: "" }).innerText)));
  } catch (e) { ok("R8-FIN la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
