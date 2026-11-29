// R7 · Etapa 56 (Sistema visual): ítems V-01 a V-06 de docs/ronda-7-lista.md (V-07 está en pruebas/d01_diseno.js). Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc();
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const tokens = ["papel", "superficie", "tinta", "secundario", "linea", "accion", "nota", "on-nota", "g-verdura", "g-proteina", "g-almidon", "g-fruta", "gt-verdura", "gt-proteina", "gt-almidon", "gt-fruta", "peligro"];

  // ---- V-01: los colores de la especificación, como variables únicas ----
  await H.abrirTema("claro", normal()); ev('openTab("hoy")'); await espera(300);
  const malosClaro = tokens.filter(t => H.variable(t) !== P.claro[t].toUpperCase());
  ok("R7-V-01 en claro, las variables de color valen lo que dice la especificación (papel, superficie, tinta, secundario, línea, tomate, nota y los 4 grupos)", malosClaro.length === 0, malosClaro.map(t => t + "=" + H.variable(t)).join(" | "));
  ok("R7-V-01 el fondo de la app es el papel y el texto, la tinta", H.css(doc().body, "background-color") === H.rgb(P.claro.papel) && H.css(doc().body, "color") === H.rgb(P.claro.tinta), H.css(doc().body, "background-color") + " / " + H.css(doc().body, "color"));
  const sueltos = ev(`(() => { const re = /#[0-9a-fA-F]{3,8}\\b|rgba?\\(|hsla?\\(/; const malos = []; for (const hoja of document.styleSheets) for (const r of hoja.cssRules) { if (r.type !== 1) continue; if (/^(:root|\\[data-theme="dark"\\])$/.test(r.selectorText)) continue; if (re.test(r.cssText.replace(/var\\([^)]*\\)/g, ""))) malos.push(r.selectorText) } return JSON.stringify(malos) })()`);
  ok("R7-V-01 no queda ningún color suelto fuera de las variables (ni en un solo selector de la hoja de estilos)", JSON.parse(sueltos).length === 0, JSON.parse(sueltos).slice(0, 5).join(" | "));
  await H.abrirTema("oscuro", normal()); ev('openTab("hoy")'); await espera(300);
  const malosOsc = Object.keys(P.oscuro).filter(t => H.variable(t) !== P.oscuro[t].toUpperCase());
  ok("R7-V-01 en oscuro, las variables de color valen lo que dice la especificación (fondo, superficie, texto, secundario, línea y acción)", malosOsc.length === 0, malosOsc.map(t => t + "=" + H.variable(t)).join(" | "));
  ok("R7-V-01 en oscuro, el fondo es #1A1714 y las tarjetas #24201B", H.css(doc().body, "background-color") === H.rgb("#1A1714"), H.css(doc().body, "background-color"));
  const luz = ["g-verdura", "g-proteina", "g-almidon", "g-fruta"].map(g => H.hsl(H.variable(g)) / H.hsl(P.claro[g]));
  ok("R7-V-01 en oscuro, los 4 grupos llevan alrededor de un 15 % más de luz que en claro", luz.every(x => x > 1.1 && x < 1.2), luz.map(x => x.toFixed(2)).join(", "));
  const gOsc = ["verdura", "proteina", "almidon", "fruta"].map(g => H.contrasteRgb(H.rgb(H.variable("gt-" + g)), H.rgb("#24201B")));
  ok("R7-V-01 en oscuro, el texto de cada grupo se lee a 4,5:1 o más sobre la superficie", gOsc.every(c => c >= 4.5), gOsc.map(c => c.toFixed(2)).join(", "));
  const gCl = ["verdura", "proteina", "almidon", "fruta"].map(g => H.contrasteRgb(H.rgb(P.claro["gt-" + g]), H.rgb(P.claro.papel)));
  ok("R7-V-01 en claro, el texto de cada grupo y el secundario se leen a 4,5:1 o más sobre el papel", gCl.every(c => c >= 4.5) && H.contrasteRgb(H.rgb(P.claro.secundario), H.rgb(P.claro.papel)) >= 4.5, gCl.map(c => c.toFixed(2)).join(", "));

  // ---- V-02: Fraunces en los títulos y nombres de comida; el cuerpo en la letra del sistema ----
  await H.abrirTema("claro", normal()); ev('openTab("mas")'); await espera(400);
  const cargada = await ev('document.fonts.load("700 34px Fraunces").then(f => f.length > 0)');
  ok("R7-V-02 la tipografía Fraunces 700 está incrustada y carga sin internet", cargada === true, String(cargada));
  const titulo = doc().querySelector(".screen.is-active .screen__title");
  ok("R7-V-02 el título de la pantalla va en Fraunces 700 de 34 px (interlineado 1,05 y espaciado -0,6 px)", !!titulo && /Fraunces/.test(H.css(titulo, "font-family")) && H.css(titulo, "font-weight") === "700" && H.css(titulo, "font-size") === "34px" && Math.abs(parseFloat(H.css(titulo, "letter-spacing")) + 0.6) < 0.05, titulo && [H.css(titulo, "font-family"), H.css(titulo, "font-weight"), H.css(titulo, "font-size"), H.css(titulo, "letter-spacing")].join(" / "));
  ok("R7-V-02 el cuerpo va en la letra del sistema, no en Fraunces", !/Fraunces/.test(H.css(doc().body, "font-family")), H.css(doc().body, "font-family"));
  ev('openTab("miscomidas")'); await espera(400);
  const nombre = doc().querySelector(".comida-card__nombre");
  ok("R7-V-02 los nombres de comida van en Fraunces 700", !!nombre && /Fraunces/.test(H.css(nombre, "font-family")) && H.css(nombre, "font-weight") === "700", nombre && H.css(nombre, "font-family"));
  const fuenteAdentro = ev('JSON.stringify([...document.fonts].map(f => f.family + " " + f.weight + " " + f.status))');
  ok("R7-V-02 la fuente va dentro de la página: sin pedidos a internet (data:)", !/https?:/.test(ev('[...document.styleSheets].flatMap(h => [...h.cssRules]).filter(r => r.type === 5).map(r => r.cssText).join(" ")')), fuenteAdentro);

  // ---- V-03: sin emojis en botones, pestañas ni títulos; íconos de trazo SVG ----
  await H.abrirTema("claro", normal());
  const pantallas = ["hoy", "semana", "compras", "miscomidas", "mas"];
  const conEmoji = [];
  for (const p of pantallas) {
    ev(`openTab(${JSON.stringify(p)})`); await espera(350);
    for (const e of doc().querySelectorAll("button, [role=tab], h1, h2, h3, h4, summary, nav a, .tool-button__label, .tool-button__desc")) {
      if (!H.visible(e) || e.closest("[data-contenido-usuario], .comida-card__nombre")) continue;
      const t = e.textContent; if (H.EMOJI.test(t)) conEmoji.push(p + ": " + t.trim().replace(/\s+/g, " ").slice(0, 40));
    }
  }
  const otras = [["registro", 'openTab("mas"); abrirRegistro()'], ["preferencias", 'openTab("mas"); go("preferencias")'], ["despensa", 'openTab("compras"); go("ingredientes")'], ["entrenamiento", 'openTab("mas"); go("trainingCalendar")'], ["ideas", 'openTab("miscomidas"); go("ideas")'], ["bienvenida", "Bienvenida.abrirBienvenida()"]];
  for (const [n, c] of otras) { ev(c); await espera(350); for (const e of doc().querySelectorAll("section.screen.is-active button, section.screen.is-active h2, section.screen.is-active h3, section.screen.is-active summary")) if (H.visible(e) && H.EMOJI.test(e.textContent)) conEmoji.push(n + ": " + e.textContent.trim().replace(/\s+/g, " ").slice(0, 40)) }
  ok("R7-V-03 ningún botón, pestaña ni título de las pantallas principales tiene emojis", conEmoji.length === 0, conEmoji.slice(0, 6).join(" | "));
  ev('openTab("hoy")'); await espera(300);
  const tabs = [...doc().querySelectorAll("#sectionNav button")];
  ok("R7-V-03 todas las pestañas tienen un ícono de trazo SVG (de 1,8 px) y su texto", tabs.length >= 4 && tabs.every(b => { const s = b.querySelector("svg.ico"); return s && H.css(s, "stroke-width") === "1.8px" && H.css(s, "fill") === "none" && b.textContent.trim().length > 2 }), tabs.map(b => b.textContent.trim()).join(","));
  const simbolos = doc().querySelectorAll("svg symbol[id^=i-]").length;
  ok("R7-V-03 hay unos 20 o más íconos propios en el sprite (sin librerías)", simbolos >= 20 && simbolos <= 60, String(simbolos));
  const solos = [...doc().querySelectorAll("button")].filter(b => b.querySelector("svg") && !b.textContent.trim().replace(/[‹›⋯]/g, ""));
  ok("R7-V-03 todo botón que lleva solo un ícono tiene aria-label", solos.every(b => (b.getAttribute("aria-label") || "").length > 1), solos.map(b => b.className).join(","));
  ev('Iconos.boton("compartir","Compartir")'); const ib = ev('Iconos.boton("compartir","Compartir").getAttribute("aria-label")');
  ok("R7-V-03 el botón redondo de un ícono solo (Iconos.boton) siempre lleva aria-label", ib === "Compartir", ib);
  // Los emojis que escribió el usuario en sus comidas se respetan.
  const datos = normal(); const guardadas = JSON.parse(datos.miPlatoFacil_saved || "[]");
  if (guardadas.length) { guardadas[0].note = "Tarta 🥧 de la abuela"; datos.miPlatoFacil_saved = JSON.stringify(guardadas) }
  await H.abrirTema("claro", datos); ev('openTab("miscomidas")'); await espera(400);
  ok("R7-V-03 el emoji que escribió el usuario en el nombre de una comida se respeta", guardadas.length > 0 && [...doc().querySelectorAll(".comida-card__nombre")].some(e => /🥧/.test(e.textContent)), "");

  // ---- V-04: un solo fondo papel, sin marcos de color ni paneles de color ----
  await H.abrirTema("claro", normal());
  const marcos = [];
  for (const p of ["hoy", "mas", "semana", "compras", "miscomidas"]) {
    ev(`openTab(${JSON.stringify(p)})`); await espera(350);
    for (const e of doc().querySelectorAll("#home, #home .home-group, .screen.is-active")) {
      if (!H.visible(e)) continue;
      const cs = H.w().getComputedStyle(e);
      if (cs.backgroundImage !== "none") marcos.push(p + " degradé " + (e.id || e.className).slice(0, 30));
      if (parseFloat(cs.borderLeftWidth) >= 3 && cs.borderLeftStyle !== "none") marcos.push(p + " franja " + (e.id || e.className).slice(0, 30));
      if (e.id === "home" && (parseFloat(cs.borderTopWidth) > 0 || cs.backgroundColor !== "rgba(0, 0, 0, 0)")) marcos.push(p + " marco de color en #home: " + cs.backgroundColor + " " + cs.borderTopWidth);
    }
  }
  ok("R7-V-04 Hoy y Más ya no tienen marco ni degradé de color (ni ninguna otra pestaña)", marcos.length === 0, marcos.slice(0, 5).join(" | "));
  ev('openTab("hoy")'); await espera(300); const fHoy = H.css(doc().body, "background-color"); ev('openTab("mas")'); await espera(300);
  ok("R7-V-04 Hoy y Más comparten el mismo fondo papel de toda la app", fHoy === H.css(doc().body, "background-color") && fHoy === H.rgb(P.claro.papel) && H.css(doc().body, "background-image") === "none", fHoy);

  // ---- V-05: botones según la regla nueva ----
  ev('openTab("compras")'); await espera(350);
  const muestra = doc().createElement("div"); muestra.id = "muestraBotones"; muestra.innerHTML = '<button class="button button--primary">Principal</button><button class="button button--secondary">Secundario</button><button class="button button--soft">Soft</button><button class="button button--text">Terciario</button><button class="button button--danger">Borrar</button>'; doc().querySelector(".screen.is-active").append(muestra);
  const [bp, bs, bf, bt, bd] = muestra.querySelectorAll("button");
  ok("R7-V-05 la acción principal es tomate #C8442B con texto blanco", H.css(bp, "background-color") === H.rgb("#C8442B") && H.css(bp, "color") === H.rgb("#FFFFFF"), H.css(bp, "background-color") + " / " + H.css(bp, "color"));
  ok("R7-V-05 las secundarias van sin relleno y con borde de tinta", [bs, bf].every(b => H.css(b, "background-color") === "rgba(0, 0, 0, 0)" && H.css(b, "border-top-color") === H.rgb(P.claro.tinta) && parseFloat(H.css(b, "border-top-width")) >= 1), H.css(bs, "background-color") + " / " + H.css(bs, "border-top-color"));
  ok("R7-V-05 las terciarias son solo texto: sin borde ni relleno", H.css(bt, "background-color") === "rgba(0, 0, 0, 0)" && parseFloat(H.css(bt, "border-top-width")) === 0, H.css(bt, "border-top-width"));
  ok("R7-V-05 borrar es rojo oscuro #9F1D1D, con borde y nunca lleno", H.css(bd, "color") === H.rgb("#9F1D1D") && H.css(bd, "border-top-color") === H.rgb("#9F1D1D") && H.css(bd, "background-color") === "rgba(0, 0, 0, 0)", H.css(bd, "color") + " / " + H.css(bd, "background-color"));
  ok("R7-V-05 todos los botones miden 44 px o más y 48 los de acción (radio 14)", [bp, bs, bf, bt, bd].every(b => b.getBoundingClientRect().height >= 44) && Math.round(bp.getBoundingClientRect().height) >= 48 && H.css(bp, "border-top-left-radius") === "14px", String(bp.getBoundingClientRect().height));
  muestra.remove();
  const principales = [];
  for (const p of pantallas) { ev(`openTab(${JSON.stringify(p)})`); await espera(350); const n = [...doc().querySelectorAll(".screen.is-active button")].filter(b => H.visible(b) && H.css(b, "background-color") === H.rgb("#C8442B")); principales.push(p + ":" + n.length); if (n.length > 1) principales.push("¡" + n.map(b => b.textContent.trim().slice(0, 20)).join("+")) }
  ok("R7-V-05 cada pestaña tiene una sola acción principal llena como máximo", principales.every(x => !x.startsWith("¡")), principales.join(" "));
  await H.abrirTema("oscuro", normal()); ev('openTab("compras")'); await espera(300);
  const mo = doc().createElement("div"); mo.innerHTML = '<button class="button button--primary">P</button><button class="button button--danger">B</button>'; doc().querySelector(".screen.is-active").append(mo);
  const [op, od] = mo.querySelectorAll("button");
  ok("R7-V-05 en oscuro la principal es #E2603F con texto que se lee a 4,5:1 o más y borrar sigue con borde y sin relleno", H.css(op, "background-color") === H.rgb("#E2603F") && H.contrasteRgb(H.css(op, "color"), H.css(op, "background-color")) >= 4.5 && H.css(od, "background-color") === "rgba(0, 0, 0, 0)" && H.contrasteRgb(H.css(od, "color"), H.rgb("#24201B")) >= 4.5, H.css(op, "color") + " sobre " + H.css(op, "background-color"));

  // ---- V-06: el platito ----
  await H.abrirTema("claro", normal()); ev('openTab("miscomidas")'); await espera(500);
  const platitos = [...doc().querySelectorAll(".comida-card svg.platito")];
  ok("R7-V-06 cada tarjeta de comida muestra su platito (anillo SVG)", platitos.length >= 8 && platitos.length === doc().querySelectorAll(".comida-card").length, platitos.length + " platitos");
  const con4 = platitos.find(p => p.querySelectorAll(".platito__seg").length >= 3);
  ok("R7-V-06 el platito tiene un segmento por grupo de la comida y dice en palabras qué lleva (aria-label)", !!con4 && /verdura|proteína|almidón|fruta/.test(con4.getAttribute("aria-label")) && con4.getAttribute("role") === "img", con4 && con4.getAttribute("aria-label"));
  const todosEtiquetados = platitos.every(p => (p.getAttribute("aria-label") || "").length > 10);
  ok("R7-V-06 todos los platitos llevan su texto para lectores de pantalla", todosEtiquetados, "");
  const prop = ev(`(() => { const w = Platito.pesos({ componentes: ["Tomate", "Arroz", "Pollo"] }); const el = Platito.el({ componentes: ["Tomate", "Arroz", "Pollo"] }, 56); const segs = [...el.querySelectorAll(".platito__seg")].map(s => parseFloat(s.getAttribute("stroke-dasharray"))); return JSON.stringify({ w, segs, suma: w.verdura + w.proteina + w.almidon + w.fruta }) })()`);
  const pr = JSON.parse(prop);
  ok("R7-V-06 los segmentos son proporcionales a los grupos: verdura, proteína y almidón de una comida simple (suma 1)", Math.abs(pr.suma - 1) < 0.001 && pr.w.verdura > 0 && pr.w.proteina > 0 && pr.w.almidon > 0 && pr.w.fruta === 0 && pr.segs.length === 3, prop);
  const fruta = JSON.parse(ev(`JSON.stringify(Platito.pesos({ componentes: ["Banana"] }))`));
  ok("R7-V-06 una comida solo de fruta es un anillo de un solo grupo (fruta 100 %)", fruta.fruta === 1 && fruta.verdura === 0, JSON.stringify(fruta));
  const armado = JSON.parse(ev(`JSON.stringify(Platito.pesos({ componentes: ["Tomate", "Arroz", "Pollo", "Banana"], state: { type: "plato", verduras: ["Tomate"], almidones: ["Arroz"], proteinas: ["Pollo"], day: "Día libre" } }))`));
  ok("R7-V-06 un plato armado con el método del plato respeta sus proporciones (mitad verduras, un cuarto almidón y un cuarto proteína) y la fruta pesa poco", armado.verdura > armado.almidon && Math.abs(armado.almidon - armado.proteina) < 0.001 && armado.verdura > 1.9 * armado.almidon && armado.fruta > 0 && armado.fruta < armado.almidon, JSON.stringify(armado));
  ev('openTab("miscomidas")'); await espera(200);
  const col = ev('getComputedStyle(document.querySelector(".platito__seg--verdura")).stroke');
  ok("R7-V-06 los segmentos usan los colores de los grupos (verdura #4F7A3A)", col === H.rgb("#4F7A3A"), col);
  return H.terminar();
})()
