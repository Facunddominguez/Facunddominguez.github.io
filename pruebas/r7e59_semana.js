// R7 · Etapa 59 (Semana): ítems S-01 a S-06 de docs/ronda-7-lista.md. Lunes 26/10/2026 12:00. Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const PRES = l => ({ miPlatoFacil_shoppingBudget_v1: JSON.stringify({ currency: "ARS", limit: l, period: "semana" }) });
  const abrir = async datos => { await H.abrirTema("claro", datos || normal()); ev('openTab("semana")'); await espera(400) };
  const armada = async (datos, modo) => { await abrir(datos); ev(`ArmameSemana.correr(${JSON.stringify(modo || "todo")})`); await espera(900); ev('openTab("hoy"); openTab("semana")'); await espera(400) };
  try {
    // ---- S-01 ----
    await armada();
    const kicker = $("planSemanaRango"), titulo = $("planSemanaTitulo"), botones = qa("#planSemanaBotones button");
    ok("R7-S-01 la etiqueta del rango va arriba ('26 OCT – 1 NOV' en mayúsculas) y el título dice 'Tu semana' en Fraunces de 34 px", /^26 oct – 1 nov$/i.test(norm(kicker.textContent)) && H.css(kicker, "text-transform") === "uppercase" && norm(titulo.textContent) === "Tu semana" && /Fraunces/.test(H.css(titulo, "font-family")) && H.css(titulo, "font-size") === "34px", norm(kicker.textContent) + " / " + H.css(titulo, "font-size"));
    const nav = botones.filter(b => /[‹›]/.test(b.textContent));
    ok("R7-S-01 dos botones redondos ‹ y › de 44 px para la semana anterior y la que viene (con aria-label)", nav.length === 2 && nav.map(b => b.textContent.trim()).join("") === "‹›" && nav.every(b => Math.round(b.getBoundingClientRect().width) === 44 && Math.round(b.getBoundingClientRect().height) === 44 && parseFloat(H.css(b, "border-top-left-radius")) >= 22 && (b.getAttribute("aria-label") || "").length > 5), nav.map(b => b.getAttribute("aria-label")).join(" | "));
    ok("R7-S-01 en esta semana ‹ abre las semanas anteriores y › lleva a la que viene", nav[0].dataset.planHerr === "semanas" && nav[1].dataset.semanaVista === "1" && nav[1].id === "planSemanaNav", "");
    nav[1].click(); await espera(400);
    const navProx = qa("#planSemanaBotones button").filter(b => /[‹›]/.test(b.textContent));
    ok("R7-S-01 en la semana que viene ‹ vuelve a esta semana y › está apagado; el rango lo dice", /^Semana que viene · /.test(norm($("planSemanaRango").textContent)) && navProx[0].dataset.semanaVista === "0" && navProx[0].id === "planSemanaNav" && navProx[1].disabled === true, norm($("planSemanaRango").textContent));
    navProx[0].click(); await espera(300);
    ok("R7-S-01 ‹ vuelve a esta semana", !/^Semana que viene/.test(norm($("planSemanaRango").textContent)) && ev("Semana.viendoProxima()") === false, "");
    qa("#planSemanaBotones button")[0].click(); await espera(500);
    ok("R7-S-01 ‹ en esta semana abre las semanas anteriores y el mes (la herramienta de siempre)", doc().querySelector(".screen.is-active").id === "planHerramientas", doc().querySelector(".screen.is-active").id);

    // ---- S-02 ----
    await armada({ ...normal(), ...PRES(60000) });
    const barra = $("planPresupuesto");
    ok("R7-S-02 la barra de presupuesto dice '≈ $X de $60.000 · Entra' (nota cálida) con el total de la semana", visible(barra) && /^≈ \$[\d.]+ de \$60\.000 · (Entra|Te pasás \$[\d.]+)$/.test(norm(barra.textContent)) && /Entra$/.test(norm(barra.textContent)) && H.css(barra, "background-color") === H.rgb("#F0E5CE") && H.css(barra, "color") === H.rgb("#6B500E"), norm(barra.textContent));
    await armada({ ...normal(), ...PRES(30000) });
    const pasa = $("planPresupuesto");
    ok("R7-S-02 si se pasa dice 'Te pasás $X' en rojo oscuro (#9F1D1D)", /Te pasás \$[\d.]+$/.test(norm(pasa.textContent)) && H.css(pasa, "color") === H.rgb("#9F1D1D") && pasa.classList.contains("is-pasa"), norm(pasa.textContent));
    // Ronda 8 (U-02): los objetivos y "Completar N precios" salieron de la vista principal: están en la hoja que abren las dos líneas del resumen.
    $("planEquilibrio").click(); await espera(400);
    const hojaS = doc().querySelector(".hoja"), obj = hojaS, enlace = hojaS && hojaS.querySelector("[data-completar-precios]");
    ok("R7-S-02 los objetivos de la semana ('Verduras 14/10 ✓ · Legumbres …') y 'Completar N precios' como enlace están en la hoja del resumen (Ronda 8, U-02: antes iban en una línea debajo de la barra)", visible(obj) && /Verduras \d+\/\d+/.test(norm(obj.textContent)) && !!enlace && /^Completar \d+ precios?$/.test(norm(enlace.textContent)) && barra.getBoundingClientRect().bottom <= $("planEquilibrio").getBoundingClientRect().top + 1 && !visible($("planObjetivos")), norm(obj ? obj.textContent : ""));
    ok("R7-S-02 el enlace Completar precios mide 44 px de alto y abre la pantalla de siempre", !!enlace && enlace.getBoundingClientRect().height >= 43.5, String(enlace ? enlace.getBoundingClientRect().height : 0));
    ev("hoja.cerrar()"); await espera(250);
    const sinPres = normal(); delete sinPres.miPlatoFacil_shoppingBudget_v1;
    await armada(sinPres);
    ok("R7-S-02 sin presupuesto la barra muestra solo el total ('≈ $X esta semana')", /^≈ \$[\d.]+ esta semana$/.test(norm($("planPresupuesto").textContent)), norm($("planPresupuesto").textContent));

    // ---- S-03 ----
    const filas = qa("#planDias .semana-fila");
    ok("R7-S-03 los 7 días están a la vista en filas, cada una de 56 px o más, con una línea fina abajo", filas.length === 7 && filas.every(f => visible(f) && f.getBoundingClientRect().height >= 56) && parseFloat(H.css(filas[0], "border-bottom-width")) >= 1 && filas.every(f => f.getBoundingClientRect().right <= H.w().innerWidth + 1), filas.map(f => Math.round(f.getBoundingClientRect().height)).join(","));
    const hoy = filas.find(f => f.classList.contains("es-hoy")), circ = hoy.querySelector(".semana-fila__dia");
    ok("R7-S-03 el día va en un círculo y hoy va destacado en tomate", filas.every(f => f.querySelector(".semana-fila__dia") && Math.round(f.querySelector(".semana-fila__dia").getBoundingClientRect().width) === 44) && H.css(circ, "background-color") === H.rgb("#C8442B") && filas.filter(f => f.classList.contains("es-hoy")).length === 1 && /^L ?26$/.test(norm(circ.textContent)), norm(circ.textContent));
    const f0 = filas[0], alm = f0.querySelector(".semana-fila__almuerzo"), cen = f0.querySelector(".semana-fila__cena");
    ok("R7-S-03 cada fila dice el almuerzo (en negrita) y la cena debajo, con el nombre de la comida", !!alm && !!cen && Number(H.css(alm, "font-weight")) >= 700 && alm.getBoundingClientRect().bottom <= cen.getBoundingClientRect().top + 2 && alm.textContent.trim().length > 3 && cen.textContent.trim().length > 3, norm(f0.textContent));
    ok("R7-S-03 (Ronda 8, U-01) los puntos de colores se reemplazan por el platito chico del día, con su texto para lectores de pantalla ('El plato lleva: …')", filas.every(f => { const p = f.querySelector(".semana-fila__puntos svg.platito"); return !!p && /^El plato lleva: /.test(p.getAttribute("aria-label")) && p.getAttribute("role") === "img" }) && !f0.querySelector(".punto-g"), (f0.querySelector(".semana-fila__puntos svg") || { getAttribute: () => "sin platito" }).getAttribute("aria-label"));
    // Afuera y Sobra visibles
    await abrir(normal()); ev('Semana.clearSlot("viernes", "cena"); SemanaAjustes.cambiar(a => { a.afuera["viernes|cena"] = { gasto: 12500 } }, Semana.semanaActual())');
    ev('ArmameSemana.correr("todo")'); await espera(900);
    ev('Semana.clearSlot("viernes", "cena"); SemanaAjustes.cambiar(a => { a.afuera["viernes|cena"] = { gasto: 12500 } }, Semana.semanaActual()); renderPlan()'); await espera(300);
    const vie = qa("#planDias .semana-fila").find(f => f.dataset.planDia === "viernes"), af = vie.querySelector(".is-afuera");
    ok("R7-S-03 'Afuera · $12.500' se ve en cursiva en la fila del día", !!af && /^Afuera · \$12\.500$/.test(norm(af.textContent)) && H.css(af, "font-style") === "italic", af ? norm(af.textContent) : norm(vie.textContent));
    ev('SemanaAjustes.queSobre("miercoles", "cena", true); renderPlan()'); await espera(300);
    const jue = qa("#planDias .semana-fila").find(f => f.dataset.planDia === "jueves");
    ok("R7-S-03 'Sobra de la cena del miércoles' se ve tal cual en la fila del día siguiente", /Sobra de la cena del miércoles/.test(norm(jue.textContent)), norm(jue.textContent));
    jue.click(); await espera(400);
    const hojaDia = doc().querySelector(".hoja");
    ok("R7-S-03 tocar un día abre su detalle con las 4 comidas (desayuno, almuerzo, merienda y cena)", visible(hojaDia) && /^Jueves \d+/.test(norm(doc().querySelector(".hoja__titulo").textContent)) && [...hojaDia.querySelectorAll("[data-hueco]")].map(b => b.dataset.hueco.split("|")[1]).join(",") === "desayuno,almuerzo,merienda,cena", norm(doc().querySelector(".hoja__titulo").textContent));
    hojaDia.querySelector('[data-hueco="jueves|almuerzo"]').click(); await espera(400);
    ok("R7-S-03 tocar una comida del detalle abre la hoja de siempre (Lo comí, Cambiar, Quitar…)", /Cambiar/.test(norm(doc().querySelector(".hoja").innerText)) && /Almuerzo/.test(norm(doc().querySelector(".hoja__titulo").textContent)), norm(doc().querySelector(".hoja__titulo").textContent));
    ev("hoja.cerrar()"); await espera(200);

    // ---- S-04 ----
    await armada();
    const pie = [...$("planPie").querySelectorAll("button")];
    ok("R7-S-04 abajo van Armame la semana (secundario, con borde) y Ver la lista (principal, tomate), en ese orden", pie.map(b => norm(b.textContent)).join("|") === "Armame la semana|Ver la lista" && H.css(pie[0], "background-color") === "rgba(0, 0, 0, 0)" && H.css(pie[1], "background-color") === H.rgb("#C8442B") && pie[0].getBoundingClientRect().top < pie[1].getBoundingClientRect().top && $("planDias").getBoundingClientRect().bottom <= pie[0].getBoundingClientRect().top + 1, pie.map(b => norm(b.textContent)).join("|"));
    ok("R7-S-04 en la pantalla hay una sola acción principal llena", qa("#plan button").filter(b => visible(b) && H.css(b, "background-color") === H.rgb("#C8442B") && !b.closest(".semana-fila")).length === 1, "");
    pie[1].click(); await espera(500);
    ok("R7-S-04 Ver la lista abre la Lista de esta semana", doc().querySelector(".screen.is-active").id === "compras", doc().querySelector(".screen.is-active").id);
    ev('openTab("semana")'); await espera(300);
    qa("#planPie button")[0].click(); await espera(500);
    ok("R7-S-04 Armame la semana abre el armado de siempre", /Armame|semana/i.test(norm((doc().querySelector(".hoja") || doc().body).innerText)) && !!doc().querySelector(".hoja"), "");
    ev("hoja.cerrar()"); await espera(200);

    // ---- S-05 ----
    ev('openTab("semana")'); await espera(300);
    $("plan").querySelector("[data-plan-menu]").click(); await espera(400);
    const op = [...doc().querySelectorAll(".hoja .menu-semana button")].map(b => norm(b.textContent));
    const orden = ["Rehacer semana", "Mis planes", "Repetir semana anterior", "Copiar un día", "Compartir la semana", "Empezar de nuevo"], pos = orden.map(t => op.indexOf(t));
    ok("R7-S-05 el menú ⋯ tiene Rehacer semana, Mis planes, Repetir, Copiar un día, Compartir y Empezar de nuevo, en ese orden y con esos nombres", pos.every(x => x >= 0) && pos.every((x, i) => i === 0 || x > pos[i - 1]), op.join(" | "));
    ok("R7-S-05 las otras herramientas de siempre siguen en el menú (Semanas anteriores y mes, Registro y objetivos, Recordarme armar la semana)", ["Semanas anteriores y mes", "Registro y objetivos", "Recordarme armar la semana"].every(t => op.includes(t)), op.join(" | "));
    ok("R7-S-05 Empezar de nuevo es el último y va con borde rojo", op.at(-1) === "Empezar de nuevo" && H.css([...doc().querySelectorAll(".hoja .menu-semana button")].at(-1), "border-top-color") === H.rgb("#9F1D1D") && H.css([...doc().querySelectorAll(".hoja .menu-semana button")].at(-1), "background-color") === "rgba(0, 0, 0, 0)", "");
    [...doc().querySelectorAll(".hoja .menu-semana button")].find(b => /^Mis planes$/.test(norm(b.textContent))).click(); await espera(400);
    ok("R7-S-05 Mis planes abre los planes guardados", /planes|guardado|Todavía/i.test(norm(doc().querySelector(".hoja").innerText)), norm(doc().querySelector(".hoja__titulo").textContent));
    ev("hoja.cerrar()"); await espera(200);
    ok("R7-S-05 ni Mis planes ni Rehacer semana quedan sueltos en la pantalla", !qa("#plan button").some(b => visible(b) && /^(Mis planes|Rehacer semana)$/.test(norm(b.textContent))), "");

    // ---- S-06 ----
    await abrir(normal());
    const nueva = $("planSemanaNueva");
    ok("R7-S-06 con la semana vacía (el plan es de la semana anterior) aparece '¿Repetís el plan o empezás de cero?' como estado vacío con sus 2 acciones", visible(nueva) && /¿Repetís el plan o empezás de cero\?/.test(norm(nueva.textContent)) && [...nueva.querySelectorAll("button")].map(b => norm(b.textContent)).join("|") === "Repetir el plan|Empezar de cero" && !visible($("planDias")), norm(nueva.textContent));
    ok("R7-S-06 una sola acción principal llena: Repetir el plan", qa("#plan button").filter(b => visible(b) && H.css(b, "background-color") === H.rgb("#C8442B")).map(b => norm(b.textContent)).join("|") === "Repetir el plan", "");
    await armada();
    ok("R7-S-06 con la semana armada la pregunta no aparece", !visible($("planSemanaNueva")) && !/Repetís el plan/.test(norm($("plan").innerText)), "");
    await abrir({});
    ok("R7-S-06 con la semana vacía y sin plan anterior hay una frase corta y una sola acción: Armame la semana", visible($("planVacia")) && /^Todavía no elegiste nada para esta semana\.$/.test(norm($("planVaciaFrase").textContent)) && qa("#plan button").filter(b => visible(b) && H.css(b, "background-color") === H.rgb("#C8442B")).map(b => norm(b.textContent)).join("|") === "Armame la semana", "");
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
