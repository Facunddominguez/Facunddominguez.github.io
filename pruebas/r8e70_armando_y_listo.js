// R8 · Etapa 70 (Armando y "Tu semana está lista"): ítems L-01 a L-04 de docs/ronda-8-lista.md. Datos inventados y precios congelados. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PRES = "miPlatoFacil_shoppingBudget_v1";
  const pesos = t => { const m = /\$\s?([\d.]+)/.exec(t || ""); return m ? Number(m[1].replace(/\./g, "")) : null };
  const costoTxt = () => norm($("armadoCosto").innerText).replace(/^lo que cuesta tu semana\s*/i, "");
  const abrir = (datos, fecha = "2026-11-12") => H.abrirEn(fecha, datos || {});
  const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"], SLOTS = ["desayuno", "almuerzo", "merienda", "cena"];
  const plan = () => J("miPlatoFacil_plan") || {};
  try {
  // ---- L-01: Armando tu semana ----
  await abrir({}); await H.avanzarHasta("gastar");
  const muestras = [], t0 = performance.now();
  H.botonPrincipal().click();
  let fin = null;
  for (let n = 0; n < 400; n++) {
    const pasos = qa("#armadoPasos .armado__paso"), hechos = pasos.filter(p => p.classList.contains("is-hecho")).length;
    if (H.pantallaArmado() === "armando") muestras.push([hechos, !!localStorage.getItem("miPlatoFacil_plan"), !!localStorage.getItem("miPlatoFacil_perfil_v1")]);
    if (H.pantallaArmado() === "listo") { fin = performance.now(); break }
    await espera(8);
  }
  const textos = ev("ArmadoInicial.PASOS_DE_ARMADO");
  ok("R8-L-01 'Armando tu semana' muestra 5 renglones (Mirando lo de estación, Eligiendo recetas, Calculando la lista, Revisando el presupuesto, Listo) y pasa solo a 'Tu semana está lista'", JSON.stringify(textos) === JSON.stringify(["Mirando lo de estación", "Eligiendo recetas", "Calculando la lista", "Revisando el presupuesto", "Listo"]) && fin !== null && H.pantallaArmado() === "listo" && muestras.length > 0, muestras.length + " muestras");
  const cuentas = muestras.map(m => m[0]);
  ok("R8-L-01 los renglones se tildan de a uno, en orden y sin volver atrás, a medida que avanza el cálculo (se ve pasar del 0 al 4 o 5)", cuentas.every((c, i) => i === 0 || c >= cuentas[i - 1]) && Math.max(...cuentas) >= 4 && new Set(cuentas).size >= 4, [...new Set(cuentas)].join());
  ok("R8-L-01 los tildes siguen al cálculo real: mientras no se tildó 'Calculando la lista' la semana todavía no está escrita y, una vez tildada, sí (el perfil se escribe al empezar)", muestras.filter(m => m[0] <= 2).every(m => !m[1]) && muestras.filter(m => m[0] >= 3).every(m => m[1]), JSON.stringify(muestras.filter((m, i) => i % 6 === 0).slice(0, 12)));
  ok("R8-L-01 dura 3 segundos o menos", fin - t0 <= 3000, Math.round(fin - t0) + " ms");
  // Con "reducir movimiento": sin esperas de por medio y sin animación.
  await abrir({}); await H.avanzarHasta("gastar");
  H.w().matchMedia = qy => ({ matches: /reduce/.test(qy), media: qy, addEventListener() { }, removeEventListener() { }, addListener() { }, removeListener() { } });
  const t1 = performance.now();
  H.botonPrincipal().click();
  for (let n = 0; n < 200 && H.pantallaArmado() !== "listo"; n++) await espera(8);
  const sinMov = ev("ArmadoInicial.sinMovimiento()");
  const t2 = performance.now() - t1;
  const reglas = [...doc().styleSheets].flatMap(h => { try { return [...h.cssRules] } catch (e) { return [] } }).filter(r => r.type === 4 && /prefers-reduced-motion/.test(r.conditionText || r.media.mediaText)).flatMap(r => [...r.cssRules].map(x => x.cssText));
  ok("R8-L-01 con 'reducir movimiento' no hay animación ni esperas (los renglones se tildan sin demora) y la hoja de estilos apaga la animación del tilde", sinMov && t2 < 900 && reglas.some(r => /armado__tilde/.test(r) && /animation:.*\bnone\b/.test(r)), Math.round(t2) + " ms · " + reglas.length + " reglas");

  // ---- L-02: Tu semana está lista ----
  await abrir({}); await H.avanzarHasta("gastar");
  ev("ArmadoInicial.b.presupuesto = 150000; ArmadoInicial.b.presupuestoAuto = false"); await H.completarArmado(); await espera(300);
  const costoReal = Math.round(ev("costoSemanaPlan().total")), prods = ev("costoSemanaPlan().productos.length");
  const tarjeta = costoTxt(), filas = qa("#armadoDias .armado__comida");
  ok("R8-L-02 una tarjeta dice '≈ $… de $…' (lo que cuesta de verdad la semana y el presupuesto), muestra la barra y 'Te sobran $…'", /^≈ \$[\d.]+ de \$150\.000/.test(tarjeta) && pesos(tarjeta) === costoReal && !!q("#armadoCosto .armado__barra-costo span") && /Te sobran \$[\d.]+/.test(tarjeta) && pesos(/Te sobran \$[\d.]+/.exec(tarjeta)[0]) === 150000 - costoReal, tarjeta);
  ok("R8-L-02 otra tarjeta dice 'Lista · N productos' con los productos de la lista de compras", norm($("armadoLista").innerText) === "Lista · " + prods + " productos" && prods > 0, norm($("armadoLista").innerText) + " vs " + prods);
  ok("R8-L-02 abajo están las comidas planificadas por día (28), cada una con su nombre (Desayuno, Almuerzo, Merienda o Cena), los minutos y el costo, y un botón 'Cambiar'",
    filas.length === 28 && filas.every(f => /(Desayuno|Almuerzo|Merienda|Cena)/i.test(f.innerText) && /≈ \$[\d.]+/.test(f.innerText) && !!f.querySelector("button[data-cambiar]")) && filas.filter(f => /\d+ min/.test(f.innerText)).length >= 20 && qa("#armadoDias .armado__dia").length === 7 && filas.every(f => f.querySelector("button").getBoundingClientRect().height >= 44), filas.length + "");
  // Cambiar abre el selector de siempre y, al elegir otra, el total y la lista se actualizan.
  const primera = filas[0], nombre0 = norm(primera.querySelector(".armado__comida-nombre").textContent), costo0 = pesos(costoTxt());
  await H.toque(primera.querySelector("button[data-cambiar]"), 400);
  const hojaTexto = H.textoHoja();
  const opciones = qa(".hoja .selector-item").filter(b => !b.classList.contains("is-actual") && !b.classList.contains("is-apagado"));
  const elegida = opciones[opciones.length - 1];
  const nombreElegido = norm((elegida.querySelector(".selector-item__nombre") || elegida).textContent);
  await H.toque(elegida, 500);
  const cerrada = !H.visible(doc().querySelector(".hoja")) || !doc().querySelector(".hoja-fondo:not([hidden])");
  const nombre1 = norm(qa("#armadoDias .armado__comida")[0].querySelector(".armado__comida-nombre").textContent), costo1 = pesos(costoTxt()), real1 = Math.round(ev("costoSemanaPlan().total"));
  ok("R8-L-02 'Cambiar' abre el selector de siempre (con su buscador) y al elegir otra comida la fila cambia y el total de arriba se actualiza con el costo real", /Elegir .* del lunes/.test(hojaTexto) && /Buscar/.test(hoja_buscador()) && cerrada && nombre1 !== nombre0 && costo1 === real1 && !!nombreElegido, nombre0 + " → " + nombre1 + " · " + costo0 + " → " + costo1 + " vs " + real1);
  function hoja_buscador() { const i = doc().querySelector(".hoja input[type=search]"); return i ? i.placeholder : "" }
  // Un presupuesto que no alcanza dice cuánto te pasás.
  await abrir({}); await H.avanzarHasta("gastar");
  ev("ArmadoInicial.b.presupuesto = 5000; ArmadoInicial.b.presupuestoAuto = false"); await H.completarArmado(); await espera(300);
  ok("R8-L-02 con un presupuesto que no alcanza la tarjeta dice 'Te pasás $…' y la barra se marca como pasada", /Te pasás \$[\d.]+/.test(costoTxt()) && !!q("#armadoCosto .armado__barra-costo span.es-pasado"), costoTxt());

  // ---- L-03: Me sirve y Ver la semana ----
  await abrir({}); await H.completarArmado(); await espera(300);
  const antes = JSON.stringify(Object.entries(localStorage).filter(([k]) => k.startsWith("miPlatoFacil_")).sort());
  ok("R8-L-03 'Me sirve' es el único botón lleno (tomate) y 'Ver la semana' va con borde", qa("#bienvenida .button--primary").filter(visible).length === 1 && norm(H.botonPrincipal().textContent) === "Me sirve" && norm(H.botonSecundario().textContent) === "Ver la semana" && parseFloat(css(H.botonSecundario(), "border-top-width")) >= 1);
  function css(el, p) { return H.w().getComputedStyle(el).getPropertyValue(p) }
  await H.toque(H.botonPrincipal(), 400);
  const despuesLista = JSON.stringify(Object.entries(localStorage).filter(([k]) => k.startsWith("miPlatoFacil_")).sort());
  ok("R8-L-03 'Me sirve' guarda todo (la semana, el perfil y la marca de bienvenida) y abre la Lista", ev("stack.at(-1)") === "compras" && !doc().body.classList.contains("armando") && localStorage.getItem("miPlatoFacil_bienvenida_v1") === '{"vista":true}' && !!J("miPlatoFacil_plan") && !!J("miPlatoFacil_perfil_v1") && despuesLista === antes && visible($("compras")), ev("stack.at(-1)"));
  await abrir({}); await H.completarArmado(); await espera(300);
  await H.toque(H.botonSecundario(), 400);
  ok("R8-L-03 'Ver la semana' guarda todo y abre la Semana con las comidas armadas (28)", ev("stack.at(-1)") === "plan" && !doc().body.classList.contains("armando") && DIAS.flatMap(d => SLOTS.filter(s => (plan()[d] || {})[s])).length === 28 && visible($("plan")));
  await abrir({}); await H.completarArmado(); await espera(200); ev("location.reload && 0");
  ok("R8-L-03 si se cierra la app en 'Tu semana está lista' sin tocar nada, la semana ya quedó guardada y al volver no aparece otra vez el armado", await (async () => { await H.abrirEn("2026-11-12", Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith("miPlatoFacil_")))); return H.pantallaArmado() === null && ev("stack.at(-1)") === "home" })());

  // ---- L-04: las ideas salen de la bienvenida; lo guardado se prefiere ----
  await abrir({});
  const textoBienvenida = (() => { return qa("#bienvenida").map(e => e.innerText).join(" ") })();
  const recorrido = []; for (let n = 0; n < 40; n++) { const id = H.pantallaArmado(); if (!id || id === "listo") break; if (id === "armando") { await H.esperarPantalla("listo"); continue } recorrido.push(norm($("bienvenida").innerText)); await H.toque(H.botonPrincipal(), 140) }
  ok("R8-L-04 ninguna pantalla del armado pide 'Elegí de 3 a 5 ideas' (ni muestra ideas para elegir): esa elección está en el selector de siempre", !recorrido.some(t => /Elegí de 3 a 5 ideas|Armar mi semana/.test(t)) && !qa("#bienvenida [data-bienvenida-idea],#bienvenidaIdeas").length);
  await abrir({ ...H.MARCA });
  ev(`(() => { for (const idea of data.menuCatalog.slice(0, 3)) IdeasHoja.guardarIdea(idea) })()`);
  const ids = ev(`MisPlatos.loadSaved().filter(x => !x.deLaSemana).slice(0, 3).map(x => x.id)`);
  ev("ArmadoInicial.abrir()"); await espera(150);
  await H.completarArmado(); await espera(300);
  const enPlan = new Set(DIAS.flatMap(d => SLOTS.map(s => (plan()[d] || {})[s])).filter(Boolean));
  ok("R8-L-04 al rehacer el armado con comidas ya guardadas, Armame las prefiere (como hoy): las comidas que tenías guardadas entran en la semana armada", ids.length >= 3 && ids.every(id => enPlan.has(id)), ids.filter(id => enPlan.has(id)).length + " de " + ids.length);
  } catch (e) { ok("R8-L-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
