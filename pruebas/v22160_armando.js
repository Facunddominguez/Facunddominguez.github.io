// v22.16.0 · "Armando tu semana" con más ritmo y una animación mejor: el platito de la app se arma por cuartos, el renglón en curso muestra un
// circulito que gira y cada renglón, al tildarse, dice el dato real de ese paso. Unos 2,5 s en total (antes, menos de 1), siempre menos de 3;
// con "reducir movimiento", sin esperas ni animación. Datos inventados y precios congelados; primer uso.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), q = H.q, qa = H.qa, norm = H.norm;
  const pesos = t => { const m = /\$\s?([\d.]+)/.exec(t || ""); return m ? Number(m[1].replace(/\./g, "")) : null };
  try {
    await H.abrirEn("2026-11-12", {}); await H.avanzarHasta("gastar");
    ev("ArmadoInicial.b.presupuesto = 150000; ArmadoInicial.b.presupuestoAuto = false");
    const muestras = [], t0 = performance.now();
    H.botonPrincipal().click();
    let fin = null, ultimo = null;
    for (let n = 0; n < 600; n++) {
      if (H.pantallaArmado() === "armando") {
        const pasos = qa("#armadoPasos .armado__paso");
        const plato = q("#armadoPlato");
        ultimo = { detalles: pasos.map(p => norm((p.querySelector(".armado__paso-detalle") || {}).textContent)), plato: !!plato && plato.classList.contains("is-listo"), aria: !!plato && plato.getAttribute("aria-hidden") === "true" && (q("#armadoPasos") || { getAttribute() { } }).getAttribute("aria-live") === "polite" };
        muestras.push({ hechos: pasos.filter(p => p.classList.contains("is-hecho")).length, actual: pasos.findIndex(p => p.classList.contains("is-actual")), actuales: pasos.filter(p => p.classList.contains("is-actual")).length, segs: qa("#armadoPlato .armado__seg.is-visible").length });
      }
      if (H.pantallaArmado() === "listo") { fin = performance.now(); break }
      await espera(10);
    }
    const dur = fin - t0;
    ok("V22160-armando la pantalla dura más que antes (2 s o más) y menos de 3 s", dur >= 2000 && dur <= 3000, Math.round(dur) + " ms");
    ok("V22160-armando mientras un paso está en curso, su renglón muestra el circulito (uno solo a la vez) y es el siguiente al último tildado",
      muestras.length > 20 && muestras.every(m => m.actuales <= 1) && muestras.filter(m => m.actual >= 0).every(m => m.actual === m.hechos) && muestras.some(m => m.actual === 0) && muestras.some(m => m.actual === 3),
      JSON.stringify([...new Set(muestras.map(m => m.hechos + "/" + m.actual))]));
    ok("V22160-armando el platito se arma de a un cuarto por paso (0, 1, 2, 3 y 4 cuartos), en orden y sin volver atrás, y al final lleva el tilde",
      muestras.every((m, i) => i === 0 || m.segs >= muestras[i - 1].segs) && muestras.every(m => m.segs === Math.min(4, m.hechos)) && new Set(muestras.map(m => m.segs)).size >= 4 && ultimo.plato,
      JSON.stringify([...new Set(muestras.map(m => m.segs))]));
    const costo = Math.round(ev("costoSemanaPlan().total")), prods = ev("costoSemanaPlan().productos.length");
    const comidas = ev(`(() => { const p = JSON.parse(localStorage.getItem("miPlatoFacil_plan") || "{}"); return Object.values(p).reduce((t, d) => t + Object.values(d || {}).filter(Boolean).length, 0) })()`);
    const temporada = ev("Estacion.temporada()"), frutas = ev("Estacion.ejemplosFruta()");
    const d = ultimo.detalles;
    ok("V22160-armando cada renglón dice el dato real de su paso: la estación con sus frutas, cuántas comidas, cuántos productos y el costo contra el presupuesto",
      d[0] === "Es " + temporada + ": " + frutas && d[1] === comidas + " comidas" && d[2] === prods + " productos" && /^≈ \$[\d.]+ de \$150\.000$/.test(d[3]) && pesos(d[3]) === costo && d[4] === "",
      JSON.stringify(d) + " · " + comidas + " comidas · " + prods + " productos · $" + costo);
    ok("V22160-armando los datos coinciden con 'Tu semana está lista' (el mismo costo y la misma cantidad de productos)",
      norm(H.doc().getElementById("armadoLista").innerText) === "Lista · " + prods + " productos" && pesos(norm(H.doc().getElementById("armadoCosto").innerText)) === costo);
    ok("V22160-armando el platito es decorativo (aria-hidden) y los renglones se anuncian (aria-live)", ultimo.aria);
    // Con "reducir movimiento": sin esperas ni animación (la hoja de estilos apaga el giro y el dibujo del platito).
    await H.abrirEn("2026-11-12", {}); await H.avanzarHasta("gastar");
    H.w().matchMedia = qy => ({ matches: /reduce/.test(qy), media: qy, addEventListener() { }, removeEventListener() { }, addListener() { }, removeListener() { } });
    const t1 = performance.now();
    H.botonPrincipal().click();
    for (let n = 0; n < 200 && H.pantallaArmado() !== "listo"; n++) await espera(8);
    const t2 = performance.now() - t1;
    const reglas = [...H.doc().styleSheets].flatMap(h => { try { return [...h.cssRules] } catch (e) { return [] } }).filter(r => r.type === 4 && /prefers-reduced-motion/.test(r.conditionText || r.media.mediaText)).flatMap(r => [...r.cssRules].map(x => x.cssText));
    ok("V22160-armando con 'reducir movimiento' no espera (menos de 0,9 s) y la hoja de estilos apaga el giro del renglón en curso y el dibujo del platito",
      t2 < 900 && reglas.some(r => /is-actual .armado__tilde/.test(r) && /animation:.*\bnone\b/.test(r)) && reglas.some(r => /armado__seg/.test(r) && /transition:.*\bnone\b/.test(r)), Math.round(t2) + " ms");
    // Solo en el armado: "Armame la semana" en Semana no espera.
    ev('openTab("semana")'); await espera(200);
    const t3 = performance.now(); await ev('ArmameSemana.correr("todo")'); const t4 = performance.now() - t3;
    ok("V22160-armando 'Armame la semana' en Semana sigue sin esperas (menos de 1,5 s)", t4 < 1500, Math.round(t4) + " ms");
  } catch (e) { ok("V22160 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
