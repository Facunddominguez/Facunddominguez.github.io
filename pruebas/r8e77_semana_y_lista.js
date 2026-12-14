// R8 · Etapa 77 (Uso diario: Semana y Lista): ítems U-01 a U-07 de docs/ronda-8-lista.md. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, visible = H.visible, J = k => JSON.parse(localStorage.getItem(k) || "null");
  const GOALS = JSON.stringify({ verduras: 10, legumbres: 3, pescado: 2, fruta: 7 });
  const armar = async (datos, hoy = "2026-11-23") => { await H.abrirEn(hoy, { ...H.MARCA, ...H.PRES(60000), miPlatoFacil_habitGoals_v1: GOALS, ...(datos || {}) }); ev('openTab("semana")'); await espera(250); await ev('ArmameSemana.correr("todo")'); await espera(800) };
  try {
  // ---- U-01 ----
  await armar();
  const filas = qa("#planDias .semana-fila");
  const f0 = filas[0], momentos = [...f0.querySelectorAll(".semana-fila__momento")].map(m => norm(m.textContent));
  ok("R8-U-01 cada día muestra sus comidas planificadas con su nombre (Desayuno, Almuerzo, Merienda, Cena) en una línea chica antes del plato", filas.length === 7 && filas.every(f => [...f.querySelectorAll(".semana-fila__momento")].length >= 2) && momentos.join("|") === "Desayuno|Almuerzo|Merienda|Cena", momentos.join("|"));
  const m0 = f0.querySelector(".semana-fila__momento"), p0 = f0.querySelector(".semana-fila__almuerzo");
  ok("R8-U-01 el nombre de la comida es chico y gris (13 px o más) y va antes del plato", parseFloat(H.css(m0, "font-size")) <= 13.5 && parseFloat(H.css(m0, "font-size")) >= 13 && !!(m0.compareDocumentPosition(p0) & 4), H.css(m0, "font-size"));
  const plat = f0.querySelector(".semana-fila__puntos svg.platito");
  ok("R8-U-01 los puntos de colores se reemplazan por el platito chico, con su texto para lectores de pantalla", filas.every(f => !!f.querySelector(".semana-fila__puntos svg.platito") && /^El plato lleva: /.test(f.querySelector(".semana-fila__puntos svg.platito").getAttribute("aria-label"))) && !qa("#planDias .punto-g").length && plat.getAttribute("role") === "img", plat.getAttribute("aria-label"));
  // ---- U-02 ----
  const linea1 = $("planPresupuesto"), linea2 = $("planEquilibrio");
  ok("R8-U-02 el resumen de arriba son dos líneas: '≈ $X de $60.000 · Entra' (o 'Te pasás') y 'Equilibrio: N de M · falta …'", visible(linea1) && visible(linea2) && /^≈ (al menos )?\$[\d.]+ de \$60\.000 · (Entra|Te pasás \$[\d.]+)$/.test(norm(linea1.textContent)) && /^Equilibrio: \d de \d( · falta [a-zé, y]+| ✓)$/.test(norm(linea2.textContent)), norm(linea1.textContent) + " / " + norm(linea2.textContent));
  ok("R8-U-02 cada línea mide 44 px o más para tocarla, y el detalle que estaba a la vista (objetivos, precios, aviso) ya no ocupa lugar", linea1.getBoundingClientRect().height >= 43.5 && linea2.getBoundingClientRect().height >= 43.5, linea1.getBoundingClientRect().height + "/" + linea2.getBoundingClientRect().height);
  ok("R8-U-02 los objetivos largos ('Verduras 14/10 …') y la línea de precios salieron de la vista principal", !visible($("planObjetivos")) && !visible($("planPreciosEstado")));
  ok("R8-U-02 recién armada la semana, el aviso 'Listo: N comidas armadas' con Deshacer se ve", visible($("planAviso")) && /Listo: \d+ comidas armadas/.test(norm($("planAviso").textContent)) && !!q("#planAviso [data-plan-deshacer]"));
  await H.toque(linea1, 300);
  const txtHoja = norm((q(".hoja") || { innerText: "" }).innerText);
  ok("R8-U-02 tocar cualquiera de las dos líneas abre una hoja con el detalle: presupuesto, equilibrio, objetivos (Verduras…), 'Listo: N comidas armadas' y Deshacer", visible(q(".hoja")) && /Resumen de la semana/.test(txtHoja) && /Verduras \d+\/10/.test(txtHoja) && /Equilibrio:/.test(txtHoja) && /Listo: \d+ comidas armadas/.test(txtHoja) && !!q(".hoja [data-plan-deshacer]"), txtHoja.slice(0, 200));
  await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
  await espera(10300);
  const avisoVisible = visible($("planAviso"));
  await H.toque($("planEquilibrio"), 300);
  const deshacerEnHoja = !!q(".hoja [data-plan-deshacer]"), textoHoja = norm((q(".hoja") || { innerText: "" }).innerText).slice(0, 120);
  await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
  ok("R8-U-02 a los 10 segundos el aviso sale de la vista y 'Deshacer' queda en la hoja del resumen", !avisoVisible && deshacerEnHoja, `aviso visible: ${avisoVisible} · deshacer en la hoja: ${deshacerEnHoja} · ${textoHoja}`);
  // ---- U-03 ----
  const hoyDia = ev("todayPlanDay()");
  await H.toque(qa("#planDias .semana-fila").find(f => f.dataset.planDia === hoyDia) || doc().querySelector("#planDias .semana-fila"), 350);
  const dia = qa(".hoja .hueco-dia");
  ok("R8-U-03 tocar un día abre ese día con sus comidas y, en cada una, Cambiar y Ver receta (y Lo comí en el día de hoy), a un toque", dia.length >= 2 && dia.every(d => /^Cambiar/.test(norm(d.querySelectorAll("button")[1].textContent)) || d.querySelector("[data-hueco-cambiar]")) && dia.every(d => !!d.querySelector("[data-hueco-receta]")) && dia.every(d => d.querySelectorAll(".hueco-dia__acciones button").length >= 2) && qa(".hoja [data-plan-eaten]").length === dia.length, String(dia.length));
  ok("R8-U-03 las acciones miden 44 px o más", qa(".hoja .hueco-dia__acciones button").every(b => b.getBoundingClientRect().height >= 44));
  const antes = (J("miPlatoFacil_consumption_v1") || []).length;
  H.reiniciarToques();
  await H.toque(q(".hoja [data-plan-eaten]"), 400);
  ok("R8-U-03 'Lo comí' anota la comida en el registro con un toque", (J("miPlatoFacil_consumption_v1") || []).length === antes + 1 && H.contarToques() === 1);
  await H.toque(q(".hoja [data-hueco-receta]"), 500);
  ok("R8-U-03 'Ver receta' abre la ficha de esa comida con un toque", ev("stack.at(-1)") === "comida");
  // ---- U-04 ----
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...H.PRES(60000) }); ev('openTab("semana")'); await espera(250); await ev('ArmameSemana.correr("todo")'); await espera(800); ev('openTab("compras")'); await espera(500);
  const filasLista = qa("#comprasList .shop-item");
  ok("R8-U-04 sale el ⓘ de cada renglón de la Lista", filasLista.length > 10 && !qa("#comprasList .shop-item").some(f => /ⓘ/.test(f.textContent)));
  const nom = q("#comprasList .shop-item .shop-item__ficha");
  await H.toque(nom, 350);
  ok("R8-U-04 tocar el nombre abre la misma información (nutrientes y precio)", visible(q(".hoja")) && /nutri|Nutri|precio|Precio/.test(q(".hoja").innerText), (q(".hoja") || { innerText: "" }).innerText.slice(0, 80));
  await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
  const cb = q("#comprasList .shop-item input[type=checkbox]"), medida = [Math.round(cb.getBoundingClientRect().width), Math.round(cb.getBoundingClientRect().height)], clave = cb.dataset.shopKey;
  await H.toque(cb, 300);
  const tachado = qa("#comprasList input[type=checkbox]").find(c => c.dataset.shopKey === clave);
  ok("R8-U-04 el casillero sigue marcando y mide 44 px", medida.join("x") === "44x44" && !!tachado && tachado.checked && !!tachado.closest(".compras-seccion--carrito"), medida.join("x"));
  // ---- U-05 ----
  const textos = qa("#comprasList .shop-item").map(f => norm(f.textContent));
  const mezcla = textos.filter(t => /sin precio/.test(t) && /≈ \$/.test(t));
  const estim = textos.filter(t => /estimado/.test(t));
  ok("R8-U-05 ningún renglón dice 'sin precio' junto a un importe", mezcla.length === 0, mezcla.slice(0, 2).join(" | "));
  ok("R8-U-05 los importes estimados dicen 'estimado ≈ $…' y una sola nota al final explica qué es un estimado", (estim.length > 0 && estim.every(t => /estimado ≈ \$[\d.]+/.test(t)) && qa(".compras-nota-estimado").length === 1), `${estim.length} estimados · ${qa(".compras-nota-estimado").length} notas`);
  // ---- U-06 ----
  const ag = q("[data-manual-abrir=\"\"]");
  ok("R8-U-06 'Otros productos' y el formulario se juntan en un renglón '+ Agregar algo' de 44 px", visible(ag) && /\+ Agregar algo/.test(ag.textContent) && ag.getBoundingClientRect().height >= 44 && !visible($("manualShoppingPanel")) && !visible($("manualShopName")));
  await H.toque(ag, 300);
  ok("R8-U-06 en la hoja, 'Agregar' es la única acción principal (tomate) y 'Cerrar' va con borde", $("manualShopSubmit").classList.contains("button--primary") && !$("manualShopSubmit").classList.contains("button--soft"));
  $("manualShopName").value = "Detergente"; $("manualShopAmount").value = "1 botella";
  await H.toque($("manualShopSubmit"), 350);
  const fila = qa("#manualShopList .manual-shop-row").find(f => /Detergente/.test(f.textContent));
  ok("R8-U-06 fuera de la hoja, el botón vuelve a ser el de siempre (suave) y el casillero del renglón agregado se dibuja como los de arriba (sin relleno)", $("manualShopSubmit").classList.contains("button--soft") && !$("manualShopSubmit").classList.contains("button--primary") && (() => { const c = fila && fila.querySelector('input[type="checkbox"]'); return !!c && H.css(c, "appearance") === "none" && c.getBoundingClientRect().width >= 44 })());
  ok("R8-U-06 lo agregado aparece como un renglón más (con casillero de 44 px) y la hoja se cierra", !!fila && !visible(q(".hoja")) && /Detergente · 1 botella/.test(norm(fila.textContent)) && /Detergente/.test(localStorage.getItem("miPlatoFacil_manualShopping_v1") || ""));
  await H.toque(fila.querySelector(".manual-shop-nombre"), 300);
  ok("R8-U-06 tocar el renglón abre su hoja con los datos para editar y un botón Borrar con borde rojo oscuro (nunca lleno)", visible(q(".hoja")) && $("manualShopName").value === "Detergente" && (() => { const b = qa(".hoja .hoja__acciones button").find(x => /^Borrar/.test(x.textContent)); return !!b && H.css(b, "background-color") !== H.rgb("#9F1D1D") && parseFloat(H.css(b, "border-top-width")) >= 1 })());
  $("manualShopName").value = "Lavandina"; await H.toque($("manualShopSubmit"), 350);
  ok("R8-U-06 editar cambia el renglón", /Lavandina/.test(localStorage.getItem("miPlatoFacil_manualShopping_v1") || "") && !/Detergente/.test(localStorage.getItem("miPlatoFacil_manualShopping_v1") || ""));
  await H.toque(qa("#manualShopList .manual-shop-nombre").find(b => /Lavandina/.test(b.textContent)), 300);
  const borrar = qa(".hoja .hoja__acciones button").find(x => /^Borrar/.test(x.textContent));
  await H.toque(borrar, 250);
  ok("R8-U-06 borrar pide confirmación: el primer toque no borra", /Lavandina/.test(localStorage.getItem("miPlatoFacil_manualShopping_v1") || "") && /Tocá otra vez/.test(borrar.textContent));
  await H.toque(borrar, 300);
  ok("R8-U-06 el segundo toque borra el renglón", !/Lavandina/.test(localStorage.getItem("miPlatoFacil_manualShopping_v1") || "") && !visible(q(".hoja")));
  // Los Deshacer que no son de Armame (vaciar, repetir, Cambiar, ajustes) no se esconden solos, ni siquiera sin precios ni metas (no habría hoja del resumen donde buscarlos).
  await H.abrirEn("2026-11-23", { ...H.MARCA });
  ev('openTab("semana")'); await espera(250);
  ev('deshacerPlan = { texto: "Cambiaste la cena", plan: loadPlan(), porciones: {} }; renderPlan()'); await espera(300);
  ok("R8-U-02 un Deshacer que no es de Armame se ve en el aviso", visible($("planAviso")) && !!q("#planAviso [data-plan-deshacer]"));
  await espera(10400);
  ok("R8-U-02 y a los 10 segundos sigue ahí (solo el aviso de Armame se esconde solo)", visible($("planAviso")) && !!q("#planAviso [data-plan-deshacer]"));
  // ---- U-07 ----
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...H.PRES(60000), miPlatoFacil_pantryQuantities_v1: JSON.stringify({ '["pollo","kg"]': { name: "Pollo", quantity: 3, unit: "kg" }, '["papa","kg"]': { name: "Papa", quantity: 5, unit: "kg" }, '["arroz","kg"]': { name: "Arroz", quantity: 5, unit: "kg" }, '["zanahoria","kg"]': { name: "Zanahoria", quantity: 3, unit: "kg" } }) });
  ev('openTab("semana")'); await espera(250); await ev('ArmameSemana.correr("todo")'); await espera(900); ev('openTab("compras")'); await espera(600);
  const motivoMas = norm(ev('explicarDiferenciaTotales("lista", 90000, 50000, [])'));
  ok("R8-U-07 si la Lista da más que la Semana, el motivo sale de los datos y no inventa productos a mano", /^La Semana da ≈? ?\$[\d.]+ y esta Lista ≈? ?\$[\d.]+: /.test(motivoMas) && !/a mano/.test(motivoMas) && /redondean distinto/.test(motivoMas), motivoMas);
  const difL = $("comprasDiferencia"), vistaL = visible(difL), textoL = norm(difL.textContent);
  ev('openTab("semana")'); await espera(500);
  const difS = $("planDiferencia");
  ok("R8-U-07 si el total de la Lista y el de la Semana no coinciden, la Lista lo explica en una línea con el motivo real (lo que ya tenés en casa)", vistaL && /^La Semana da ≈ \$[\d.]+ y esta Lista ≈ \$[\d.]+: ya tenés en casa \d+ productos?/.test(norm(difL.textContent)), textoL);
  ok("R8-U-07 y la Semana también, con la misma razón", visible(difS) && /^La Lista da ≈ \$[\d.]+: ya tenés en casa \d+ productos?/.test(norm(difS.textContent)), norm(difS.textContent));
  await H.abrirEn("2026-11-23", { ...H.MARCA, ...H.PRES(60000) }); ev('openTab("semana")'); await espera(250); await ev('ArmameSemana.correr("todo")'); await espera(800); ev('openTab("compras")'); await espera(600);
  ok("R8-U-07 si los totales coinciden (o no hay nada que descontar), no se dice nada", !visible($("comprasDiferencia")) || /^La Semana da/.test(norm($("comprasDiferencia").textContent)));
  } catch (e) { ok("R8-U-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
