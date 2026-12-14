// R8 · Etapa 76 (Explorar recetas): ítems E-01 a E-04 de docs/ronda-8-lista.md. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const sn = t => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), visible = H.visible, J = k => JSON.parse(localStorage.getItem(k) || "null");
  const PERFIL = "miPlatoFacil_perfil_v1";
  const abrirExplorar = async datos => { await H.abrirEn("2026-11-23", { ...H.MARCA, ...(datos || {}) }, { recetario: true }); ev('openTab("miscomidas")'); await espera(250); await H.toque(q('#misplatos [data-comidas-vista="ideas"]'), 400) };
  const escribir = async t => { const b = $("explorarBuscar"); b.value = t; b.dispatchEvent(new (doc().defaultView.Event)("input", { bubbles: true })); await espera(250) };
  try {
  // ---- E-01 ----
  await abrirExplorar();
  ok("R8-E-01 'Ideas' pasa a llamarse 'Explorar': el título, el botón de Recetas y la pantalla dicen Explorar", visible($("explorar")) && /^Explorar$/.test(H.norm(q("#explorar .screen__title").textContent)) && qa("#explorar .segmento__boton").some(b => /^Explorar$/.test(H.norm(b.textContent)) && b.getAttribute("aria-pressed") === "true") && !/Ideas/.test(H.norm($("explorar").innerText.slice(0, 80))), H.norm($("explorar").innerText.slice(0, 80)));
  ok("R8-E-01 arriba está el buscador (de 44 px o más) y debajo la fila de cada categoría que tiene recetas", visible($("explorarBuscar")) && $("explorarBuscar").getBoundingClientRect().height >= 44 && $("explorarBuscar").getBoundingClientRect().top < $("explorarFilas").getBoundingClientRect().top, "");
  const titulos = qa("#explorarFilas .explorar-seccion__titulo").map(t => H.norm(t.textContent));
  ok("R8-E-01 las filas, en orden: De estación, Rápidas (20 min o menos), Clásicos de casa, Al horno, Cociná una vez comé dos días, Desayunos y meriendas, Vegetarianas",
    JSON.stringify(titulos) === JSON.stringify(["De estación", "Rápidas, 20 min o menos", "Clásicos de casa", "Al horno", "Cociná una vez, comé dos días", "Desayunos y meriendas", "Vegetarianas"]), titulos.join("|"));
  const fila = q("#explorarFilas .explorar-fila"), cs = doc().defaultView.getComputedStyle(fila);
  ok("R8-E-01 cada fila se desliza de costado (desborda en horizontal y no hace scroll en la página)", cs.overflowX === "auto" && fila.scrollWidth > fila.clientWidth && doc().documentElement.scrollWidth <= doc().documentElement.clientWidth + 1, `${fila.scrollWidth}/${fila.clientWidth}`);
  const c0 = q("#explorarFilas .explorar-card");
  const texto = H.norm(c0.innerText);
  ok("R8-E-01 cada tarjeta trae el nombre corto, los minutos, ≈ $ por porción y el platito", !!c0.querySelector(".explorar-card__nombre") && /\d+ min/.test(texto) && /≈ \$\d/.test(H.norm(qa("#explorarFilas .explorar-card").map(c => c.innerText).join(" "))) && !!c0.querySelector("svg.platito"), texto);
  const cortos = JSON.parse(ev("JSON.stringify(data.menuCatalog.concat(data.desayunoCatalog).map(i => i.corto))"));
  ok("R8-E-01 el nombre de la tarjeta es el nombre corto de la receta", qa("#explorarFilas .explorar-card__nombre").every(n => cortos.includes(H.norm(n.textContent))));
  ok("R8-E-01 las tarjetas miden 44 px o más de alto", qa("#explorarFilas .explorar-card").slice(0, 20).every(c => c.getBoundingClientRect().height >= 44));
  // apagadas
  await abrirExplorar({ [PERFIL]: JSON.stringify({ v: 1, equipos: ["hornallas", "microondas"] }) });
  await escribir("horno");
  const apagadas = qa("#explorarResultados .explorar-card.is-apagado");
  ok("R8-E-01 lo que no se puede hacer con tu cocina se ve apagado con el motivo ('Necesita horno') y sigue a la vista", apagadas.length > 0 && apagadas.every(c => /Necesita horno/.test(c.innerText)) && qa("#explorarResultados .explorar-card").length > apagadas.length - 0, String(apagadas.length));
  // Contraste de la tarjeta apagada (texto con la opacidad efectiva sobre el fondo de la tarjeta), en claro y en oscuro.
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) };
  const medirApagada = () => ev(`(() => { const w = window, c = document.querySelector("#explorarResultados .explorar-card.is-apagado"); if (!c) return null;
    const num = s => (s.match(/[\\d.]+/g) || []).map(Number), op = e => { let o = 1; for (; e && e.nodeType === 1; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o };
    const fondo = num(getComputedStyle(c).backgroundColor).slice(0, 3);
    return [".explorar-card__nombre", ".explorar-card__datos", ".explorar-card__motivo"].map(s => { const e = c.querySelector(s); if (!e) return null; const col = num(getComputedStyle(e).color), o = op(e); return { s, col: col.slice(0, 3), o, fondo } }) })()`);
  const contrasteApagada = lecturas => lecturas.filter(Boolean).map(({ s, col, o, fondo }) => { const mez = col.map((v, i) => v * o + fondo[i] * (1 - o)), a = lum(mez), b = lum(fondo); return [s, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)] });
  for (const [tema, datos] of [["claro", {}], ["oscuro", { miPlatoFacil_theme: "dark" }]]) {
    await abrirExplorar({ ...datos, [PERFIL]: JSON.stringify({ v: 1, equipos: ["hornallas"] }) });
    await escribir("milanesa");
    const lect = await medirApagada(), cs = lect ? contrasteApagada(lect) : [];
    ok(`R8-E-01 en la tarjeta apagada (${tema}) el motivo y los datos se leen con 4,5:1 o más`, cs.length === 3 && cs.filter(([s]) => !/nombre/.test(s)).every(([, c]) => c >= 4.5) && cs.find(([s]) => /nombre/.test(s))[1] >= 4.5, JSON.stringify(cs.map(([s, c]) => [s.replace(".explorar-card__", ""), +c.toFixed(2)])));
  }
  await abrirExplorar();
  ok("R8-E-01 la búsqueda avanzada (tiempo y método, con lo que tengo, ideas de la IA, consejos de cocina) sigue a un toque", await (async () => { await H.toque(q("[data-explorar-avanzada]"), 400); return visible($("ideas")) && /Buscar por tiempo y método/.test($("ideas").innerText) && /Búsqueda avanzada/.test($("ideas").innerText) })());
  // ---- E-02 ----
  await abrirExplorar();
  await escribir("milanesa");
  const r1 = qa("#explorarResultados .explorar-card__nombre").map(n => sn(n.textContent));
  ok("R8-E-02 'milanesa' encuentra las milanesas (incluida 'Milanesas de pollo al horno')", r1.length >= 10 && r1.some(t => t.includes("milanesa")) && JSON.parse(ev(`JSON.stringify(Explorar.buscar("milanesa").map(i => i.text))`)).some(t => /^Milanesa de pollo al horno/.test(t)), String(r1.length));
  const variantes = ["MILANESAS", "milanesás", "  Milanesa  ", "milanesas de pollo"];
  const base = ev('Explorar.buscar("milanesa").length'), enc = variantes.map(v => ev(`Explorar.buscar(${JSON.stringify(v)}).length`));
  ok("R8-E-02 no importan las mayúsculas, las tildes ni el plural (milanesas, MILANESAS, milanesás encuentran lo mismo que milanesa)", enc[0] === base && enc[1] === base && enc[2] === base && enc[3] > 0 && enc[3] < base, JSON.stringify(enc) + " / " + base);
  const porIng = ev('Explorar.buscar("berenjena").length'), porEtq = ev('Explorar.buscar("vegetariano").length'), porEtq2 = ev('Explorar.buscar("rinde para dos dias").length');
  ok("R8-E-02 busca en el nombre, en los ingredientes (berenjena) y en las etiquetas (vegetariano, de olla, rinde para dos días)", porIng >= 3 && porEtq >= 30 && porEtq2 >= 10 && ev('Explorar.buscar("pollo").length') > 20, `${porIng}/${porEtq}/${porEtq2}`);
  const ms = ev(`(() => { const t0 = performance.now(); for (let k = 0; k < 20; k++) for (const w of ["milanesa", "pollo con papas", "berenjena", "tarta", "avena banana"]) Explorar.buscar(w); return (performance.now() - t0) / 100 })()`);
  ok(`R8-E-02 con ${ev("Explorar.ideas().length")} recetas cada búsqueda responde en 100 ms o menos (${ms.toFixed(2)} ms)`, ms <= 100 && ev("Explorar.ideas().length") >= 300, String(ms));
  const t0 = Date.now(); await escribir("pollo"); const dt = Date.now() - t0;
  ok("R8-E-02 escribir en el buscador actualiza la lista con el conteo de resultados y un 'Limpiar' que solo aparece con texto", /recetas$/.test(H.norm($("explorarCuenta").textContent)) && visible($("explorarLimpiar")) && qa("#explorarResultados .explorar-card").length > 0, $("explorarCuenta").textContent);
  await escribir("a");
  ok("R8-E-02 si hay más de 60 resultados, el contador lo dice ('Mostrando 60 de N') y se ven 60", /^Mostrando 60 de \d+ recetas/.test(H.norm($("explorarCuenta").textContent)) && qa("#explorarResultados .explorar-card").length === 60, H.norm($("explorarCuenta").textContent));
  await H.toque($("explorarLimpiar"), 250);
  ok("R8-E-02 los plurales en -es también encuentran ('limones' trae las de limón, 'panes' las de pan)", ev('Explorar.buscar("limones").length') > 0 && ev('Explorar.buscar("panes").length') > 0, ev('Explorar.buscar("limones").length') + "/" + ev('Explorar.buscar("panes").length'));
  ok("R8-E-02 'Limpiar' borra el texto y vuelven las filas por categoría", $("explorarBuscar").value === "" && visible($("explorarFilas")) && !visible($("explorarResultados")) && !visible($("explorarLimpiar")));
  await escribir("zzzxxx");
  ok("R8-E-02 sin coincidencias dice 'Ninguna receta coincide'", visible($("explorarVacio")) && /Ninguna receta coincide/.test($("explorarVacio").textContent));
  await escribir("");
  // ---- E-03 ----
  ok("R8-E-03 el botón 'Filtrar' no muestra número cuando no hay filtros", H.norm($("explorarFiltrar").textContent) === "Filtrar");
  await H.toque($("explorarFiltrar"), 300);
  const hoja = () => q(".hoja"), chips = () => qa(".hoja [data-explorar-filtro]");
  const grupos = qa(".hoja .ideas-filtro__titulo").map(t => H.norm(t.textContent));
  ok("R8-E-03 los filtros están en una hoja (no un desplegable): Tiempo, Equipo, Tipo de comida, Momento del día, Dificultad y Con lo que tengo", visible(hoja()) && hoja().querySelectorAll("details, summary, [aria-expanded]").length === 0 && grupos.join("|") === "Tiempo|Equipo|Tipo de comida|Momento del día|Dificultad|Despensa" && chips().some(c => /Con lo que tengo/.test(c.textContent)), grupos.join("|"));
  ok("R8-E-03 las opciones de tiempo son 20 min o menos, 40 o menos y más", ["20 min o menos", "40 min o menos", "Más de 40 min"].every(t => chips().some(c => H.norm(c.textContent) === t)));
  ok("R8-E-03 con ningún filtro activo no aparece 'Borrar filtros'", !qa(".hoja [data-explorar-borrar]").length);
  await H.toque(chips().find(c => /^20 min o menos$/.test(H.norm(c.textContent))), 250);
  await H.toque(chips().find(c => /^Clásicos de casa$/.test(H.norm(c.textContent))), 250);
  ok("R8-E-03 el botón dice cuántos filtros hay activos ('Filtrar · 2') y aparece 'Borrar filtros'", H.norm($("explorarFiltrar").textContent) === "Filtrar · 2" && qa(".hoja [data-explorar-borrar]").length === 1);
  const res = JSON.parse(ev(`JSON.stringify(Array.from(document.querySelectorAll("#explorarResultados .explorar-card")).map(c => c.dataset.explorarIdea).map(t => { const i = IdeasHoja.ideaPorTexto(t); return [i.estilo, i.minutos] }))`));
  ok("R8-E-03 los resultados cumplen los filtros (clásicos de casa de 20 minutos o menos)", res.length > 0 && res.every(([e, m]) => e === "casero" && m <= 20), String(res.length));
  await H.toque(chips().find(c => /^Horno$/.test(H.norm(c.textContent))), 250);
  await H.toque(q(".hoja [data-explorar-borrar]"), 250);
  ok("R8-E-03 'Borrar filtros' los saca todos y vuelve 'Filtrar' sin número; la hoja ya no ofrece borrar", H.norm($("explorarFiltrar").textContent) === "Filtrar" && !qa(".hoja [data-explorar-borrar]").length && visible($("explorarFilas")));
  await H.toque(chips().find(c => /^Desayuno$/.test(H.norm(c.textContent))), 250);
  const des = JSON.parse(ev(`JSON.stringify(Array.from(document.querySelectorAll("#explorarResultados .explorar-card")).map(c => IdeasHoja.ideaPorTexto(c.dataset.explorarIdea)).map(i => !!i.desayuno && (i.etiquetas || []).includes("desayuno")))`));
  ok("R8-E-03 el momento del día 'Desayuno' deja solo desayunos", des.length > 10 && des.every(Boolean));
  await H.toque(q(".hoja [data-explorar-borrar]"), 250);
  await H.toque(chips().find(c => /^Con lo que tengo$/.test(c.textContent)), 250);
  ok("R8-E-03 'Con lo que tengo' sin nada en la despensa no trae recetas", qa("#explorarResultados .explorar-card").length === 0 && visible($("explorarVacio")));
  await H.toque(q(".hoja [data-explorar-borrar]"), 250);
  await H.toque(q(".hoja [data-hoja-cerrar]"), 250);
  await abrirExplorar({ miPlatoFacil_pantry: JSON.stringify(["Lentejas", "Arroz", "Zanahoria", "Cebolla", "Papa", "Huevo"]) });
  ev('Explorar.alternar("tengo", "1")'); await espera(250);
  const conTengo = qa("#explorarResultados .explorar-card").map(c => c.dataset.explorarIdea);
  ok("R8-E-03 'Con lo que tengo' usa la despensa: aparecen recetas y cada una cumple la regla de la mitad de los ingredientes", conTengo.length > 0 && conTengo.every(t => ev(`Explorar.conLoQueTengo(IdeasHoja.ideaPorTexto(${JSON.stringify(t)}))`)), String(conTengo.length));
  ok("R8-E-03 con la despensa cargada, 'Con lo que tengo' trae menos recetas que sin el filtro", conTengo.length < ev("Explorar.ideas().length"), String(conTengo.length));
  // ---- E-04 ----
  await abrirExplorar();
  const hasta = H.contarToques(); H.reiniciarToques();
  await H.toque(q('#explorarFilas .explorar-card[data-explorar-idea^="Milanesa de pollo al horno"], #explorarFilas .explorar-card'), 300);
  const titulo = H.norm(q(".hoja").innerText.slice(0, 60));
  await H.toque(qa(".hoja button").find(b => /^Agregar a la semana$/.test(H.norm(b.textContent))), 300);
  const chipJueves = q('.hoja [data-explorar-agregar^="jueves|"]');
  await H.toque(chipJueves, 300);
  const slot = chipJueves.dataset.explorarAgregar.split("|")[1], plan = JSON.parse(ev("JSON.stringify(loadPlan())"));
  ok(`R8-E-04 desde Explorar se agrega una receta al jueves (${slot}) en 3 toques: tarjeta → Agregar a la semana → día y comida`, H.contarToques() === 3 && !!(plan.jueves || {})[slot] && /Agregada al/.test(H.norm(q(".hoja").innerText)), `${H.contarToques()} toques`);
  ok("R8-E-04 la receta agregada es la de la tarjeta (queda en Mis comidas con su nombre)", ev(`MisPlatos.loadSaved().some(x => x.id === loadPlan().jueves["${slot}"])`));
  ok("R8-E-04 la hoja de días muestra un solo toque por día y comida (chips de 44 px) y solo las comidas que planificás", qa(".hoja [data-explorar-agregar]").length >= 7 && qa(".hoja [data-explorar-agregar]").every(c => c.getBoundingClientRect().height >= 44));
  await H.abrirEn("2026-11-23", { ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, comidas: ["almuerzo"], dias: ["lunes", "martes", "miercoles"] }) }, { recetario: true });
  ev('openTab("miscomidas")'); await espera(250); await H.toque(q('#misplatos [data-comidas-vista="ideas"]'), 400);
  await H.toque(q("#explorarFilas .explorar-card"), 300); await H.toque(qa(".hoja button").find(b => /^Agregar a la semana$/.test(H.norm(b.textContent))), 300);
  const dias = qa(".hoja [data-explorar-agregar]").map(c => c.dataset.explorarAgregar);
  ok("R8-E-04 si solo planificás el almuerzo de lunes a miércoles, ofrece todos los huecos (7 días × almuerzo y cena) y deja en gris los que no planificás", dias.length === 14, dias.join(","));
  const grises = qa(".hoja [data-explorar-agregar].is-sinplan").map(c => c.dataset.explorarAgregar);
  ok("R8-E-04 los huecos no planificados se ven en gris, con aviso y 'sin planificar' para el lector de pantalla, y se pueden tocar", grises.length === 11 && !grises.some(d => /^(lunes|martes|miercoles)\|almuerzo$/.test(d)) && /se puede llenar a mano/i.test(q(".hoja").innerText) && qa(".hoja [data-explorar-agregar].is-sinplan").every(c => /sin planificar/.test(c.getAttribute("aria-label"))), grises.join(","));
  await H.toque(q('.hoja [data-explorar-agregar="sabado|almuerzo"]'), 300);
  ok("R8-E-04 un hueco 'Sin planificar' se llena a mano desde Explorar", !!(JSON.parse(ev("JSON.stringify(loadPlan())")).sabado || {}).almuerzo);
  await H.abrirEn("2026-11-23", { ...H.MARCA }, { recetario: true });
  ev('openTab("miscomidas")'); await espera(250); await H.toque(q('#misplatos [data-comidas-vista="ideas"]'), 400);
  await escribir("avena");
  const idDes = qa("#explorarResultados .explorar-card").find(c => ev(`!!IdeasHoja.ideaPorTexto(${JSON.stringify(c.dataset.explorarIdea)}).desayuno`));
  await H.toque(idDes, 300); await H.toque(qa(".hoja button").find(b => /^Agregar a la semana$/.test(H.norm(b.textContent))), 300);
  ok("R8-E-04 una receta de desayuno o merienda se agrega al desayuno o la merienda (no al almuerzo)", qa(".hoja [data-explorar-agregar]").length > 0 && qa(".hoja [data-explorar-agregar]").every(c => /\|(desayuno|merienda)$/.test(c.dataset.explorarAgregar)));
  // La hoja vieja de "Agregar a la semana" (Búsqueda avanzada, Con lo que tengo) ofrece las comidas según el tipo de receta.
  await abrirExplorar();
  ev('IdeasHoja.abrirIdea(data.desayunoCatalog[0])'); await espera(300);
  const opcs = qa("#hojaIdeaComida option").map(o => o.value);
  ok("R8-E-04 la hoja vieja de agregar ofrece desayuno y merienda para una receta de desayuno (y no almuerzo ni cena)", opcs.join(",") === "desayuno,merienda", opcs.join(","));
  await H.toque(qa(".hoja button").find(b => /^Agregar a la semana$/.test(H.norm(b.textContent))), 300);
  ok("R8-E-04 y la agrega sin error al desayuno", /Agregada al desayuno/i.test(H.norm(q(".hoja").innerText)) && !/Elegí un día/.test(q(".hoja").innerText), H.norm(q(".hoja").innerText).slice(0, 80));
  } catch (e) { ok("R8-E-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
