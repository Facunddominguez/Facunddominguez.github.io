// v22.18.0 · La barra de presupuesto de la Lista con "Las dos": cada semana con su presupuesto (antes, el total de las dos semanas contra el de una).
// Los dos renglones suman el total de la Lista. Un presupuesto por mes se pasa a 7 días, como en la Semana. El panel Presupuesto dice lo mismo que la barra.
(async () => {
  const H = R7H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), $ = id => doc().getElementById(id), norm = H.norm, visible = H.visible;
  const R0 = await (await fetch("/tests/fixtures/respaldo-v14.9.94.json", { cache: "no-store" })).json(), CLAVE = "miPlatoFacil_shoppingBudget_v1";
  const presu = (limit, period, currency) => JSON.stringify({ currency: currency || "ARS", limit, period: period || "semana" });
  const abrir = async (fecha, p, tema, armar) => {
    const datos = JSON.parse(JSON.stringify(R0)).data; delete datos.miPlatoFacil_plan;
    await H.abrirTema(tema || "claro", { ...datos, [CLAVE]: p }, { fecha: [fecha, "12:00:00"] }); H.sinAnimar();
    for (const n of armar || [0, 1]) { ev('openTab("semana")'); await espera(250); ev(`Semana.verSemana(${n})`); await espera(200); ev('ArmameSemana.correr("todo")'); await espera(800) }
    ev("Semana.verSemana(0)"); ev('openTab("compras")'); await espera(300); ev('Compras.elegirPeriodo("dos")'); await espera(400)
  };
  const poner = async p => { ev(`localStorage.setItem(${JSON.stringify(CLAVE)},${JSON.stringify(p)});renderCompras()`); await espera(200) };
  const total = per => Math.round(ev(`preciosDeLaLista(shoppingDisplayItems("${per}")).total`)), pesos = n => "$" + Math.round(n).toLocaleString("es-AR");
  const barra = () => norm($("comprasPresupuesto").textContent), fila = c => { const f = doc().querySelector(`#comprasPresupuesto [data-semana="${c}"]`); return f ? norm(f.textContent) : "" };
  const numero = t => { const m = /≈ \$([\d.]+)/.exec(t); return m ? Number(m[1].replace(/\./g, "")) : NaN };
  const panel = async () => { ev('ComprasDespensa.abrirHerramientaCompras("presupuesto")'); await espera(300); const t = norm($("shoppingBudgetResult").innerText); ev('openTab("compras")'); await espera(300); return t };
  try {
    await abrir("2026-12-18", presu(60000));
    const esta = total("esta"), dos = total("dos");
    ok("V22180-presupuesto con 'Las dos' hay un renglón por semana, cada uno contra el presupuesto de una: 'Esta semana ≈ $… de $60.000' y 'La próxima ≈ $… de $60.000'", visible($("comprasPresupuesto")) && /^Presupuesto por semana/.test(barra()) && fila("esta") === "Esta semana ≈ " + pesos(esta) + " de $60.000" && /^La próxima ≈ \$[\d.]+ de \$60\.000$/.test(fila("proxima")), barra());
    ok("V22180-presupuesto los dos renglones suman el total de abajo de la Lista", dos > 60000 && Math.abs(numero(fila("esta")) + numero(fila("proxima")) - dos) <= 1 && norm($("comprasBarraTotal").textContent).includes(pesos(dos)), numero(fila("esta")) + " + " + numero(fila("proxima")) + " = " + dos);
    ok("V22180-presupuesto las dos juntas superan $60.000, pero cada semana entra: no dice que te pasás", !/Te pasás/.test(barra()) && !$("comprasPresupuesto").classList.contains("is-excedido"), barra());
    ok("V22180-presupuesto los renglones entran en el ancho de la pantalla y la barra se puede tocar (44 px)", $("comprasPresupuesto").scrollWidth <= $("comprasPresupuesto").clientWidth + 1 && $("comprasPresupuesto").getBoundingClientRect().height >= 44, $("comprasPresupuesto").scrollWidth + "/" + $("comprasPresupuesto").clientWidth);
    const limite = Math.round((esta + (dos - esta)) / 2);
    await poner(presu(limite));
    const filas = [["esta", esta], ["proxima", dos - esta]];
    ok("V22180-presupuesto si una semana no entra, solo ese renglón dice 'Te pasás $…'", filas.every(([c, n]) => n > limite + 1 ? /Te pasás \$[\d.]+$/.test(fila(c)) : !/Te pasás/.test(fila(c))) && filas.some(([, n]) => n > limite + 1) && filas.some(([, n]) => n < limite), fila("esta") + " | " + fila("proxima"));
    for (const tema of ["claro", "oscuro"]) {
      if (tema === "oscuro") { ev('document.documentElement.dataset.theme="dark"'); await espera(200) }
      const p = doc().querySelector(".compras-presupuesto__pasa");
      ok(`V22180-presupuesto (${tema}) 'Te pasás' se lee: contraste de 4,5 o más sobre la barra`, !!p && H.contrasteRgb(H.css(p, "color"), H.css($("comprasPresupuesto"), "background-color")) >= 4.5, p && H.contrasteRgb(H.css(p, "color"), H.css($("comprasPresupuesto"), "background-color")).toFixed(2));
    }
    await poner(presu(60000));
    const t = await panel();
    ok("V22180-presupuesto el panel que abre la barra también va por semana: 'Esta semana: costo parcial… · Margen…' y 'La próxima: …'", /Presupuesto: 60\.000,00 ARS por semana/.test(t) && /Esta semana: costo parcial estimado [\d.,]+ ARS · Margen: [\d.,]+ ARS/.test(t) && /La próxima: costo parcial estimado [\d.,]+ ARS · Margen: [\d.,]+ ARS/.test(t), t.slice(0, 260));

    // Una semana sola: como antes.
    ev('Compras.elegirPeriodo("esta")'); await espera(300);
    ok("V22180-presupuesto con una sola semana la barra sigue en un renglón: 'Presupuesto $60.000 · ≈ $…'", barra().startsWith("Presupuesto $60.000 · ≈ " + pesos(esta)) && !doc().querySelector("#comprasPresupuesto [data-semana]"), barra());

    // Presupuesto por mes: 7 de 30 días, igual que en la Semana.
    await poner(presu(240000, "mes"));
    ok("V22180-presupuesto uno de $240.000 por mes se compara como $56.000 por semana (antes, el mes entero contra una semana)", barra().startsWith("Presupuesto $56.000 por semana · ≈ " + pesos(esta)) && Math.round(ev("ArmameSemana.presupuestoSemanal()")) === 56000, barra());
    const tm = await panel();
    ok("V22180-presupuesto el panel dice el mes y la semana: '240.000,00 ARS por mes (56.000,00 por semana)'", tm.includes("Presupuesto: 240.000,00 ARS por mes (56.000,00 por semana)"), tm.slice(0, 160));
    ev('Compras.elegirPeriodo("dos")'); await espera(300);
    ok("V22180-presupuesto por mes y con 'Las dos', cada renglón dice 'de $56.000'", fila("esta").includes(" de $56.000") && fila("proxima").includes(" de $56.000"), barra());
    await poner(presu(50, "semana", "USD"));
    ok("V22180-presupuesto en dólares también va por semana, sin errores", /^Esta semana .*de US\$50$/.test(fila("esta")) && /^La próxima .*de US\$50$/.test(fila("proxima")), barra());

    // Una semana sin armar.
    await abrir("2026-12-18", presu(60000), "claro", [0]);
    ok("V22180-presupuesto con la semana que viene sin armar, su renglón lo dice ('La próxima sin armar') y esta lleva todo el total", fila("proxima") === "La próxima sin armar" && Math.abs(numero(fila("esta")) - total("dos")) <= 1, barra());
  } catch (e) { ok("V22180-presupuesto la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
