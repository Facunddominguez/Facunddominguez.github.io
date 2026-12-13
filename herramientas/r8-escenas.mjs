// Escenas de captura de la Ronda 8: una por pantalla u hoja que muestra algún ítem de docs/ronda-8-lista.md.
// Las usa `node herramientas/capturas.mjs --r8 antes|despues [--ids M-01,D-01] [--ancho 360] [--raiz <copia con el código de antes>]`.
// Mismos campos que r7-escenas.mjs:
//   id     nombre de la captura (docs/capturas-ronda-8/<id>-antes.png, y -oscuro si la escena pide tema oscuro);
//   items  los ítems de la lista que la escena muestra;
//   ir     código que lleva la app a esa pantalla (corre en la página, con las funciones globales de la app y `await`);
//   medir  selector del contenedor si es una hoja (".hoja");
//   estado "normal" (el respaldo de ejemplo, por omisión) o "vacio" (primer uso: la app abre sola el armado);
//   oscuro true si el ítem también se muestra en tema oscuro (la especificación pide claro y oscuro en todas).
// El reloj de las capturas es el lunes 26/10/2026 12:00 (almuerzo); las escenas que dependen de otra hora o día usan HOY('AAAA-MM-DD', 'HH:MM:SS').
// Las escenas del armado se escriben igual para el "antes" y el "después": con el código de antes (la bienvenida de tarjetas) `ArmadoInicial` no existe y se ve lo que había.
import { HOY } from './r6-escenas.mjs';
export { HOY };
// Los ítems de herramientas (sin pantalla) muestran la salida del comando como <nombre>-antes.txt y <nombre>-despues.txt en docs/capturas-ronda-8/.
export const SALIDAS = { 'Q-01': ['cadenas-q01'], 'Q-03': ['cadenas-q03'] };
export const ANCHOS = {};
const esperar = 'await new Promise(r => setTimeout(r, 250)); ';
const armarSemana = 'openTab("semana"); await ArmameSemana.correr("todo"); ' + esperar;
const ponerPerfil = o => 'localStorage.setItem("miPlatoFacil_perfil_v1", JSON.stringify(' + JSON.stringify({ v: 1, ...o }) + ')); ';
const esperarMas = 'await new Promise(r => setTimeout(r, 700)); ';
// Toca "Siguiente" (el botón principal del armado) hasta llegar a la pantalla `id`. Con el código de antes no hace nada.
const armadoHasta = id => 'if (typeof ArmadoInicial !== "undefined") { for (let n = 0; n < 40 && document.getElementById("bienvenida").dataset.armadoPantalla !== ' + JSON.stringify(id) + '; n++) { if (document.getElementById("bienvenida").dataset.armadoPantalla === "armando") { await new Promise(r => setTimeout(r, 120)); continue } const b = document.getElementById("armadoSiguiente"); if (!b || b.disabled) break; b.click(); await new Promise(r => setTimeout(r, 140)) } } ' + esperarMas;
// Con el código de antes (la bienvenida de pasos) lleva al paso n de 4; con el armado no hace nada.
const viejoPaso = n => 'if (typeof ArmadoInicial === "undefined") { Bienvenida.abrirBienvenida(); bienvenidaIntro = false; bienvenidaPaso = ' + n + '; Bienvenida.pintarBienvenida() } ';
export const ESCENAS = [
  // Etapa 65 · Marco del armado
  { id: 'armado-hola', items: ['M-01', 'M-03', 'M-04'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar },
  { id: 'armado-listo', items: ['M-01', 'M-02', 'M-04', 'M-05'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + armadoHasta('listo') },
  { id: 'armado-restaurar', items: ['M-03'], estado: 'vacio', ir: 'if (typeof ArmadoInicial !== "undefined") { Bienvenida.abrirBienvenida(); document.getElementById("armadoSaltar").click() } else { openTab("mas"); go("backupScreen") } ' + esperar },
  { id: 'mis-datos', items: ['M-05'], oscuro: true, ir: 'openTab("mas"); go("backupScreen"); ' + esperar },
  { id: 'como-funciona', items: ['M-06'], oscuro: true, ir: 'openTab("mas"); go("comoFunciona"); ' + esperar },
  // Etapa 66 · Dónde comprás y quiénes comen
  { id: 'armado-donde', items: ['D-01'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('donde') },
  { id: 'armado-super', items: ['D-02'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('super') + 'if (typeof ArmadoInicial !== "undefined") { const b = document.querySelector("[data-opcion=\\"cadena:coto\\"]"); if (b) b.click() } ' + esperar },
  { id: 'armado-quienes', items: ['D-03'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('quienes') + 'if (typeof ArmadoInicial !== "undefined") { const b = document.querySelector("[data-opcion=\\"mas:chicos\\"]"); if (b) b.click() } ' + esperar },
  // Etapa 67 · Qué comidas y qué días
  { id: 'armado-comidas', items: ['C-01'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('comidas') + 'if (typeof ArmadoInicial !== "undefined") { const b = document.querySelector("[data-opcion=\\"comida:merienda\\"]"); if (b) b.click() } ' + esperar },
  { id: 'armado-dias', items: ['C-03', 'C-04'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('dias') + 'if (typeof ArmadoInicial !== "undefined") { for (const d of ["dia:sabado", "dia:domingo", "dobles"]) { const b = document.querySelector("[data-opcion=\\"" + d + "\\"]"); if (b) b.click() } } ' + esperar },
  { id: 'armado-entreno', items: ['C-05'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(2) + armadoHasta('entreno') + 'if (typeof ArmadoInicial !== "undefined") { for (const d of ["entreno:1", "entreno:4"]) { const b = document.querySelector("[data-opcion=\\"" + d + "\\"]"); if (b) b.click() } } ' + esperar },
  { id: 'semana-sin-planificar', items: ['C-02'], oscuro: true, ir: HOY('2026-10-26') + ponerPerfil({ comidas: ['almuerzo', 'cena'] }) + armarSemana },
  { id: 'semana-dia-sin-planificar', items: ['C-02', 'C-03'], oscuro: true, ir: HOY('2026-10-26') + ponerPerfil({ comidas: ['almuerzo', 'cena'], dias: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'] }) + armarSemana + '{ const d = document.querySelector("#planDias [data-plan-dia=\\"sabado\\"]"); if (d) d.click() } ' + esperar, medir: '.hoja' },
  { id: 'semana-dobles', items: ['C-04'], oscuro: true, ir: HOY('2026-10-26') + ponerPerfil({ dobles: true }) + armarSemana },
  // Etapa 68 · Cómo cocinás y qué comés
  { id: 'armado-cocina', items: ['K-01'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('cocina') + 'if (typeof ArmadoInicial !== "undefined") { const b = document.querySelector("[data-opcion=\\"equipo:freidora\\"]"); if (b) b.click() } ' + esperar },
  { id: 'armado-dieta', items: ['K-03'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('dieta') + 'if (typeof ArmadoInicial !== "undefined") { for (const d of ["dieta:vegetariano", "dieta:sin_pescado"]) { const b = document.querySelector("[data-opcion=\\"" + d + "\\"]"); if (b) b.click() } } ' + esperar },
  { id: 'armado-alergias', items: ['K-04'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('alergias') + 'if (typeof ArmadoInicial !== "undefined") { for (const d of ["alergia:mani", "alergia:lacteos"]) { const b = document.querySelector("[data-opcion=\\"" + d + "\\"]"); if (b) b.click() } } ' + esperar },
  { id: 'armado-evitar', items: ['K-05'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('evitar') + 'if (typeof ArmadoInicial !== "undefined") { for (const d of ["evitar:cebolla", "evitar:pan%20rallado"]) { const b = document.querySelector("[data-opcion=\\"" + d + "\\"]"); if (b) b.click() } } ' + esperar },
  { id: 'armado-limites', items: ['K-06'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + 'if (typeof ArmadoInicial !== "undefined") { const A = ArmadoInicial; Object.assign(A.b, { equipos: ["hornallas"], dieta: ["sin_pescado", "sin_carne_roja"], alergias: ["lacteos", "huevo", "gluten"] }); for (const id of A.activas()) if (!["hola", "armando", "listo"].includes(id)) A.confirmadas.add(id); A.i = A.activas().indexOf("armando") - 1; A.ir(1); await new Promise(r => setTimeout(r, 900)) } '+ esperar },
  { id: 'selector-sin-horno', items: ['K-02'], oscuro: true, ir: HOY('2026-10-26') + ponerPerfil({ equipos: ['hornallas', 'microondas'] }) + 'openTab("semana"); abrirSelector("martes", "cena"); ' + esperarMas, medir: '.hoja' },
  { id: 'buscador-sin-horno', items: ['K-02'], oscuro: true, ir: HOY('2026-10-26') + ponerPerfil({ equipos: ['hornallas', 'microondas'] }) + 'openTab("miscomidas"); showRecipeView("browse"); ' + esperarMas },
  // Etapa 69 · Despensa y presupuesto
  { id: 'armado-casa', items: ['P-01'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('casa') + 'if (typeof ArmadoInicial !== "undefined") { for (const d of ["casa:huevos", "casa:papa", "casa:leche", "casa:arroz", "casa:cebolla", "casa:aceite", "casa:tomate", "casa:fideos"]) { const b = document.querySelector("[data-opcion=\\"" + d + "\\"]"); if (b) b.click() } } ' + esperar },
  { id: 'armado-gastar', items: ['P-02', 'P-03'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('gastar') + 'if (typeof ArmadoInicial !== "undefined") { const d = document.getElementById("armadoDeslizador"); if (d) { d.value = String(Math.round(Number(d.value) * 0.75 / 1000) * 1000); d.dispatchEvent(new Event("input", { bubbles: true })) } } ' + esperarMas },
  { id: 'armado-gastar-precios', items: ['P-04'], oscuro: true, estado: 'vacio', ir: HOY('2026-12-10') + 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('gastar') + esperarMas },
  // Etapa 70 · Armando y "Tu semana está lista"
  { id: 'armado-armando', items: ['L-01'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('gastar') + 'if (typeof ArmadoInicial !== "undefined") { document.getElementById("armadoSiguiente").click(); await new Promise(r => setTimeout(r, 420)) } ' },
  { id: 'armado-listo-comidas', items: ['L-02'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('listo') + 'if (typeof ArmadoInicial !== "undefined") { const d = document.getElementById("armadoDias"); if (d) d.scrollIntoView() } ' + esperar },
  { id: 'armado-listo-cambiar', items: ['L-02'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('listo') + 'if (typeof ArmadoInicial !== "undefined") { const b = document.querySelector("[data-cambiar]"); if (b) b.click() } ' + esperarMas, medir: '.hoja' },
  { id: 'armado-listo-pasado', items: ['L-02'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('gastar') + 'if (typeof ArmadoInicial !== "undefined") { ArmadoInicial.b.presupuesto = 5000; ArmadoInicial.b.presupuestoAuto = false; document.getElementById("armadoSiguiente").click(); for (let n = 0; n < 60 && document.getElementById("bienvenida").dataset.armadoPantalla !== "listo"; n++) await new Promise(r => setTimeout(r, 100)) } ' + esperarMas },
  { id: 'lista-tras-armado', items: ['L-03'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('listo') + 'if (typeof ArmadoInicial !== "undefined") { document.getElementById("armadoSiguiente").click() } ' + esperarMas },
  { id: 'semana-tras-armado', items: ['L-03'], estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('listo') + 'if (typeof ArmadoInicial !== "undefined") { document.getElementById("armadoSaltar").click() } ' + esperarMas },
  { id: 'selector-ideas', items: ['L-04'], oscuro: true, ir: HOY('2026-10-26') + 'openTab("semana"); abrirSelector("martes", "cena"); ' + esperarMas, medir: '.hoja' },
  // Etapa 72 · Precios por cadena
  { id: 'armado-super-elegido', items: ['Q-02'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar + viejoPaso(3) + armadoHasta('super') + 'if (typeof ArmadoInicial !== "undefined") { const b = document.querySelector("[data-opcion=\\"cadena:coto\\"]"); if (b) b.click() } ' + esperar },
  { id: 'lista-precio-cadena', items: ['Q-02'], oscuro: true, ir: HOY('2026-11-12') + ponerPerfil({ cadena: 'coto' }) + 'openTab("semana"); await ArmameSemana.correr("todo"); ' + esperar + 'if (typeof Perfil !== "undefined") { const d = preciosDataset(); d.meta.cadenas = { Arroz: { coto: { GBA: [1111, 20, 5] } }, Fideos: { coto: { GBA: [1200, 20, 5] } }, Pollo: { coto: { GBA: [4000, 15, 4] } }, Huevo: { coto: { GBA: [150, 30, 5] } } }; d.res = new Map() } openTab("compras"); renderCompras(); ' + esperarMas },
  { id: 'lista-sin-precio-cadena', items: ['Q-02'], oscuro: true, ir: HOY('2026-11-12') + ponerPerfil({ cadena: 'jumbo' }) + 'openTab("semana"); await ArmameSemana.correr("todo"); ' + esperar + 'openTab("compras"); renderCompras(); ' + esperarMas },
  // Etapa 71 · Mi perfil
  { id: 'perfil-lista', items: ['Y-01', 'Y-02'], oscuro: true, ir: HOY('2026-10-26') + 'openTab("mas"); if (typeof MiPerfil !== "undefined") MiPerfil.abrir(); else go("preferencias"); ' + esperarMas },
  { id: 'perfil-editando', items: ['Y-01'], oscuro: true, ir: HOY('2026-10-26') + 'openTab("mas"); if (typeof MiPerfil !== "undefined") { MiPerfil.abrir(); document.querySelector("[data-perfil-cambiar=cocina]").click() } else go("preferencias"); ' + esperarMas },
  { id: 'perfil-rehacer', items: ['Y-02'], oscuro: true, ir: HOY('2026-10-26') + armarSemana + 'if (typeof ArmadoInicial !== "undefined") { ArmadoInicial.abrir({ rehacer: true }); for (let n = 0; n < 40 && document.getElementById("bienvenida").dataset.armadoPantalla !== "semana"; n++) { const s = document.getElementById("armadoSiguiente"); if (!s) break; s.click(); await new Promise(r => setTimeout(r, 120)) } } else Bienvenida.abrirBienvenida(); ' + esperarMas },
  { id: 'preferencias-enlace', items: ['Y-03'], oscuro: true, ir: HOY('2026-10-26') + 'openTab("mas"); go("preferencias"); ' + esperarMas },
];
