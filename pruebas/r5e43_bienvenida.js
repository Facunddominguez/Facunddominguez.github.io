// R5 · Etapa 43 (Bienvenida): ítems O-01 y O-02 de docs/ronda-5-lista.md. Datos inventados; primer uso (sin la marca de bienvenida vista).
// Ronda 8 (Etapa 65, M-01): la bienvenida de tres tarjetas y cuatro pasos se reemplazó por el armado (una pregunta por pantalla). Estas pruebas conservan los dos
// ítems (una presentación breve antes de pedir nada; poder evitar ingredientes, con su aclaración) y las 11 comprobaciones, ahora sobre el armado.
(async () => {
  const H = R8H(), { ok, espera, tocar } = H;
  const ev = x => H.ev(x), doc = () => H.doc();
  const q = s => { const e = doc().querySelector(s); if (!e) throw new Error("no está: " + s); return e };
  const qa = s => [...doc().querySelectorAll(s)];
  const $ = id => doc().getElementById(id);
  const norm = t => String(t || "").replace(/\s+/g, " ").trim();
  const MARCA = "miPlatoFacil_bienvenida_v1", DIETA = "miPlatoFacil_dieta_v1", PREF = "miPlatoFacil_recipePreferences_v1";
  const J = k => JSON.parse(localStorage.getItem(k) || "null");
  const css = (el, p) => H.w().getComputedStyle(el).getPropertyValue(p);

  // ---- O-01: una presentación breve antes de pedir nada ----
  await H.abrir({});
  ok("R5-O-01 al abrir la app por primera vez aparece una pantalla de bienvenida breve (la marca, el lema 'Comé bien, gastá menos', una frase, 'Empezar' y 'Ya la usaba: restaurar una copia'), sin 'Paso N de M'",
    ev("stack.at(-1)") === "bienvenida" && H.pantallaArmado() === "hola" && /mi plato fácil/i.test(norm($("bienvenida").innerText)) && /Comé bien, gastá menos/.test($("armadoPregunta").textContent) && !!q(".armado__ayuda").textContent.trim()
    && norm(H.botonPrincipal().textContent) === "Empezar" && norm(H.botonSecundario().textContent) === "Ya la usaba: restaurar una copia" && !/Paso \d+ de \d+/.test($("bienvenida").innerText));
  ok("R5-O-01 la presentación está hecha en la app: sin imágenes externas y con la marca en letra propia (Fraunces)", !qa("#bienvenida img").length && /Fraunces/.test(css(q(".armado__lema"), "font-family")) && !H.visible(q("#armadoAtras")));
  const antesDeEmpezar = JSON.stringify(Object.keys(localStorage).sort());
  await tocar(H.botonPrincipal(), 250);
  // Si la pantalla que sigue es "Armando tu semana" (no hay preguntas), ahí es donde se escribe todo; con preguntas, Empezar no escribe nada.
  const sigEsArmando = ev("ArmadoInicial.activas()[1]") === "armando";
  await H.esperarPantalla(sigEsArmando ? "listo" : H.pantallaArmado());
  ok("R5-O-01 'Empezar' lleva a la primera pregunta (con '← Atrás' y la barra de avance) sin guardar nada hasta el final", H.pantallaArmado() !== "hola" && H.visible(H.atrasArmado()) && antesDeEmpezar === "[]" && (sigEsArmando || localStorage.length === 0) && /^\d+(\.\d+)?%$/.test(css($("armadoBarra"), "--avance").trim()));
  // Se puede salir sin escribir: restaurar una copia no guarda nada.
  await H.abrir({});
  await tocar(H.botonSecundario(), 300);
  const datos0 = JSON.stringify(Object.keys(localStorage).sort());
  ok("R5-O-01 'Ya la usaba: restaurar una copia' sale de la presentación sin guardar nada (la marca de bienvenida vista no se escribe)", ev("stack.at(-1)") === "backupScreen" && localStorage.getItem(MARCA) === null && datos0 === "[]", datos0);
  // Lo elegido no se pierde al volver: antes se pasaban las tarjetas con el dedo; ahora se vuelve con "← Atrás" y lo marcado sigue ahí.
  await H.abrir({});
  await tocar(H.botonPrincipal(), 200);
  ev('ArmadoInicial.b.estilo = "casera"');
  await H.avanzarHasta("listo"); await tocar(H.atrasArmado(), 250); await tocar(H.atrasArmado(), 200);
  ok("R5-O-01 volver con '← Atrás' conserva lo elegido y no escribe nada hasta el final", ev("ArmadoInicial.b.estilo") === "casera" && localStorage.length === 0 && !ev("ArmadoInicial.previo"), H.pantallaArmado());
  // A 320 y 390 px entra sin desbordes y los botones miden 44 px o más.
  const medidas = [];
  for (const ancho of [320, 390]) {
    await H.abrir({}, { ancho }); const raiz = $("bienvenida"), caja = raiz.getBoundingClientRect();
    const botones = qa("#bienvenida button").filter(H.visible);
    medidas.push({ ancho, desborda: raiz.scrollWidth > raiz.clientWidth + 1, fuera: botones.some(b => { const r = b.getBoundingClientRect(); return r.left < caja.left - 1 || r.right > caja.right + 1 }), bajos: botones.filter(b => b.getBoundingClientRect().height < 44 - 0.5).length, marca: q(".armado__marca").getBoundingClientRect().width });
  }
  ok("R5-O-01 la presentación entra a 320 y 390 px sin desbordes, con botones de 44 px o más y la marca a la vista", medidas.every(m => !m.desborda && !m.fuera && m.bajos === 0 && m.marca > 60), JSON.stringify(medidas));
  // En tema oscuro los textos se leen (fondo oscuro, texto claro).
  await H.abrir({ miPlatoFacil_theme: "dark" }); await espera(150);
  const lum = c => { const n = (c.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number); return (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) / 255 };
  const fondo = lum(css(doc().body, "background-color")), texto = lum(css(q(".armado__lema"), "color")), boton = lum(css(H.botonPrincipal(), "background-color"));
  ok("R5-O-01 en tema oscuro el fondo es oscuro, el lema se lee (claro) y el botón principal sigue a la vista", fondo < 0.35 && texto > 0.6 && boton > 0.2 && H.visible(H.botonPrincipal()), [fondo, texto, boton].map(x => x.toFixed(2)).join(" / "));

  // ---- O-02: ingredientes a evitar (con la dieta) ----
  // Las pantallas de "Cómo comés", "Alergias" y "¿Algo que no te guste?" se prueban en r8e68; acá se comprueba lo que queda guardado.
  await H.abrir({});
  const chips = ev("dietaTabla().map(f => f.nombre)");
  ok("R5-O-02 la app sigue ofreciendo los seis filtros de la dieta (Sin carne roja, Sin cerdo, Sin pescado, Vegetariano, Sin lácteos, Sin huevo) y el armado guarda los que se eligen y 'Otros' sin pisar nada hasta el final",
    JSON.stringify(chips) === JSON.stringify(["Sin carne roja", "Sin cerdo", "Sin pescado", "Vegetariano", "Sin lácteos", "Sin huevo"]) && localStorage.getItem(DIETA) === null && localStorage.getItem(PREF) === null);
  ev('Object.assign(ArmadoInicial.b, { dieta: ["vegetariano"], evitar: ["cebolla", "aceituna"] }); ArmadoInicial.confirmadas.add("dieta"); ArmadoInicial.confirmadas.add("evitar")');
  await H.avanzarHasta("listo");
  ok("R5-O-02 elegir 'Vegetariano' y evitar 'cebolla' y 'aceituna' queda en la dieta (miPlatoFacil_dieta_v1) y en 'Otros' de Preferencias, con su formato de siempre",
    JSON.stringify(J(DIETA)) === '{"filtros":["vegetariano"]}' && J(PREF).words === "cebolla, aceituna" && J(PREF).enabled === true && ev("validDieta(JSON.parse(localStorage.getItem('miPlatoFacil_dieta_v1')))") && $("recipeAvoidWords").value === "cebolla, aceituna" && ev("dietaFiltros().join()") === "vegetariano", JSON.stringify({ dieta: J(DIETA), pref: J(PREF) }));
  const ideas = ev("Bienvenida.ideasParaArrancar().map(i => i.text)");
  ok("R5-O-02 las ideas para arrancar cumplen lo elegido (nada con carne, pollo o pescado, ni con cebolla o aceituna)", ideas.length >= 3 && ideas.every(t => !/\b(carne|pollo|pescado|merluza|at[uú]n|salm[oó]n|cebolla|aceituna)/i.test(t)) && ev(`${JSON.stringify(ideas)}.every(t => dietaPermite(textoDeIdea(IdeasHoja.ideaPorTexto(t))))`), ideas.join(" | "));
  // Lo que se toca pero no se confirma ("Saltar por ahora") no se guarda, y confirmar sin cargar nada deja todo como estaba.
  await H.abrir({});
  ev('Object.assign(ArmadoInicial.b, { dieta: ["sin_cerdo"], evitar: ["pimiento"] })');
  await H.avanzarHasta("listo");
  const sinGuardar = localStorage.getItem(DIETA) === null && localStorage.getItem(PREF) === null;
  await H.abrir({});
  ev('ArmadoInicial.confirmadas.add("dieta"); ArmadoInicial.confirmadas.add("alergias"); ArmadoInicial.confirmadas.add("evitar")');
  await H.avanzarHasta("listo");
  ok("R5-O-02 lo que se toca y no se confirma no se guarda, y confirmar 'Como de todo' sin evitar nada no escribe la dieta ni 'Otros'", sinGuardar && localStorage.getItem(DIETA) === null && localStorage.getItem(PREF) === null && H.pantallaArmado() === "listo");
  return H.terminar();
})()
