// R8 · Etapa 65 (Marco del armado): ítems M-01 a M-06 de docs/ronda-8-lista.md. Datos inventados; primer uso salvo donde se dice. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera, tocar } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, css = (el, p) => H.w().getComputedStyle(el).getPropertyValue(p);
  const J = k => JSON.parse(localStorage.getItem(k) || "null");
  const PERFIL = "miPlatoFacil_perfil_v1", MARCA = "miPlatoFacil_bienvenida_v1";
  const textoVisible = () => norm($("bienvenida").innerText);

  // ---- M-01: una pregunta por pantalla, con barra de progreso, Atrás, botón fijo y "Saltar por ahora" en las opcionales ----
  await H.abrir({});
  const primera = H.pantallaArmado(), orden = H.ordenArmado();
  ok("R8-M-01 al abrir la app por primera vez aparece el armado (no la bienvenida de tres tarjetas ni los pasos): la pantalla es 'hola', hay una barra de progreso y no dice 'Paso N de M' ni 'N de 3'",
    primera === "hola" && ev("stack.at(-1)") === "bienvenida" && !!q("#armadoBarra[role=progressbar]") && !/Paso \d+ de \d+|\d de 3/.test(textoVisible()) && !qa("#bienvenida [data-bienvenida-tarjeta],#bienvenida [data-bienvenida-paso]").length && orden[0] === "hola" && orden.at(-1) === "listo", primera + " · " + orden.join());
  ok("R8-M-01 la primera pantalla no tiene '← Atrás'", !visible(H.atrasArmado()) && H.atrasArmado().hidden);
  function visible(e) { return H.visible(e) }
  // Recorre todas las pantallas con toques y mide cada una.
  const hallazgos = [];
  let i = 0, vistas = [];
  for (let n = 0; n < 40; n++) {
    const id = H.pantallaArmado(); if (!id) break;
    if (id === "listo") break;
    if (id === "armando") { await H.esperarPantalla("listo"); continue }
    vistas.push(id);
    const barra = $("armadoBarra"), pie = $("armadoPie"), sig = H.botonPrincipal(), pr = sig.getBoundingClientRect(), vw = doc().documentElement.clientWidth;
    const pregunta = $("armadoPregunta");
    if (!/^(\d+(\.\d+)?)%$/.test(css(barra, "--avance").trim())) hallazgos.push(id + ": sin barra de avance");
    if (id !== "hola" && !visible(H.atrasArmado())) hallazgos.push(id + ": sin Atrás");
    if (id !== "hola" && pregunta && (css(pregunta, "font-size") !== "28px" || !/Fraunces/.test(css(pregunta, "font-family")))) hallazgos.push(id + ": la pregunta no es Fraunces de 28 px");
    if (css(pie, "position") !== "fixed" || Math.abs(pie.getBoundingClientRect().bottom - doc().documentElement.clientHeight) > 1) hallazgos.push(id + ": el botón de abajo no está fijo");
    if (!(pr.width >= vw * 0.85) || pr.height < 48) hallazgos.push(id + ": el botón principal no es ancho (" + Math.round(pr.width) + "x" + Math.round(pr.height) + ")");
    const sec = H.botonSecundario(), opcional = ev(`!!ArmadoInicial.mapa[${JSON.stringify(id)}].opcional`);
    const principalSalta = ev(`!!ArmadoInicial.mapa[${JSON.stringify(id)}].conPrincipalQueSalta`);
    if (opcional && !(principalSalta ? norm(sig.textContent) === "Saltar por ahora" : visible(sec) && norm(sec.textContent) === "Saltar por ahora")) hallazgos.push(id + ": opcional sin 'Saltar por ahora'");
    if (!opcional && id !== "hola" && visible(sec) && /Saltar/.test(sec.textContent)) hallazgos.push(id + ": obligatoria con 'Saltar'");
    const chicos = qa("#armadoCuerpo .armado__zona button").filter(visible).filter(b => b.getBoundingClientRect().height < 47.5);
    if (chicos.length) hallazgos.push(id + ": opciones de menos de 48 px (" + chicos.length + ")");
    await H.toque(sig, 160);
  }
  ok("R8-M-01 cada pantalla del armado trae la barra de avance, '← Atrás' (salvo la primera), la pregunta en Fraunces de 28 px, las opciones de 48 px o más, el botón principal ancho y fijo abajo y 'Saltar por ahora' solo en las opcionales",
    vistas.length >= 1 && hallazgos.length === 0, hallazgos.join(" | ") + " · vistas: " + vistas.join());
  await H.esperarPantalla("listo");
  ok("R8-M-01 el armado termina en 'Tu semana está lista' (con '← Atrás') y el botón principal dice 'Me sirve'", H.pantallaArmado() === "listo" && /Tu semana está lista/.test(textoVisible()) && visible(H.atrasArmado()) && norm(H.botonPrincipal().textContent) === "Me sirve" && /Ver la semana/.test(textoVisible()), textoVisible().slice(0, 120));

  // ---- M-02: nada se guarda hasta el final; atrás conserva lo elegido ----
  await H.abrir({});
  const orden2 = H.ordenArmado(), ant = orden2.indexOf("armando") - 1;
  const antes = JSON.stringify(Object.entries(localStorage).sort());
  await H.avanzarHasta(orden2[ant]);
  const aMitad = JSON.stringify(Object.entries(localStorage).sort());
  ok("R8-M-02 recorrer el armado hasta la última pregunta (antes de 'Armando tu semana') no escribe ninguna clave: todo localStorage queda igual", H.pantallaArmado() === orden2[ant] && aMitad === antes && antes === "[]", H.claves().join());
  // Salir a la mitad: se vuelve a abrir la app sin tocar el almacenamiento y el armado arranca de nuevo, sin nada guardado.
  await H.abrir({});
  ok("R8-M-02 salir a la mitad (cerrar y volver a abrir la app) no deja nada guardado y el armado vuelve a empezar", H.pantallaArmado() === "hola" && H.claves().length === 0);
  await H.completarArmado();
  const clavesFinal = H.claves();
  ok("R8-M-02 al terminar se escribe todo junto: aparecen la clave del perfil y la marca de bienvenida vista, y la semana queda armada", clavesFinal.includes(PERFIL) && clavesFinal.includes(MARCA) && clavesFinal.includes("miPlatoFacil_plan") && H.pantallaArmado() === "listo", clavesFinal.join());
  await H.toque(H.atrasArmado(), 250);
  const volvio = H.claves();
  ok("R8-M-02 '← Atrás' desde 'Tu semana está lista' devuelve el almacenamiento a como estaba antes de armar (no queda nada escrito) y conserva lo elegido",
    H.pantallaArmado() === orden2[ant] && volvio.length === 0 && ev("ArmadoInicial.b.estilo") === "equilibrada" && ev("ArmadoInicial.confirmadas.size") >= 1, volvio.join() + " · " + H.pantallaArmado());
  await H.completarArmado();
  ok("R8-M-02 volver a avanzar escribe de nuevo todo junto", H.claves().includes(PERFIL) && H.claves().includes("miPlatoFacil_plan"));

  // ---- M-03: primera pantalla ----
  await H.abrir({ miPlatoFacil_theme: "light" });
  const t = textoVisible(), sec = H.botonSecundario(), prin = H.botonPrincipal();
  ok("R8-M-03 la primera pantalla muestra la marca, el lema 'Comé bien, gastá menos', 'Empezar' como botón principal lleno en tomate y 'Ya la usaba: restaurar una copia' como texto sin relleno",
    /mi plato fácil/i.test(t) && /Comé bien, gastá menos/.test(t) && norm(prin.textContent) === "Empezar" && css(prin, "background-color") === H.rgb(R7PALETA.claro.accion) && norm(sec.textContent) === "Ya la usaba: restaurar una copia" && css(sec, "background-color") === "rgba(0, 0, 0, 0)",
    t.slice(0, 160) + " · " + css(prin, "background-color"));
  await H.toque(sec, 300);
  ok("R8-M-03 'Ya la usaba: restaurar una copia' sale del armado y abre la restauración de Mis datos, sin escribir nada",
    ev("stack.at(-1)") === "backupScreen" && !doc().body.classList.contains("armando") && visible($("backupRestore")) && H.claves().filter(k => k !== "miPlatoFacil_theme").length === 0, ev("stack.at(-1)"));

  // ---- M-04: nada obligatorio pide escribir ----
  await H.abrir({});
  const escribibles = [];
  for (let n = 0; n < 40; n++) {
    const id = H.pantallaArmado(); if (!id || id === "listo") break;
    if (id === "armando") { await H.esperarPantalla("listo"); continue }
    const campos = qa("#bienvenida input:not([type=hidden]):not([type=range]):not([type=checkbox]):not([type=radio]),#bienvenida textarea").filter(visible);
    const obligatoria = ev(`!ArmadoInicial.mapa[${JSON.stringify(id)}].opcional`);
    if (campos.length && !/^(evitar|gastar)$/.test(id)) escribibles.push(id + ": " + campos.map(c => c.id).join());
    const puede = !H.botonPrincipal().disabled;
    if (!puede) escribibles.push(id + ": no se puede avanzar sin escribir");
    await H.toque(H.botonPrincipal(), 160);
  }
  ok("R8-M-04 con las respuestas que vienen marcadas se llega al final sin escribir nada: ninguna pantalla obligatoria tiene campos de texto y solo 'no me gusta' y el monto del presupuesto admiten escribir", H.pantallaArmado() === "listo" && escribibles.length === 0, escribibles.join(" | "));

  // ---- M-05: la clave del perfil ----
  const v = o => ev(`Perfil.validPerfil(${JSON.stringify(o)})`);
  const base = { v: 1, comidas: ["desayuno", "almuerzo", "merienda", "cena"], dias: ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"], dobles: false, equipos: ["hornallas", "horno", "microondas"], estilo: "equilibrada", cadena: null };
  await H.abrir({ ...H.MARCA });
  ok("R8-M-05 miPlatoFacil_perfil_v1 se valida: acepta el formato de la lista y rechaza versión distinta, comidas o días vacíos o desconocidos, equipos inventados, estilo desconocido, claves de más y tipos equivocados",
    v(base) && v({ ...base, cadena: "coto" }) && v({ ...base, estilo: "casera", dobles: true, equipos: [] }) && v({ v: 1 })
    && !v({ ...base, v: 2 }) && !v({ ...base, comidas: [] }) && !v({ ...base, dias: ["lunes", "feriado"] }) && !v({ ...base, equipos: ["horno", "horno"] }) && !v({ ...base, equipos: ["plancha"] }) && !v({ ...base, estilo: "keto" })
    && !v({ ...base, extra: 1 }) && !v({ ...base, dobles: "si" }) && !v({ ...base, cadena: 4 }) && !v([]) && !v(null));
  localStorage.setItem(PERFIL, "esto no es json");
  const sinPerfil = ev("JSON.stringify([Perfil.leer(), Perfil.planifica('lunes','cena'), Perfil.equipos(), Perfil.estilo()])");
  ok("R8-M-05 un perfil roto se ignora al leer: vale como si no existiera (las 4 comidas, los 7 días, todos los equipos y estilo equilibrada)", sinPerfil === JSON.stringify([null, true, ["hornallas", "horno", "microondas", "freidora"], "equilibrada"]), sinPerfil);
  const R = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const w = await H.abrir({}); 
  let errBueno = null, errMalo = null;
  try { ev("Respaldo.validateCompleteBackup(" + JSON.stringify({ ...R, data: { ...R.data, [PERFIL]: JSON.stringify(base) } }) + ")") } catch (e) { errBueno = e.message }
  try { ev("Respaldo.validateCompleteBackup(" + JSON.stringify({ ...R, data: { ...R.data, [PERFIL]: JSON.stringify({ ...base, estilo: "keto" }) } }) + ")") } catch (e) { errMalo = e.message }
  let errViejo = null; try { ev("Respaldo.validateCompleteBackup(" + JSON.stringify(R) + ")") } catch (e) { errViejo = e.message }
  ok("R8-M-05 el perfil es opcional en el respaldo: un respaldo con perfil válido se acepta, uno con perfil inválido se rechaza y el respaldo viejo (v14.9.94, sin perfil) se acepta igual",
    errBueno === null && !!errMalo && /perfil/i.test(errMalo) && errViejo === null && ev("COMPLETE_BACKUP_KEYS.includes('miPlatoFacil_perfil_v1') && COMPLETE_BACKUP_OPTIONAL_KEYS.includes('miPlatoFacil_perfil_v1')"), [errBueno, errMalo, errViejo].join(" | "));
  // Se exporta y se restaura.
  await H.abrir({ ...H.MARCA, [PERFIL]: JSON.stringify({ ...base, estilo: "con-gustos", cadena: "coto" }) });
  const copia = JSON.parse(ev("JSON.stringify(completeBackupSnapshot(localStorage))"));
  localStorage.clear(); ev("Respaldo.restoreCompleteBackup(" + JSON.stringify(copia) + ", localStorage)");
  ok("R8-M-05 el perfil se exporta en la copia y se restaura igual", copia.data[PERFIL] === JSON.stringify({ ...base, estilo: "con-gustos", cadena: "coto" }) && J(PERFIL).estilo === "con-gustos" && J(PERFIL).cadena === "coto");
  // Sin perfil la app hace lo de hoy: misma lista y mismos costos con el respaldo de ejemplo (cifras de la v21.7.1, precios congelados, jueves 26/11/2026).
  const numeros = async datos => { await H.abrirEn("2026-11-26", datos); const r = JSON.parse(ev("JSON.stringify((() => { const c = costoSemanaPlan(); return { total: Math.round(c.total), productos: c.productos.length, items: shoppingDisplayItems('semana').map(x => x.name).sort(), estimados: c.estimados } })())")); return r };
  const sin = await numeros(R.data);
  const con = await numeros({ ...R.data, [PERFIL]: JSON.stringify(base) });
  ok("R8-M-05 sin perfil, con el respaldo de ejemplo la semana cuesta lo mismo que en la v21.7.1 ($119.263, 33 productos, 2 precios estimados)", sin.total === 119263 && sin.productos === 33 && sin.items.length === 33 && sin.estimados === 2, JSON.stringify({ total: sin.total, productos: sin.productos, estimados: sin.estimados }));
  ok("R8-M-05 con el perfil de siempre (4 comidas, 7 días, 3 equipos, equilibrada) la lista y los costos son los mismos que sin perfil", JSON.stringify(sin) === JSON.stringify(con));

  // ---- M-06: los usuarios que ya usan la app no ven el armado; la explicación del plato está en Cómo funciona ----
  await H.abrir({ ...R.data });
  ok("R8-M-06 un usuario con datos (el respaldo de ejemplo) abre la app sin el armado: se ve Hoy", H.pantallaArmado() === null && ev("stack.at(-1)") === "home" && !doc().body.classList.contains("armando"));
  await H.abrir({ ...H.MARCA });
  ok("R8-M-06 con la marca de bienvenida vista (sin comidas) tampoco aparece el armado", H.pantallaArmado() === null && ev("stack.at(-1)") === "home");
  ev('openTab("mas")'); await espera(200); ev('go("comoFunciona")'); await espera(300);
  const cf = $("comoFunciona"), svg = cf.querySelector("svg.bienvenida__plato");
  ok("R8-M-06 Más → Cómo funciona tiene la explicación del plato: 'Comé equilibrado sin pensar tanto', el dibujo (con su título) y 'Medio plato de verduras, un cuarto de almidones y un cuarto de proteínas'",
    visible(cf) && /Comé equilibrado sin pensar tanto/.test(cf.textContent) && !!svg && !!svg.querySelector("title") && /Medio plato de verduras, un cuarto de almidones y un cuarto de proteínas/.test(cf.textContent) && visible(svg) && svg.getBoundingClientRect().width > 100);
  const rehacer = [...cf.querySelectorAll("button")].find(b => /Rehacer el armado/.test(b.textContent));
  await H.toque(rehacer, 300);
  ok("R8-M-06 'Rehacer el armado' (en Cómo funciona) abre el armado desde la primera pantalla", H.pantallaArmado() === "hola" && ev("ArmadoInicial.abierto"));
  return H.terminar();
})()
