// Modo simple (v14.9.90): oculta las herramientas avanzadas sin borrar ni cambiar datos.
// Se cambia desde Configuración o desde el aviso de cada pantalla. Solo datos inventados.
(async () => {
  const R = window.R2, { wait, results, reset, setAmounts, setRecipes, setStock, criticalCase } = R; const T = results();
  const $ = id => document.getElementById(id);
  const shown = e => !!e && e.getClientRects().length > 0;
  const openAll = id => { const s = $(id); s.querySelectorAll("details").forEach(d => { d.open = true }) };
  const appData = () => JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith("miPlatoFacil_") && k !== UI_MODE_KEY && k !== "miPlatoFacil_mostrarPrecios_v1").sort().map(k => [k, localStorage.getItem(k)]));
  const advancedIn = id => [...$(id).querySelectorAll("[data-avanzado]")];
  reset();
  // M1 Arranca en modo simple, sin guardar nada (reset() elige simple a propósito desde la Etapa 13: acá se mira sin ninguna elección)
  localStorage.removeItem(UI_MODE_KEY); uiModeMemory = null; applyUiMode();
  T.ok("M1 la app arranca en modo simple sin guardar ningún ajuste", Interfaz.getUiMode() === "simple" && document.documentElement.dataset.modo === "simple" && localStorage.getItem(UI_MODE_KEY) === null);
  // Datos inventados para que todas las pantallas tengan contenido
  criticalCase();
  setStock([["Papa", 1, "kg"]]);
  const recipeId = "recipe_test0001";
  // M2 Herramientas avanzadas ocultas en Compras, Recetas y Plan (aunque los paneles estén abiertos)
  // v15.3: la misma lista de ids, repartida por la pantalla de su tema (antes las tres estaban en "ingredientes").
  const expected = {
    compras: ["comprasPresupuesto"],
    ingredientes: ["pantryReviewAbrir"],
    recetaEditar: ["recipeAmountsPanel"],
    preferencias: ["ingredientAliasPanel"],
    ideas: [], comida: [], backupScreen: [],
    plan: ["monthlyPlanGrid", "datedWeekView"]
  };
  const visibleAdvanced = [];
  for (const [screen, ids] of Object.entries(expected)) {
    go(screen); if (screen === "ideas") showRecipeView("browse");
    openAll(screen); await wait(40);
    for (const id of ids) if (shown($(id))) visibleAdvanced.push(id);
    for (const e of advancedIn(screen)) if (shown(e)) visibleAdvanced.push(screen + ":" + (e.id || e.className));
  }
  go("plan"); await wait(20);
  if (shown(document.querySelector("#planHerramientas [data-plan-guardar]"))) visibleAdvanced.push("Guardar plan con nombre");
  go("ingredientes"); showRecipeView("browse"); await wait(20);
  showRecipeRead(recipeId); await wait(30);
  const readOpen = shown($("recipeReadView"));
  if (shown($("recipeReadCooked"))) visibleAdvanced.push("recipeReadCooked");
  showRecipeView("editor"); await wait(20);
  if (shown($("recipeDetailsAmounts"))) visibleAdvanced.push("recipeDetailsAmounts");
  showRecipeView("browse");
  T.ok("M2 las herramientas avanzadas no se ven en modo simple", readOpen && visibleAdvanced.length === 0, visibleAdvanced.join(", "));
  // M3 Lo esencial sigue a la vista
  const essentials = [];
  // v21.7.1: el plan de esta prueba es del lunes y "Esta semana" cuenta de hoy al domingo (R6-L-02): de martes a domingo la lista
  // quedaba vacía y sin Descontar ni Terminé. Se mira en el lunes de la semana, como en M9, y
  // enseguida se vuelve al día real (el registro de "Lo que comí" de más abajo usa el día de hoy).
  R6_LUNES(window);
  go("compras"); await wait(20);
  // v15.4: la lista, agregar producto, el interruptor y Terminé de comprar en la vista; Compartir, Copiar y las
  // herramientas de compras en el menú ⋯ (en los dos modos), cada una visible y con sus controles.
  for (const sel of ["#comprasList", "[data-manual-abrir=\"\"]", "#comprasDescontar", "#comprasBought"]) if (!shown(document.querySelector(sel))) essentials.push(sel);
  R6_REAL(window);
  const herramientasCompras = async () => {
    let ok = true;
    for (const [herr, sels] of [["realizadas", ["#purchasesPanel", "#purchaseSave", "#purchaseFromList"]], ["presupuesto", ["#shoppingBudgetPanel", "#shoppingBudgetSave"]], ["precios", ["#pricePanel", "#priceForm"]], ["costoReceta", ["#recipeCostPanel", "#recipeCostPrepare"]]]) {
      go("compras"); await wait(20); document.querySelector("#compras [data-compras-menu]").click(); await wait(30);
      // R5-K-10: "Presupuesto" no está en el menú ⋯ (se abre desde la barra de la lista); las otras tres, sí.
      const b = document.querySelector('.hoja [data-compras-herr="' + herr + '"]');
      if (herr === "presupuesto") { if (b) { essentials.push("menú ⋯ de Compras con presupuesto"); ok = false } hoja.cerrar(); ComprasDespensa.abrirHerramientaCompras("presupuesto") }
      else {
        if (!shown(b)) { essentials.push("menú ⋯ de Compras sin " + herr); ok = false; hoja.cerrar(); continue }
        b.click()
      }
      await wait(60);
      const faltan = sels.filter(s => !shown(document.querySelector(s))); if (faltan.length) { essentials.push(...faltan); ok = false }
    }
    go("compras"); await wait(20); return ok
  };
  await herramientasCompras();
  // v15.3: los mismos elementos, cada uno en su pantalla (despensa, Ideas, Preferencias y Fuentes de datos).
  for (const [pant, sels] of [["ingredientes", ["#pantryChips"]], ["ideas", ["#ideasConLoQueTengoChip", "#recipeBuscarAbrir", "#recipeCatalogTime", "#recipeRecommendPantry", "#recipeCatalogResults"]], ["preferencias", ["#recipeAvoidWords"]], ["fuentes", ["#nutritionLookupPanel"]]]) {
    go(pant); if (pant === "ideas") showRecipeView("browse"); openAll(pant); await wait(30);
    for (const sel of sels) if (!shown(document.querySelector(sel))) essentials.push(sel)
  }
  // Desde la v15.1 la Semana muestra el día elegido y lo ocasional está en su menú ⋯ (en los dos modos):
  // lo esencial se alcanza desde la Semana, se ve y muestra sus datos.
  go("plan"); await wait(30);
  for (const sel of ["#planDias", "#planDias .semana-fila"]) if (!shown(document.querySelector("#plan " + sel.replace("#plan ", "")))) essentials.push(sel);
  const menuSemana = async () => { document.querySelector("#plan [data-plan-menu]").click(); await wait(30) };
  const porMenu = async (herr, sels) => {
    await menuSemana(); const b = document.querySelector(".hoja [data-plan-herr=\"" + herr + "\"]");
    if (!shown(b)) { essentials.push("menú ⋯ sin " + herr); hoja.cerrar(); return false }
    b.click(); await wait(80); const faltan = sels.filter(s => !shown(document.querySelector(s))); essentials.push(...faltan); return !faltan.length
  };
  // Las herramientas de la Semana (variaciones, semanas por fecha y mes, historial) se alcanzan desde el menú ⋯.
  const herramientasPlan = async () => { const r = []; r.push(await porMenu("semanas", ["#monthlyPlanGrid", "#planHerramientas [data-plan-guardar]"])); r.push(await porMenu("semanas", ["#datedWeekView"])); r.push(await porMenu("consumo", ["#consumptionPanel"])); go("plan"); await wait(20); return r.every(Boolean) };
  await menuSemana(); if (!shown(document.querySelector(".hoja [data-clear-plan]"))) essentials.push("[data-clear-plan]"); hoja.cerrar();
  // Desde la v19.1 (R5-S-18 y S-19) no hay "Buscar en mis recetas": la receta se encuentra en la sección "Mis recetas" del selector de comida.
  abrirSelector("lunes", "almuerzo"); await wait(60);
  const buscarR = document.getElementById("selectorBuscar"); buscarR.value = "Papas"; buscarR.dispatchEvent(new Event("input", { bubbles: true })); await wait(30);
  if (!/Papas al horno/.test((document.querySelector('.hoja [data-selector-seccion="recetas"]') || { textContent: "" }).textContent)) essentials.push("Mis recetas del selector no encontró la receta");
  hoja.cerrar();
  // Lo que comí: registra una comida escrita a mano.
  await porMenu("consumo", ["#consumptionPanel", "#consumptionSave", "#consumptionView"]);
  const registrosAntes = loadConsumption().length;
  $("consumptionMeal").value = "merienda"; $("consumptionPlate").value = ""; $("consumptionText").value = "Prueba de modo simple"; $("consumptionSave").click(); await wait(20);
  if (loadConsumption().length !== registrosAntes + 1 || !/Registradas\s*[1-9]/.test($("consumptionView").textContent)) essentials.push("Lo que comí no registró");
  // Descargar HTML (desde la v19.1 está en Compartir la semana): pide la descarga del plan (sin bajar nada de verdad).
  await menuSemana(); document.querySelector(".hoja [data-compartir-semana-menu]").click(); await wait(30);
  const blobs = [], crear = URL.createObjectURL, clic = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = b => { blobs.push(b); return crear.call(URL, b) }; HTMLAnchorElement.prototype.click = function () { };
  try { document.querySelector('.hoja [data-compartir-semana="html"]').click(); await wait(20) } finally { URL.createObjectURL = crear; HTMLAnchorElement.prototype.click = clic }
  if (blobs.length !== 1 || !(await blobs[0].text()).includes("Papas al horno")) essentials.push("Descargar no generó el plan");
  // Las herramientas de la Semana también se alcanzan en modo simple.
  if (!(await herramientasPlan())) essentials.push("herramientas de la Semana en modo simple");
  const planHerrSimple = true;
  go("plan"); await wait(20);
  T.ok("M3 lo esencial sigue visible (lista, extras, recetas, plan, lo que comí)", essentials.length === 0, essentials.join(", "));
  // M4 Cada pantalla avisa qué está oculto y que los datos siguen guardados
  // Semana (desde la v15.1) no oculta nada: no lleva aviso y su menú ⋯ lista todas sus herramientas.
  // v15.3: cada pantalla nueva que oculta herramientas tiene su aviso con el botón.
  // Desde la v16.6 no hay carteles por pantalla: el único interruptor está en Preferencias (C17-2).
  const notes = document.querySelectorAll("[data-mode-note]");
  await menuSemana(); const itemsMenu = [...document.querySelectorAll(".hoja .menu-semana button")].filter(shown).map(b => b.textContent); hoja.cerrar();
  const menuCompleto = ["Repetir semana anterior", "Copiar un día", "Empezar de nuevo", "Semanas anteriores y mes", "Compartir la semana", "Registro y objetivos"].every(t => itemsMenu.includes(t));
  T.ok("M4 sin carteles de herramientas ocultas en las pantallas (el interruptor único está en Preferencias); Semana no oculta nada y su menú lo lista todo", notes.length === 0 && menuCompleto, itemsMenu.join(", "));
  // M5 Tarjeta en Configuración: cambia el modo y lo recuerda
  const card = $("uiModeToggle");
  const inSettings = !!card && $("preferencias").contains(card) && card.classList.contains("tool-button");
  const before = appData();
  const label1 = card.querySelector(".tool-button__label").textContent;
  card.click(); await wait(20);
  const label2 = card.querySelector(".tool-button__label").textContent;
  T.ok("M5 la tarjeta de Configuración activa el modo completo y lo recuerda", inSettings && label1 === "Mostrar herramientas avanzadas: desactivado" && label2 === "Mostrar herramientas avanzadas: activado" && Interfaz.getUiMode() === "completo" && localStorage.getItem(UI_MODE_KEY) === "completo" && document.documentElement.dataset.modo === "completo", label1 + " → " + label2);
  // M6 En modo completo se ve todo otra vez
  // v21.7.1: la barra de presupuesto solo se ve con la lista llena; el plan es del lunes (R6-L-02), así que desde acá se mira en el lunes.
  R6_LUNES(window);
  go("compras"); await wait(20);
  // Desde la v15.7 la barra de presupuesto sigue a "Mostrar precios y presupuesto", no al modo: activar las herramientas
  // avanzadas no la enciende; se prende el interruptor de los precios y entonces se ve.
  const barraSinPrecios = !shown($("comprasPresupuesto"));
  $("preciosToggle").click(); await wait(20); go("compras"); await wait(20);
  const toolsShown = barraSinPrecios && shown($("comprasPresupuesto")) && await herramientasCompras();
  // Semana: las mismas herramientas desde el menú ⋯, en modo completo y (ya comprobado en M3) en modo simple.
  const planShown = planHerrSimple && await herramientasPlan();
  let ingShown = true;
  for (const [pant, id] of [["ingredientes", "pantryReviewAbrir"], ["recetaEditar", "recipeAmountsPanel"], ["preferencias", "ingredientAliasPanel"], ["ideas", "recipeRecommendPantry"]]) {
    go(pant); if (pant === "ideas") showRecipeView("browse"); if (pant === "recetaEditar") alternarPanel($("amountsAbrir"), true); openAll(pant); await wait(20);
    if (!shown($(id))) ingShown = false
  }
  T.ok("M6 en modo completo vuelven a verse todas las herramientas", toolsShown && planShown && ingShown && document.querySelectorAll("[data-mode-note]").length === 0);
  // M7 El interruptor vuelve al modo simple
  $("uiModeToggle").click(); await wait(20); go("compras"); await wait(20);
    // La barra queda como estaban los precios (prendidos); apagándolos se esconde.
  const barraSigue = shown($("comprasPresupuesto"));
  $("preciosToggle").click(); await wait(20); go("compras"); await wait(20);
  const barraOculta = !shown($("comprasPresupuesto"));
  $("preciosToggle").click(); await wait(20);
  T.ok("M7 el botón del aviso vuelve al modo simple", Interfaz.getUiMode() === "simple" && localStorage.getItem(UI_MODE_KEY) === "simple" && barraSigue && barraOculta && card.querySelector(".tool-button__label").textContent === "Mostrar herramientas avanzadas: desactivado");
  // M8 Cambiar de modo no toca ningún dato
  card.click(); await wait(10); card.click(); await wait(10);
  T.ok("M8 cambiar de modo no modifica ningún dato guardado (solo el ajuste de los precios, que quedó como lo dejó el usuario)", appData() === before && localStorage.getItem("miPlatoFacil_mostrarPrecios_v1") === '{"mostrar":true}' && Object.keys(localStorage).filter(k => k.startsWith("miPlatoFacil_")).includes(UI_MODE_KEY));
  // M9 Lo guardado en herramientas ocultas sigue en uso: las existencias generan la sugerencia en Compras
  R6_LUNES(window); go("compras"); await wait(30); // R6-L-02: "Esta semana" cuenta de hoy al domingo; el plan de esta prueba es del lunes
  const papa = shoppingDisplayItems().find(x => x.name === "Papa");
  T.ok("M9 las existencias guardadas siguen sugiriendo en Compras aunque estén ocultas", Interfaz.getUiMode() === "simple" && !!papa && !!papa.suggestion && /1 kg/.test(papa.suggestion.text) && ([...document.querySelectorAll("#comprasList .shop-item")].some(r => /1 kg/.test(r.title)) || /💡/.test($("comprasList").textContent)), papa && papa.suggestion && papa.suggestion.text);
  R6_REAL(window);
  // M10 (Ronda 5, M-08) Las recomendaciones por despensa son un solo interruptor de la búsqueda, igual en los dos modos:
  // ya no hay selectores de prioridad, orden ni cantidad por página que se escondan y sigan cambiando lo que se ve.
  ModoSimple.setUiMode("completo");
  go("ideas"); showRecipeView("browse"); await wait(20);
  const iguales = ["recipeRecommendPantry", "recipeCatalogTime"].map(id => shown($(id)));
  ModoSimple.setUiMode("simple");
  go("ideas"); showRecipeView("browse"); await wait(20);
  T.ok("M10 la búsqueda de Ideas se ve igual en modo simple y completo y no tiene controles de orden ni de prioridad ocultos", iguales.every(Boolean) && ["recipeRecommendPantry", "recipeCatalogTime"].every(id => shown($(id))) && !["recipeRecommendMode", "recipeRecommendCosts", "recipeCatalogSort", "recipeCatalogPageSize"].some(id => $(id)));
  // M11 El modo no va en los respaldos y restaurar no lo cambia
  ModoSimple.setUiMode("completo");
  const snap = completeBackupSnapshot(localStorage);
  let valid = true; try { Respaldo.validateCompleteBackup(JSON.parse(JSON.stringify(snap))) } catch (e) { valid = false }
  Respaldo.restoreCompleteBackup(JSON.parse(JSON.stringify(snap)), localStorage);
  T.ok("M11 el modo es un ajuste del dispositivo: no va en el respaldo y restaurar no lo cambia", !(UI_MODE_KEY in snap.data) && valid && Interfaz.getUiMode() === "completo");
  ModoSimple.setUiMode("simple");
  // M12 Los mensajes no mandan a herramientas ocultas
  setRecipes([{ id: "recipe_sinIng1", title: "Receta sin ingredientes", amountsTitle: null }]);
  go("plan"); let assignMsg = "";
  try { asignarRecetaAlPlan("recipe_sinIng1", "lunes", "almuerzo", true) } catch (err) { assignMsg = err.message }
  go("ingredientes"); showRecipeView("browse"); showRecipeRead("recipe_sinIng1"); await wait(20);
  const readMsg = $("recipeReadIngredients").textContent;
  T.ok("M12 los mensajes indican Editar receta, no paneles ocultos", /Editar receta/.test(assignMsg) && !/Mis cantidades/.test(assignMsg) && /Editar receta/.test(readMsg) && !/Mis cantidades/.test(readMsg), assignMsg + " | " + readMsg);
  // M13 Un valor desconocido guardado no rompe: se usa el modo simple
  localStorage.setItem(UI_MODE_KEY, "raro"); applyUiMode();
  T.ok("M13 un valor desconocido del ajuste se toma como modo simple", Interfaz.getUiMode() === "simple" && document.documentElement.dataset.modo === "simple");
  closeRecipeRead(false); showRecipeView("browse");
  reset(); go("home");
  return T;
})()
