// v21.7.1 · "← Atrás" en la bienvenida: vuelve a la tarjeta o al paso anterior sin perder lo elegido. Datos inventados; primer uso.
(async () => {
  const H = R5H(), { ok, tocar } = H;
  const doc = () => H.doc();
  const q = s => { const e = doc().querySelector(s); if (!e) throw new Error("no está: " + s); return e };
  const qa = s => [...doc().querySelectorAll(s)];
  const $ = id => doc().getElementById(id);
  const norm = t => String(t || "").replace(/\s+/g, " ").trim();
  const paso = () => norm($("bienvenidaPaso").textContent);
  const tarjeta = () => qa("#bienvenida [data-bienvenida-tarjeta]").filter(H.visible).map(t => t.dataset.bienvenidaTarjeta).join();
  const atras = () => $("bienvenidaAtras");
  await H.abrir({});
  ok("V2171-atras en la primera tarjeta no hay 'Atrás' (no hay a dónde volver)", paso() === "Bienvenida" && tarjeta() === "1" && !H.visible(atras()));
  await tocar(q("[data-bienvenida-tarjeta-sig]"), 200);
  const b = atras().getBoundingClientRect();
  ok("V2171-atras desde la segunda tarjeta aparece '← Atrás', arriba a la izquierda y de 44 px de alto", tarjeta() === "2" && H.visible(atras()) && norm(atras().textContent) === "← Atrás" && b.height >= 44 && b.left < 120, JSON.stringify([b.left, b.height]));
  await tocar(atras(), 200);
  ok("V2171-atras 'Atrás' vuelve a la tarjeta anterior", tarjeta() === "1" && !H.visible(atras()));
  await tocar(q("[data-bienvenida-tarjeta-sig]"), 150); await tocar(q("[data-bienvenida-tarjeta-sig]"), 150); await tocar(q("[data-bienvenida-tarjeta-sig]"), 250);
  ok("V2171-atras en el Paso 1 de 4 hay 'Atrás' y lleva a la última tarjeta", paso() === "Paso 1 de 4" && H.visible(atras()));
  await tocar(atras(), 200);
  ok("V2171-atras del Paso 1 vuelve a la tercera tarjeta, con 'Empezar'", paso() === "Bienvenida" && tarjeta() === "3" && norm(q("[data-bienvenida-tarjeta-sig]").textContent) === "Empezar");
  await tocar(q("[data-bienvenida-tarjeta-sig]"), 200);
  await tocar(q('#bienvenida [data-bienvenida-paso="1"] [data-bienvenida-siguiente]'), 200);
  await tocar(q('[data-bienvenida-dia="2"]'), 150);
  await tocar(q('#bienvenida [data-bienvenida-paso="2"] [data-bienvenida-siguiente]'), 200);
  ok("V2171-atras se avanza al Paso 3 de 4", paso() === "Paso 3 de 4");
  await tocar(atras(), 200);
  ok("V2171-atras del Paso 3 vuelve al Paso 2 y conserva el día que habías marcado (martes)", paso() === "Paso 2 de 4" && q('[data-bienvenida-dia="2"]').getAttribute("aria-pressed") === "true" && localStorage.getItem("miPlatoFacil_bienvenida_v1") === null);
  return H.terminar();
})()
