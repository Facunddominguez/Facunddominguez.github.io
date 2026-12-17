// v22.15.0 · "¿En qué súper?" con la comparación de precios de tu zona: si datos/precios.json trae `cadenasIndice` (cada cadena comparada con
// los mismos productos), cada súper dice cuánto más barato o caro sale y van del más barato al más caro, con la fecha de los precios. Sin datos
// para la región, la pantalla queda como antes. Precios congelados con un índice inventado; primer uso.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), q = H.q, qa = H.qa, norm = H.norm;
  const opciones = () => qa("#bienvenida [data-opcion^='cadena:']");
  const conIndice = `(() => { const src = JSON.parse(JSON.stringify(preciosDataset.data || PRECIOS_SNAPSHOT));
    src.cadenasIndice = { GBA: { dia: [0.89, 140], coto: [1.04, 120], disco: [1.12, 95], carrefour: [0.98, 130] } };
    src.sepa = Object.assign({}, src.sepa || {}, { fecha: "2026-12-15" });
    preciosDataset.data = src; preciosDataset.cache = null; return !!preciosDataset() })()`;
  try {
    await H.abrir({}); ev(conIndice);
    await H.avanzarHasta("super"); await espera(150);
    const textos = opciones().map(b => norm(b.textContent));
    ok("V22150-super con comparación para GBA, cada súper muestra cuánto más barato o caro sale, del más barato al más caro, y los que no tienen datos después",
      JSON.stringify(textos.slice(0, 4)) === JSON.stringify(["Día≈ 11 % más barato que el promedio de tu zona", "CarrefourEn el promedio de tu zona", "Coto≈ 4 % más caro que el promedio de tu zona", "Disco≈ 12 % más caro que el promedio de tu zona"])
      && textos.slice(4, 8).every(t => /Sin datos de tu zona$/.test(t)) && /^Otro o varios/.test(textos[8]) && textos.length === 9, JSON.stringify(textos));
    const nota = q("#bienvenida .armado__cadenas-nota");
    ok("V22150-super debajo dice de dónde sale: 'Comparando los mismos productos en las góndolas de tu zona, con precios del 15/12.'", nota && norm(nota.textContent) === "Comparando los mismos productos en las góndolas de tu zona, con precios del 15/12.", norm(nota && nota.textContent));
    ok("V22150-super las opciones son tarjetas de 48 px o más, sin logos ni imágenes, y ninguna viene marcada", opciones().every(b => b.classList.contains("armado__opcion") && b.getBoundingClientRect().height >= 48 && !b.querySelector("img,svg") && b.getAttribute("aria-pressed") === "false"));
    await H.toque(q("#bienvenida [data-opcion='cadena:dia']"), 150);
    ok("V22150-super tocar una la marca (una sola), como antes", qa("#bienvenida [data-opcion^='cadena:'][aria-pressed=true]").map(b => b.dataset.opcion).join() === "cadena:dia");
    await H.toque(H.atrasArmado(), 200);
    await H.toque(q("#bienvenida [data-opcion='region:Cuyo']"), 150); await H.avanzarHasta("super"); await espera(150);
    ok("V22150-super en una región sin comparación (Cuyo), los súper se ven como siempre: los nombres, en el orden de siempre", JSON.stringify(opciones().map(b => norm(b.textContent))) === JSON.stringify(["Coto", "Carrefour", "Día", "Jumbo", "Disco", "Vea", "ChangoMás", "La Anónima", "Otro o varios"]) && !q("#bienvenida .armado__cadenas-nota"), JSON.stringify(opciones().map(b => norm(b.textContent))));
    ok("V22150-super Perfil.textoIndiceCadena: a menos de 3 % dice 'En el promedio de tu zona'", ev('Perfil.textoIndiceCadena([1.02, 50])') === "En el promedio de tu zona" && ev('Perfil.textoIndiceCadena([0.97, 50])') === "≈ 3 % más barato que el promedio de tu zona");
  } catch (e) { ok("V22150-super la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
