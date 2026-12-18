// R7 · Etapa 62 (Bienvenida y pantallas vacías): ítems O-01 y O-02 de docs/ronda-7-lista.md. Lunes 26/10/2026 12:00 (sin datos). Miran la pantalla.
(async () => {
  const H = R8H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible, css = H.css;
  const llenos = raiz => qa(raiz + " .button--primary, " + raiz + " .button--danger").filter(visible).filter(b => b.getBoundingClientRect().height > 0);
  const rect = e => e.getBoundingClientRect();
  try {
    // ---- O-01 ----
    // Ronda 8 (Etapa 65, M-01): la bienvenida es el armado; las mismas comprobaciones de estética sobre su primera pantalla y sus preguntas.
    for (const [tema, pal] of [["claro", P.claro], ["oscuro", P.oscuro]]) {
      await H.abrir({ miPlatoFacil_theme: tema === "oscuro" ? "dark" : "light" }); H.sinAnimar();
      await espera(300);
      const lema = $("armadoPregunta"), marca = doc().querySelector("#bienvenida .armado__marca");
      ok(`R7-O-01 (${tema}) la pantalla de bienvenida es del color del papel de la app, sin marcos, y la marca y el lema van en Fraunces`, css(doc().body, "background-color") === H.rgb(pal.papel) && /Fraunces/.test(css(lema, "font-family")) && /Fraunces/.test(css(marca, "font-family")) && css(doc().querySelector("#bienvenida .armado"), "border-top-width") === "0px", css(doc().body, "background-color"));
      ok(`R7-O-01 (${tema}) el lema 'Comé bien, gastá menos' va en Fraunces de 38 px y no hay ilustraciones que imiten botones`, /Fraunces/.test(css(lema, "font-family")) && css(lema, "font-size") === "38px" && !qa("#bienvenida svg").length && /Comé bien, gastá menos/.test(lema.textContent), css(lema, "font-size"));
      const bs = qa("#bienvenida button").filter(visible);
      ok(`R7-O-01 (${tema}) en la primera pantalla hay un solo botón lleno (Empezar, en tomate) y 'Ya la usaba: restaurar una copia' va como texto; todos de 44 px o más`, llenos("#bienvenida").length === 1 && /Empezar/.test(norm(llenos("#bienvenida")[0].textContent)) && css(llenos("#bienvenida")[0], "background-color") === H.rgb(pal.accion) && bs.every(b => rect(b).height >= 43.5) && bs.some(b => /restaurar una copia/.test(norm(b.textContent)) && css(b, "background-color") === "rgba(0, 0, 0, 0)" && parseFloat(css(b, "border-top-width")) === 0), llenos("#bienvenida").length + "");
      ok(`R7-O-01 (${tema}) la barra de avance de arriba es de tomate sobre una línea fina`, css(doc().querySelector("#armadoBarra span"), "background-color") === H.rgb(pal.accion) && rect($("armadoBarra")).height <= 6 && css($("armadoBarra"), "background-color") === H.rgb(pal.linea), css(doc().querySelector("#armadoBarra span"), "background-color"));
    }
    await H.abrir({}); H.sinAnimar();
    await H.completarArmado(); await espera(200);
    ok("R7-O-01 las pantallas del armado ('Tu semana está lista') usan el título en Fraunces de 28 px y también tienen un solo botón lleno", /Fraunces/.test(css($("armadoPregunta"), "font-family")) && css($("armadoPregunta"), "font-size") === "28px" && llenos("#bienvenida").length === 1, llenos("#bienvenida").length + "");

    // ---- O-02 ----
    for (const [tema, pal] of [["claro", P.claro], ["oscuro", P.oscuro]]) {
      await H.abrirTema(tema, {}); H.sinAnimar();
      ev('openTab("semana")'); await espera(500);
      const fr = doc().querySelector("#plan .semana-vacia__frase");
      ok(`R7-O-02 (${tema}) la semana vacía tiene una frase en Fraunces y una sola acción llena: Armame la semana`, visible(fr) && /Fraunces/.test(css(fr, "font-family")) && norm(fr.textContent).length <= 60 && llenos("#plan").length === 1 && /Armame la semana/.test(norm(llenos("#plan")[0].textContent)), norm(fr.textContent));
      ev('openTab("compras")'); await espera(500);
      const v = doc().querySelector("#comprasList .empty-state");
      ok(`R7-O-02 (${tema}) la lista vacía dice una frase corta y tiene una sola acción llena: Armar mi semana (sin período, presupuesto ni interruptor)`, visible(v) && /Fraunces/.test(css(v.querySelector(".empty-state__title"), "font-family")) && norm(v.querySelector(".empty-state__title").textContent).length <= 40 && llenos("#compras").length === 1 && /Armar mi semana/.test(norm(llenos("#compras")[0].textContent)) && !visible($("comprasPeriodoGrupo")) && !visible($("comprasPresupuesto")) && !visible($("comprasDescontar")), llenos("#compras").length + "");
      ev('openTab("miscomidas")'); await espera(500);
      const r = doc().querySelector("#savedList .empty-state");
      ok(`R7-O-02 (${tema}) las recetas vacías dicen una frase corta y tienen una sola acción llena: + Nueva (sin buscador ni filtros que no sirven)`, visible(r) && norm(r.querySelector(".empty-state__title").textContent).length <= 40 && llenos("#misplatos").length === 1 && /Nueva/.test(norm(llenos("#misplatos")[0].textContent)) && !visible($("savedSearch")) && !visible($("savedKindRow")) && /Tocá \+ Nueva/.test(norm(r.textContent)), llenos("#misplatos").length + "");
    }
    await H.abrirTema("claro", {}); H.sinAnimar();
    const desp = ["hoy", "semana", "compras", "miscomidas"].map(t => { ev(`openTab("${t}")`); return qa(".screen.is-active details").length });
    ok("R7-O-02 ninguna de las 4 pantallas vacías tiene listas desplegables", desp.every(n => n === 0), desp.join());
    // En cuanto hay una comida guardada vuelven el buscador y los filtros.
    await H.abrirTema("claro", { miPlatoFacil_saved: JSON.stringify([{ id: "plato_vacio1", savedAt: new Date().toISOString(), type: "plato", title: "Almuerzo / Cena · Día libre", lines: ["Verduras: Tomate", "Almidones: Arroz", "Proteínas: Huevo"], sig: "r7-o02", text: "r7-o02", cooked: 0, state: null, note: "Arroz con huevo" }]) }); H.sinAnimar();
    ev('openTab("miscomidas")'); await espera(500);
    ok("R7-O-02 con una comida guardada la pantalla de Recetas vuelve a mostrar el buscador y los filtros (Ronda 8, U-08: 'Filtrar' en la misma fila, con 'Qué mostrar' en su hoja)", visible($("savedSearch")) && qa("#misplatos [data-explorar-filtrar]").some(visible) && qa("#savedList .comida-card").length === 1, qa("#savedList .comida-card").length + "");
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
