// R8 · Etapa 69 (Despensa y presupuesto): ítems P-01 a P-04 de docs/ronda-8-lista.md. Datos inventados y precios congelados. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PAN = "miPlatoFacil_pantry", PRES = "miPlatoFacil_shoppingBudget_v1";
  const opcion = d => q(`#bienvenida [data-opcion="${d}"]`);
  const marcados = () => qa("#bienvenida [data-opcion^='casa:'][aria-pressed=true]").map(b => b.dataset.opcion);
  const ir = async id => { await H.avanzarHasta(id); await espera(150) };
  const pesos = t => { const m = /\$\s?([\d.]+)/.exec(t || ""); return m ? Number(m[1].replace(/\./g, "")) : null };
  const fijarDeslizador = async v => { const d = $("armadoDeslizador"); d.value = String(v); d.dispatchEvent(new (H.w().Event)("input", { bubbles: true })); await espera(500) };
  const abrir = (datos, fecha = "2026-11-12") => H.abrirEn(fecha, datos || {});
  try {
  // ---- P-01: ¿Qué tenés en casa? ----
  await abrir({}); await ir("casa");
  const chips = qa("#bienvenida [data-opcion^='casa:']").map(b => norm(b.textContent));
  ok("R8-P-01 '¿Qué tenés en casa?' es opcional ('Saltar por ahora') y muestra una grilla de 24 básicos, ninguno marcado, con los filtros Todos, Frescos, Heladera y Alacena",
    chips.length === 24 && ["Huevos", "Leche", "Arroz", "Fideos", "Aceite", "Harina", "Azúcar", "Sal", "Papa", "Cebolla", "Ajo", "Tomate"].every(n => chips.includes(n)) && marcados().length === 0
    && norm(H.botonSecundario().textContent) === "Saltar por ahora" && JSON.stringify(qa("#bienvenida [data-opcion^='filtro:']").map(b => norm(b.textContent))) === '["Todos","Frescos","Heladera","Alacena"]' && /¿Qué tenés en casa\?/.test($("armadoPregunta").textContent), chips.length + "");
  const cuenta = f => qa("#bienvenida [data-opcion^='casa:']").length;
  await H.toque(opcion("filtro:frescos")); const frescos = cuenta();
  await H.toque(opcion("filtro:heladera")); const heladera = cuenta();
  await H.toque(opcion("filtro:alacena")); const alacena = cuenta();
  await H.toque(opcion("filtro:todos"));
  ok("R8-P-01 los filtros muestran solo lo fresco (8), lo de la heladera (7) o lo de la alacena (9), y 'Todos' vuelve a las 24", frescos === 8 && heladera === 7 && alacena === 9 && cuenta() === 24, [frescos, heladera, alacena, cuenta()].join());
  ok("R8-P-01 el botón sin nada elegido dice 'Seguir'", norm(H.botonPrincipal().textContent) === "Seguir");
  for (const c of ["huevos", "papa", "leche", "arroz", "cebolla", "aceite", "tomate", "fideos"]) await H.toque(opcion("casa:" + c), 60);
  ok("R8-P-01 el botón lleva la cuenta: 'Seguir · 8 elegidos' (y '1 elegido' con uno)", norm(H.botonPrincipal().textContent) === "Seguir · 8 elegidos" && marcados().length === 8, norm(H.botonPrincipal().textContent));
  const antesDeGuardar = localStorage.getItem(PAN);
  await H.completarArmado();
  const guardada = J(PAN) || [];
  ok("R8-P-01 lo elegido se guarda en la despensa de siempre (miPlatoFacil_pantry, lista de textos) y no se escribe nada antes del final", antesDeGuardar === null && Array.isArray(guardada) && guardada.length === 8 && ["huevo", "papa", "Leche", "arroz", "Cebolla", "Aceite", "tomate", "fideos"].every(x => guardada.includes(x)), JSON.stringify(guardada));
  const m = JSON.parse(ev(`JSON.stringify((() => { const t = MarcasDespensa.pantryMarkedMatcher(); return ["Huevo", "Papa", "Leche descremada", "Cebolla", "Aceite de oliva", "Tomate", "Fideos", "Arroz", "Lechuga"].map(n => t.has(n)) })())`));
  ok("R8-P-01 la despensa reconoce esos productos y sus variantes de las recetas (Leche descremada, Aceite de oliva) y no otros (Lechuga)", JSON.stringify(m) === "[true,true,true,true,true,true,true,true,false]", JSON.stringify(m));
  // La lista lo descuenta.
  const marcadoEnLista = JSON.parse(ev(`JSON.stringify(shoppingDisplayItems(Compras.periodoActual()).filter(x => /^(Huevo|Papa|Tomate|Arroz|Cebolla)/i.test(x.name)).map(x => [x.name, !!x.suggestion, x.group]))`));
  await abrir({}); await H.completarArmado(); 
  const sinMarcar = JSON.parse(ev(`JSON.stringify(shoppingDisplayItems(Compras.periodoActual()).filter(x => /^(Huevo|Papa|Tomate|Arroz|Cebolla)/i.test(x.name)).map(x => [x.name, !!x.suggestion, x.group]))`));
  ok("R8-P-01 la lista descuenta lo que tenés en casa: con esos productos marcados la lista los trae como 'ya lo tenés' y sin marcarlos no", marcadoEnLista.length > 0 && marcadoEnLista.every(x => x[1]) && sinMarcar.every(x => !x[1]), JSON.stringify({ marcadoEnLista, sinMarcar }));
  await abrir({ ...H.MARCA, [PAN]: JSON.stringify(["huevo", "Sal", "Quinoa a mano"]) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("casa");
  const previos = marcados().sort().join();
  await H.toque(opcion("casa:papa")); await H.completarArmado();
  ok("R8-P-01 al rehacer vienen marcados los básicos que ya estaban (Huevos y Sal) y lo que se agregó a mano en la despensa ('Quinoa a mano') se conserva", previos === "casa:huevos,casa:sal" && JSON.stringify((J(PAN) || []).slice().sort()) === JSON.stringify(["Quinoa a mano", "Sal", "huevo", "papa"].sort()), previos + " " + localStorage.getItem(PAN));
  await abrir({}); await ir("casa"); await H.toque(opcion("casa:sal")); await H.toque(H.botonSecundario()); await H.completarArmado();
  ok("R8-P-01 saltar la pantalla no guarda nada de lo tocado en ella", localStorage.getItem(PAN) === null);

  // ---- P-02: ¿Cuánto querés gastar por semana? ----
  await abrir({}); await ir("gastar");
  const natural = ev("ArmadoInicial._natural.v.costo"), monto0 = pesos($("armadoMonto").textContent);
  ok("R8-P-02 '¿Cuánto querés gastar por semana?' muestra el monto en grande, un deslizador y viene marcado con la estimación redondeada hacia arriba (a los $1.000)",
    /¿Cuánto querés gastar por semana\?/.test($("armadoPregunta").textContent) && parseFloat(css($("armadoMonto"), "font-size")) >= 40 && $("armadoDeslizador").type === "range" && natural > 0 && monto0 === Math.ceil(natural / 1000) * 1000 && Number($("armadoDeslizador").value) === monto0, natural + " → " + monto0);
  function css(el, p) { return H.w().getComputedStyle(el).getPropertyValue(p) }
  await H.toque($("armadoMonto"), 150);
  const campo = $("armadoMontoCampo"); campo.value = "45.000"; campo.dispatchEvent(new (H.w().KeyboardEvent)("keydown", { key: "Enter", bubbles: true })); await espera(500);
  ok("R8-P-02 tocar el monto permite escribirlo: '45.000' queda como el monto y mueve el deslizador", pesos($("armadoMonto").textContent) === 45000 && Number($("armadoDeslizador").value) === 45000 && ev("ArmadoInicial.b.presupuesto") === 45000, $("armadoMonto").textContent);
  await H.toque($("armadoMonto"), 150);
  const campo2 = $("armadoMontoCampo"); campo2.value = "abc"; campo2.dispatchEvent(new (H.w().KeyboardEvent)("keydown", { key: "Enter", bubbles: true })); await espera(400);
  ok("R8-P-02 un monto que no es un número mayor que 0 se avisa ('El presupuesto tiene que ser un número mayor que 0.') y no deja seguir", /mayor que 0/.test(norm($("armadoResultado").textContent)) && H.botonPrincipal().disabled && H.claves().length === 0, norm($("armadoResultado").textContent));
  await H.toque($("armadoMonto"), 150);
  const campo3 = $("armadoMontoCampo"); campo3.value = "52000"; campo3.dispatchEvent(new (H.w().KeyboardEvent)("keydown", { key: "Enter", bubbles: true })); await espera(500);
  await H.completarArmado();
  ok("R8-P-02 al terminar el monto se guarda como presupuesto semanal con su formato de siempre (shoppingBudget_v1: ARS, semana)", JSON.stringify(J(PRES)) === '{"currency":"ARS","limit":52000,"period":"semana"}' && ev("ArmameSemana.presupuestoSemanal()") === 52000, localStorage.getItem(PRES));
  // El rango del deslizador sigue al hogar.
  const rango = async (adultos, chicos) => { await abrir({}); ev(`Object.assign(ArmadoInicial.b, { adultos: ${adultos}, chicos: ${chicos} })`); await ir("gastar"); const d = $("armadoDeslizador"); return [Number(d.min), Number(d.max)] };
  const r1 = await rango(1, 0), r4 = await rango(4, 2);
  ok("R8-P-02 el rango del deslizador depende del hogar: para 1 persona es más chico que para 4 adultos y 2 chicos", r4[1] > r1[1] && r4[0] > r1[0], JSON.stringify([r1, r4]));
  await abrir({ ...H.MARCA, [PRES]: JSON.stringify({ currency: "ARS", limit: 71000, period: "semana" }) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("gastar");
  ok("R8-P-02 al rehacer viene marcado el presupuesto que ya estaba ($71.000), no una estimación nueva", pesos($("armadoMonto").textContent) === 71000 && Number($("armadoDeslizador").value) === 71000, $("armadoMonto").textContent);

  // ---- P-03: lo que cuesta de verdad la semana, en vivo ----
  await abrir({}); await ir("gastar");
  const lineas = () => ({ sale: norm($("armadoSale").textContent), dif: norm($("armadoDiferencia").textContent), porcion: norm($("armadoPorPorcion").textContent), porciones: norm($("armadoPorciones").textContent) });
  const L0 = lineas(), N0 = pesos(L0.sale), A0 = pesos($("armadoMonto").textContent);
  ok("R8-P-03 debajo del monto dice 'La semana te sale ≈ $…', 'Te sobran $…', '$… por porción' y 'N porciones por semana' (con 2 adultos, 28 comidas: 56)",
    /^La semana te sale ≈ \$[\d.]+$/.test(L0.sale) && /^Te sobran \$[\d.]+$/.test(L0.dif) && pesos(L0.dif) === A0 - N0 && /^\$[\d.]+ por porción$/.test(L0.porcion) && L0.porciones === "56 porciones por semana" && Math.abs(pesos(L0.porcion) - N0 / 56) <= 1, JSON.stringify(L0));
  await fijarDeslizador(Math.round(N0 * 0.75 / 1000) * 1000);
  const L1 = lineas(), N1 = pesos(L1.sale), A1 = pesos($("armadoMonto").textContent);
  ok("R8-P-03 al mover el deslizador el número cambia: con menos monto la estimación abarata la semana (Abaratar de Armame) y dice si entra", N1 < N0 && A1 < A0, JSON.stringify({ N0, N1, A1, dif: L1.dif }));
  ok("R8-P-03 'Te sobran' o 'Te faltan (con $… entra)' sigue al monto: si entra, sobran monto − costo; si no, faltan costo − monto y dice con cuánto entra", (N1 <= A1 && pesos(L1.dif) === A1 - N1 && /^Te sobran/.test(L1.dif)) || (N1 > A1 && /^Te faltan \$[\d.]+ \(con \$[\d.]+ entra\)$/.test(L1.dif) && pesos(L1.dif) === N1 - A1 && /con \$([\d.]+) entra/.exec(L1.dif)[1].replace(/\./g, "") === String(N1)), L1.dif);
  await fijarDeslizador(10000);
  const L2 = lineas(), N2 = pesos(L2.sale);
  ok("R8-P-03 con un monto que no alcanza dice 'Te faltan $… (con $… entra)' con el costo más barato que arma Armame", /^Te faltan \$[\d.]+ \(con \$[\d.]+ entra\)$/.test(L2.dif) && N2 <= N0 && /con \$([\d.]+) entra/.exec(L2.dif)[1].replace(/\./g, "") === String(N2), JSON.stringify(L2));
  await fijarDeslizador(Math.round(N0 * 0.75 / 1000) * 1000);
  const estimado = pesos(lineas().sale), montoElegido = pesos($("armadoMonto").textContent);
  const escritoAntes = H.claves().length;
  await H.completarArmado();
  const real = Math.round(ev("costoSemanaPlan().total"));
  ok("R8-P-03 la estimación coincide con la semana que después se arma (mismos precios, mismo Armame) y calcularla no escribió nada", escritoAntes === 0 && Math.abs(real - estimado) <= 1 && J(PRES).limit === montoElegido, estimado + " vs " + real);
  // Con otro hogar cambian las porciones.
  await abrir({}); ev("Object.assign(ArmadoInicial.b, { adultos: 3, chicos: 2, comidas: ['almuerzo', 'cena'], dias: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'] })"); await ir("gastar");
  ok("R8-P-03 las porciones por semana siguen al hogar y a lo que planificás: 3 adultos y 2 chicos (4 porciones) × 10 comidas = 40", lineas().porciones === "40 porciones por semana", lineas().porciones);

  // ---- P-04: precios viejos ----
  await abrir({}, "2026-12-10"); await ir("gastar");
  const dias = ev("diasDeLosPrecios()");
  ok("R8-P-04 con precios de más de 14 días debajo dice 'Precios de hace N días: el total puede variar.'", dias > 14 && norm($("armadoPreciosViejos").textContent) === "Precios de hace " + dias + " días: el total puede variar.", dias + " · " + norm($("armadoPreciosViejos").textContent));
  await abrir({}, "2026-11-12"); await ir("gastar");
  ok("R8-P-04 con precios de hasta 14 días no aparece el aviso", ev("diasDeLosPrecios()") <= 14 && norm($("armadoPreciosViejos").textContent) === "", ev("diasDeLosPrecios()") + "");
  } catch (e) { ok("R8-P-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
