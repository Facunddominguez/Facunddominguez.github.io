// v21.7.1 · "← Atrás" en la bienvenida: vuelve a la pantalla anterior sin perder lo elegido. Datos inventados; primer uso.
// Ronda 8 (Etapa 65, M-01): la bienvenida es ahora el armado (una pregunta por pantalla); las 7 comprobaciones siguen, sobre sus pantallas.
(async () => {
  const H = R8H(), { ok, tocar } = H;
  const ev = x => H.ev(x), doc = () => H.doc();
  const norm = t => String(t || "").replace(/\s+/g, " ").trim();
  const atras = () => H.atrasArmado();
  await H.abrir({});
  ok("V2171-atras en la primera pantalla no hay 'Atrás' (no hay a dónde volver)", H.pantallaArmado() === "hola" && !H.visible(atras()));
  await H.completarArmado();
  const b = atras().getBoundingClientRect();
  ok("V2171-atras en 'Tu semana está lista' aparece '← Atrás', arriba a la izquierda y de 44 px de alto", H.visible(atras()) && norm(atras().textContent) === "← Atrás" && b.height >= 44 && b.left < 120 && b.top < 120, JSON.stringify([b.left, b.top, b.height]));
  const orden = H.ordenArmado(), previa = orden[orden.indexOf("armando") - 1];
  ev('ArmadoInicial.b.estilo = "casera"; ArmadoInicial.confirmadas.add("estilo")');
  await tocar(atras(), 250);
  ok("V2171-atras 'Atrás' vuelve a la última pregunta (la anterior a 'Armando tu semana')", H.pantallaArmado() === previa, H.pantallaArmado() + " ≠ " + previa);
  ok("V2171-atras 'Atrás' desde el final deja el almacenamiento como estaba antes de armar (nada escrito)", H.claves().length === 0, H.claves().join());
  // Se vuelve hasta la primera pantalla sin escribir nada y lo elegido sigue ahí.
  let n = 0;
  while (H.pantallaArmado() !== "hola" && n++ < 30) await tocar(atras(), 150);
  ok("V2171-atras 'Atrás' una y otra vez llega a la primera pantalla, donde ya no hay 'Atrás'", H.pantallaArmado() === "hola" && !H.visible(atras()), H.pantallaArmado());
  ok("V2171-atras volver hasta el principio conserva lo elegido (el tipo de comida marcado antes)", ev("ArmadoInicial.b.estilo") === "casera" && H.claves().length === 0);
  await H.completarArmado();
  ok("V2171-atras al volver a avanzar hasta el final se escribe todo junto una sola vez (el perfil guarda lo elegido y la marca de bienvenida queda escrita)", JSON.parse(localStorage.getItem("miPlatoFacil_perfil_v1")).estilo === "casera" && localStorage.getItem("miPlatoFacil_bienvenida_v1") === '{"vista":true}');
  return H.terminar();
})()
