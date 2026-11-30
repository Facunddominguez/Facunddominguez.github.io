// Ayudas de las pruebas de la Ronda 7 (Etapas 56 a 64). run_all.js lo carga después de r6_base.js: define window.R7H y window.R7PALETA.
// Las pruebas de la Ronda 7 miran la pantalla (colores calculados, tamaños, textos visibles, botones que existen o no, contraste medido), no el código.
// Cada nombre de prueba empieza con el código del ítem (R7-V-01) y un espacio. La referencia de cada valor es docs/diseno-ronda-7.md.
window.R7PALETA = {
  claro: { papel: "#F5EFE3", superficie: "#FFFDF8", tinta: "#1E1A16", secundario: "#6E6253", linea: "#E2D8C6", accion: "#C8442B", nota: "#F0E5CE", "on-nota": "#6B500E", "g-verdura": "#4F7A3A", "g-proteina": "#B5523B", "g-almidon": "#C99A2E", "g-fruta": "#E07A2E", "gt-verdura": "#3E6230", "gt-proteina": "#8E3E2C", "gt-almidon": "#7D5F12", "gt-fruta": "#9A4D12", peligro: "#9F1D1D" },
  oscuro: { papel: "#1A1714", superficie: "#24201B", tinta: "#F2EADB", secundario: "#B3A794", linea: "#3A332B", accion: "#E2603F" }
};
window.R7H = (ancho0 = 390) => {
  const H = window.R6H(ancho0);
  const rgb = hex => { const h = hex.replace("#", ""); return `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})` };
  const hsl = hex => { const h = hex.replace("#", ""); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return (mx + mn) / 2 };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) };
  const nums = s => (/rgba?\(([^)]+)\)/.exec(s) || [0, "0,0,0"])[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
  const contrasteRgb = (a, b) => { const x = lum(nums(a)), y = lum(nums(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) };
  const css = (el, p) => H.w().getComputedStyle(el).getPropertyValue(p).trim();
  const variable = nombre => css(H.doc().documentElement, "--" + nombre).toUpperCase();
  // Abre la app en claro o en oscuro con esos datos.
  // El reloj de la app queda fijado desde que arranca (lunes 26/10/2026, 12:00) para que nada dependa del día real en que corre la batería; opciones.fecha = null lo deja suelto.
  const abrirTema = async (tema, datos, opciones) => H.abrir({ ...H.MARCA, ...(datos || {}), miPlatoFacil_theme: tema === "oscuro" ? "dark" : "light" }, { fecha: ["2026-10-26", "12:00:00"], ...(opciones || {}) });
  const sinAnimar = () => { const d = H.doc(), s = d.createElement("style"); s.textContent = "*{animation:none!important;transition:none!important}"; d.head.append(s) };
  const EMOJI = /\p{Extended_Pictographic}/u;
  return { ...H, rgb, hsl, nums, contrasteRgb, css, variable, abrirTema, sinAnimar, EMOJI };
};
