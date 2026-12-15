// v22.14.1 · Horneados del recetario con las cantidades por porción. En la v22.14.0, 18 horneados (budines, bizcochuelo, pasta frola, alfajores,
// pan casero, scones, chipá, muffins, tortitas…) traían las cantidades de la tanda entera como si fueran de una porción: la ficha del budín de
// banana decía "≈ 1.000 kcal por porción" y la de los alfajores "≈ 2.190 kcal", y la lista compraba la tanda entera por persona.
// Se reproduce con el recetario de hoy y se mira la ficha. Datos inventados; 1 persona en el hogar.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), q = H.q;
  const norm = t => String(t || "").replace(/\s+/g, " ").trim();
  const HORNEADOS = ["Alfajores de maicena", "Pasta frola", "Pan de leche", "Galletitas de avena", "Torta de manzana", "Budín de zanahoria", "Chipá", "Bizcochuelo de vainilla", "Budín de banana", "Budín de limón", "Muffins de banana y avena", "Bizcochitos de queso", "Scones de queso", "Pancitos de queso", "Muffins de arándanos", "Scones de manzana", "Pan casero", "Tortitas a la plancha"];
  const kcal = t => { const m = /≈ ([\d.]+) kcal/.exec(t || ""); return m ? Number(m[1].replace(/\./g, "")) : null };
  const abrirFicha = async corto => {
    const id = ev(`IdeasHoja.guardarIdea(IDEAS_DATOS.ideas.find(i => i.corto === ${JSON.stringify(corto)}), "Día libre").item.id`);
    ev('openTab("miscomidas")'); await espera(200);
    ev(`Comidas.abrirComida("plato", ${JSON.stringify(id)})`); await espera(300);
  };
  const fila = nombre => { const li = [...H.qa("#comidaComponentes li")].find(x => norm(x.textContent).startsWith(nombre)); return li ? norm(li.textContent) : "" };
  try {
    await H.abrirEn("2026-11-23", { ...H.MARCA }, { recetario: true });
    const filas = JSON.parse(ev(`JSON.stringify(IDEAS_DATOS.ideas.map(i => [i.corto, i.tipo, i.porciones || 1, Receta.lineaNutricion(i.cantidades)]))`));
    const altos = filas.filter(f => f[1] === "desayuno" && kcal(f[3]) > 700).map(f => f[0] + " " + kcal(f[3]));
    ok("V22141-porciones ningún desayuno o merienda del recetario pasa de 700 kcal por porción en la ficha", altos.length === 0, altos.join(" | "));
    const horneados = filas.filter(f => HORNEADOS.includes(f[0]));
    const fuera = horneados.filter(f => f[3] && !(kcal(f[3]) >= 60 && kcal(f[3]) <= 450)).map(f => f[0] + " " + f[3]);
    ok("V22141-porciones los 18 horneados están en el recetario y su porción va de 60 a 450 kcal (una feta de budín, un alfajor, unos chipás)", horneados.length === 18 && fuera.length === 0, fuera.join(" | ") || String(horneados.length));
    const platos = filas.filter(f => f[1] === "plato" && kcal(f[3]) > 1300).map(f => f[0] + " " + kcal(f[3]));
    ok("V22141-porciones ningún plato pasa de 1.300 kcal por porción", platos.length === 0, platos.join(" | "));
    const banana = JSON.parse(ev(`JSON.stringify(IDEAS_DATOS.ideas.find(i => i.corto === "Budín de banana"))`));
    const tanda = Object.fromEntries(banana.cantidades.map(([n, c]) => [n, Math.round(c * banana.porciones * 100) / 100]));
    ok("V22141-porciones el budín de banana por 8 porciones vuelve a ser la receta de un molde: 2 bananas, 2 huevos, 120 g de harina y 60 ml de aceite", tanda["Banana"] === 2 && tanda["Huevo"] === 2 && tanda["Harina de trigo"] === 120 && tanda["Aceite"] === 60, JSON.stringify(tanda));

    // La ficha: "Ver la receta entera (8 porciones)" pone el contador en lo que rinde.
    await abrirFicha("Budín de banana");
    const b = () => q("#comidaEntera");
    ok("V22141-entera la ficha del budín (1 persona) muestra 'Ver la receta entera (8 porciones)'", H.visible(b()) && norm(b().textContent) === "Ver la receta entera (8 porciones)" && norm(q("#comidaPorciones").textContent) === "1 porción", norm(b() && b().textContent));
    const r = b().getBoundingClientRect();
    ok("V22141-entera el botón es de texto (terciario) y de 44 px de alto o más", b().classList.contains("button--text") && r.height >= 44, String(r.height));
    b().click(); await espera(250);
    ok("V22141-entera al tocarlo, el contador dice 8 porciones y los ingredientes son los del molde entero (2 bananas, 2 huevos, 120 g de harina)", norm(q("#comidaPorciones").textContent) === "8 porciones" && /2 unidades/.test(fila("Banana")) && /2 unidades/.test(fila("Huevo")) && /120 g/.test(fila("Harina de trigo")), [fila("Banana"), fila("Huevo"), fila("Harina de trigo")].join(" | "));
    ok("V22141-entera con la receta entera a la vista el botón se oculta, y la nutrición sigue siendo por porción", !H.visible(b()) && kcal(norm((q("#comidaNutricion") || {}).textContent)) <= 450);
    ok("V22141-entera ver la receta entera no guarda nada: la semana y las comidas no cambian de porciones", localStorage.getItem("miPlatoFacil_planPortions_v1") === null);
    await abrirFicha("Ensalada de lentejas y huevo");
    ok("V22141-entera una receta de una porción no muestra el botón", !H.visible(b()));
    await abrirFicha("Locro");
    ok("V22141-entera un plato de olla (Locro, 8 porciones) también lo muestra", H.visible(b()) && /8 porciones/.test(norm(b().textContent)));
  } catch (e) { ok("V22141 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
