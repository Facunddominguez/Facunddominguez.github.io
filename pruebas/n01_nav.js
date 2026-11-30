// Navegación con pestañas (v14.9.91; desde la v15.3: Hoy, Semana, Comidas, Compras y Más). Solo datos inventados.
(async () => {
  const R = window.R2, { wait, results, reset, setSaved, setPlan, tradPlate } = R; const T = results();
  const $ = id => document.getElementById(id);
  const scr = () => document.querySelector(".screen.is-active").id;
  const tab = name => document.querySelector('[data-section-tab="' + name + '"]');
  const clickTab = async name => { tab(name).click(); await wait(60) };
  const shown = e => !!e && e.getClientRects().length > 0;
  const appData = () => JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith("miPlatoFacil_")).sort().map(k => [k, localStorage.getItem(k)]));
  reset(); await clickTab("hoy");
  // N1 Cinco pestañas en orden
  const names = [...document.querySelectorAll("#sectionNav [data-section-tab]")].map(b => b.querySelector("span:last-child").textContent);
  T.ok("N1 la barra tiene 4 pestañas: Hoy, Semana, Lista y Recetas (Más es el botón redondo de arriba, R7-N-01 y N-02)", names.join(",") === "Hoy,Semana,Lista,Recetas", names.join(","));
  // N2 Cada pestaña abre su pantalla
  const roots = {};
  for (const name of ["semana", "compras", "miscomidas", "mas", "hoy"]) { await clickTab(name); roots[name] = scr() + (scr() === "home" ? ":" + $("home").dataset.homeTab : "") }
  T.ok("N2 cada pestaña abre su pantalla", roots.semana === "plan" && roots.compras === "compras" && roots.miscomidas === "misplatos" && roots.mas === "home:mas" && roots.hoy === "home:hoy", JSON.stringify(roots));
  // N3 La pestaña activa está marcada
  await clickTab("compras");
  T.ok("N3 la pestaña activa está marcada", tab("compras").getAttribute("aria-current") === "page" && document.querySelectorAll('#sectionNav [aria-current="page"]').length === 1);
  // N4 Botón de arriba: oculto en el inicio de la pestaña; más adentro vuelve a ese inicio
  const topHiddenAtRoot = !$("homeTop").classList.contains("is-visible");
  // v15.4: la Despensa es la otra mitad del segmento de Compras (raíz); más adentro está la pantalla de herramientas.
  go("comprasHerramientas"); await wait(40);
  const topLabel = $("homeTop").classList.contains("is-visible") ? $("homeTop").textContent : "(oculto)";
  $("homeTop").click(); await wait(60);
  T.ok("N4 el botón de arriba vuelve al inicio de la pestaña y no aparece si ya estás ahí", topHiddenAtRoot && topLabel === "← Lista" && scr() === "compras" && !$("homeTop").classList.contains("is-visible"), topLabel);
  // N5 Tocar la pestaña activa vuelve a su inicio
  go("trainingCalendar"); await wait(30); await clickTab("compras");
  T.ok("N5 tocar la pestaña activa vuelve a su inicio", scr() === "compras");
  // N6 Cada pestaña recuerda su recorrido (un plato a medio armar)
  await clickTab("hoy");
  document.getElementById("hoyOtraIdea").click(); await wait(80); document.querySelector('.hoja [data-start="plato"]').click(); await wait(80);
  document.querySelector('[data-day="Día de entrenamiento"]').click(); await wait(80);
  document.querySelector('#plate_static [data-go="lunch_veg"]').click(); await wait(80);
  const before = scr();
  await clickTab("semana"); const inSemana = scr();
  await clickTab("hoy");
  T.ok("N6 cada pestaña recuerda su recorrido", before === "lunch_veg" && inSemana === "plan" && scr() === "lunch_veg", before + " → " + inSemana + " → " + scr());
  // N7 "Armar otro plato" vuelve a Hoy
  await clickTab("semana");
  document.querySelector("[data-restart]").click(); await wait(60);
  T.ok("N7 'Armar otro plato' vuelve a Hoy", scr() === "home" && $("home").dataset.homeTab === "hoy" && tab("hoy").getAttribute("aria-current") === "page");
  // N8 Hoy muestra las comidas del día según el plan
  reset();
  const day = todayPlanDay();
  setSaved([tradPlate("t1", ["Papa"], ["Tomate"], ["Merluza"])]);
  setPlan([[day, "almuerzo", "t1"]]);
  await clickTab("semana"); await clickTab("hoy");
  const rows = [...document.querySelectorAll("#todayRows .today-row")];
  const lunch = rows.find(r => r.dataset.todaySlot === "almuerzo");
  T.ok("N8 Hoy muestra las 4 comidas del día en orden, con lo planificado", rows.map(r => r.dataset.todaySlot).sort().join(",") === "almuerzo,cena,desayuno,merienda" && rows[0].dataset.todaySlot === "almuerzo" && rows[0].classList.contains("today-row--ahora") && lunch.querySelector(".ahora__nombre").textContent === nombreCortoDeComida(MisPlatos.loadSaved()[0]) && lunch.querySelector("[data-today-eaten]").textContent === "Lo comí" && rows.filter(r => r.querySelector(".today-row__plate.is-empty")).length === 3 && /^[a-záéíóú]+ \d+ de [a-z]+$/.test($("home").querySelector(".screen__kicker").textContent), rows.map(r => r.textContent).join(" | "));
  // N9 "Lo comí" registra la comida en un toque y no cambia el plan
  const planBefore = localStorage.getItem("miPlatoFacil_plan");
  lunch.querySelector("[data-today-eaten]").click(); await wait(60);
  const recs = loadConsumption(), lunchAfter = document.querySelector('#todayRows [data-today-slot="almuerzo"]');
  T.ok("N9 'Lo comí' en Hoy registra la comida (del plan, hoy) sin cambiar el plan", recs.length === 1 && recs[0].meal === "almuerzo" && recs[0].planned === true && recs[0].date === Rutina.localTrainingDate(new Date()) && recs[0].sourceId === "t1" && localStorage.getItem("miPlatoFacil_plan") === planBefore && !!lunchAfter.querySelector(".is-hecho") && /Anotado en tu registro/.test($("todayStatus").textContent), $("todayStatus").textContent);
  // N10 "Elegir" en una comida sin plan abre el Selector de esa comida sin salir de Hoy (v15.2; antes abría la Semana)
  document.querySelector('#todayRows [data-today-slot="cena"] button').click(); await wait(150);
  T.ok("N10 'Elegir' en una comida sin plan abre el Selector sin salir de Hoy", scr() === "home" && tab("hoy").getAttribute("aria-current") === "page" && hoja.abierta() && /^Elegir cena del /.test(document.getElementById("hojaTitulo").textContent) && !!hoja.elemento.querySelector("[data-selector-seccion=\"mias\"]"), document.getElementById("hojaTitulo").textContent);
  hoja.cerrar();
  // N11 Más según la estructura objetivo (v15.3): Mi rutina, Preferencias, Mis datos, IA, Apariencia, Fuentes y Cómo funciona.
  // Ideas pasó a Comidas y Con lo que tengo quedó en Hoy; "Mostrar precios y presupuesto" (el modo simple) está en Preferencias.
  await clickTab("mas");
  const masCards = [...document.querySelectorAll("#sectionSettings button")].filter(shown).map(b => b.querySelector(".tool-button__label").textContent);
  T.ok("N11 Más reúne Mi rutina, Preferencias, Mis datos, Asistente de IA, Apariencia, Fuentes de datos y Cómo funciona", ["Mi rutina", "Preferencias", "Mis datos", "Asistente de IA", "Fuentes de datos", "Cómo funciona"].every(x => masCards.includes(x)) && ![...document.querySelectorAll("#home .tool-button")].filter(shown).some(b => /Plato del día|Sugerir al azar/.test(b.textContent)) && masCards.some(x => /^Tema:/.test(x)) && !shown($("todayPanel")), masCards.join(" | "));
  // N12 "Con lo que tengo" se abre desde Hoy (Ideas filtrada, con Comidas marcada) y la despensa, desde Compras
  await clickTab("hoy");
  document.getElementById("hoyOtraIdea").click(); await wait(80); document.querySelector(".hoja [data-con-lo-que-tengo]").click(); await wait(60);
  const ideasOk = scr() === "ideas" && tab("miscomidas").getAttribute("aria-current") === "page" && shown($("pantryResults")) && !$("homeTop").classList.contains("is-visible");
  await clickTab("compras"); document.querySelector("#compras [data-open-pantry]").click(); await wait(60);
  T.ok("N12 Con lo que tengo se abre desde Hoy y la despensa desde Compras, con su pestaña marcada", ideasOk && scr() === "ingredientes" && tab("compras").getAttribute("aria-current") === "page" && $("homeTop").textContent === "← Lista");
  ideasConLoQueTengo = false; pintarFiltroConLoQueTengo();
  // N13 Hoy no muestra lo de Más
  await clickTab("hoy");
  T.ok("N13 Hoy muestra el día y el botón '¿Otra idea para hoy?' (los atajos van en su hoja), sin ideas ni ajustes", shown($("todayPanel")) && shown($("hoyOtraIdea")) && !document.querySelector('#home [data-start="plato"]') && !shown($("sectionSettings")));
  // N14 En Compras, "Ver el plan de la semana" abre la pestaña Semana
  // R5-K-06: el pie de las herramientas de Compras ya no tiene "Ver la semana"; la pestaña Semana abre el plan.
  await clickTab("compras"); const sinVerLaSemana = !document.querySelector("[data-back-plan]");
  await clickTab("semana"); await wait(60);
  T.ok("N14 en Compras no hay 'Ver la semana' (R5-K-06) y la pestaña Semana abre el plan", sinVerLaSemana && scr() === "plan" && tab("semana").getAttribute("aria-current") === "page");
  // N15 Moverse entre pestañas no cambia ningún dato
  const snap = appData();
  for (const n of ["hoy", "semana", "compras", "miscomidas", "mas", "hoy"]) await clickTab(n);
  T.ok("N15 moverse entre pestañas no cambia ningún dato", appData() === snap);
  // N16 Más → Asistente de IA abre su pantalla propia (desde la v15 ya no está dentro de Respaldo), sin barra de pasos
  await clickTab("mas");
  $("aiSettingsOpen").click(); await wait(120);
  T.ok("N16 Más → Asistente de IA abre su configuración", scr() === "asistente" && shown($("aiKeyInput")) && !$("backupScreen").contains($("aiSettingsPanel")) && !$("bottom").classList.contains("is-visible") && tab("mas").getAttribute("aria-current") === "page" && $("sectionSettings").contains($("aiSettingsOpen")));
  reset(); await clickTab("hoy");
  return T;
})()
