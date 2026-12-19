// v22.17.1 · "Las dos" en la Lista: sus totales y los de la Semana nunca coinciden (la Lista junta lo que falta de esta semana y toda la próxima;
// la Semana muestra una por vez). Antes, con "Las dos", la Lista no lo explicaba y la Semana decía que la Lista era "de lo que falta de esta semana"
// con un total que no era el que se veía en la Lista. Ahora cada pantalla dice el período en que está la Lista, con su total real.
(async () => {
  const H = R7H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), qa = s => [...doc().querySelectorAll(s)], norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json();
  const abrir = async fecha => {
    await H.abrirTema("claro", JSON.parse(JSON.stringify(R0)).data, { fecha: [fecha, "12:00:00"] });
    ev('openTab("semana")'); await espera(300); ev('ArmameSemana.correr("todo")'); await espera(900);
    ev('Semana.verSemana(1)'); await espera(300); ev('ArmameSemana.correr("todo")'); await espera(900); ev('Semana.verSemana(0)'); await espera(300);
    ev('openTab("compras")'); await espera(500)
  };
  const tocar = async per => { doc().querySelector('[data-compras-periodo="' + per + '"]').click(); await espera(500) };
  const totalLista = () => ev("formatoPesos(preciosDeLaLista(shoppingDisplayItems(Compras.periodoActual())).total)");
  const difL = () => norm($("comprasDiferencia").textContent), difS = () => norm($("planDiferencia").textContent);
  const semana = async n => { ev('openTab("semana")'); await espera(200); ev("Semana.verSemana(" + n + ")"); await espera(400) };
  try {
    await abrir("2026-12-18");
    await tocar("dos");
    const tl = totalLista(), esta = ev("formatoPesos(costosDelPlan().semana)"), prox = ev("formatoPesos(preciosDeLaLista(shoppingDisplayItems(\"proxima\"),\"semana\").total)");
    ok("V22171-lista con 'Las dos' la Lista dice por qué no coincide con la Semana: 'La Lista (≈ $…) junta lo que falta de esta semana y toda la próxima, del 18/12 al 27/12. En la Semana se ve una por vez: esta ≈ $… (los 7 días) y la próxima ≈ $….'",
      visible($("comprasDiferencia")) && difL() === "La Lista (" + tl + ") junta lo que falta de esta semana y toda la próxima, del 18/12 al 27/12. En la Semana se ve una por vez: esta " + esta + " (los 7 días) y la próxima " + prox + ".", difL());
    ok("V22171-lista el total que cita es el de abajo de la Lista", norm($("comprasBarra").textContent).includes(tl.replace(/^≈\s*/, "")), tl + " · " + norm($("comprasBarra").textContent));
    await semana(0);
    ok("V22171-lista con la Lista en 'Las dos', la Semana (esta) cita el total real de la Lista y no dice que es de esta semana", visible($("planDiferencia")) && difS().startsWith("La Lista (" + tl + ") junta lo que falta de esta semana y toda la próxima") && !/es de lo que falta de esta semana/.test(difS()) && difS().includes("esta " + ev("formatoPesos(costosDelPlan().semana)")), difS());
    ok("V22171-lista el número de 'esta' es el que muestra la Semana arriba", norm($("planPresupuesto").textContent).includes(esta.replace(/^≈\s*/, "")), esta + " · " + norm($("planPresupuesto").textContent));
    await semana(1);
    ok("V22171-lista viendo la semana que viene, también: 'Acá se ve una por vez: la próxima ≈ $…'", difS().startsWith("La Lista (" + tl + ") junta") && difS().endsWith("Acá se ve una por vez: la próxima " + ev("formatoPesos(costosDelPlan().semana)") + "."), difS());
    ok("V22171-lista el número de 'la próxima' es el que muestra la Semana que viene arriba", norm($("planPresupuesto").textContent).includes(prox.replace(/^≈\s*/, "")), prox + " · " + norm($("planPresupuesto").textContent));
    ev("Semana.verSemana(0)"); ev('openTab("compras")'); await espera(400);
    await tocar("proxima");
    const tp = totalLista();
    ok("V22171-lista con 'La próxima', la Lista se compara con la Semana que viene (no con esta) y, si hay otra diferencia, dice el motivo de los datos", !difL() || (difL().startsWith("La Semana que viene " + prox + " y la Lista " + tp + ": ") && !/7 días|redondean/.test(difL())), difL());
    await semana(0);
    ok("V22171-lista con la Lista en 'La próxima', la Semana (esta) dice en qué semana está la Lista: 'La Lista (≈ $…) está en la semana que viene, del 21/12 al 27/12; acá se ve esta.'", difS() === "La Lista (" + tp + ") está en la semana que viene, del 21/12 al 27/12; acá se ve esta.", difS());
    ev("Semana.verSemana(0)"); ev('openTab("compras")'); await espera(400);
    await tocar("esta");
    await semana(1);
    ok("V22171-lista con la Lista en 'Esta semana', la Semana que viene lo dice: 'La Lista (≈ $…) está en esta semana, del 18/12 al 20/12; acá se ve la que viene.'", /^La Lista \(≈ \$[\d.]+\) está en esta semana, del 18\/12 al 20\/12; acá se ve la que viene\.$/.test(difS()), difS());
    ev("Semana.verSemana(0)"); ev('openTab("compras")'); await espera(400);
    await tocar("dos"); await tocar("esta");
    ok("V22171-lista de 'Las dos' se vuelve a 'Esta semana' con un toque y la explicación vuelve a la de los días", ev("Compras.periodoActual()") === "esta" && /^La Semana suma los 7 días/.test(difL()), difL());
    // Un lunes, "Las dos" es la semana entera más la próxima (sin "lo que falta" ni "los 7 días").
    await abrir("2026-12-14");
    await tocar("dos");
    ok("V22171-lista un lunes, 'Las dos' dice 'junta esta semana y toda la próxima, del 14/12 al 27/12' sin '(los 7 días)'", difL().startsWith("La Lista (" + totalLista() + ") junta esta semana y toda la próxima, del 14/12 al 27/12. En la Semana se ve una por vez: esta ") && !/los 7 días/.test(difL()), difL());
  } catch (e) { ok("V22171-lista la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
