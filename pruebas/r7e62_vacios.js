// R7 · Etapa 62 (Bienvenida y pantallas vacías): ítems O-01 y O-02 de docs/ronda-7-lista.md. Lunes 26/10/2026 12:00 (sin datos). Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible, css = H.css;
  const llenos = raiz => qa(raiz + " .button--primary, " + raiz + " .button--danger").filter(visible).filter(b => b.getBoundingClientRect().height > 0);
  const rect = e => e.getBoundingClientRect();
  try {
    // ---- O-01 ----
    for (const [tema, pal] of [["claro", P.claro], ["oscuro", P.oscuro]]) {
      await H.abrirTema(tema, {}); H.sinAnimar();
      ev("Bienvenida.abrirBienvenida()"); await espera(500);
      const t = doc().querySelector("#bienvenida .bienvenida__tarjeta:not([hidden])"), h3 = t.querySelector("h3"), boton = t.querySelector(".ilu__boton");
      ok(`R7-O-01 (${tema}) la tarjeta de la bienvenida es de papel, con radio 22 y sin borde, y su título va en Fraunces`, css(t, "background-color") === H.rgb(pal.papel) && css(t, "border-top-left-radius") === "22px" && css(t, "border-top-width") === "0px" && /Fraunces/.test(css(h3, "font-family")) && css(h3, "font-size") === "21px", css(t, "background-color") + " " + css(t, "border-top-left-radius"));
      ok(`R7-O-01 (${tema}) el título 'Mi plato fácil' va en Fraunces de 34 px y la ilustración no imita un botón lleno`, /Fraunces/.test(css(doc().querySelector("#bienvenida .screen__title"), "font-family")) && css(doc().querySelector("#bienvenida .screen__title"), "font-size") === "34px" && css(boton, "fill") !== H.rgb(pal.accion), css(boton, "fill"));
      const bs = qa("#bienvenida button").filter(visible);
      ok(`R7-O-01 (${tema}) en las 3 tarjetas hay un solo botón lleno (Siguiente, en tomate) y Saltar presentación va con borde; todos de 44 px o más`, llenos("#bienvenida").length === 1 && /Siguiente/.test(norm(llenos("#bienvenida")[0].textContent)) && css(llenos("#bienvenida")[0], "background-color") === H.rgb(pal.accion) && bs.every(b => rect(b).height >= 43.5) && bs.some(b => /Saltar/.test(norm(b.textContent)) && parseFloat(css(b, "border-top-width")) >= 1 && css(b, "background-color") !== H.rgb(pal.accion)), llenos("#bienvenida").length + "");
      ok(`R7-O-01 (${tema}) las tarjetas siguen: tres, con su ilustración y 'N de 3'`, qa("#bienvenida [data-bienvenida-tarjeta]").length === 3 && /^1 de 3$/.test(norm($("bienvenidaTarjetaPos").textContent)) && css($("bienvenidaTarjetaPos"), "color") === H.rgb(pal.secundario), norm($("bienvenidaTarjetaPos").textContent));
    }
    await H.abrirTema("claro", {}); H.sinAnimar();
    ev('Bienvenida.abrirBienvenida(); if (typeof bienvenidaIntro !== "undefined") bienvenidaIntro = false; bienvenidaPaso = 1; Bienvenida.pintarBienvenida()'); await espera(400);
    ok("R7-O-01 los pasos ('Paso 1 de 4') usan el título en Fraunces y también tienen un solo botón lleno", /Paso 1 de 4/.test(norm($("bienvenidaPaso").textContent)) && /Fraunces/.test(css(doc().querySelector("#bienvenida .bienvenida__paso:not([hidden]) .screen__title"), "font-family")) && llenos("#bienvenida").length === 1, llenos("#bienvenida").length + "");

    // ---- O-02 ----
    for (const [tema, pal] of [["claro", P.claro], ["oscuro", P.oscuro]]) {
      await H.abrirTema(tema, {}); H.sinAnimar();
      ev('openTab("semana")'); await espera(500);
      const fr = doc().querySelector("#plan .semana-vacia__frase");
      ok(`R7-O-02 (${tema}) la semana vacía tiene una frase en Fraunces y una sola acción llena: Armame la semana`, visible(fr) && /Fraunces/.test(css(fr, "font-family")) && norm(fr.textContent).length <= 60 && llenos("#plan").length === 1 && /Armame la semana/.test(norm(llenos("#plan")[0].textContent)), norm(fr.textContent));
      ev('openTab("compras")'); await espera(500);
      const v = doc().querySelector("#comprasList .empty-state");
      ok(`R7-O-02 (${tema}) la lista vacía dice una frase corta y tiene una sola acción llena: Armar mi semana (sin período, presupuesto ni interruptor)`, visible(v) && /Fraunces/.test(css(v.querySelector(".empty-state__title"), "font-family")) && norm(v.querySelector(".empty-state__title").textContent).length <= 40 && llenos("#compras").length === 1 && /Armar mi semana/.test(norm(llenos("#compras")[0].textContent)) && !visible($("comprasPildora")) && !visible($("comprasPresupuesto")) && !visible($("comprasDescontar")), llenos("#compras").length + "");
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
    ok("R7-O-02 con una comida guardada la pantalla de Recetas vuelve a mostrar el buscador y los filtros", visible($("savedSearch")) && visible($("savedKindRow")) && qa("#savedList .comida-card").length === 1, qa("#savedList .comida-card").length + "");
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
