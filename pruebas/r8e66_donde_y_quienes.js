// R8 · Etapa 66 (Dónde comprás y quiénes comen): ítems D-01, D-02 y D-03 de docs/ronda-8-lista.md. Datos inventados; primer uso salvo donde se dice. Miran la pantalla y lo guardado.
(async () => {
  const H = R8H(), { ok, espera } = H;
  const ev = x => H.ev(x), doc = () => H.doc(), q = H.q, qa = H.qa, $ = id => doc().getElementById(id);
  const norm = H.norm, J = k => JSON.parse(localStorage.getItem(k) || "null"), visible = H.visible;
  const REGION = "miPlatoFacil_region_v1", DONDE = "miPlatoFacil_dondeCompro_v1", PERFIL = "miPlatoFacil_perfil_v1", COMENSALES = "miPlatoFacil_comensales_v1", HOGAR = "miPlatoFacil_hogar_v1";
  const opcion = d => q(`#bienvenida [data-opcion="${d}"]`);
  const marcados = () => qa("#bienvenida [data-opcion][aria-pressed=true]").map(b => b.dataset.opcion);
  const ir = async id => { await H.avanzarHasta(id); await espera(100) };

  // ---- D-01: ¿Dónde comprás? ----
  await H.abrir({});
  ok("R8-D-01 la pantalla '¿Dónde comprás?' está después de Hola y antes de '¿En qué súper?'", ev("ArmadoInicial.activas().slice(0, 3).join()") === "hola,donde,super");
  await ir("donde");
  const regiones = qa("#bienvenida [data-opcion^='region:']").map(b => norm(b.textContent));
  ok("R8-D-01 muestra las 6 regiones de siempre (GBA, Pampeana, Noreste, Noroeste, Cuyo, Patagonia) con GBA marcada, y la verdura 'En la verdulería' marcada y 'En el súper'",
    JSON.stringify(regiones) === JSON.stringify(["GBA", "Pampeana", "Noreste", "Noroeste", "Cuyo", "Patagonia"]) && JSON.stringify(marcados().sort()) === JSON.stringify(["region:GBA", "verduras:verduleria"]) && /En la verdulería/.test(opcion("verduras:verduleria").textContent) && /En el súper/.test(opcion("verduras:super").textContent) && /¿Dónde comprás\?/.test($("armadoPregunta").textContent));
  await H.toque(opcion("region:Pampeana")); await H.toque(opcion("verduras:super"));
  ok("R8-D-01 tocar otra región y 'En el súper' cambia lo marcado (una región y una forma de comprar la verdura) y no escribe nada todavía", JSON.stringify(marcados().sort()) === JSON.stringify(["region:Pampeana", "verduras:super"]) && localStorage.length === 0 && document.activeElement !== null);
  await H.completarArmado();
  ok("R8-D-01 al terminar se guardan la región (miPlatoFacil_region_v1) y dónde comprás la verdura (dondeCompro_v1) con su formato de siempre", localStorage.getItem(REGION) === '{"region":"Pampeana"}' && localStorage.getItem(DONDE) === '{"version":1,"verduras":"super"}' && ev("regionPrecios()") === "Pampeana" && ev("dondeCompro()") === "super" && ev("validRegionPrecios(JSON.parse(localStorage.getItem('miPlatoFacil_region_v1'))) && validDondeCompro(JSON.parse(localStorage.getItem('miPlatoFacil_dondeCompro_v1')))"));
  await H.abrir({}); await H.completarArmado();
  ok("R8-D-01 con lo que viene marcado se guarda GBA y la verdulería", localStorage.getItem(REGION) === '{"region":"GBA"}' && localStorage.getItem(DONDE) === '{"version":1,"verduras":"verduleria"}');
  // Quien rehace el armado ve marcado lo que ya tenía.
  await H.abrir({ ...H.MARCA, [REGION]: '{"region":"Cuyo"}', [DONDE]: '{"version":1,"verduras":"super"}' });
  ev("ArmadoInicial.abrir()"); await espera(150); await ir("donde");
  ok("R8-D-01 al rehacer el armado vienen marcados la región y la forma de comprar la verdura que ya estaban guardadas (Cuyo, el súper)", JSON.stringify(marcados().sort()) === JSON.stringify(["region:Cuyo", "verduras:super"]), marcados().join());

  // ---- D-02: ¿En qué súper? ----
  await H.abrir({}); await ir("super");
  const chips = qa("#bienvenida [data-opcion^='cadena:']").map(b => norm(b.textContent));
  ok("R8-D-02 '¿En qué súper?' es opcional ('Saltar por ahora') y ofrece Coto, Carrefour, Día, Jumbo, Disco, Vea, ChangoMás, La Anónima y 'Otro o varios', todo en texto (sin logos ni imágenes) y sin ninguno marcado",
    JSON.stringify(chips) === JSON.stringify(["Coto", "Carrefour", "Día", "Jumbo", "Disco", "Vea", "ChangoMás", "La Anónima", "Otro o varios"]) && norm(H.botonSecundario().textContent) === "Saltar por ahora" && visible(H.botonSecundario()) && !qa("#bienvenida [data-opcion^='cadena:'] img, #bienvenida [data-opcion^='cadena:'] svg").length && marcados().length === 0);
  await H.toque(opcion("cadena:coto")); const unaMarca = marcados().join();
  await H.toque(opcion("cadena:jumbo"));
  const cambio = marcados().join();
  await H.toque(opcion("cadena:jumbo"));
  ok("R8-D-02 tocar un súper lo marca (uno solo) y tocarlo otra vez lo desmarca", unaMarca === "cadena:coto" && cambio === "cadena:jumbo" && marcados().length === 0, [unaMarca, cambio, marcados().join()].join(" / "));
  await H.toque(opcion("cadena:changomas"));
  await H.completarArmado();
  ok("R8-D-02 el súper elegido queda en el perfil (cadena: 'changomas')", J(PERFIL).cadena === "changomas" && ev("Perfil.cadena()") === "changomas", localStorage.getItem(PERFIL));
  await H.abrir({}); await ir("super"); await H.toque(H.botonSecundario()); await H.completarArmado();
  ok("R8-D-02 saltar la pantalla deja el perfil sin súper (cadena: null, o sin perfil si no se confirmó ninguna pantalla del perfil)", ev("Perfil.cadena()") === null && (J(PERFIL) === null || J(PERFIL).cadena === null));
  await H.abrir({ ...H.MARCA, [PERFIL]: JSON.stringify({ v: 1, cadena: "vea" }) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("super");
  ok("R8-D-02 al rehacer el armado viene marcado el súper que ya estaba (Vea)", marcados().join() === "cadena:vea");

  // ---- D-03: ¿Quiénes comen? ----
  await H.abrir({}); await ir("quienes");
  const n = id => Number(q(`#bienvenida [data-opcion="mas:${id}"]`).closest(".armado__contador").querySelector("output").textContent);
  const porciones = () => norm(q(".armado__porciones").textContent);
  ok("R8-D-03 '¿Quiénes comen?' muestra contadores de adultos y de chicos con − y + (viene 2 y 0) y 'Porciones por comida: 2' en vivo", n("adultos") === 2 && n("chicos") === 0 && porciones() === "Porciones por comida: 2" && qa("#bienvenida .armado__paso-boton").length === 4 && qa("#bienvenida .armado__paso-boton").every(b => b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().width >= 44) && /¿Quiénes comen\?/.test($("armadoPregunta").textContent));
  await H.toque(opcion("mas:chicos"));
  ok("R8-D-03 con 2 adultos y 1 chico dice 'Porciones por comida: 2,5' (un chico cuenta media porción)", n("chicos") === 1 && porciones() === "Porciones por comida: 2,5", porciones());
  await H.toque(opcion("mas:adultos")); await H.toque(opcion("mas:chicos"));
  ok("R8-D-03 con 3 adultos y 2 chicos dice 'Porciones por comida: 4'", n("adultos") === 3 && n("chicos") === 2 && porciones() === "Porciones por comida: 4", porciones());
  // Los límites: adultos de 1 a 8, chicos de 0 a 8.
  for (let i = 0; i < 12; i++) await H.toque(opcion("menos:adultos"), 30);
  const minAd = n("adultos"), menosAd = opcion("menos:adultos").disabled;
  for (let i = 0; i < 12; i++) await H.toque(opcion("mas:adultos"), 30);
  const maxAd = n("adultos"), masAd = opcion("mas:adultos").disabled;
  for (let i = 0; i < 12; i++) await H.toque(opcion("menos:chicos"), 30);
  const minCh = n("chicos"), menosCh = opcion("menos:chicos").disabled;
  for (let i = 0; i < 12; i++) await H.toque(opcion("mas:chicos"), 30);
  const maxCh = n("chicos"), masCh = opcion("mas:chicos").disabled;
  ok("R8-D-03 adultos va de 1 a 8 y chicos de 0 a 8 (los botones se apagan en los extremos)", minAd === 1 && menosAd && maxAd === 8 && masAd && minCh === 0 && menosCh && maxCh === 8 && masCh, [minAd, maxAd, minCh, maxCh].join());
  ok("R8-D-03 con 8 adultos y 8 chicos son 12 porciones y no se escribe nada hasta el final", porciones() === "Porciones por comida: 12" && localStorage.length === 0, porciones());
  // Se guarda como hoy: con chicos, la clave nueva; sin chicos, las personas del hogar.
  await H.abrir({}); await ir("quienes");
  await H.toque(opcion("mas:adultos")); await H.toque(opcion("mas:chicos")); await H.completarArmado();
  ok("R8-D-03 con 3 adultos y 1 chico se guarda la clave nueva (comensales_v1: 3 adultos, 1 chico, media porción) y hogar_v1 no se toca", JSON.stringify(J(COMENSALES)) === '{"adultos":3,"chicos":1,"porcionChico":0.5}' && localStorage.getItem(HOGAR) === null && ev("personasHogar()") === 3.5, localStorage.getItem(COMENSALES));
  await H.abrir({}); await ir("quienes");
  await H.toque(opcion("mas:adultos")); await H.completarArmado();
  ok("R8-D-03 con 3 adultos y sin chicos se guarda como siempre (hogar_v1 con 3 personas) y la clave nueva no se escribe", JSON.stringify(J(HOGAR)) === '{"personas":3}' && localStorage.getItem(COMENSALES) === null);
  await H.abrir({ ...H.MARCA, [COMENSALES]: JSON.stringify({ adultos: 2, chicos: 1, porcionChico: 0.75, huecos: { "lunes|almuerzo": 1 } }) }); ev("ArmadoInicial.abrir()"); await espera(150); await ir("quienes");
  const previos = [n("adultos"), n("chicos"), porciones()];
  await H.toque(opcion("mas:adultos")); await H.completarArmado();
  ok("R8-D-03 al rehacer vienen marcados los adultos y chicos guardados (2 y 1) y al guardar se conserva lo que cuenta un chico (0,75) y los huecos", previos[0] === 2 && previos[1] === 1 && JSON.stringify(J(COMENSALES)) === '{"adultos":3,"chicos":1,"porcionChico":0.75,"huecos":{"lunes|almuerzo":1}}', JSON.stringify(previos) + " " + localStorage.getItem(COMENSALES));
  return H.terminar();
})()
