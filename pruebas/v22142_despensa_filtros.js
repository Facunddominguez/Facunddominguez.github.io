// v22.14.2 · "¿Qué tenés en casa?": los filtros Todos, Frescos, Heladera y Alacena eran chips iguales a los de los productos y se confundían con algo
// para marcar. Ahora son un selector segmentado y los productos van debajo de "Tocá lo que tenés". Miran la pantalla en claro y en oscuro.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const q = H.q, qa = H.qa, norm = H.norm;
  const filtros = () => qa("#bienvenida [data-opcion^='filtro:']");
  const productos = () => qa("#bienvenida [data-opcion^='casa:']");
  const estilo = el => H.w().getComputedStyle(el);
  try {
    await H.abrirEn("2026-11-12", {}); await H.avanzarHasta("casa"); await espera(150);
    const fs = filtros(), barra = fs[0] && fs[0].parentElement;
    ok("V22142-filtros los cuatro filtros (Todos, Frescos, Heladera, Alacena) van juntos en una barra segmentada, con role=group y 'Mostrar' como nombre",
      fs.length === 4 && fs.every(b => b.parentElement === barra && b.classList.contains("armado__segmento") && !b.classList.contains("armado__chip"))
      && barra.classList.contains("armado__segmentos") && barra.getAttribute("role") === "group" && barra.getAttribute("aria-label") === "Mostrar"
      && JSON.stringify(fs.map(b => norm(b.textContent))) === '["Todos","Frescos","Heladera","Alacena"]', fs.map(b => b.className).join(" | "));
    const tops = fs.map(b => Math.round(b.getBoundingClientRect().top)), altos = fs.map(b => b.getBoundingClientRect().height);
    ok("V22142-filtros la barra ocupa una sola fila a 390 px y cada parte mide 48 px de alto o más, como las demás opciones del armado", new Set(tops).size === 1 && altos.every(h => h >= 48), tops.join() + " · " + altos.join());
    const chip = productos()[0], f0 = fs[0];
    ok("V22142-filtros los filtros no se ven como los productos: sin borde y sin la forma de píldora de los chips",
      parseFloat(estilo(f0).borderTopWidth) === 0 && parseFloat(estilo(chip).borderTopWidth) > 0 && estilo(f0).borderTopLeftRadius !== estilo(chip).borderTopLeftRadius);
    const titulo = q("#bienvenida .armado__grupo-titulo");
    ok("V22142-filtros los productos van debajo de la barra, con el título 'Tocá lo que tenés'",
      titulo && norm(titulo.textContent) === "Tocá lo que tenés" && titulo.getBoundingClientRect().top > barra.getBoundingClientRect().bottom && productos().every(b => b.getBoundingClientRect().top > titulo.getBoundingClientRect().top));
    await H.toque(q("#bienvenida [data-opcion='filtro:heladera']")); await espera(100);
    const elegido = q("#bienvenida [data-opcion='filtro:heladera']"), otro = q("#bienvenida [data-opcion='filtro:todos']");
    ok("V22142-filtros tocar 'Heladera' la deja resaltada (aria-pressed y otro fondo) y muestra solo lo de la heladera (7), sin marcar ningún producto",
      elegido.getAttribute("aria-pressed") === "true" && otro.getAttribute("aria-pressed") === "false" && estilo(elegido).backgroundColor !== estilo(otro).backgroundColor
      && productos().length === 7 && !productos().some(b => b.getAttribute("aria-pressed") === "true"));
    H.doc().documentElement.setAttribute("data-theme", "dark"); await espera(100);
    const sombra = estilo(elegido).boxShadow;
    ok("V22142-filtros en oscuro el filtro elegido lleva un borde para que se distinga", /inset/.test(sombra), sombra);
    H.doc().documentElement.removeAttribute("data-theme");
  } catch (e) { ok("V22142 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
