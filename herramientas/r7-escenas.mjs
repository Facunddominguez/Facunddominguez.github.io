// Escenas de captura de la Ronda 7: una por pantalla u hoja que muestra algún ítem de docs/ronda-7-lista.md.
// Las usa `node herramientas/capturas.mjs --r7 antes|despues [--ids H-01,S-01] [--ancho 360] [--raiz <copia con el código de antes>]`.
// Mismos campos que r6-escenas.mjs:
//   id     nombre de la captura (docs/capturas-ronda-7/<id>-antes.png, y -oscuro si la escena pide tema oscuro);
//   items  los ítems de la lista que la escena muestra;
//   ir     código que lleva la app a esa pantalla (corre en la página, con las funciones globales de la app y `await`);
//   medir  selector del contenedor si es una hoja (".hoja");
//   estado "normal" (el respaldo de ejemplo, por omisión) o "vacio" (primer uso);
//   oscuro true si el ítem también se muestra en tema oscuro (la especificación pide claro y oscuro en todas).
// El reloj de las capturas es el lunes 26/10/2026 12:00 (almuerzo); las escenas que dependen de otra hora o día usan HOY('AAAA-MM-DD', 'HH:MM:SS').
// Las rutas viejas (openTab("compras"), openTab("miscomidas"), openTab("mas")) siguen andando en todas las etapas (N-04): así el "antes" y
// el "después" usan el mismo camino a cada pantalla.
import { HOY } from './r6-escenas.mjs';
export { HOY };
const esperar = 'await new Promise(r => setTimeout(r, 250)); ';
const armarSemana = 'openTab("semana"); await ArmameSemana.correr("todo"); ' + esperar;
const fichaConPasos = 'openTab("miscomidas"); { const idea = data.menuCatalog.find(x => x.pasos && x.pasos.length && x.cantidades && x.cantidades.length); const g = IdeasHoja.guardarIdea(idea).item; Comidas.abrirComida("plato", g.id); } ' + esperar;
const abrirCocina = 'if (typeof ModoCocina !== "undefined") { const c = document.querySelector("[data-comida-cocinar]"); if (c && !c.hidden) c.click(); } ' + esperar;
const vaciarHoy = 'for (const s of ["desayuno", "almuerzo", "merienda", "cena"]) Semana.clearSlot("lunes", s); ';
export const ESCENAS = [
  // Etapa 56 · Sistema visual
  { id: 'sistema-hoy', items: ['V-01', 'V-02', 'V-03', 'V-04', 'V-05', 'V-06', 'V-07'], oscuro: true, ir: 'openTab("hoy"); ' + esperar },
  { id: 'sistema-mas', items: ['V-01', 'V-03', 'V-04', 'V-05'], oscuro: true, ir: 'openTab("mas"); ' + esperar },
  { id: 'sistema-recetas', items: ['V-02', 'V-05', 'V-06'], oscuro: true, ir: 'openTab("miscomidas"); ' + esperar },
  // Etapa 57 · Navegación (las 4 pestañas y Más arriba a la derecha)
  { id: 'nav-hoy', items: ['N-01', 'N-02', 'N-03'], oscuro: true, ir: 'openTab("hoy"); ' + esperar },
  { id: 'nav-semana', items: ['N-01', 'N-02', 'N-03'], ir: 'openTab("semana"); ' + esperar },
  { id: 'nav-lista', items: ['N-01', 'N-02', 'N-03', 'N-04'], ir: 'openTab("compras"); ' + esperar },
  { id: 'nav-recetas', items: ['N-01', 'N-02', 'N-03', 'N-04'], ir: 'openTab("miscomidas"); ' + esperar },
  { id: 'nav-mas', items: ['N-02', 'N-04'], oscuro: true, ir: 'openTab("mas"); ' + esperar },
  // Etapa 58 · Hoy (lunes 26/10, 12:00)
  { id: 'hoy-almuerzo', items: ['H-01', 'H-02', 'H-03', 'H-04', 'H-05', 'H-06'], oscuro: true, ir: 'openTab("hoy"); ' + esperar },
  { id: 'hoy-desayuno', items: ['H-02'], ir: HOY('2026-10-26', '08:00:00') + 'openTab("hoy"); ' + esperar },
  { id: 'hoy-cena', items: ['H-02'], oscuro: true, ir: HOY('2026-10-26', '20:30:00') + 'openTab("hoy"); ' + esperar },
  { id: 'hoy-comido', items: ['H-02', 'H-03'], ir: 'openTab("hoy"); ' + esperar + 'const b = document.querySelector("[data-today-eaten]"); if (b) b.click(); ' + esperar },
  { id: 'hoy-otra-idea', items: ['H-06'], oscuro: true, ir: 'openTab("hoy"); ' + esperar + '{ const b = [...document.querySelectorAll("button")].find(x => /Otra idea para hoy/.test(x.textContent)); if (b) b.click(); } ' + esperar, medir: '.hoja' },
  { id: 'hoy-para-manana', items: ['H-04'], oscuro: true, ir: HOY('2026-10-26') + 'IdeasHoja.agregarIdeaALaSemana(data.menuCatalog.find(x => x.corto === "Cazuela de porotos negros"), "martes", "cena"); if (typeof hoja !== "undefined") hoja.cerrar(); openTab("semana"); openTab("hoy"); ' + esperar },
  { id: 'hoy-sin-plan', items: ['H-07'], oscuro: true, estado: 'vacio', ir: 'openTab("hoy"); ' + esperar },
  { id: 'hoy-hoja-comida', items: ['H-03'], ir: 'openTab("hoy"); ' + esperar + '{ const r = document.querySelector("#todayRows [data-hueco], #todayRows button, .hoy-resto button"); if (r) r.click(); } ' + esperar, medir: '.hoja' },
  // Etapa 59 · Semana
  // Va primero: el plan de ejemplo es de la semana anterior y las escenas que arman la semana lo cambiarían.
  { id: 'semana-pendiente', items: ['S-06'], oscuro: true, ir: 'openTab("semana"); ' + esperar },
  { id: 'semana-rango', items: ['S-01', 'S-02', 'S-03', 'S-04'], oscuro: true, ir: HOY('2026-10-26') + armarSemana },
  { id: 'semana-afuera-sobra', items: ['S-03'], oscuro: true, ir: HOY('2026-11-24') + armarSemana + 'Semana.clearSlot("viernes", "cena"); if (typeof SemanaAjustes !== "undefined") { SemanaAjustes.cambiar(a => { a.afuera["viernes|cena"] = { gasto: 12500 } }, Semana.semanaActual()); SemanaAjustes.queSobre("miercoles", "cena", true) } openTab("semana"); renderPlan(); ' + esperar },
  { id: 'semana-dia', items: ['S-03'], oscuro: true, ir: HOY('2026-10-26') + armarSemana + '{ const d = document.querySelector("#planDias [data-plan-dia]"); if (d) d.click(); } ' + esperar, medir: '.hoja' },
  { id: 'semana-menu', items: ['S-05'], oscuro: true, ir: HOY('2026-10-26') + armarSemana + '{ const b = document.querySelector("#plan [data-plan-menu]"); if (b) b.click(); } ' + esperar, medir: '.hoja' },
  { id: 'semana-vacia', items: ['S-06', 'O-02'], oscuro: true, estado: 'vacio', ir: 'openTab("semana"); ' + esperar },
  // Etapa 60 · Lista (jueves 26/11, con esta semana y la que viene armadas)
  { id: 'lista-encabezado', items: ['L-01', 'L-03', 'L-05'], oscuro: true, fija: true, ir: HOY('2026-11-26') + armarSemana + 'openTab("compras"); ' + esperar },
  { id: 'lista-cantidades', items: ['L-02'], ir: HOY('2026-11-26') + armarSemana + 'openTab("compras"); ' + esperar },
  { id: 'lista-carrito', items: ['L-04', 'L-05'], oscuro: true, fija: true, ir: HOY('2026-11-26') + armarSemana + 'openTab("compras"); ' + esperar + 'for (let k = 0; k < 3; k++) { const c = document.querySelector("#comprasList .compras-seccion:not(.compras-seccion--carrito) .shop-item input, #comprasList .shop-item input"); if (c) c.click(); await new Promise(r => setTimeout(r, 300)) } ' + esperar },
  { id: 'lista-periodo', items: ['L-01'], oscuro: true, ir: HOY('2026-11-26') + armarSemana + 'openTab("compras"); ' + esperar + '{ const b = document.querySelector("#comprasPildora"); if (b) b.click(); } ' + esperar, medir: '.hoja' },
  { id: 'lista-menu', items: ['L-06'], oscuro: true, ir: HOY('2026-11-26') + armarSemana + 'openTab("compras"); ' + esperar + '{ const b = document.querySelector("#compras [data-compras-menu]"); if (b) b.click(); } ' + esperar, medir: '.hoja' },
  { id: 'lista-vacia', items: ['L-04', 'O-02'], oscuro: true, estado: 'vacio', ir: 'openTab("compras"); ' + esperar },
  // Etapa 61 · Recetas y ficha
  { id: 'recetas-tarjetas', items: ['R-01'], oscuro: true, ir: 'openTab("miscomidas"); ' + esperar },
  { id: 'receta-ficha', items: ['R-02'], oscuro: true, fija: true, ir: fichaConPasos },
  { id: 'receta-ficha-menu', items: ['R-02'], ir: fichaConPasos + '{ const b = [...document.querySelectorAll("#comida button")].find(x => /^⋯|Más opciones/.test(x.textContent.trim()) || /Más opciones/.test(x.getAttribute("aria-label") || "")); if (b) b.click(); } ' + esperar },
  { id: 'cocina-ingredientes', items: ['R-03'], oscuro: true, fija: true, ir: fichaConPasos + abrirCocina },
  { id: 'cocina-paso', items: ['R-03'], oscuro: true, fija: true, ir: fichaConPasos + abrirCocina + 'if (typeof ModoCocina !== "undefined" && ModoCocina.datos) ModoCocina.ir(2); ' + esperar },
  // Etapa 62 · Bienvenida y estados vacíos
  { id: 'bienvenida-tarjetas', items: ['O-01'], oscuro: true, estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); ' + esperar },
  { id: 'bienvenida-pasos', items: ['O-01'], estado: 'vacio', ir: 'Bienvenida.abrirBienvenida(); if (typeof bienvenidaIntro !== "undefined") bienvenidaIntro = false; bienvenidaPaso = 1; Bienvenida.pintarBienvenida(); ' + esperar },
  { id: 'recetas-vacias', items: ['O-02'], oscuro: true, estado: 'vacio', ir: 'openTab("miscomidas"); ' + esperar },
  // Etapa 63 · Modo oscuro y accesibilidad (las pantallas que no tienen escena propia)
  { id: 'oscuro-preferencias', items: ['D-01', 'D-02'], oscuro: true, ir: 'ModoSimple.setUiMode("completo"); openTab("mas"); go("preferencias"); ' + esperar },
  { id: 'oscuro-registro', items: ['D-01'], oscuro: true, ir: 'openTab("mas"); abrirRegistro(); ' + esperar },
  { id: 'oscuro-despensa', items: ['D-01'], oscuro: true, ir: 'openTab("compras"); go("ingredientes"); ' + esperar },
  { id: 'oscuro-respaldo', items: ['D-01', 'D-02'], oscuro: true, ir: 'openTab("mas"); go("backupScreen"); ' + esperar },
  // Estas dos guardan un presupuesto en el almacenamiento y van al final: las escenas siguientes del mismo estado lo verían.
  { id: 'lista-presupuesto', items: ['L-06'], oscuro: true, ir: HOY('2026-11-26') + armarSemana + 'localStorage.setItem("miPlatoFacil_shoppingBudget_v1", JSON.stringify({ currency: "ARS", limit: 60000, period: "semana" })); openTab("compras"); ' + esperar },
  { id: 'semana-presupuesto', items: ['S-02'], oscuro: true, ir: HOY('2026-10-26') + 'localStorage.setItem("miPlatoFacil_shoppingBudget_v1", JSON.stringify({ currency: "ARS", limit: 60000, period: "semana" })); ' + armarSemana },
  { id: 'semana-pasa', items: ['S-02'], oscuro: true, ir: HOY('2026-10-26') + 'localStorage.setItem("miPlatoFacil_shoppingBudget_v1", JSON.stringify({ currency: "ARS", limit: 30000, period: "semana" })); ' + armarSemana },
];
