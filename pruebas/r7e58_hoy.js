// R7 · Etapa 58 (Hoy): ítems H-01 a H-07 de docs/ronda-7-lista.md. Lunes 26/10/2026. Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const REC = [{ id: "recipe_cocina7a", titulo: "Guiso de lentejas", filas: [{ name: "Lentejas", quantity: 200, unit: "g" }, { name: "Zanahoria", quantity: 100, unit: "g" }], pasos: ["Remojá 10 minutos.", "Hervilas 1 hora."] }];
  const abrir = async (hora, datos) => { await H.abrirTema("claro", datos || normal()); H.fijarFecha("2026-10-26", hora || "12:00:00"); ev('openTab("semana"); openTab("hoy")'); await espera(450) };
  const ahora = () => norm((doc().querySelector(".ahora__etiqueta") || { textContent: "" }).textContent);
  const botones = raiz => [...raiz.querySelectorAll("button")].filter(visible).map(b => norm(b.textContent));

  try {
  // ---- H-01 ----
  await abrir();
  const kicker = doc().querySelector("#home .screen__kicker"), titulo = doc().querySelector("#home .screen__title"), costo = $("todayCosto");
  ok("R7-H-01 la fecha va como etiqueta (en mayúsculas, 12 px, sans 600): 'lunes 26 de octubre'", norm(kicker.textContent) === "lunes 26 de octubre" && H.css(kicker, "text-transform") === "uppercase" && parseFloat(H.css(kicker, "font-size")) <= 13 && H.css(kicker, "font-weight") === "600", norm(kicker.textContent) + " " + H.css(kicker, "font-size"));
  ok("R7-H-01 el título según la rutina es 'Hoy entrenás.' en Fraunces 700 de 34 px", norm(titulo.textContent) === "Hoy entrenás." && /Fraunces/.test(H.css(titulo, "font-family")) && H.css(titulo, "font-size") === "34px" && H.css(titulo, "font-weight") === "700", norm(titulo.textContent) + " " + H.css(titulo, "font-size"));
  ok("R7-H-01 debajo va una línea chica con el costo del día y el plato completo ('Hoy ≈ $… · Plato completo: …')", visible(costo) && /^Hoy ≈ \$[\d.]+ · (Plato completo|Te falta)/.test(norm(costo.textContent)) && parseFloat(H.css(costo, "font-size")) <= 14 && titulo.getBoundingClientRect().bottom <= costo.getBoundingClientRect().top + 1, norm(costo.textContent));
  const descanso = normal(); descanso.miPlatoFacil_trainingExceptions = JSON.stringify({ "2026-10-26": false });
  await abrir("12:00:00", descanso);
  ok("R7-H-01 un día de descanso se titula 'Día de descanso.'", norm(doc().querySelector("#home .screen__title").textContent) === "Día de descanso.", norm(doc().querySelector("#home .screen__title").textContent));
  await abrir("12:00:00", { ...H.MARCA });
  ok("R7-H-01 sin rutina el título pregunta '¿Entrenás hoy?' y el botón de texto dice Elegir", norm(doc().querySelector("#home .screen__title").textContent) === "¿Entrenás hoy?" && /^Elegir$/.test(norm(doc().querySelector("#todayEntreno [data-hoy-entreno]").textContent)), "");
  await abrir();
  const cambiar = doc().querySelector("#todayEntreno [data-hoy-entreno]");
  cambiar.click(); await espera(300);
  ok("R7-H-01 'Cambiar' (solo por hoy) sigue abriendo el cambio del tipo de día", visible(doc().querySelector(".hoja")) || /Hoy descansás\./.test(norm($("todayStatus").textContent)), norm($("todayStatus").textContent));

  // ---- H-02: Ahora según la hora ----
  const porHora = {}, sinComer = normal(); delete sinComer.miPlatoFacil_consumption_v1;
  await abrir("12:00:00", sinComer);
  for (const [h, esp] of [["08:00:00", "Desayuno"], ["10:29:00", "Desayuno"], ["10:30:00", "Almuerzo"], ["14:59:00", "Almuerzo"], ["15:00:00", "Merienda"], ["18:59:00", "Merienda"], ["19:00:00", "Cena"], ["23:30:00", "Cena"]]) {
    H.fijarFecha("2026-10-26", h); ev("renderToday()"); await espera(60); porHora[h] = ahora() === "Ahora · " + esp;
  }
  ok("R7-H-02 'Ahora' muestra desayuno hasta las 10:30, almuerzo hasta las 15, merienda hasta las 19 y después la cena", Object.values(porHora).every(Boolean), JSON.stringify(porHora));
  await abrir("12:00:00", { ...H.MARCA, ...H.recetas(REC), miPlatoFacil_plan: JSON.stringify(H.planDe([["lunes", "almuerzo", "rp_recipe_cocina7a"], ["lunes", "cena", "rp_recipe_cocina7a"]])), miPlatoFacil_hogar_v1: JSON.stringify({ personas: 3 }) });
  const card = doc().querySelector(".today-row--ahora"), nom = card.querySelector(".ahora__nombre");
  ok("R7-H-02 la tarjeta lleva el nombre en serif (Fraunces 700 de 25 px), los minutos, 'para 3' y el platito", ahora() === "Ahora · Almuerzo" && /Guiso de lentejas/.test(nom.textContent) && /Fraunces/.test(H.css(nom, "font-family")) && H.css(nom, "font-size") === "25px" && /para 3/.test(norm(card.querySelector(".ahora__meta").textContent)) && !!card.querySelector("svg.platito[aria-label]"), norm(card.querySelector(".ahora__meta").textContent));
  ok("R7-H-02 lleva los chips de los grupos de la comida", card.querySelectorAll(".chip-g").length >= 2, card.querySelectorAll(".chip-g").length + " chips");
  const bs = [...card.querySelectorAll(".ahora__acciones button")], rellenos = bs.filter(b => H.css(b, "background-color") === H.rgb("#C8442B"));
  ok("R7-H-02 con pasos: Cocinar es el botón principal (tomate) y Lo comí va al lado, secundario", bs.map(b => norm(b.textContent)).join("|") === "Cocinar|Lo comí" && rellenos.length === 1 && norm(rellenos[0].textContent) === "Cocinar", bs.map(b => norm(b.textContent)).join("|"));
  doc().querySelector("[data-hoy-cocinar]").click(); await espera(500);
  ok("R7-H-02 Cocinar abre el modo cocina de esa comida", !!$("modoCocina") && /Guiso de lentejas/.test($("modoCocina").innerText), "");
  ev("ModoCocina.cerrar()"); await espera(400);
  ok("R7-H-02 al salir del modo cocina se vuelve a Hoy", doc().querySelector(".screen.is-active").id === "home" && !$("modoCocina"), doc().querySelector(".screen.is-active").id);
  await abrir("12:00:00", normal());
  const sinPasos = [...doc().querySelectorAll(".today-row--ahora .ahora__acciones button")];
  ok("R7-H-02 sin pasos no hay Cocinar y Lo comí pasa a ser el botón principal", sinPasos.map(b => norm(b.textContent)).join("|") === "Lo comí" && H.css(sinPasos[0], "background-color") === H.rgb("#C8442B"), sinPasos.map(b => norm(b.textContent)).join("|"));
  doc().querySelector(".today-row--ahora [data-today-eaten]").click(); await espera(400);
  ok("R7-H-02 al tocar Lo comí se registra y 'Ahora' pasa a la siguiente comida (la merienda)", ahora() === "Ahora · Merienda" && ev('loadConsumption().some(x => x.meal === "almuerzo")') === true, ahora());

  // ---- H-03: el resto del día ----
  await abrir("12:00:00", normal());
  const resto = qa("#todayRows .today-row--resto");
  ok("R7-H-03 'El resto del día': las otras 3 comidas en filas (desayuno, merienda y cena), debajo de 'Ahora'", resto.length === 3 && resto.map(r => r.dataset.todaySlot).join(",") === "desayuno,merienda,cena" && /El resto del día/i.test(norm($("todayRows").textContent)) && qa("#todayRows .hoy-resto__titulo").length === 1, resto.map(r => r.dataset.todaySlot).join(","));
  ok("R7-H-03 cada fila tiene un círculo; el de lo que se comió va lleno y con el nombre tachado", resto.every(r => r.querySelector(".today-row__circulo")) && resto.filter(r => r.querySelector(".is-hecho")).length === resto.filter(r => /line-through/.test(H.css(r.querySelector(".today-row__plate"), "text-decoration-line"))).length && resto.filter(r => r.querySelector(".is-hecho")).length >= 1, resto.map(r => r.dataset.todaySlot + ":" + !!r.querySelector(".is-hecho")).join(" "));
  const hecho = resto.find(r => r.querySelector(".is-hecho")), circ = hecho.querySelector(".today-row__circulo");
  ok("R7-H-03 el círculo lleno es tomate y mide 26 px; las filas miden 52 px o más (56 en una línea) con una línea fina abajo", H.css(circ, "background-color") === H.rgb("#C8442B") && Math.round(circ.getBoundingClientRect().width) === 26 && resto.every(r => r.getBoundingClientRect().height >= 52) && resto.filter(r => r.getBoundingClientRect().height <= 60).length >= 2 && parseFloat(H.css(resto[0], "border-bottom-width")) >= 1, resto.map(r => Math.round(r.getBoundingClientRect().height)).join(","));
  resto[1].querySelector("button").click(); await espera(400);
  ok("R7-H-03 tocar una fila abre la hoja de siempre (Lo comí hoy, Cambiar, Quitar…)", visible(doc().querySelector(".hoja")) && /Merienda/.test(norm(doc().querySelector(".hoja").innerText)), norm((doc().querySelector(".hoja") || { innerText: "" }).innerText).slice(0, 60));
  ev("hoja.cerrar()"); await espera(200);

  // ---- H-04 y H-05: Para mañana y Para comprar ----
  const POROTOS = "Cazuela de porotos negros";
  await abrir("12:00:00", normal());
  ev(`(() => { const i = data.menuCatalog.find(x => x.corto === ${JSON.stringify(POROTOS)}); IdeasHoja.agregarIdeaALaSemana(i, "martes", "cena"); hoja.cerrar && hoja.cerrar() })()`); ev('openTab("semana"); openTab("hoy")'); await espera(450);
  const nota = doc().querySelector("#hoyAvisos [data-hoy-aviso-manana]");
  ok("R7-H-04 'Para mañana' es una nota cálida (#F0E5CE, texto #6B500E) de una línea con el botón Listo", !!nota && visible(nota) && H.css(nota, "background-color") === H.rgb("#F0E5CE") && H.css(nota, "color") === H.rgb("#6B500E") && /remojo/.test(norm(nota.innerText)) && /^Listo$/.test(norm(nota.querySelector("button").textContent)) && nota.getBoundingClientRect().height <= 64, nota && Math.round(nota.getBoundingClientRect().height) + " " + norm(nota.innerText));
  ok("R7-H-04 el botón Listo mide 44 px o más y 'Listo' saca la nota", nota.querySelector("button").getBoundingClientRect().height >= 43.5, "");
  nota.querySelector("button").click(); await espera(300);
  ok("R7-H-04 al tocar Listo la nota se va", !doc().querySelector("#hoyAvisos [data-hoy-aviso-manana]"), "");
  const linea = doc().querySelector("#hoyAvisos [data-hoy-ver-lista]");
  ok("R7-H-05 'Para comprar hoy' es una sola línea: 'Te falta comprar X, Y y N más →'", !!linea && visible(linea) && /^Te falta comprar .+ →$/.test(norm(linea.textContent)) && /( y \d+ más| y [^,]+) →$/.test(norm(linea.textContent)), linea && norm(linea.textContent));
  linea.click(); await espera(400);
  ok("R7-H-05 tocarla abre la Lista", doc().querySelector(".screen.is-active").id === "compras", doc().querySelector(".screen.is-active").id);

  // ---- H-06: ¿Otra idea para hoy? ----
  await abrir("12:00:00", normal());
  const viejos = qa("#home .hoy-botones, #home .hoy-grupo");
  const otra = $("hoyOtraIdea");
  ok("R7-H-06 los 6 botones de abajo ya no están: queda un solo botón de texto '¿Otra idea para hoy?'", viejos.length === 0 && !!otra && visible(otra) && norm(otra.textContent) === "¿Otra idea para hoy?" && parseFloat(H.css(otra, "border-top-width")) === 0 && H.css(otra, "background-color") === "rgba(0, 0, 0, 0)", viejos.length + "");
  otra.click(); await espera(400);
  const op = botones(doc().querySelector(".hoja")).filter(t => t !== "Cerrar");
  ok("R7-H-06 el botón abre una hoja con las 6 opciones: Ver tu registro de hoy, Mañana, Desayuno o merienda, Almuerzo o cena, Sugerime algo y Con lo que tengo", op.join("|") === "Ver tu registro de hoy|Mañana|Desayuno o merienda|Almuerzo o cena|Sugerime algo|Con lo que tengo", op.join("|"));
  doc().querySelector('.hoja [data-sugerime]').click(); await espera(500);
  ok("R7-H-06 cada opción hace lo de siempre (Sugerime algo abre sus ideas)", /Sugerime|idea|Elegí|Armá/i.test(norm((doc().querySelector(".hoja") || doc().body).innerText)) && !!doc().querySelector(".hoja:not([hidden])"), "");
  ev("hoja.cerrar()"); await espera(200);
  doc().getElementById("hoyOtraIdea").click(); await espera(300); doc().querySelector("#todayMananaBoton").click(); await espera(400);
  ok("R7-H-06 'Mañana' desde la hoja abre las comidas de mañana", /Mañana · martes/.test(norm(doc().querySelector(".hoja").innerText)), norm(doc().querySelector(".hoja").innerText).slice(0, 40));
  ev("hoja.cerrar()"); await espera(200);

  // ---- H-07: sin comidas en el plan ----
  await abrir("12:00:00", { ...H.MARCA });
  const vacia = doc().querySelector(".today-row--ahora"), bv = [...vacia.querySelectorAll("button")].map(b => norm(b.textContent));
  ok("R7-H-07 sin comidas en el plan de hoy, 'Ahora' ofrece Armame la semana y Sugerime algo", bv.join("|") === "Armame la semana|Sugerime algo" && H.css(vacia.querySelector("button"), "background-color") === H.rgb("#C8442B"), bv.join("|"));
  vacia.querySelector("[data-hoy-armame]").click(); await espera(900);
  ok("R7-H-07 Armame la semana arma la semana", ev('Semana.planEntriesFlat().length') > 0 && doc().querySelector(".screen.is-active").id === "plan", ev('Semana.planEntriesFlat().length') + " comidas");
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
