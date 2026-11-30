// Design-system battery: consistent buttons, destructive actions, selection colours, chips, checkboxes, home cards.
(async () => {
  const R = window.R2, { wait, results, reset, setSaved, setPlan, setStock, tradPlate } = R; const T = results();
  const $ = id => document.getElementById(id);
  const css = (el, p) => getComputedStyle(el).getPropertyValue(p).trim();
  const green = () => css(document.documentElement, '--green');
  const rgb = hex => { const h = hex.replace('#', ''); return `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})` };
  reset();
  // D1 Inicio: todas las entradas son tarjetas iguales (emoji, título y descripción)
  go('home');
  // v15.3: cada entrada es un hijo de la grilla de Atajos o de Más. "Armar una comida" es una tarjeta con sus dos opciones.
  // v19.5 (R5-H-05): los atajos de Hoy son botones del mismo formato (.hoy-botones), no tarjetas; las tarjetas son las de Más.
  const homeButtons = [...document.querySelectorAll('#sectionSettings .tools-grid > *')];
  const notCards = homeButtons.filter(b => !b.classList.contains('tool-button') || !b.querySelector('.tool-button__emoji') || !b.querySelector('.tool-button__label') || !b.querySelector('.tool-button__desc')).map(b => b.textContent.trim().slice(0, 30));
  // v15.3: 3 atajos en Hoy y 7 entradas en Más (antes: 9 tarjetas).
  T.ok('D1 todas las entradas del inicio son tarjetas iguales', homeButtons.length >= 8 && notCards.length === 0, notCards.join(' | '));
  // D2 Tema: la tarjeta muestra el tema elegido
  const before = localStorage.getItem('miPlatoFacil_theme');
  localStorage.setItem('miPlatoFacil_theme', 'dark'); Interfaz.applyTheme();
  const darkLabel = $('themeToggle').querySelector('.tool-button__label').textContent;
  localStorage.setItem('miPlatoFacil_theme', 'light'); Interfaz.applyTheme();
  const lightLabel = $('themeToggle').querySelector('.tool-button__label').textContent;
  if (before === null) localStorage.removeItem('miPlatoFacil_theme'); else localStorage.setItem('miPlatoFacil_theme', before); Interfaz.applyTheme();
  T.ok('D2 la tarjeta de tema muestra el tema elegido', darkLabel === 'Tema: Oscuro' && lightLabel === 'Tema: Claro', darkLabel + ' / ' + lightLabel);
  // D3 Todo lo que borra datos guardados se ve como destructivo (rojo)
  setSaved([tradPlate('t1', ['Papa'], ['Tomate'], ['Merluza'])]);
  setPlan([['lunes', 'almuerzo', 't1']]);
  setStock([['Papa', 2, 'kg']]);
  const wrong = [];
  for (const s of document.querySelectorAll('section.screen[id]')) {
    go(s.id); if (s.id === 'ingredientes') showRecipeView('browse');
    s.querySelectorAll('details').forEach(d => { d.open = true });
    await wait(40);
    for (const b of s.querySelectorAll('button')) {
      const t = b.textContent.trim();
      if (/^(Eliminar|Borrar|Vaciar|Quitar|Limpiar preferencias)/.test(t) && !b.classList.contains('button--danger') && !b.classList.contains('filter-chip--danger')) wrong.push(s.id + ': ' + t);
    }
  }
  go('home');
  T.ok('D3 todos los botones que borran se ven en rojo', wrong.length === 0, wrong.join(' | '));
  // D4 Un solo tono para los botones secundarios
  const soft = document.querySelector('.button--soft'), second = document.querySelector('.button--secondary');
  T.ok('D4 los botones secundarios tienen un solo color', !!soft && !!second && css(soft, 'background-color') === css(second, 'background-color') && css(soft, 'color') === css(second, 'color'), css(soft, 'background-color') + ' / ' + (second && css(second, 'background-color')));
  // D5 Botones que alternan: el activo se distingue y usa el verde de la app
  go('compras'); await wait(20);
  // v15.4: el filtro "Pendientes | Todos" salió (los tachados quedan a la vista); el botón que alterna es el segmento "Lista | Despensa".
  const pend = document.querySelector('#compras [data-compras-vista="lista"]'), all = $('comprasDespensa');
  const pressed = [pend, all].find(b => b && b.getAttribute('aria-pressed') === 'true'), other = [pend, all].find(b => b !== pressed);
  // Ronda 7 (V-05): una sola acción principal llena por pantalla; el filtro activo se marca con el borde y el tinte de la acción, no con un fondo lleno.
  T.ok('D5 en Compras se nota cuál filtro está activo', !!pressed && !!other && css(pressed, 'border-top-color') === rgb(green()) && css(pressed, 'background-color') !== css(other, 'background-color'));
  // D6 Opción elegida (Usar almidones/proteínas) en verde, no en naranja
  go('lunch_carb'); await wait(20);
  const sel = document.querySelector('#lunch_carb .toggle-button.is-selected');
  const ref = document.createElement('button'); ref.className = 'choice is-selected'; document.body.append(ref);
  const refBorder = css(ref, 'border-top-color'), refBg = css(ref, 'background-color'); ref.remove();
  const orange = rgb(css(document.documentElement, '--orange'));
  // Ronda 7: todo lo elegido se marca con el tomate de la acción (ya no hay un naranja aparte): la prueba comprueba que se marque igual en toda la app.
  T.ok('D6 la opción elegida se marca igual que el resto', !!sel && css(sel, 'border-top-color') === refBorder && css(sel, 'background-color') === refBg, sel && css(sel, 'border-top-color') + ' vs ' + refBorder);
  // D7 Chips con la misma altura en toda la app
  const heights = new Set();
  // v15.3: también Ideas (con Buscar con filtros y Con lo que tengo abiertos), el detalle, Preferencias, la bienvenida y la hoja "+ Nueva".
  const medir = sel => document.querySelectorAll(sel).forEach(c => { if (c.getClientRects().length) heights.add(Math.round(c.getBoundingClientRect().height)) });
  for (const id of ['misplatos', 'ingredientes', 'trainingCalendar', 'ideas', 'comida', 'preferencias', 'bienvenida']) {
    go(id); if (id === 'ideas') { showRecipeView('browse'); abrirIdeas(true) } if (id === 'bienvenida') Bienvenida.abrirBienvenida();
    await wait(30); medir('#' + id + ' .filter-chip')
  }
  // v15.5: el Registro, con sus plegables abiertos.
  abrirRegistro(); document.querySelectorAll('#registro details').forEach(d => { d.open = true }); await wait(40); medir('#registro .filter-chip, #registro .button');
  document.querySelectorAll('#registro details').forEach(d => { d.open = false });
  go('misplatos'); document.querySelector('#misplatos [data-comida-nueva]').click(); await wait(30); medir('.hoja .filter-chip, .hoja .tool-button'); hoja.cerrar();
  ideasConLoQueTengo = false; pintarFiltroConLoQueTengo(); restart();
  go('home');
  T.ok('D7 los chips tienen todos la misma altura mínima (44 px)', [...heights].length > 0 && [...heights].every(h => h >= 44), [...heights].join(','));
  // D8 Casillas de tamaño normal y en línea con su texto
  // v15.3: las casillas están en Ideas (Buscar con filtros) y en Preferencias.
  for (const id of ['ingredientes', 'ideas', 'comida', 'recetaEditar', 'preferencias', 'fuentes']) document.querySelectorAll('#' + id + ' details').forEach(d => { d.open = true });
  go('preferencias'); await wait(30);
  const boxesPref = ['recipeApplyAvoid'].map($).filter(b => b && b.getClientRects().length);
  showRecipeView('browse'); await wait(30);
  const boxes = boxesPref.concat(['recipeRecommendPantry', 'recipeRecommendCosts'].map($).filter(Boolean).filter(b => b.getClientRects().length));
  T.ok('D8 las casillas tienen tamaño normal', boxes.length >= 1 && boxes.every(b => b.getBoundingClientRect().width <= 24 && b.getBoundingClientRect().height <= 24), boxes.map(b => Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height)).join(' '));

  // ---- Ronda 7 · V-07: las reglas del sistema visual, medidas en todas las pantallas, en claro y en oscuro ----
  // Mide la pantalla que se ve: contraste (4,5:1, o 3:1 en texto grande), objetivos de 44 px y cuántas acciones principales (tomate lleno) hay.
  const medirR7 = () => {
    const rgba = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b) };
    const mezcla = (a, b) => ({ r: a.r * a.a + b.r * (1 - a.a), g: a.g * a.a + b.g * (1 - a.a), b: a.b * a.a + b.b * (1 - a.a), a: 1 });
    const visible = e => { if (!e || !e.getClientRects().length) return false; if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; return true };
    const nombre = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '')) + ' «' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24) + '»';
    const fondo = e => { const cadena = []; for (let p = e; p; p = p.parentElement) cadena.unshift(p); let b = rgba(getComputedStyle(document.body).backgroundColor); if (!b || b.a < 1) b = { r: 255, g: 255, b: 255, a: 1 }; const bases = [b]; let res = [b]; for (const p of cadena) { const cs = getComputedStyle(p), c = rgba(cs.backgroundColor); if (c && c.a > 0) res = res.map(x => mezcla(c, x)); if (cs.backgroundImage !== 'none') { const g = [...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(x => rgba(x[0])); if (!/gradient/.test(cs.backgroundImage) || !g.length) return null; res = g.flatMap(c => res.map(x => mezcla(c, x))) } } return res };
    const raices = [...document.querySelectorAll('section.screen.is-active, .hoja:not([hidden]), #sectionNav, #bottom.is-visible')];
    const contraste = [], chicos = [], principales = [];
    const accion = rgba(getComputedStyle(document.documentElement).getPropertyValue('--accion').trim().startsWith('#') ? (h => { h = h.trim().replace('#', ''); return `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})` })(getComputedStyle(document.documentElement).getPropertyValue('--accion')) : 'rgb(0,0,0)');
    for (const raiz of raices) for (const e of raiz.querySelectorAll('*')) {
      if (!visible(e)) continue;
      const cs = getComputedStyle(e);
      if (/^(BUTTON|SUMMARY)$/.test(e.tagName) || e.getAttribute('role') === 'button') {
        const r = e.getBoundingClientRect();
        if (!e.disabled && (r.height < 43.5 || r.width < 43.5) && !e.closest('[hidden]')) chicos.push(nombre(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
        const bg = rgba(cs.backgroundColor);
        if (e.tagName === 'BUTTON' && bg && bg.a > 0.99 && Math.abs(bg.r - accion.r) + Math.abs(bg.g - accion.g) + Math.abs(bg.b - accion.b) < 4 && r.height >= 40) principales.push(nombre(e));
      }
      const tiene = [...e.childNodes].some(n => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent));
      if (!tiene || e.disabled || e.closest('[disabled],[aria-disabled=true],fieldset:disabled,svg,canvas,img')) continue;
      const t = rgba(cs.color), fs = fondo(e); if (!t || !fs) continue;
      let op = 1; for (let p = e; p; p = p.parentElement) op *= Number(getComputedStyle(p).opacity);
      let peor = 99; for (const f of fs) { const x = mezcla({ ...t, a: t.a * op }, f), a = lum(x), b = lum(f), c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (c < peor) peor = c }
      const px = parseFloat(cs.fontSize), grande = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700);
      if (peor < (grande ? 3 : 4.5)) contraste.push(peor.toFixed(2) + ' ' + nombre(e));
    }
    return { contraste, chicos, principales };
  };
  const recorrerR7 = async tema => {
    const quieto = document.createElement('style'); quieto.textContent = '*{animation:none!important;transition:none!important}'; document.head.append(quieto);
    localStorage.setItem('miPlatoFacil_theme', tema); Interfaz.applyTheme();
    const res = {};
    for (const s of document.querySelectorAll('section.screen[id]')) {
      go(s.id); if (s.id === 'ingredientes') showRecipeView('browse');
      await wait(40); res[s.id] = medirR7();
    }
    go('home'); await wait(30); quieto.remove();
    return res;
  };
  const tema0 = localStorage.getItem('miPlatoFacil_theme');
  const rClaro = await recorrerR7('light'), rOscuro = await recorrerR7('dark');
  if (tema0 === null) localStorage.removeItem('miPlatoFacil_theme'); else localStorage.setItem('miPlatoFacil_theme', tema0); Interfaz.applyTheme();
  const juntar = (r, k) => Object.entries(r).flatMap(([id, m]) => m[k].map(x => id + ': ' + x));
  const celdasR7 = Object.keys(rClaro).length;
  T.ok('R7-V-07 el contraste de todo el texto es de 4,5:1 o más (3:1 en texto grande) en las ' + celdasR7 + ' pantallas, en claro', celdasR7 >= 25 && juntar(rClaro, 'contraste').length === 0, juntar(rClaro, 'contraste').slice(0, 6).join(' | '));
  T.ok('R7-V-07 el contraste de todo el texto es de 4,5:1 o más (3:1 en texto grande) en las ' + celdasR7 + ' pantallas, en oscuro', juntar(rOscuro, 'contraste').length === 0, juntar(rOscuro, 'contraste').slice(0, 6).join(' | '));
  T.ok('R7-V-07 todos los botones miden 44 px o más de alto y de ancho en todas las pantallas', juntar(rClaro, 'chicos').length === 0, juntar(rClaro, 'chicos').slice(0, 8).join(' | '));
  const masDeUna = Object.entries(rClaro).filter(([, m]) => m.principales.length > 1).map(([id, m]) => id + ': ' + m.principales.join(' + '));
  T.ok('R7-V-07 cada pantalla tiene una sola acción principal llena (tomate), en claro', masDeUna.length === 0, masDeUna.slice(0, 6).join(' | '));
  const masDeUnaO = Object.entries(rOscuro).filter(([, m]) => m.principales.length > 1).map(([id, m]) => id + ': ' + m.principales.join(' + '));
  T.ok('R7-V-07 cada pantalla tiene una sola acción principal llena (tomate), en oscuro', masDeUnaO.length === 0, masDeUnaO.slice(0, 6).join(' | '));
  go('home');
  return T;
})()
