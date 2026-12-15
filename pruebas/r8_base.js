// Ayudas de las pruebas de la Ronda 8 (Etapas 65 a 79). run_all.js lo carga después de r7_base.js: define window.R8H.
// R8H() devuelve todo lo de R7H() (y por lo tanto R6H() y R5H()) y suma lo del armado: recorrerlo con toques de verdad, contarlos y mirar en qué pantalla se está.
// Las pruebas de la Ronda 8 miran la pantalla y lo guardado (texto visible, botones, claves escritas o no escritas, lo que arma Armame), no el código.
// Cada nombre de prueba empieza con el código del ítem (R8-M-01) y un espacio. Las referencias son docs/diseno-ronda-8.md y docs/recetario.md.
window.R8H = (ancho0 = 390) => {
  const H = window.R7H(ancho0);
  const { espera, ev, doc, visible } = H;
  let toques = 0;
  // Un toque del usuario: cuenta para las metas de toques (los textos escritos no cuentan, como pide la lista).
  const toque = async (el, ms = 200) => { if (!el) throw new Error("no hay elemento para tocar"); toques++; el.click(); await espera(ms) };
  const contarToques = () => toques;
  const reiniciarToques = () => { toques = 0 };
  const q = s => doc().querySelector(s), qa = s => [...doc().querySelectorAll(s)];
  const pantallaArmado = () => { const r = doc().getElementById("bienvenida"); return r && r.classList.contains("is-active") && doc().body.classList.contains("armando") ? r.dataset.armadoPantalla : null };
  const botonPrincipal = () => doc().getElementById("armadoSiguiente");
  const botonSecundario = () => doc().getElementById("armadoSaltar");
  const atrasArmado = () => doc().getElementById("armadoAtras");
  const ordenArmado = () => ev("ArmadoInicial.activas()");
  // Espera (hasta 6 s) a que el armado llegue a esa pantalla (por ejemplo, "armando" se pasa solo a "listo").
  const esperarPantalla = async (id, ms = 6000) => { for (let t = 0; t < ms / 50 && pantallaArmado() !== id; t++) await espera(50); return pantallaArmado() === id };
  // Toca "Siguiente" (el botón principal) hasta llegar a esa pantalla, con las respuestas que vienen marcadas. Devuelve los toques que hizo.
  const avanzarHasta = async id => {
    const antes = toques;
    for (let n = 0; n < 40 && pantallaArmado() !== id; n++) {
      const actual = pantallaArmado();
      if (actual === "armando") { await esperarPantalla("listo"); continue }
      const b = botonPrincipal();
      if (!b || b.disabled) throw new Error("no se puede avanzar desde " + actual);
      await toque(b, 160);
    }
    if (pantallaArmado() === "armando") await esperarPantalla("listo");
    return toques - antes;
  };
  // Recorre todo el armado con lo marcado hasta "Tu semana está lista".
  const completarArmado = async () => { await avanzarHasta("listo"); return pantallaArmado() === "listo" };
  const claves = () => Object.keys(localStorage).filter(k => k.startsWith("miPlatoFacil_")).sort();
  return { ...H, toque, contarToques, reiniciarToques, q, qa, pantallaArmado, botonPrincipal, botonSecundario, atrasArmado, ordenArmado, esperarPantalla, avanzarHasta, completarArmado, claves };
};
// Para las baterías viejas que no usan R5H (e4_comidas, e14_presupuesto…): recorrer el armado de una app abierta en el marco `w`, con toques de verdad.
// R8_ARMADO.pantalla(w) → id de la pantalla del armado (o null); R8_ARMADO.avanzar(w, "listo", tocar) toca "Siguiente" hasta llegar y devuelve los toques.
window.R8_ARMADO = {
  pantalla: w => { const r = w.document.getElementById("bienvenida"); return r && r.classList.contains("is-active") && w.document.body.classList.contains("armando") ? r.dataset.armadoPantalla : null },
  avanzar: async (w, hasta, tocar) => {
    const espera = ms => new Promise(r => setTimeout(r, ms)); let toques = 0;
    for (let n = 0; n < 40 && R8_ARMADO.pantalla(w) !== hasta; n++) {
      if (R8_ARMADO.pantalla(w) === "armando") { await espera(100); continue }
      const b = w.document.getElementById("armadoSiguiente");
      if (!b || b.disabled) throw new Error("no se puede avanzar desde " + R8_ARMADO.pantalla(w));
      await tocar(b); toques++; await espera(80);
    }
    for (let t = 0; t < 100 && R8_ARMADO.pantalla(w) === "armando"; t++) await espera(50);
    return toques;
  }
};
