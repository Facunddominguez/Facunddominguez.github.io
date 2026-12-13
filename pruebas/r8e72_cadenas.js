// R8 · Etapa 72 (Precios por cadena): ítem Q-02 de docs/ronda-8-lista.md (Q-01 y Q-03 están en pruebas/r8e72_cadenas.mjs). Datos inventados y precios congelados.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const PERFIL = "miPlatoFacil_perfil_v1", REF = "miPlatoFacil_referencePrices_v1";
  // Arroz y Fideos con precio de Coto en GBA; Pollo solo de Día. Los precios son más baratos que los de la región.
  const conCadenas = (datos, fecha = "2026-11-12") => H.abrirEn(fecha, datos).then(() => ev(`(() => {
    const d = preciosDataset(); d.meta.cadenas = { "Arroz": { coto: { GBA: [1111, 20, 5] }, dia: { GBA: [1500, 12, 3] } }, "Fideos": { coto: { GBA: [1200, 20, 5] } }, "Pollo": { dia: { GBA: [4000, 15, 4] } } }; d.res = new Map(); return Object.keys(d.meta.cadenas).length })()`));
  const precio = n => JSON.parse(ev(`JSON.stringify((() => { const p = precioDe(${JSON.stringify(n)}, 1000, "g"); return p ? { costo: Math.round(p.costo), fuente: p.fuente, propio: p.propio, origen: p.origen } : null })())`));
  try {
  await conCadenas({ ...H.MARCA });
  const sin = precio("Arroz");
  ok("R8-Q-02 sin súper elegido el precio es el de siempre (SEPA o INDEC de la región)", !!sin && sin.origen !== "cadena" && !/precio en/.test(sin.fuente), JSON.stringify(sin));
  await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) });
  const coto = precio("Arroz");
  ok("R8-Q-02 con Coto elegido y un precio de Coto para el arroz, el costo usa ese precio y lo dice ('precio en Coto')", !!coto && coto.origen === "cadena" && coto.costo === 1111 && /^precio en Coto · GBA/.test(coto.fuente) && coto.propio === false, JSON.stringify(coto));
  const dia = (await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "dia" }) }), precio("Arroz"));
  ok("R8-Q-02 con otra cadena (Día) se usa el precio de esa cadena", dia.costo === 1500 && /precio en Día/.test(dia.fuente), JSON.stringify(dia));
  const sinPollo = (await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) }), precio("Pollo"));
  ok("R8-Q-02 si la cadena elegida no tiene precio de ese producto (pollo en Coto), se usa el de la región", sinPollo.origen !== "cadena" && !/precio en/.test(sinPollo.fuente), JSON.stringify(sinPollo));
  const otro = (await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "otro" }) }), precio("Arroz"));
  ok("R8-Q-02 'Otro o varios' no cambia ningún precio", otro.origen !== "cadena" && otro.costo === sin.costo, JSON.stringify(otro));
  // Mi precio gana siempre.
  await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }), [REF]: JSON.stringify({ ref1: { id: "ref1", name: "Arroz", pack: "1 kg", amount: 1000, unit: "g", price: 999, currency: "ARS", date: "2026-11-01" } }) });
  const mio = precio("Arroz");
  ok("R8-Q-02 'Mi precio' gana sobre el precio de la cadena", mio.propio === true && mio.costo === 999 && mio.fuente === "Mi precio", JSON.stringify(mio));
  // La verdura que se compra en la verdulería no pasa por el súper.
  await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) });
  ev(`(() => { const d = preciosDataset(); d.meta.cadenas.Zanahoria = { coto: { GBA: [100, 20, 5] } }; d.res = new Map() })()`);
  const verdu = precio("Zanahoria");
  ok("R8-Q-02 las frutas y verduras que comprás en la verdulería no usan el precio del súper (con 'En el súper' sí)", verdu.origen !== "cadena", JSON.stringify(verdu));
  await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }), miPlatoFacil_dondeCompro_v1: '{"version":1,"verduras":"super"}' });
  ev(`(() => { const d = preciosDataset(); d.meta.cadenas.Zanahoria = { coto: { GBA: [100, 20, 5] } }; d.res = new Map() })()`);
  ok("R8-Q-02 con 'En el súper' la zanahoria sí usa el precio de Coto", precio("Zanahoria").origen === "cadena");
  // La lista lo usa y lo dice; si no hay precios de esa cadena, avisa una sola vez.
  const plan = { lunes: { almuerzo: "p1" } };
  const recetas = H.recetas([{ id: "recipe_cadena1", titulo: "Arroz con pollo", filas: [{ name: "Arroz", quantity: 200, unit: "g" }, { name: "Pollo", quantity: 300, unit: "g" }] }]);
  const base = { ...H.MARCA, ...recetas, miPlatoFacil_plan: JSON.stringify(H.planDe([["lunes", "almuerzo", "rp_recipe_cadena1"], ["martes", "cena", "rp_recipe_cadena1"]])) };
  await conCadenas({ ...base, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) });
  ev('openTab("compras")'); await espera(400);
  const totalCoto = ev("Math.round(costoSemanaPlan().total)");
  await conCadenas({ ...base });
  ev('openTab("compras")'); await espera(400);
  const totalSin = ev("Math.round(costoSemanaPlan().total)");
  ok("R8-Q-02 la lista y el costo de la semana usan el precio de la cadena elegida: con Coto, el arroz sale más barato y el total baja", totalCoto < totalSin, totalCoto + " < " + totalSin);
  await conCadenas({ ...base, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) });
  ev("preciosDataset().meta.cadenas = {}"); ev("renderCompras()"); ev('openTab("compras")'); await espera(400);
  const aviso = doc().getElementById("comprasSinCadena");
  ok("R8-Q-02 si no hay precios de la cadena elegida, la lista usa los de la región y lo dice una sola vez: 'Todavía no hay precios de Coto: usamos el promedio de tu zona.'", !!aviso && !aviso.hidden && norm(aviso.textContent) === "Todavía no hay precios de Coto: usamos el promedio de tu zona." && qa("#compras #comprasSinCadena").length === 1, aviso ? norm(aviso.textContent) : "sin aviso");
  await conCadenas({ ...base, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) });
  ev("renderCompras()"); await espera(200);
  ok("R8-Q-02 con precios de la cadena el aviso no aparece, y sin súper elegido tampoco", !visible(doc().getElementById("comprasSinCadena")));
  await conCadenas({ ...base }); ev("preciosDataset().meta.cadenas = {}"); ev("renderCompras()"); await espera(200);
  ok("R8-Q-02 sin súper elegido no hay aviso de cadena", !visible(doc().getElementById("comprasSinCadena")));
  // La ficha del ingrediente: dice "precio en Coto".
  await conCadenas({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "coto" }) });
  const ficha = ev(`(() => { const p = precioDe("Arroz", 200, "g"); return p ? p.fuente : "" })()`);
  ok("R8-Q-02 la fuente que muestra la ficha del precio dice 'precio en Coto' con la región y la fecha", /^precio en Coto · GBA/.test(ficha), ficha);
  } catch (e) { ok("R8-Q-00 la batería no se interrumpe: " + String(e.stack).split("\n").slice(0, 3).join(" | "), false) }
  return H.terminar();
})()
