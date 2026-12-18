// R7 · Etapa 63 (Oscuro y accesibilidad): ítems D-01 y D-02 de docs/ronda-7-lista.md. Jueves 26/11/2026 12:00, con el respaldo de ejemplo. Miran la pantalla.
(async () => {
  const H = R7H(), { ok, espera } = H, P = R7PALETA;
  const ev = x => H.ev(x), doc = () => H.doc(), css = H.css, norm = H.norm;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const normal = () => JSON.parse(JSON.stringify(R0)).data;
  const armada = 'openTab("semana"); await ArmameSemana.correr("todo"); ';
  // Todo lo que se mide: las pestañas, las pantallas de adentro y las hojas, con datos. Cada una es [nombre, js que la deja a la vista].
  const IDEA = 'const idea = data.menuCatalog.find(x => x.pasos && x.pasos.length && x.cantidades && x.cantidades.length); const g = IdeasHoja.guardarIdea(idea).item; ';
  const ESCENAS = [
    ["hoy", 'openTab("hoy")'],
    ["semana", 'openTab("semana")'],
    ["lista", 'openTab("compras")'],
    ["recetas", 'openTab("miscomidas")'],
    ["más", 'openTab("mas")'],
    ["ficha", 'openTab("miscomidas"); { ' + IDEA + 'Comidas.abrirComida("plato", g.id) }'],
    ["ficha ⋯", 'openTab("miscomidas"); { ' + IDEA + 'Comidas.abrirComida("plato", g.id) } document.querySelector("#comida [data-comida-menu]").click()'],
    ["ficha agregar", 'openTab("miscomidas"); { ' + IDEA + 'Comidas.abrirComida("plato", g.id); Comidas.abrirAgregarComida() }'],
    ["modo cocina", 'openTab("miscomidas"); { ' + IDEA + 'Comidas.abrirComida("plato", g.id); ModoCocina.abrir() }'],
    ["nueva comida", 'openTab("miscomidas"); Comidas.abrirNuevaComida()'],
    ["lista ⋯", 'openTab("compras"); document.querySelector("#compras [data-compras-menu]").click()'],
    ["lista período", 'openTab("compras"); document.querySelector("#compras [data-compras-periodo=proxima]").click()'],
    ["semana ⋯", 'openTab("semana"); document.querySelector("#plan [data-plan-menu]").click()'],
    ["despensa", 'openTab("compras"); go("ingredientes")'],
    ["ideas", 'openTab("miscomidas"); abrirIdeas(false)'],
    ["preferencias", 'openTab("mas"); go("preferencias")'],
    ["registro", 'openTab("mas"); abrirRegistro()'],
    ["respaldo", 'openTab("mas"); go("backupScreen")']
  ];
  // Mide la pantalla y las hojas que se ven. w = ventana de la app.
  const medir = w => {
    const d = w.document, gcs = e => w.getComputedStyle(e);
    const rgba = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b) };
    const mezcla = (a, b) => ({ r: a.r * a.a + b.r * (1 - a.a), g: a.g * a.a + b.g * (1 - a.a), b: a.b * a.a + b.b * (1 - a.a), a: 1 });
    const visible = e => { if (!e || !e.getClientRects().length) return false; if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 };
    const nombre = e => (e.id ? "#" + e.id : e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "")) + " «" + (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 22) + "»";
    const fondo = e => { const cadena = []; for (let p = e; p; p = p.parentElement) cadena.unshift(p); let b = rgba(gcs(d.body).backgroundColor); if (!b || b.a < 1) b = { r: 255, g: 255, b: 255, a: 1 }; let res = [b]; for (const p of cadena) { const cs = gcs(p), c = rgba(cs.backgroundColor); if (c && c.a > 0) res = res.map(x => mezcla(c, x)); if (cs.backgroundImage !== "none") { const g = [...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(x => rgba(x[0])); if (!/gradient/.test(cs.backgroundImage) || !g.length) return null; res = g.flatMap(c => res.map(x => mezcla(c, x))) } } return res };
    const raices = [...d.querySelectorAll("section.screen.is-active, .hoja-fondo:not([hidden]), .cocina, #sectionNav, #bottom.is-visible")];
    const contraste = [], chicos = [], sinEtiqueta = [], orden = [], desbordan = [];
    for (const raiz of raices) {
      for (const e of [raiz, ...raiz.querySelectorAll("*")]) {
        if (!visible(e)) continue;
        const cs = gcs(e);
        const tiene = [...e.childNodes].some(n => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent));
        if (tiene && !e.closest("svg,canvas,img")) {
          const px = parseFloat(cs.fontSize);
          if (px < 13 && !(px >= 12 && cs.textTransform === "uppercase")) chicos.push(px + " px " + nombre(e));
          if (!e.disabled && !e.closest("[disabled],[aria-disabled=true],fieldset:disabled")) {
            const t = rgba(cs.color), fs = fondo(e);
            if (t && fs) {
              let op = 1; for (let p = e; p; p = p.parentElement) op *= Number(gcs(p).opacity);
              let peor = 99; for (const f of fs) { const x = mezcla({ ...t, a: t.a * op }, f), a = lum(x), b = lum(f), c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (c < peor) peor = c }
              const grande = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700);
              if (peor < (grande ? 3 : 4.5)) contraste.push(peor.toFixed(2) + " " + nombre(e))
            }
          }
        }
        if (/^(BUTTON|A)$/.test(e.tagName) && tiene && e.scrollWidth > e.clientWidth + 1 && gcs(e).display !== "inline") desbordan.push(nombre(e) + " " + e.clientWidth + "/" + e.scrollWidth);
        if (/^(BUTTON|A)$/.test(e.tagName) || e.getAttribute("role") === "button") {
          const letras = /[\p{L}\p{N}]/u.test((e.textContent || "").replace(/\s+/g, ""));
          if (!letras && !(e.getAttribute("aria-label") || "").trim() && !e.getAttribute("aria-labelledby") && !(e.getAttribute("title") || "").trim()) sinEtiqueta.push(nombre(e))
        }
      }
      // Orden de tabulación: el del documento, sin tabindex positivo y de arriba hacia abajo (lo fijo, como la barra de abajo, va al final y no cuenta).
      const foc = [...raiz.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")].filter(e => visible(e) && !e.disabled && e.tabIndex >= 0 && !e.closest("[inert]"));
      foc.forEach(e => { if (Number(e.getAttribute("tabindex")) > 0) orden.push("tabindex positivo " + nombre(e)) });
      let ant = null;
      for (const e of foc) {
        let fijo = false; for (let p = e; p && p !== d.body; p = p.parentElement) if (gcs(p).position === "fixed") fijo = true;
        if (fijo) continue;
        const top = e.getBoundingClientRect().top + w.scrollY;
        if (ant && top < ant.top - 24) orden.push("salta hacia arriba: " + nombre(ant.e) + " → " + nombre(e));
        ant = { e, top }
      }
    }
    return { contraste, chicos, sinEtiqueta, orden, desbordan };
  };
  const recorrer = async (tema) => {
    await H.abrirTema(tema, normal(), { fecha: ["2026-11-26", "12:00:00"] }); H.sinAnimar();
    ev('(async () => {' + armada + '})()'); await espera(1200);
    const res = {};
    // Además de las escenas, cada una de las pantallas de la app, una por una (con el modo simple apagado: todas las funciones a la vista).
    const ids = JSON.parse(ev('JSON.stringify([...document.querySelectorAll("section.screen[id]")].map(s => s.id))'));
    const todas = ESCENAS.concat(ids.map(id => ["pantalla " + id, `go(${JSON.stringify(id)}); if (${JSON.stringify(id)} === "ingredientes") showRecipeView("browse")`]));
    for (const [n, js] of todas) {
      try { ev(`try { if (typeof hoja !== "undefined") hoja.cerrar(); if (typeof ModoCocina !== "undefined" && ModoCocina.abierto()) ModoCocina.cerrar() } catch (e) {}`); ev(js); } catch (e) { res[n] = { error: String(e) }; continue }
      await espera(500);
      res[n] = medir(H.w());
    }
    ev(`try { hoja.cerrar() } catch (e) {}`);
    return res;
  };
  const juntar = (r, k) => Object.entries(r).flatMap(([n, m]) => m.error ? [n + ": error " + m.error] : m[k].map(x => n + ": " + x));
  // Para el detalle: cada selector una sola vez (sin el texto), con las escenas donde aparece.
  const unicos = lista => { const m = new Map(); for (const x of lista) { const [esc, ...r] = x.split(": "); const k = r.join(": "); m.set(k, (m.get(k) || new Set()).add(esc)) } return [...m].map(([k, v]) => k + " (" + [...v].join(", ") + ")") };
  try {
    const oscuro = await recorrer("oscuro");
    ok("R7-D-01 las escenas se abrieron todas (pantallas, hojas y modo cocina) en oscuro", Object.keys(oscuro).length >= ESCENAS.length + 25 && !juntar(oscuro, "contraste").some(x => /error/.test(x)), Object.entries(oscuro).filter(([, m]) => m.error).map(([n, m]) => n + " " + m.error).join(" | "));
    // Los colores de la especificación en oscuro.
    const pal = P.oscuro, v = n => H.variable(n);
    ok("R7-D-01 los colores del tema oscuro son los de la especificación (fondo, superficie, texto, secundario, líneas y acción)", v("papel") === pal.papel.toUpperCase() && v("superficie") === pal.superficie.toUpperCase() && v("tinta") === pal.tinta.toUpperCase() && v("secundario") === pal.secundario.toUpperCase() && v("linea") === pal.linea.toUpperCase() && v("accion") === pal.accion.toUpperCase(), [v("papel"), v("superficie"), v("tinta"), v("secundario"), v("linea"), v("accion")].join(" "));
    ok("R7-D-01 el texto se lee con contraste de 4,5:1 (3:1 en texto grande) en todas las pantallas y hojas, medido", juntar(oscuro, "contraste").length === 0, juntar(oscuro, "contraste").slice(0, 8).join(" | "));
    ok("R7-D-01 el fondo de la app es el papel oscuro y las hojas son de superficie oscura", css(doc().body, "background-color") === H.rgb(pal.papel), css(doc().body, "background-color"));
    const claro = await recorrer("claro");
    ok("R7-D-01 el texto también se lee con 4,5:1 en claro en todas las escenas (nada se rompió al ajustar el oscuro)", juntar(claro, "contraste").length === 0, juntar(claro, "contraste").slice(0, 8).join(" | "));

    // ---- D-02 ----
    ok("R7-D-02 ningún texto mide menos de 13 px (salvo las etiquetas en mayúsculas de 12 px) en todas las pantallas y hojas", juntar(claro, "chicos").length === 0, unicos(juntar(claro, "chicos")).slice(0, 40).join(" | "));
    // El Registro con filas anotadas (lunes 26/10, la semana con comidas del respaldo de ejemplo) tiene botones 'Quitar' en filas apretadas.
    await H.abrirTema("claro", normal(), { fecha: ["2026-10-26", "12:00:00"] }); H.sinAnimar();
    ev('openTab("mas"); abrirRegistro()'); await espera(600);
    const reg = medir(H.w()), quitar = [...doc().querySelectorAll("#registro button")].filter(b => /^Quitar$/.test(norm(b.textContent)) && H.visible(b));
    ok("R7-D-02 el texto de ningún botón se sale de su borde (por ejemplo el 'Quitar' de las filas del Registro, que se ve entero y de 70 px o más)", quitar.length >= 2 && quitar.every(b => b.getBoundingClientRect().width >= 70) && reg.desbordan.length === 0 && juntar(claro, "desbordan").length === 0, quitar.length + " botones Quitar · " + reg.desbordan.concat(unicos(juntar(claro, "desbordan"))).slice(0, 6).join(" | "));
    ok("R7-D-02 todos los botones que son solo un ícono (⋯, −, +, redondos) tienen aria-label", juntar(claro, "sinEtiqueta").length === 0, juntar(claro, "sinEtiqueta").slice(0, 8).join(" | "));
    ok("R7-D-02 el orden de tabulación va de arriba hacia abajo en todas las pantallas y no hay tabindex positivo", juntar(claro, "orden").length === 0, juntar(claro, "orden").slice(0, 6).join(" | "));
  } catch (e) { H.T.push("FALLA excepción en la batería: " + String(e.stack).split("\n").slice(0, 4).join(" | ")) }
  return H.terminar();
})()
