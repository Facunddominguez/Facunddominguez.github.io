// v22.17.2 · La Lista con la semana que viene sin armar: la barra "Esta semana | La próxima | Las dos" queda a la vista mientras haya algo armado en
// alguna de las dos semanas (antes desaparecía con la lista vacía y no se podía volver), y el botón de la lista vacía arma la semana que se está
// mirando: en "La próxima" lleva a la semana que viene y la arma ahí (antes llevaba a la Semana actual, sin armar nada).
(async () => {
  const H = R7H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const ops = () => qa("#comprasPeriodoGrupo [data-compras-periodo]");
  const marcado = () => ops().filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.dataset.comprasPeriodo).join();
  const barra = () => ops().length === 3 && ops().every(b => visible(b) && b.getBoundingClientRect().height >= 43.5);
  const vacia = () => doc().querySelector("#comprasList .empty-state"), boton = () => vacia() && vacia().querySelector("button");
  const hayFilas = () => qa("#comprasList .shop-item").length > 0;
  const tocar = async per => { ops().find(b => b.dataset.comprasPeriodo === per).click(); await espera(400) };
  const lista = async () => { ev('openTab("compras")'); await espera(400) };
  const comidas = cual => ev(`(()=>{const p=Semana.planDeLaSemana("${cual}");let n=0;for(const [d] of DAYS)for(const [s] of SLOTS)if(p[d]&&p[d][s])n++;return n})()`);
  const planEsta = () => ev('localStorage.getItem("miPlatoFacil_plan")');
  // armar: "esta", "proxima" o "" (ninguna). El plan del respaldo de ejemplo se saca para que cada caso tenga solo lo que dice.
  const abrir = async (fecha, armar, extra) => {
    const datos = JSON.parse(JSON.stringify(R0)).data;
    delete datos.miPlatoFacil_plan;
    await H.abrirTema("claro", { ...datos, ...(extra || {}) }, { fecha: [fecha, "12:00:00"] }); H.sinAnimar();
    if (armar) {
      ev('openTab("semana")'); await espera(250); ev(`Semana.verSemana(${armar === "proxima" ? 1 : 0})`); await espera(200);
      ev('ArmameSemana.correr("todo")'); await espera(800); ev("Semana.verSemana(0)"); await espera(200)
    }
    await lista()
  };
  try {
    // ---- 1. La barra no desaparece ----
    await abrir("2026-12-18", "esta");
    ok("V22172-lista un viernes con solo esta semana armada, la Lista abre en 'Esta semana' con la barra de 3", comidas("esta") > 0 && comidas("proxima") === 0 && marcado() === "esta" && barra() && hayFilas(), marcado() + " · " + comidas("esta") + "/" + comidas("proxima"));
    await tocar("proxima");
    ok("V22172-lista al tocar 'La próxima' sin armar, la barra de 3 sigue a la vista, con 'La próxima' marcada y sus fechas", barra() && marcado() === "proxima" && visible($("comprasRango")) && norm($("comprasRango").textContent) === "Del lun 21/12 al dom 27/12.", marcado() + " · barra " + barra());
    ok("V22172-lista la lista vacía dice que es la semana que viene la que falta armar y tiene una sola acción llena", visible(vacia()) && norm(vacia().querySelector(".empty-state__title").textContent) === "La semana que viene está sin armar" && norm(boton().textContent) === "Armame la semana que viene" && qa("#compras .button--primary").filter(visible).length === 1, vacia() && norm(vacia().textContent));
    if (barra()) await tocar("esta");
    ok("V22172-lista con un toque en 'Esta semana' se vuelve a la lista de antes", marcado() === "esta" && barra() && hayFilas() && !vacia(), marcado());
    ev('Compras.elegirPeriodo("dos")'); await espera(300);
    ok("V22172-lista 'Las dos' con una sola semana armada muestra la lista y la barra", marcado() === "dos" && barra() && hayFilas(), marcado());

    // ---- 2. El botón arma la semana que viene ----
    ev('Compras.elegirPeriodo("proxima")'); await espera(300);
    const antes = planEsta();
    boton().click(); await espera(1000);
    ok("V22172-lista el botón de 'La próxima' vacía lleva a la Semana que viene (no a la actual)", ev("stack.at(-1)") === "plan" && ev("activeTab") === "semana" && ev("Semana.viendoProxima()") === true, ev("stack.at(-1)") + " · " + ev("semanaVista"));
    ok("V22172-lista y la arma ahí: la semana que viene queda con comidas y esta semana no cambia", comidas("proxima") > 20 && planEsta() === antes, comidas("proxima") + " comidas");
    ok("V22172-lista el aviso de la semana armada se ve, con Deshacer", visible($("planAviso")) && /^Listo: \d+ comidas armadas/.test(norm($("planAviso").textContent)) && !!doc().querySelector("#planAviso [data-plan-deshacer]"), norm($("planAviso").textContent).slice(0, 80));
    await lista();
    ok("V22172-lista al volver a la Lista, 'La próxima' ya tiene los productos", marcado() === "proxima" && barra() && hayFilas() && !vacia(), marcado());
    ev('openTab("semana")'); await espera(300);
    const desh = doc().querySelector("#planAviso [data-plan-deshacer]");
    if (desh) desh.click(); await espera(400);
    ok("V22172-lista Deshacer deja la semana que viene vacía, como estaba", !!desh && comidas("proxima") === 0 && planEsta() === antes, comidas("proxima") + "");

    // La pestaña Semana recuerda su recorrido: si había quedado en "Semanas anteriores y mes", el botón igual arma la semana que viene y no toca la copia.
    await abrir("2026-12-18", "esta");
    ev('openTab("semana")'); await espera(250); ev('go("planHerramientas")'); await espera(250);
    ev('Semana.guardarCopiaDeSemana("2026-12-07",Semana.planDeLaSemana("esta"),MisPlatos.loadSaved(),false);semanaFechada="2026-12-07"');
    const copias = ev('localStorage.getItem("miPlatoFacil_datedWeeks_v1")');
    await lista(); await tocar("proxima"); boton() && boton().click(); await espera(1000);
    ok("V22172-lista si Semana había quedado en 'Semanas anteriores', el botón abre la semana que viene, la arma y no toca la copia guardada", ev("stack.at(-1)") === "plan" && ev("Semana.viendoProxima()") === true && comidas("proxima") > 20 && ev('localStorage.getItem("miPlatoFacil_datedWeeks_v1")') === copias, ev("stack.at(-1)") + " · " + comidas("proxima"));

    // ---- Al revés: solo la semana que viene armada ----
    await abrir("2026-12-15", "proxima");
    ok("V22172-lista un martes con solo la semana que viene armada, 'Esta semana' está vacía pero la barra se ve", marcado() === "esta" && !!vacia() && barra() && norm(boton().textContent) === "Armar mi semana", marcado());
    if (barra()) await tocar("proxima");
    ok("V22172-lista y con un toque se llega a la lista de la próxima", marcado() === "proxima" && hayFilas() && !vacia(), marcado());
    ev('openTab("semana")'); await espera(250); ev("Semana.verSemana(1)"); await espera(250);
    ev('Compras.elegirPeriodo("esta")'); await lista(); boton().click(); await espera(500);
    ok("V22172-lista con 'Esta semana' vacía, 'Armar mi semana' abre esta semana aunque Semana hubiera quedado en la que viene", ev("stack.at(-1)") === "plan" && ev("semanaVista") === 0 && comidas("esta") === 0, ev("semanaVista") + "");

    // ---- Nada por comprar en ninguna, pero con días ya pasados armados ----
    await abrir("2026-12-18", "esta");
    ev('(()=>{const p=JSON.parse(localStorage.getItem("miPlatoFacil_plan"));for(const d of ["viernes","sábado","sabado","domingo"])if(p[d])for(const s in p[d])p[d][s]=null;localStorage.setItem("miPlatoFacil_plan",JSON.stringify(p))})()');
    ev('Compras.elegirPeriodo("dos")'); await espera(400);
    ok("V22172-lista un viernes con comidas solo de lunes a jueves, 'Las dos' está vacía, la barra se ve y el botón ofrece armar la semana que viene", comidas("esta") > 0 && !!vacia() && barra() && norm(boton().textContent) === "Armame la semana que viene", comidas("esta") + " · " + (boton() && norm(boton().textContent)));

    // ---- Sin nada armado ----
    await abrir("2026-12-18", "");
    ok("V22172-lista sin nada armado en las dos semanas, la pantalla vacía sigue como antes: sin barra y con 'Armar mi semana'", !!vacia() && !visible($("comprasPeriodoGrupo")) && norm(boton().textContent) === "Armar mi semana", norm(vacia().textContent));
    await abrir("2026-12-18", "", { miPlatoFacil_comprasPeriodo_v1: JSON.stringify({ periodo: "proxima", semana: "2026-12-14" }) });
    ok("V22172-lista sin nada armado pero con 'La próxima' elegida de antes, la barra se ve para poder volver", marcado() === "proxima" && barra(), marcado() + " · barra " + barra());
  } catch (e) { ok("V22172-lista la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
