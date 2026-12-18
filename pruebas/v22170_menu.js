// v22.17.0 · El botón ☰ de arriba a la derecha abría Más, pero tocarlo de nuevo no lo cerraba (volvía al inicio de Más). Ahora abre y cierra:
// con Más abierto (en su inicio o en una de sus pantallas) vuelve a la pestaña donde estabas, como la dejaste, y mientras está abierto
// muestra una cruz y dice "Cerrar Más". Respaldo de ejemplo; miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc();
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const activa = () => doc().querySelector(".screen.is-active").id;
  const pestana = () => { const b = doc().querySelector('#sectionNav [aria-current="page"]'); return b ? b.dataset.sectionTab : (doc().getElementById("masBoton").getAttribute("aria-current") === "page" ? "mas" : null) };
  const boton = () => doc().getElementById("masBoton");
  const icono = () => (boton().querySelector("use") || { getAttribute() { return "" } }).getAttribute("href");
  const tocar = async () => { boton().click(); await espera(350) };
  try {
    await H.abrirTema("claro", JSON.parse(JSON.stringify(R0)).data); ev('openTab("hoy")'); await espera(400);
    ok("V22170-menu cerrado, el botón muestra las tres rayitas y dice 'Más'", icono() === "#i-menu" && boton().getAttribute("aria-label") === "Más" && boton().title === "Más");
    await tocar();
    ok("V22170-menu tocarlo abre Más, y el botón pasa a una cruz que dice 'Cerrar Más'", pestana() === "mas" && doc().getElementById("home").dataset.homeTab === "mas" && icono() === "#i-cerrar" && boton().getAttribute("aria-label") === "Cerrar Más");
    await tocar();
    ok("V22170-menu tocarlo otra vez lo cierra y vuelve a Hoy, con las tres rayitas", pestana() === "hoy" && doc().getElementById("home").dataset.homeTab === "hoy" && icono() === "#i-menu" && boton().getAttribute("aria-label") === "Más", pestana() + " · " + icono());
    // Desde la Lista: vuelve a la Lista.
    ev('openTab("compras")'); await espera(300);
    const antes = activa();
    await tocar(); await tocar();
    ok("V22170-menu abierto desde la Lista, cerrarlo vuelve a la Lista y a la misma pantalla", pestana() === "compras" && activa() === antes, pestana() + " · " + activa());
    // Desde una pantalla de Más (Preferencias): cierra Más entero y vuelve a la pestaña de antes.
    ev('openTab("semana")'); await espera(300);
    await tocar(); ev('go("preferencias")'); await espera(250);
    ok("V22170-menu dentro de una pantalla de Más (Preferencias) el botón sigue siendo la cruz", activa() === "preferencias" && icono() === "#i-cerrar", activa());
    await tocar();
    ok("V22170-menu tocarla ahí cierra Más y vuelve a Semana", pestana() === "semana" && activa() === "plan", pestana() + " · " + activa());
    await tocar();
    ok("V22170-menu cerrado desde Preferencias, Más se vuelve a abrir en su inicio (no en Preferencias)", activa() === "home" && doc().getElementById("home").dataset.homeTab === "mas", activa());
    await tocar();
    // Si Más se abrió desde el código (openTab("mas")), también vuelve a donde estabas.
    ev('openTab("miscomidas")'); await espera(300); ev('openTab("mas")'); await espera(300);
    await tocar();
    ok("V22170-menu abierto con openTab('mas') desde Recetas, el botón vuelve a Recetas", pestana() === "miscomidas", String(pestana()));
    ok("V22170-menu el botón mide 44 px o más", boton().getBoundingClientRect().height >= 44 && boton().getBoundingClientRect().width >= 44);
  } catch (e) { ok("V22170 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
