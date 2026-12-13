// R7 · Etapa 57 (Navegación): ítems N-01 a N-04 de docs/ronda-7-lista.md. Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc();
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const activa = () => doc().querySelector(".screen.is-active").id;
  const tabs = () => [...doc().querySelectorAll("#sectionNav button")];
  const datosApp = () => JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith("miPlatoFacil_")).sort().map(k => [k, localStorage.getItem(k)]));

  await H.abrirTema("claro", normal()); ev('openTab("hoy")'); await espera(400);
  // ---- N-01 ----
  ok("R7-N-01 la barra tiene 4 pestañas en este orden: Hoy, Semana, Lista y Recetas", tabs().map(b => b.textContent.trim()).join(",") === "Hoy,Semana,Lista,Recetas", tabs().map(b => b.textContent.trim()).join(","));
  ok("R7-N-01 cada pestaña lleva un ícono de trazo SVG de 1,8 px y su texto", tabs().every(b => { const s = b.querySelector("svg.ico"); return s && H.css(s, "stroke-width") === "1.8px" && H.css(s, "fill") === "none" }), "");
  const act = tabs().find(b => b.getAttribute("aria-current") === "page"), otras = tabs().filter(b => b !== act);
  ok("R7-N-01 la pestaña activa va en tomate (texto e ícono) y las otras en el gris secundario", !!act && act.textContent.trim() === "Hoy" && H.css(act, "color") === H.rgb("#B03A22") && otras.every(b => H.css(b, "color") === H.rgb(P.claro.secundario)) && H.css(act.querySelector("svg"), "stroke") === H.rgb("#B03A22"), act && H.css(act, "color"));
  const recorrido = [];
  for (const [t, esperada] of [["Lista", "compras"], ["Recetas", "misplatos"], ["Semana", "plan"], ["Hoy", "home"]]) { tabs().find(b => b.textContent.trim() === t).click(); await espera(300); recorrido.push(t + "→" + activa()); if (esperada !== activa()) recorrido.push("¡") }
  ok("R7-N-01 cada pestaña abre su pantalla (Lista abre la lista de compras y Recetas, las comidas) y queda marcada", !recorrido.includes("¡") && doc().querySelectorAll('#sectionNav [aria-current="page"]').length === 1, recorrido.join(" "));
  ok("R7-N-01 la barra es una barra superficie con una línea fina arriba y las pestañas miden 44 px o más", H.css(doc().getElementById("sectionNav"), "background-color") === H.rgb(P.claro.superficie) && parseFloat(H.css(doc().getElementById("sectionNav"), "border-top-width")) >= 1 && tabs().every(b => b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().width >= 44), "");

  // ---- N-02 ----
  const w = H.w().innerWidth, fallas = [];
  for (const [t, pantalla] of [["Hoy", "home"], ["Semana", "plan"], ["Lista", "compras"], ["Recetas", "misplatos"]]) {
    tabs().find(b => b.textContent.trim() === t).click(); await espera(300);
    const m = doc().getElementById("masBoton"), r = m && m.getBoundingClientRect();
    if (!m || !H.visible(m) || r.right < w - 40 || r.top > 40 || Math.round(r.width) !== 44 || Math.round(r.height) !== 44 || H.css(m, "border-top-left-radius") !== "22px" && parseFloat(H.css(m, "border-top-left-radius")) < 22 || m.getAttribute("aria-label") !== "Más") fallas.push(t + " " + (r ? Math.round(r.right) + "," + Math.round(r.top) + " " + r.width + "×" + r.height : "sin botón"));
  }
  ok("R7-N-02 Más es un botón redondo de 44 px arriba a la derecha, con aria-label 'Más', en las 4 pestañas", fallas.length === 0, fallas.join(" | "));
  doc().getElementById("masBoton").click(); await espera(400);
  const titulo = doc().querySelector("#home .screen__title"), entradas = [...doc().querySelectorAll("#sectionSettings .tool-button")].filter(H.visible).map(b => b.querySelector(".tool-button__label").textContent.trim());
  ok("R7-N-02 el botón abre la misma pantalla Más (Mi rutina, Registro, Mi perfil, Preferencias, Mis datos, Asistente de IA, Tema, Fuentes de datos y Cómo funciona), con el estilo nuevo", activa() === "home" && doc().getElementById("home").dataset.homeTab === "mas" && /^Más$/.test(titulo.textContent.trim()) && /Fraunces/.test(H.css(titulo, "font-family")) && entradas.length === 9 && entradas[0] === "Mi rutina" && entradas[1] === "Registro" && entradas.includes("Mi perfil"), entradas.join(","));
  ok("R7-N-02 en la pantalla Más el botón queda marcado y ninguna pestaña de la barra lo está", doc().getElementById("masBoton").getAttribute("aria-current") === "page" && doc().querySelectorAll('#sectionNav [aria-current="page"]').length === 0, "");
  tabs()[0].click(); await espera(300);
  ok("R7-N-02 al volver a una pestaña, Más deja de estar marcado", !doc().getElementById("masBoton").hasAttribute("aria-current"), "");

  // ---- N-03 ----
  const marca = doc().querySelector(".brand__title"), mr = marca.getBoundingClientRect(), fa = marca.querySelector(".wordmark-facil");
  ok("R7-N-03 arriba a la izquierda va la marca chica 'mi plato fácil'", /^mi plato fácil$/.test(marca.textContent.trim().replace(/\s+/g, " ")) && mr.left < 30 && mr.top < 40 && parseFloat(H.css(marca, "font-size")) <= 22, Math.round(mr.left) + "," + Math.round(mr.top) + " " + H.css(marca, "font-size"));
  ok("R7-N-03 'fácil' va en cursiva y en tomate", H.css(fa, "font-style") === "italic" && H.css(fa, "color") === H.rgb("#B03A22"), H.css(fa, "font-style") + " " + H.css(fa, "color"));
  const enLasCuatro = [];
  for (const t of ["Semana", "Lista", "Recetas"]) { tabs().find(b => b.textContent.trim() === t).click(); await espera(250); const r = doc().querySelector(".brand__title").getBoundingClientRect(); enLasCuatro.push(r.left < 30 && r.width > 40) }
  ok("R7-N-03 la marca está en las 4 pestañas", enLasCuatro.every(Boolean), enLasCuatro.join());

  // ---- N-04 ----
  await H.abrirTema("claro", normal()); const antes = datosApp();
  const dest = [];
  for (const [c, esperada, tab] of [['openTab("compras")', "compras", "Lista"], ['openTab("miscomidas")', "misplatos", "Recetas"], ['openTab("mas")', "home", null], ['openTab("semana")', "plan", "Semana"], ['openTab("hoy")', "home", "Hoy"]]) {
    ev(c); await espera(300);
    const act = tabs().find(b => b.getAttribute("aria-current") === "page");
    if (activa() !== esperada || (tab && (!act || act.textContent.trim() !== tab)) || (!tab && doc().getElementById("home").dataset.homeTab !== "mas" && c.includes("mas"))) dest.push(c + " → " + activa() + " " + (act ? act.textContent.trim() : "sin pestaña"));
  }
  ok("R7-N-04 las rutas viejas siguen andando: openTab('compras') abre la Lista, openTab('miscomidas') las Recetas y openTab('mas') la pantalla Más", dest.length === 0, dest.join(" | "));
  ev('openTab("compras"); go("ingredientes")'); await espera(250); const enDespensa = activa();
  ev('openTab("mas"); abrirRegistro()'); await espera(250); const enRegistro = activa();
  ev('openTab("miscomidas"); go("ideas")'); await espera(250); const enIdeas = activa();
  ev('openTab("mas"); go("backupScreen")'); await espera(250);
  ok("R7-N-04 los enlaces internos llevan a su lugar (Despensa, Registro, Ideas y Mis datos) con las rutas de siempre", enDespensa === "ingredientes" && enRegistro === "registro" && enIdeas === "ideas" && activa() === "backupScreen", [enDespensa, enRegistro, enIdeas, activa()].join());
  ok("R7-N-04 moverse por las pestañas y por Más no escribe ni cambia ningún dato guardado", datosApp() === antes, "");
  return H.terminar();
})()
