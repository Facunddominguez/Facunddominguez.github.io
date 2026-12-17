// v22.15.0 · El selector de "Cambiar" (Elegir almuerzo/cena/…): antes mostraba 6 ideas de las 220 del recetario (20 al buscar), buscaba solo en el
// nombre, cortaba el detalle de cada comida con "…" y no decía qué era cada sección. Ahora: 6 sugeridas y "Ver las N recetas", búsqueda por
// nombre, ingrediente o etiqueta sin tope, una línea de ayuda por sección y el detalle entero. Datos inventados; recetario completo.
(async () => {
  const H = R8H(360), { ok, espera } = H;
  const ev = x => H.ev(x), q = H.q, qa = H.qa, norm = H.norm;
  const ideas = () => qa('.hoja [data-selector-seccion="ideas"] .selector-item');
  const nombres = () => qa('.hoja [data-selector-seccion="ideas"] .selector-item__nombre').map(x => x.textContent);
  const buscar = async t => { const b = q("#selectorBuscar"); b.value = t; b.dispatchEvent(new (H.w().Event)("input")); await espera(250) };
  const abrir = async slot => { ev('openTab("semana")'); ev(`abrirSelector("martes", "${slot}")`); await espera(400) };
  const cortados = () => qa(".hoja *").filter(el => { const s = H.w().getComputedStyle(el); return ((s.webkitLineClamp && s.webkitLineClamp !== "none") || s.textOverflow === "ellipsis") && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) });
  const carne = { id: "plato_v22150", savedAt: new Date().toISOString(), type: "plato", title: "Almuerzo / Cena · Día libre", lines: ["Verduras: Tomate, Lechuga, Zanahoria, Morrón rojo, Cebolla", "Almidones: Arroz", "Proteínas: Carne picada"], sig: "v22150", text: "v22150", cooked: 0, state: null, note: "Arroz con carne picada y ensalada completa" };
  try {
    await H.abrirEn("2026-11-23", { ...H.MARCA, miPlatoFacil_saved: JSON.stringify([carne]) }, { recetario: true });
    const total = ev(`sugerenciasPara("cena", "Día libre", { conImposibles: true }).filter(x => x.tipo === "idea").length`);
    await abrir("cena");
    const ver = q(".hoja [data-selector-ver-todas]");
    ok("V22150-selector sin buscar, 'Del recetario' propone 6 y ofrece 'Ver las N recetas' con todas las que van en la cena (" + total + ")",
      ideas().length >= 6 && ideas().length <= 8 && !!ver && norm(ver.textContent) === "Ver las " + total + " recetas" && total >= 200, ideas().length + " · " + norm(ver && ver.textContent));
    ok("V22150-selector 'Ver las N recetas' es un botón de texto de 44 px o más", ver.classList.contains("button--text") && ver.getBoundingClientRect().height >= 44);
    await H.toque(ver, 400);
    ok("V22150-selector al tocarlo aparecen todas, en orden alfabético, y el botón se va", ideas().length === total && !q(".hoja [data-selector-ver-todas]")
      && nombres().slice(0, 30).every((t, i, a) => i === 0 || ev(`normalizeSearchText((data.menuCatalog.find(x => x.text === ${JSON.stringify(a[i - 1])}) || {}).corto || ${JSON.stringify(a[i - 1])}).localeCompare(normalizeSearchText((data.menuCatalog.find(x => x.text === ${JSON.stringify(t)}) || {}).corto || ${JSON.stringify(t)}), "es") <= 0`)), String(ideas().length));
    const ayudas = qa(".hoja .selector-seccion__ayuda").map(x => norm(x.textContent));
    ok("V22150-selector cada sección dice qué hay: 'Las que armaste o guardaste vos.' y 'Recetas de la app. Buscá por nombre o por ingrediente.'",
      ayudas.includes("Las que armaste o guardaste vos.") && ayudas.includes("Recetas de la app. Buscá por nombre o por ingrediente.") && norm(q("#selectorBuscar").placeholder) === "Buscar por nombre o ingrediente", JSON.stringify(ayudas));
    await buscar("pollo");
    const conPollo = ev(`(() => { const ok = new Set(sugerenciasPara("cena", "Día libre", { conImposibles: true }).filter(x => x.tipo === "idea").map(x => x.idea)); return Explorar.buscar("pollo").filter(i => ok.has(i)).length })()`);
    ok("V22150-selector buscar 'pollo' muestra todas las que coinciden (" + conPollo + "), sin el tope de 20 de antes", ideas().length === conPollo && conPollo > 20, ideas().length + "/" + conPollo);
    ok("V22150-selector buscando, la ayuda de las secciones no se muestra", qa(".hoja .selector-seccion__ayuda").length === 0);
    ok("V22150-selector 'pollo' busca la palabra: no trae recetas que solo tienen repollo", !nombres().some(t => /repollo/i.test(t) && !/\bpollo/i.test(t) && !ev(`(data.menuCatalog.find(i => i.text === ${JSON.stringify(t)}) || { cantidades: [] }).cantidades.some(c => /^pollo/i.test(c[0]))`)), JSON.stringify(nombres().filter(t => /repollo/i.test(t))));
    await buscar("berenjena");
    const porIngrediente = nombres().filter(t => !/berenjena/i.test(t));
    ok("V22150-selector busca también por ingrediente: 'berenjena' encuentra recetas que la llevan aunque no esté en el nombre, y primero van las que la nombran",
      nombres().length >= 3 && /berenjena/i.test(nombres()[0]) && ev(`data.menuCatalog.filter(i => i.cantidades && i.cantidades.some(c => /berenjena/i.test(c[0]))).length`) >= nombres().length - 2, JSON.stringify(nombres().slice(0, 5)) + " · solo por ingrediente: " + porIngrediente.length);
    await buscar("milanesas");
    ok("V22150-selector 'milanesas' (plural) encuentra las milanesas", nombres().filter(t => /milanesa/i.test(t)).length >= 10, String(nombres().length));
    await buscar("");
    const det = norm((q('.hoja [data-selector-id="plato_v22150"] .selector-item__detalle') || {}).textContent);
    ok("V22150-selector el detalle de una comida guardada son sus ingredientes, enteros (sin '…')", /Tomate/.test(det) && /Carne picada/.test(det) && !/…/.test(det), det);
    ok("V22150-selector a 360 px ningún texto del selector queda cortado", cortados().length === 0, cortados().map(e => e.className).join(", "));
    ev("hoja.cerrar()"); await espera(200);
    await abrir("merienda");
    const totalD = ev(`sugerenciasPara("merienda", "Día libre", { conImposibles: true }).filter(x => x.tipo === "idea").length`);
    const verD = q(".hoja [data-selector-ver-todas]");
    ok("V22150-selector en la merienda también: 6 y 'Ver las " + totalD + " recetas'", !!verD && norm(verD.textContent) === "Ver las " + totalD + " recetas" && totalD >= 60, norm(verD && verD.textContent));
    await buscar("budin");
    ok("V22150-selector en la merienda, 'budin' (sin tilde) encuentra los budines", nombres().filter(t => /budín/i.test(t)).length >= 3, JSON.stringify(nombres()));
    ev("hoja.cerrar()"); await espera(200);
    // La dieta se sigue respetando con todas a la vista.
    await H.abrirEn("2026-11-23", { ...H.MARCA, miPlatoFacil_dieta_v1: JSON.stringify({ filtros: ["vegetariano"] }) }, { recetario: true });
    await abrir("cena"); await H.toque(q(".hoja [data-selector-ver-todas]"), 400);
    const todas = nombres();
    ok("V22150-selector con la dieta Vegetariano, 'Ver todas' no muestra ninguna receta que no la cumpla", todas.length >= 30 && todas.every(t => ev(`data.menuCatalog.filter(i => i.text === ${JSON.stringify(t)}).every(i => textoPermitido(textoDeIdea(i)))`)), String(todas.length));
  } catch (e) { ok("V22150 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
