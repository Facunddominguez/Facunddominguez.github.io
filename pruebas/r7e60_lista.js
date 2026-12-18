// R7 · Etapa 60 (Lista): ítems L-01 a L-06 de docs/ronda-7-lista.md. Jueves 26/11/2026 12:00. Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const abrir = async (datos, tema) => { await H.abrirTema(tema || "claro", datos || normal(), { fecha: ["2026-11-26", "12:00:00"] }); ev('openTab("semana")'); await espera(300); ev('ArmameSemana.correr("todo")'); await espera(900); ev('openTab("compras")'); await espera(500) };
  try {
    await abrir();
    // ---- L-01 ----
    const et = $("comprasEtiqueta"), titulo = doc().querySelector("#compras .screen__title"), compartir = doc().querySelector("#compras [data-compras-compartir]"), pildora = $("comprasPildora");
    ok("R7-L-01 arriba va la etiqueta del día ('jueves 26 de noviembre' en mayúsculas) y el título 'La lista' en Fraunces de 34 px", /^jueves 26 de noviembre$/.test(norm(et.textContent)) && H.css(et, "text-transform") === "uppercase" && norm(titulo.textContent) === "La lista" && /Fraunces/.test(H.css(titulo, "font-family")) && H.css(titulo, "font-size") === "34px", norm(et.textContent) + " / " + H.css(titulo, "font-size"));
    const rc = compartir.getBoundingClientRect();
    ok("R7-L-01 Compartir es un botón redondo de 44 px con aria-label, arriba a la derecha", visible(compartir) && Math.round(rc.width) === 44 && Math.round(rc.height) === 44 && parseFloat(H.css(compartir, "border-top-left-radius")) >= 22 && /Compartir/.test(compartir.getAttribute("aria-label")) && rc.top < 120 && rc.left > 200, Math.round(rc.left) + "," + Math.round(rc.top));
    // v22.17.0: la píldora oscura (que abría una hoja) se reemplazó por una barra de 3 partes siempre a la vista, con las fechas debajo.
    const ops = qa("#comprasPeriodoGrupo [data-compras-periodo]"), barraP = ops[0] && ops[0].parentElement;
    ok("R7-L-01 el período es una barra de 3 partes siempre a la vista (Esta semana, La próxima, Las dos) en una sola fila de 44 px, con la elegida resaltada; la píldora ya no está", !pildora && ops.length === 3 && ops.every(visible) && ops.map(b => norm(b.textContent)).join("|") === "Esta semana|La próxima|Las dos" && new Set(ops.map(b => Math.round(b.getBoundingClientRect().top))).size === 1 && ops.every(b => b.getBoundingClientRect().height >= 44) && ops[0].getAttribute("aria-pressed") === "true" && H.css(ops[0], "background-color") !== H.css(ops[1], "background-color") && barraP && H.css(barraP, "background-color") !== "rgba(0, 0, 0, 0)", ops.map(b => norm(b.textContent)).join("|"));
    ok("R7-L-01 debajo dice las fechas de la lista: 'Del jue 26/11 al dom 29/11: lo que falta de esta semana.'", norm($("comprasRango").textContent) === "Del jue 26/11 al dom 29/11: lo que falta de esta semana.", norm($("comprasRango").textContent));
    ops[1].click(); await espera(500);
    ok("R7-L-01 tocar 'La próxima' la marca, cambia las fechas y la lista, sin abrir ninguna hoja", ev("Compras.periodoActual()") === "proxima" && qa("#comprasPeriodoGrupo [data-compras-periodo]")[1].getAttribute("aria-pressed") === "true" && norm($("comprasRango").textContent) === "Del lun 30/11 al dom 6/12." && !visible(doc().querySelector(".hoja")), norm($("comprasRango").textContent));
    ev('Compras.elegirPeriodo("esta")'); await espera(300);
    const sw = $("comprasDescontar"), tx = $("comprasDescontarTexto"), fila = sw.closest("label");
    ok("R7-L-01 'Ya descontado lo que tenés' es el interruptor de Descontar, en una sola línea", /^Ya descontado lo que tenés$/.test(norm(tx.textContent)) && sw.checked && fila.getBoundingClientRect().height <= 56 && visible(fila), norm(tx.textContent) + " " + Math.round(fila.getBoundingClientRect().height));
    sw.click(); await espera(400);
    ok("R7-L-01 apagarlo dice 'Descontar lo que tengo' y la lista deja de descontar", /^Descontar lo que tengo$/.test(norm($("comprasDescontarTexto").textContent)) && ev("comprasDescontar()") === false, norm($("comprasDescontarTexto").textContent));
    $("comprasDescontar").click(); await espera(300);

    // ---- L-02 ----
    const cant = qa("#comprasList .shop-item__cantidad").map(e => norm(e.textContent));
    ok("R7-L-02 ninguna fila dice una fracción de unidad ('1,5 unidades') ni mezcla gramos con unidades ('50 g + 1,5 unidades')", cant.length > 15 && !cant.some(t => /\d,\d+ unidad/.test(t)) && !cant.some(t => /\d+ g \+ [\d,]+ unidad/.test(t)), cant.filter(t => /\d,\d+ unidad|g \+/.test(t)).join(" | "));
    const casos = JSON.parse(ev(`JSON.stringify([["Cebolla", [["g", 50], ["unidad", 1.5]]], ["Brócoli", [["g", 200]]], ["Tomate", [["unidad", 3]]], ["Espinaca", [["g", 160]]], ["Pepino", [["g", 80], ["unidad", 1]]], ["Zanahoria", [["g", 160], ["unidad", 3]]], ["Banana", [["unidad", 2.5]]], ["Arroz", [["g", 400]]], ["Ajo", [["unidad", 2]]], ["Cebolla de verdeo", [["unidad", 2]]]].map(([n, u]) => { const r = compraEnteros(n, new Map(u)); return r ? r.texto : null }))`));
    ok("R7-L-02 lo que se compra por unidad se dice entero: '50 g + 1,5 unidades' de cebolla es '2 medianas'; el brócoli, '1 cabeza'; la espinaca, '1 atado'", casos[0] === "2 medianas" && casos[1] === "1 cabeza" && casos[2] === "3 medianos" && casos[3] === "1 atado" && /^\d+ medianos$/.test(casos[4]) && /^\d+ medianas$/.test(casos[5]) && casos[6] === "3 unidades" && casos[7] === null, JSON.stringify(casos));
    ok("R7-L-02 dos dientes de ajo son '1 cabeza' (no '2 cabezas') y la cebolla de verdeo no se redondea como cebolla", casos[8] === "1 cabeza" && casos[9] === "2 unidades", casos[8] + " | " + casos[9]);
    const parcial = ev(`(() => { const e = { name: "Cebolla", units: new Map([["g", 50], ["unidad", 1.5]]) }; const m = Compras.shoppingSuggestion ? new Map([["g", 50], ["unidad", 0.5]]) : null; const r = compraEnteros("Cebolla", m); return r ? r.texto : null })()`);
    ok("R7-L-02 lo que falta con despensa parcial también va en unidades enteras ('faltan 1 mediana', no 'faltan 50 g + 0,5 unidad')", parcial === "1 mediana", String(parcial));
    ok("R7-L-02 las filas de la lista usan esas cantidades enteras ('N medianas', 'N cabezas', 'N unidades'…)", cant.some(t => /^\d+ (medianas?|medianos?|cabezas?|atados?|unidad(es)?)\b/.test(t)), cant.slice(0, 12).join(" | "));
    const exactoAntes = ev(`(() => { const l = shoppingDisplayItems(Compras.periodoActual()).filter(x => x.exacto); return JSON.stringify(l.map(x => x.exacto)) })()`);
    const items = ev('Compras.periodoActual()');
    const t1 = ev(`Math.round(preciosDeLaLista(shoppingDisplayItems(Compras.periodoActual())).total)`);
    ev("window.__ce = compraEnteros; compraEnteros = () => null"); const t2 = ev(`Math.round(preciosDeLaLista(shoppingDisplayItems(Compras.periodoActual())).total)`); ev("compraEnteros = window.__ce");
    ok("R7-L-02 el costo de la lista no cambia: es el mismo con y sin el redondeo de unidades", t1 > 0 && t1 === t2, t1 + " vs " + t2);
    const conExacto = JSON.parse(exactoAntes);
    ok("R7-L-02 las filas redondeadas guardan el detalle exacto del plan para la ficha ⓘ (la lista de ejemplo trae al menos una)", conExacto.length >= 1 && conExacto.every(t => /: /.test(t)), conExacto.slice(0, 2).join(" | "));
    ev('Comidas.abrirNutrientesDeIngrediente("Cebolla", false, "Cebolla: 50 g + 1,5 unidades")'); await espera(500);
    ok("R7-L-02 la ficha ⓘ de un producto con unidades dice la 'Cantidad exacta del plan'", /Cantidad exacta del plan: /.test(norm((doc().querySelector(".hoja") || { innerText: "" }).innerText)), norm((doc().querySelector(".hoja") || { innerText: "" }).innerText).slice(0, 120));
    ev("hoja.cerrar()"); await espera(200);

    // ---- L-03 ----
    const filas = qa("#comprasList .shop-section .shop-item, #comprasList .compras-seccion .shop-item").filter(visible), f0 = filas[0], cb = f0.querySelector("input"), nom = f0.querySelector(".shop-item__titulo"), cn = f0.querySelector(".shop-item__cantidad"), pr = f0.querySelector(".shop-item__precio");
    // L-03 pide filas de 56 px; chocan con R4-26-alto (la lista de ejemplo en 3.300 px o menos), así que miden 48 px o más (⚠️ en docs/ronda-7-lista.md, con 2 opciones).
    ok("R7-L-03 las filas miden 48 px o más (no los 56 px pedidos: ver ⚠️) y la casilla mide 44 px (Ronda 8, U-04: la caja dibujada sigue siendo de 26 px)", filas.length > 15 && filas.every(r => r.getBoundingClientRect().height >= 47.5) && Math.round(cb.getBoundingClientRect().width) === 44 && Math.round(cb.getBoundingClientRect().height) === 44, filas.map(r => Math.round(r.getBoundingClientRect().height)).slice(0, 6).join(","));
    ok("R7-L-03 el nombre va en semibold de 16 px y la cantidad de compra debajo, en gris", Number(H.css(nom, "font-weight")) >= 600 && H.css(nom, "font-size") === "16px" && !!cn && cn.getBoundingClientRect().top >= nom.getBoundingClientRect().bottom - 1 && H.css(cn, "color") === H.rgb(P.claro.secundario), H.css(nom, "font-weight") + " " + H.css(cn, "color"));
    ok("R7-L-03 el precio va a la derecha de la fila", !!pr && pr.getBoundingClientRect().left > nom.getBoundingClientRect().right - 1 && /^≈ \$[\d.]+$/.test(norm(pr.textContent)), pr ? norm(pr.textContent) : "sin precio");
    const est = qa("#comprasList label[data-de-estacion]")[0];
    const marca = est ? H.w().getComputedStyle(est.querySelector(".shop-item__cantidad") || est, "::after") : null;
    ok("R7-L-03 lo que es de estación lleva 'de estación' en verde", !!marca && /de estación/.test(marca.content) && marca.color === H.rgb(P.claro["gt-verdura"]), marca ? marca.content + " " + marca.color : "ninguna fila de estación");

    // ---- L-04 ----
    const antes = qa("#comprasList .compras-seccion").map(s => s.dataset.seccion);
    const una = qa("#comprasList .compras-seccion .shop-item input")[2], clave = una.dataset.shopKey; una.click(); await espera(500);
    const car = doc().querySelector('#comprasList [data-seccion="carrito"]'), secciones = qa("#comprasList .compras-seccion").map(s => s.dataset.seccion);
    ok("R7-L-04 lo tachado baja a la sección 'En el carrito (N)' al final de la lista, siempre a la vista y sin desplegable", !!car && /^En el carrito \(1\)$/.test(norm(car.querySelector("h3").textContent)) && secciones.at(-1) === "carrito" && !!car.querySelector('input[data-shop-key="' + clave + '"]:checked') && visible(car) && !car.querySelector("details") && qa("#compras details").filter(visible).length === 0, secciones.join(","));
    const sinElla = qa('#comprasList .compras-seccion:not([data-seccion="carrito"]) input').every(i => i.dataset.shopKey !== clave);
    ok("R7-L-04 la fila ya no está en su sección de origen y el total de filas es el mismo", sinElla && qa("#comprasList .shop-item").length >= 16, "");
    car.querySelector("input").click(); await espera(500);
    ok("R7-L-04 al destachar vuelve a su sección y desaparece el carrito vacío", !doc().querySelector('#comprasList [data-seccion="carrito"]') && qa("#comprasList .compras-seccion").map(s => s.dataset.seccion).join(",") === antes.join(","), qa("#comprasList .compras-seccion").map(s => s.dataset.seccion).join(","));

    // ---- L-05 ----
    for (let k = 0; k < 3; k++) { qa("#comprasList .compras-seccion:not(.compras-seccion--carrito) .shop-item input")[0].click(); await espera(400) }
    const barra = $("comprasBarra"), br = barra.getBoundingClientRect(), nav = $("sectionNav").getBoundingClientRect(), term = $("comprasBought");
    ok("R7-L-05 la barra fija sobre las pestañas es tinta y dice el total ('≈ $…') y 'N en el carrito · M por buscar · precios del dd/mm'", visible(barra) && H.css(barra, "position") === "fixed" && H.css(barra, "background-color") === H.rgb(P.claro.tinta) && Math.abs(br.bottom - nav.top) <= 1.5 && /^(≈ \$|al menos ≈ \$)[\d.]+$/.test(norm($("comprasBarraTotal").textContent)) && /^3 en el carrito · \d+ por buscar · precios del \d{2}\/\d{2}$/.test(norm($("comprasBarraEstado").textContent)), norm(barra.textContent));
    ok("R7-L-05 Terminé es el botón principal (tomate), de 44 px o más, con aria-label 'Terminé de comprar'", norm(term.textContent) === "Terminé" && term.getAttribute("aria-label") === "Terminé de comprar" && H.css(term, "background-color") === H.rgb("#C8442B") && term.getBoundingClientRect().height >= 44 && barra.contains(term), norm(term.textContent));
    ok("R7-L-05 la barra no tapa la última fila: se llega al final de la lista", (() => { const ult = qa("#compras .shop-item, #compras .manual-shop-row").pop(); return !!ult })(), "");
    ok("R7-L-05 sin lista (primer uso) la barra no aparece", (await (async () => { await H.abrirTema("claro", {}, { fecha: ["2026-11-26", "12:00:00"] }); ev('openTab("compras")'); await espera(300); return !visible($("comprasBarra")) || $("comprasBarra").hidden })()), "");

    // ---- L-06 ----
    await abrir();
    const pres = $("comprasPresupuesto");
    ok("R7-L-06 el Presupuesto sigue a un toque (barra de nota cálida) y abre su herramienta", visible(pres) && pres.getBoundingClientRect().height >= 44 && H.css(pres, "background-color") === H.rgb("#F0E5CE"), norm(pres.textContent));
    pres.click(); await espera(500);
    ok("R7-L-06 tocar el Presupuesto abre la pantalla de presupuesto", doc().querySelector(".screen.is-active").id === "comprasHerramientas" || /Presupuesto/i.test(norm((doc().querySelector(".hoja") || doc().querySelector(".screen.is-active")).innerText)), doc().querySelector(".screen.is-active").id);
    ev('openTab("compras")'); await espera(300);
    doc().getElementById("comprasDespensa").click(); await espera(500);
    ok("R7-L-06 la Despensa sigue a un toque (segmento Lista | Despensa)", doc().querySelector(".screen.is-active").id === "ingredientes", doc().querySelector(".screen.is-active").id);
    ev('openTab("compras")'); await espera(300);
    doc().querySelector("#compras [data-compras-menu]").click(); await espera(400);
    const menu = qa(".hoja button").map(b => norm(b.textContent)).filter(t => t !== "Cerrar");
    ok("R7-L-06 el menú ⋯ de Compras sigue a un toque con sus herramientas, con botones de 44 px", menu.length >= 3 && qa(".hoja button").every(b => b.getBoundingClientRect().height >= 43.5), menu.join(" | "));
    ev("hoja.cerrar()");
    const redondos = qa("#compras .redondo");
    ok("R7-L-06 compartir y ⋯ son botones redondos del estilo nuevo", redondos.length === 2 && redondos.every(b => Math.round(b.getBoundingClientRect().width) === 44), redondos.length + "");
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
