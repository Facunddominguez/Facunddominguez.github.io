// v22.17.0 · La Lista un viernes con comidas en las dos semanas: abre en "La próxima" (como siempre del viernes al domingo), se vuelve a
// "Esta semana" con un toque, siempre se ve en qué semana estás (las fechas debajo de la barra) y la diferencia con la Semana se explica con el
// motivo real: la Lista de esta semana es de hoy al domingo y la Semana suma los 7 días (antes decía "ya tenés en casa 2 productos").
(async () => {
  const H = R7H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const ops = () => qa("#comprasPeriodoGrupo [data-compras-periodo]");
  const marcado = () => ops().filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.dataset.comprasPeriodo).join();
  const abrir = async fecha => {
    await H.abrirTema("claro", JSON.parse(JSON.stringify(R0)).data, { fecha: [fecha, "12:00:00"] });
    ev('openTab("semana")'); await espera(300); ev('ArmameSemana.correr("todo")'); await espera(900);
    ev('Semana.verSemana(1)'); await espera(300); ev('ArmameSemana.correr("todo")'); await espera(900); ev('Semana.verSemana(0)'); await espera(300);
    ev('openTab("compras")'); await espera(500)
  };
  try {
    await abrir("2026-12-18");
    ok("V22170-lista un viernes con la semana que viene armada, la Lista abre en 'La próxima', marcada, y dice sus fechas", marcado() === "proxima" && norm($("comprasRango").textContent) === "Del lun 21/12 al dom 27/12.", marcado() + " · " + norm($("comprasRango").textContent));
    ok("V22170-lista las 3 opciones están siempre a la vista: para volver a esta semana alcanza un toque", ops().length === 3 && ops().every(visible) && !doc().querySelector("#comprasPildora"));
    ops()[0].click(); await espera(500);
    ok("V22170-lista con un toque en 'Esta semana' vuelve, la marca y dice 'Del vie 18/12 al dom 20/12: lo que falta de esta semana.'", marcado() === "esta" && ev("Compras.periodoActual()") === "esta" && norm($("comprasRango").textContent) === "Del vie 18/12 al dom 20/12: lo que falta de esta semana.", norm($("comprasRango").textContent));
    const dif = norm($("comprasDiferencia").textContent);
    const pesos = t => { const m = /\$([\d.]+)/.exec(t || ""); return m ? Number(m[1].replace(/\./g, "")) : null };
    ok("V22170-lista la diferencia con la Semana se explica por los días: 'La Semana suma los 7 días (≈ $…); la Lista, lo que falta de esta semana, del 18/12 al 20/12 (≈ $…).'",
      visible($("comprasDiferencia")) && /^La Semana suma los 7 días \(≈ \$[\d.]+\); la Lista, lo que falta de esta semana, del 18\/12 al 20\/12 \(≈ \$[\d.]+\)\./.test(dif) && dif.includes("(" + ev("formatoPesos(costosDelPlan().semana)") + ")") && pesos(dif) > 0 && !/^Semana ≈ .* ya tenés en casa/.test(dif), dif);
    ok("V22170-lista si queda otra diferencia, va después con 'Además,' y sale de los datos (nunca 'redondean distinto' de relleno)", !/redondean distinto/.test(dif) && (!/Además/.test(dif) || /Además, (ya tenés en casa|ya compraste|se compran paquetes enteros|la Lista suma)/.test(dif)), dif);
    ev('openTab("semana")'); await espera(500);
    const difS = norm($("planDiferencia").textContent);
    ok("V22170-lista la Semana dice lo mismo desde su lado: 'La Lista (≈ $…) es de lo que falta de esta semana, del 18/12 al 20/12; acá se suman los 7 días.'", visible($("planDiferencia")) && /^La Lista \(≈ \$[\d.]+\) es de lo que falta de esta semana, del 18\/12 al 20\/12; acá se suman los 7 días\./.test(difS), difS);
    ev('Compras.elegirPeriodo("dos")'); await espera(300); ev('openTab("compras")'); await espera(400);
    ok("V22170-lista 'Las dos' dice 'Del vie 18/12 al dom 27/12: lo que falta de esta semana y toda la próxima.'", norm($("comprasRango").textContent) === "Del vie 18/12 al dom 27/12: lo que falta de esta semana y toda la próxima.", norm($("comprasRango").textContent));
    // Un lunes no hay "lo que falta": la Lista es de la semana entera.
    await abrir("2026-12-14");
    ev('Compras.elegirPeriodo("esta")'); await espera(400);
    ok("V22170-lista un lunes, 'Esta semana' dice 'Del lun 14/12 al dom 20/12.' y la diferencia (si hay) no habla de días", norm($("comprasRango").textContent) === "Del lun 14/12 al dom 20/12." && !/7 días|lo que falta/.test(norm($("comprasDiferencia").textContent)), norm($("comprasRango").textContent) + " · " + norm($("comprasDiferencia").textContent));
    // Un domingo, el último día.
    await abrir("2026-12-20");
    ev('Compras.elegirPeriodo("esta")'); await espera(400);
    ok("V22170-lista un domingo, 'Esta semana' dice 'Hoy, dom 20/12: el último día de esta semana.'", norm($("comprasRango").textContent) === "Hoy, dom 20/12: el último día de esta semana.", norm($("comprasRango").textContent));
  } catch (e) { ok("V22170-lista la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
