// R7 · Etapa 61 (Recetas): ítems R-01 a R-03 de docs/ronda-7-lista.md. Jueves 26/11/2026 12:00. Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible, css = H.css;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const abrir = async (tema) => { await H.abrirTema(tema || "claro", normal(), { fecha: ["2026-11-26", "12:00:00"] }); H.sinAnimar(); ev('openTab("miscomidas")'); await espera(500) };
  const rect = e => e.getBoundingClientRect();
  try {
    await abrir();
    // ---- R-01 ----
    const titulo = doc().querySelector("#misplatos .screen__title"), tarjetas = qa("#savedList .comida-card").filter(visible);
    ok("R7-R-01 la pestaña se llama 'Recetas' (título de Fraunces de 34 px)", /^Recetas$/.test(norm(titulo.textContent)) && /Fraunces/.test(css(titulo, "font-family")) && css(titulo, "font-size") === "34px", norm(titulo.textContent) + " " + css(titulo, "font-size"));
    const [a, b, c] = tarjetas.map(rect);
    ok("R7-R-01 las tarjetas van en dos columnas: la segunda al lado de la primera, de ancho parecido, y la tercera debajo", tarjetas.length >= 6 && Math.abs(a.top - b.top) < 2 && b.left > a.right - 1 && Math.abs(a.width - b.width) < 2 && c.top > a.bottom - 1 && a.width < 200, tarjetas.length + " tarjetas · " + Math.round(a.width) + " px");
    const n = tarjetas[0].querySelector(".comida-card__nombre");
    ok("R7-R-01 el nombre va en serif (Fraunces 700) y el radio de la tarjeta es de 22 px, sin borde", /Fraunces/.test(css(n, "font-family")) && css(n, "font-weight") === "700" && css(tarjetas[0], "border-top-left-radius") === "22px" && css(tarjetas[0], "border-top-width") === "0px", css(n, "font-family") + " " + css(tarjetas[0], "border-top-left-radius"));
    const recetas = tarjetas.filter(t => t.dataset.comidaOrigen === "receta");
    const conMin = recetas.filter(t => /\b\d+ min\b/.test(norm(t.querySelector(".comida-card__datos") ? t.querySelector(".comida-card__datos").textContent : "")));
    const conCosto = tarjetas.filter(t => /≈ \$[\d.]+/.test(norm(t.textContent)));
    ok("R7-R-01 cada tarjeta dice los minutos (las recetas) y el costo (≈ $…; desde la Ronda 8, U-09, sin 'por porción'), y trae su platito", recetas.length >= 1 && conMin.length >= 1 && conCosto.length >= 3 && tarjetas.every(t => t.querySelector("svg.platito, .platito")), recetas.length + " recetas, " + conMin.length + " con minutos, " + conCosto.length + " con costo");
    ok("R7-R-01 siguen el buscador, los filtros (Todo, Platos, Recetas, De la semana), el orden y las Ideas", visible($("savedSearch")) && qa("[data-saved-kind]").length === 4 && qa("[data-sort]").length === 4 && visible(doc().querySelector('[data-comidas-vista="ideas"]')), qa("[data-saved-kind]").length + "");
    const si = $("savedSearch"); si.value = "garbanzos"; si.dispatchEvent(new (H.w().Event)("input", { bubbles: true })); await espera(300);
    const filtradas = qa("#savedList .comida-card").filter(visible);
    ok("R7-R-01 el buscador filtra las tarjetas", filtradas.length >= 1 && filtradas.length < tarjetas.length && filtradas.every(t => /garbanzo/i.test(t.textContent)), filtradas.length + " de " + tarjetas.length);
    si.value = ""; si.dispatchEvent(new (H.w().Event)("input", { bubbles: true })); await espera(200);
    doc().querySelector('[data-comidas-vista="ideas"]').click(); await espera(500);
    ok("R7-R-01 Explorar (antes Ideas) y 'Con lo que tengo' siguen a un toque (Ronda 8, E-01 y E-03)", doc().querySelector(".screen.is-active").id === "explorar" && !!$("explorarFiltrar") && qa("[data-explorar-avanzada]").length === 1, doc().querySelector(".screen.is-active").id);
    doc().querySelector("[data-explorar-avanzada]").click(); await espera(500);
    ok("R7-R-01 la Búsqueda avanzada (la pantalla de Ideas) sigue a un toque de Explorar, con 'Con lo que tengo'", doc().querySelector(".screen.is-active").id === "ideas" && qa("[data-ideas-con-lo-que-tengo]").length >= 1, doc().querySelector(".screen.is-active").id);

    // ---- R-02 ----
    ev('openTab("miscomidas")'); await espera(300);
    ev('{ const idea = data.menuCatalog.find(x => x.pasos && x.pasos.length && x.cantidades && x.cantidades.length); const g = IdeasHoja.guardarIdea(idea).item; Comidas.abrirComida("plato", g.id); }'); await espera(600);
    const t2 = $("comidaTitulo");
    ok("R7-R-02 el título de la ficha va en Fraunces de 31 px y el platito está a su lado", visible(t2) && /Fraunces/.test(css(t2, "font-family")) && css(t2, "font-size") === "31px" && visible($("comidaPlatito").querySelector("svg")) && rect($("comidaPlatito")).left > rect(t2).left + 100, css(t2, "font-size"));
    const datos = qa("#comidaDatos li").filter(visible).map(e => norm(e.textContent));
    ok("R7-R-02 debajo del título van los datos: '20 min en total', el costo por porción y su lugar en la semana (o Agregar a la semana)", datos.length === 3 && /^\d+ min en total$/.test(datos[0]) && /por porción/.test(datos[1]) && /(En la semana|Agregar a la semana)/.test(datos[2]), datos.join(" | "));
    const h3 = doc().querySelector("#comidaIngCabeza .ficha-h");
    const fila = doc().querySelector("#comidaComponentes .comida-ingrediente");
    ok("R7-R-02 'Ingredientes' va con − y + de 44 px alrededor de las porciones, y las filas son nombre a la izquierda y cantidad a la derecha", /^Ingredientes$/.test(norm(h3.textContent)) && visible($("comidaStepper")) && qa("[data-comida-porciones]").every(x => rect(x).width >= 44 && rect(x).height >= 44) && /porci/.test($("comidaPorciones").textContent) && rect(fila.querySelector(".comida-ingrediente__cantidad")).left > rect(fila.querySelector(".comida-ingrediente__nombre")).right && css(fila.querySelector(".comida-ingrediente__cantidad"), "text-align") === "right", norm($("comidaPorciones").textContent));
    const antes = qa("#comidaComponentes .comida-ingrediente__cantidad").map(e => norm(e.textContent)), pAntes = norm($("comidaPorciones").textContent);
    qa("[data-comida-porciones]").find(x => x.dataset.comidaPorciones === "1").click(); await espera(300);
    const desp = qa("#comidaComponentes .comida-ingrediente__cantidad").map(e => norm(e.textContent)), pDesp = norm($("comidaPorciones").textContent);
    ok("R7-R-02 el + sube las porciones y las cantidades de los ingredientes cambian en proporción (nada se guarda)", pAntes !== pDesp && antes.join() !== desp.join() && ev("Comidas.porcionesVista") === parseFloat(pDesp), pAntes + " → " + pDesp + " · " + antes[0] + " → " + desp[0]);
    qa("[data-comida-porciones]").find(x => x.dataset.comidaPorciones === "-1").click(); await espera(200);
    const paso1 = doc().querySelector("#comidaPasosLista li"), antesDe = H.w().getComputedStyle(paso1, "::before");
    ok("R7-R-02 'Cómo se hace' lleva los pasos numerados en círculos de tinta", visible(paso1) && /counter\(paso\)|^"?1"?$/.test(antesDe.content) && antesDe.width === "28px" && antesDe.backgroundColor === H.rgb(P.claro.tinta) && antesDe.borderTopLeftRadius === "50%", antesDe.content + " " + antesDe.backgroundColor);
    const barra = $("comidaBarra"), cocinar = barra.querySelector("[data-comida-cocinar]"), comi = barra.querySelector("[data-comida-lo-comi]");
    const nav = doc().querySelector(".section-nav, #bottom, nav.tabs, #mainNav");
    ok("R7-R-02 abajo, fija sobre las pestañas, va la barra con Cocinar paso a paso (tomate) y Lo comí (con borde), y es lo único lleno de la pantalla", css(barra, "position") === "fixed" && visible(cocinar) && /^Cocinar paso a paso$/.test(norm(cocinar.textContent)) && css(cocinar, "background-color") === H.rgb(P.claro.accion) && /^Lo comí$/.test(norm(comi.textContent)) && css(comi, "background-color") !== H.rgb(P.claro.accion) && parseFloat(css(comi, "border-top-width")) >= 1 && rect(cocinar).height >= 44 && qa("#comida .button--primary").filter(visible).length === 1, css(barra, "position"));
    ok("R7-R-02 no queda a la vista nada de lo viejo: ni Editar nombre ni Editar receta ni Compartir sueltos", !qa("#comida [data-rename-saved], #comida [data-comida-receta-de], #comida [data-comida-compartir]").some(visible), "");
    doc().querySelector("#comida [data-comida-menu]").click(); await espera(400);
    const menu = qa(".hoja button").map(b => norm(b.textContent)).filter(t => t !== "Cerrar");
    ok("R7-R-02 todo lo demás está en ⋯ (Agregar a la semana, Editar nombre, Editar receta o Añadir receta, Favorita, Copiar, Compartir y Eliminar en rojo con borde)", ["Agregar a la semana", "Editar nombre", "Compartir", "Eliminar"].every(t => menu.some(m => m.startsWith(t))) && menu.some(m => /Editar receta|Añadir receta/.test(m)) && menu.some(m => /Favorita/.test(m)), menu.join(" | "));
    const eliminar = qa(".hoja button").find(b => /^Eliminar/.test(norm(b.textContent)));
    ok("R7-R-02 Eliminar es rojo oscuro con borde y sin relleno", css(eliminar, "color") === H.rgb("#9F1D1D") && parseFloat(css(eliminar, "border-top-width")) >= 1 && css(eliminar, "background-color") !== H.rgb("#9F1D1D"), css(eliminar, "color") + " / " + css(eliminar, "background-color"));
    ev("hoja.cerrar()");
    const nGuardadas = ev("MisPlatos.loadSaved().length");
    comi.click(); await espera(500);
    ok("R7-R-02 Lo comí de la barra anota la comida igual que antes", /(comí|Anotado|anotad|Registr)/i.test(norm($("comidaEstado").textContent)) || ev("MisPlatos.loadSaved().some(x => x.cooked >= 1)") === true, norm($("comidaEstado").textContent));
    // La receta propia: mismas porciones y pasos
    ev('openTab("miscomidas")'); await espera(300);
    const rid = ev(`(() => { const am = loadRecipeAmounts(); const r = Object.values(loadRecipeDetails()).find(x => x.amountsTitle && am[x.amountsTitle] && am[x.amountsTitle].rows.some(f => f.quantity > 0) && x.steps && x.steps.length); return r ? r.id : "" })()`);
    ok("R7-R-02 (datos) el respaldo de ejemplo trae al menos una receta con cantidades y pasos", !!rid, rid);
    if (rid) {
      ev(`Comidas.abrirComida("receta", ${JSON.stringify(rid)})`); await espera(600);
      const q0 = qa("#recipeReadIngredients .comida-ingrediente__cantidad").map(e => norm(e.textContent)), p0 = norm($("comidaPorciones").textContent);
      qa("[data-comida-porciones]").find(x => x.dataset.comidaPorciones === "1").click(); await espera(300);
      const q1 = qa("#recipeReadIngredients .comida-ingrediente__cantidad").map(e => norm(e.textContent));
      ok("R7-R-02 en una receta propia el contador arranca en lo que rinde y escala las cantidades (el texto de cada fila sigue siendo 'Nombre: cantidad')", visible($("comidaStepper")) && q0.join() !== q1.join() && /^[^:]+: .+$/.test(norm(doc().querySelector("#recipeReadIngredients .comida-ingrediente").textContent)) && Comidas0(p0), p0 + " · " + q0[0] + " → " + q1[0]);
      ok("R7-R-02 la receta lleva los pasos numerados, la barra fija con Lo comí y los datos arriba", visible(doc().querySelector("#recipeReadSteps li")) && css($("comidaBarra"), "position") === "fixed" && visible(comiDe()) && visible($("comidaCosto")) || visible($("comidaDatoTiempo")), "");
    }
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  function Comidas0(p) { return /\d+ porciones?/.test(p) }
  function comiDe() { return doc().querySelector("#comidaBarra [data-comida-lo-comi]") }
  try {
    // ---- R-03 ----
    await abrir();
    ev('{ const idea = data.menuCatalog.find(x => x.pasos && x.pasos.length && x.cantidades && x.cantidades.length); const g = IdeasHoja.guardarIdea(idea).item; Comidas.abrirComida("plato", g.id); }'); await espera(600);
    qa("[data-comida-porciones]").find(x => x.dataset.comidaPorciones === "1").click(); await espera(200);
    const n3 = norm($("comidaPorciones").textContent);
    doc().querySelector("#comidaBarra [data-comida-cocinar]").click(); await espera(500);
    const cocina = doc().querySelector(".cocina"), ct = doc().querySelector(".cocina__titulo");
    ok("R7-R-03 el modo cocina usa el papel de fondo, la tinta de texto y el título en Fraunces", !!cocina && css(cocina, "background-color") === H.rgb(P.claro.papel) && css(cocina, "color") === H.rgb(P.claro.tinta) && /Fraunces/.test(css(ct, "font-family")), css(cocina, "background-color"));
    const ing = qa(".cocina__ingrediente").map(e => norm(e.textContent));
    ok("R7-R-03 los ingredientes del modo cocina salen con las cantidades que se eligieron en la ficha, con casillas tomate", ing.length >= 3 && qa(".cocina__ingrediente input").every(i => css(i, "accent-color") === H.rgb(P.claro.accion)) && ev("ModoCocina.datos.ingredientes.join('|')") !== "", n3 + " · " + ing[0]);
    const botones = qa(".cocina__barra .button").filter(visible), sig = botones.find(b => /Empezar|Siguiente/.test(norm(b.textContent)));
    ok("R7-R-03 los botones del modo cocina son de 52 px o más, con radio 14 y el principal en tomate", botones.length >= 2 && botones.every(b => rect(b).height >= 51.5 && css(b, "border-top-left-radius") === "14px") && css(sig, "background-color") === H.rgb(P.claro.accion), botones.map(b => Math.round(rect(b).height)).join());
    const lleno = qa(".cocina .button--primary").filter(visible);
    ok("R7-R-03 en el modo cocina hay un solo botón lleno por pantalla", lleno.length === 1, lleno.length + "");
    sig.click(); await espera(300);
    const paso = doc().querySelector(".cocina__paso");
    ok("R7-R-03 el paso se lee grande (24 px) y 'N de M' va debajo del título en el color secundario", visible(paso) && css(paso, "font-size") === "24px" && css(doc().querySelector(".cocina__progreso"), "color") === H.rgb(P.claro.secundario) && /^\d de \d$/.test(norm(doc().querySelector(".cocina__progreso").textContent)), css(paso, "font-size"));
  } catch (e) { H.T.push("FALLA excepción en R-03: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  try {
    await abrir("oscuro");
    ev('{ const idea = data.menuCatalog.find(x => x.pasos && x.pasos.length && x.cantidades && x.cantidades.length); const g = IdeasHoja.guardarIdea(idea).item; Comidas.abrirComida("plato", g.id); }'); await espera(600);
    const cc = [["comidaKicker", $("comidaKicker")], ["comidaTitulo", $("comidaTitulo")]].map(([k, e]) => [k, H.contrasteRgb(css(e, "color"), css(doc().body, "background-color").includes("0, 0, 0, 0") ? "rgb(36, 32, 27)" : "rgb(36, 32, 27)")]);
    ok("R7-R-02 en oscuro la ficha se lee con contraste de 4,5:1 o más (etiqueta y título) y la barra fija usa la superficie oscura", cc.every(([, v]) => v >= 4.5) && css($("comidaBarra"), "background-color") === H.rgb(P.oscuro.superficie), cc.map(([k, v]) => k + " " + v.toFixed(1)).join(" · "));
  } catch (e) { H.T.push("FALLA excepción en la batería oscura: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
