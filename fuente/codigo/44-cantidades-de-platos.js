// Mi Plato Fácil · Cantidades de los platos armados, personas por hogar, envases reales y básicos de alacena (Etapa 12).
// Parte 45: los archivos se unen en orden según su número, que define el orden de arranque.
// Solo function y var (el arranque corre antes que este archivo). Nada de esto escribe lo guardado: las cantidades de los
// platos armados se calculan al mostrarse, a partir de las porciones que la app ya muestra ("1 unidad", "2 cdas", "1/4 del plato").
// Datos nuevos: miPlatoFacil_hogar_v1 {"personas":n} y miPlatoFacil_basicosFaltantes_v1 {"faltan":["Aceite"]} (ambos opcionales en el respaldo).
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como CantidadesPlatos.nombre().
var CantidadesPlatos={
cambiarPersonasHogar(valor){
  let ok;
  // Etapa 51: con adultos y chicos cargados, este selector son los adultos de esa clave; miPlatoFacil_hogar_v1 no se toca.
  if(typeof Comensales!=="undefined"&&Comensales.configurado()){
    try{
      Comensales.cambiar({adultos:Math.round(Number(valor))});
      ok=true
    }catch(e){
      ok=false
    }
  }else ok=guardarPersonasHogar(valor);
  const st=document.getElementById("hogarPersonasEstado");
  if(!ok&&st)st.textContent="No se pudo guardar.";
  renderHogar();
  try{renderCompras()}catch(e){}
  if(typeof refrescarPrecios==="function")try{refrescarPrecios()}catch(e){}
}
};
var ENVASES_DATOS=__DATOS_ENVASES__;
var HOGAR_KEY="miPlatoFacil_hogar_v1";
var BASICOS_FALTANTES_KEY="miPlatoFacil_basicosFaltantes_v1";
function validHogar(o){
  return !!o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===1&&Number.isInteger(o.personas)&&o.personas>=1&&o.personas<=12
}
function validBasicosFaltantes(o){
  return !!o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===1&&Array.isArray(o.faltan)&&o.faltan.length<=50&&o.faltan.every(x=>typeof x==="string"&&x.length>0&&x.length<=60)
}
function personasHogar(){
  // Etapa 51: con adultos y chicos cargados (miPlatoFacil_comensales_v1), el total sale de ahí; si no, de miPlatoFacil_hogar_v1 como siempre.
  try{
    if(typeof Comensales!=="undefined"){
      const b=Comensales.base();
      if(b!==null)return b
    }
  }catch(e){
  }
  try{
    const raw=localStorage.getItem(HOGAR_KEY);
    if(raw===null)return 1;
    const o=JSON.parse(raw);
    return validHogar(o)?o.personas:1
  }catch(e){
    return 1
  }
}
// Etapa 51: las porciones de una comida de la semana. Función suelta (y no solo Comensales.porcionesEn) porque el arranque pinta la lista y Hoy
// antes de que se cargue 51-comensales.js: hasta entonces vale lo de siempre.
function porcionesEn(dia,slot){
  try{
    if(typeof Comensales!=="undefined"&&Comensales&&typeof Comensales.porcionesEn==="function")return Comensales.porcionesEn(dia,slot)
  }catch(e){
  }
  return personasHogar()
}
function factorEnHueco(dia,slot){
  try{
    if(typeof Comensales!=="undefined"&&Comensales&&typeof Comensales.factorEn==="function")return Comensales.factorEn(dia,slot)
  }catch(e){
  }
  return 1
}
function guardarPersonasHogar(n){
  const v=Math.round(Number(n));
  if(!(v>=1&&v<=12))return false;
  try{
    if(v===1&&localStorage.getItem(HOGAR_KEY)===null)return true;
    localStorage.setItem(HOGAR_KEY,JSON.stringify({personas:v}));
    return true
  }catch(e){
    return false
  }
}
function datosEnvases(){
  return typeof ENVASES_DATOS!=="undefined"&&ENVASES_DATOS?ENVASES_DATOS:{gramosPorCuarto:{verduras:100,almidones:80,proteinas:120},basicos:[],pesoPorcion:{},envases:[]}
}
// ¿El nombre empieza con (o es) el de la tabla? Se compara sin tildes ni mayúsculas, por palabras completas.
function palabrasSinPlural(texto){
  return normalizeSearchText(String(texto||"")).replace(/[^a-z0-9ñ]+/g," ").trim().split(" ").map(w=>w.length>3?w.replace(/s$/,""):w).join(" ")
}
function nombreEmpiezaCon(nombre,base){
  return (" "+palabrasSinPlural(nombre)+" ").startsWith(" "+palabrasSinPlural(base)+" ")
}
function esBasicoDeAlacena(nombre){
  return datosEnvases().basicos.some(b=>nombreEmpiezaCon(nombre,b))
}
function basicosFaltantes(){
  try{
    const raw=localStorage.getItem(BASICOS_FALTANTES_KEY);
    if(raw===null)return [];
    const o=JSON.parse(raw);
    return validBasicosFaltantes(o)?o.faltan:[]
  }catch(e){
    return []
  }
}
function guardarBasicoFaltante(nombre,falta){
  const lista=basicosFaltantes().filter(x=>normalizeSearchText(x)!==normalizeSearchText(nombre));
  if(falta)lista.push(nombre);
  try{
    if(lista.length)localStorage.setItem(BASICOS_FALTANTES_KEY,JSON.stringify({faltan:lista}));
    else localStorage.removeItem(BASICOS_FALTANTES_KEY);
    return true
  }catch(e){
    return false
  }
}
// Un básico queda fuera de la lista y del costo, salvo que esté marcado como faltante en la Despensa.
function fueraDeLaLista(nombre){
  return esBasicoDeAlacena(nombre)&&!basicosFaltantes().some(x=>nombreEmpiezaCon(nombre,x))
}
// Texto de porción de la app → {q, unit}: "2 unidades grandes o 4 pequeñas" → 2 unidad; "1/4 taza o 1 puñado" → 0,25 taza.
function leerPorcion(texto){
  const primera=String(texto||"").split(/\s+o\s+|\s*\|\s*/)[0].trim().toLowerCase();
  const m=/^(\d+(?:[.,]\d+)?|\d+\/\d+)\s*(.*)$/.exec(primera);
  if(!m)return null;
  let q;
  if(m[1].includes("/")){const [a,b]=m[1].split("/").map(Number);q=a/b}else q=Number(m[1].replace(",","."));
  const w=m[2];
  let unit=null;
  if(/^unidad/.test(w))unit="unidad";
  else if(/^cdas?\b|^cucharadas?/.test(w))unit="cucharada";
  else if(/^cditas?\b|^cucharaditas?/.test(w))unit="cucharadita";
  else if(/^taza/.test(w))unit="taza";
  else if(/^vaso/.test(w)){q*=200;unit="ml"}
  else if(/^(rodaja|tajada|rebanada|pote|porci[oó]n|pu[nñ]ado)/.test(w))unit=/^(rodaja|tajada|rebanada)/.test(w)?w.split(/\s/)[0].replace(/s$/,""):"unidad";
  if(!unit||!(q>0)||!Number.isFinite(q))return null;
  return {q,unit}
}
// Pasa rodajas y tajadas a gramos con la tabla curada (Ananá, Melón, Sandía); el resto queda como está.
function cantidadNormal(nombre,q,unit){
  const t=datosEnvases().pesoPorcion;
  // Etapa 26: una rebanada de queso son 30 g ("Queso Port Salut: 180 g", no "12 unidades"); la de pan de molde sigue siendo una unidad.
  if(unit==="rodaja"||unit==="tajada"||unit==="rebanada"){
    for(const [n,u] of Object.entries(t))if(u[unit]&&nombreEmpiezaCon(nombre,n))return {q:q*u[unit],unit:"g"};
    return {q,unit:"unidad"}
  }
  return {q,unit}
}
function fraccionDelPlato(texto){
  const m=/^(\d+)\s*\/\s*(\d+)$/.exec(String(texto||"").trim());
  return m&&Number(m[2])>0?Number(m[1])/Number(m[2]):null
}
// Cantidades de un plato guardado, por persona: [{name,q,unit}]. Sin "state" (platos de texto) devuelve []. No escribe nada.
function cantidadesDePlatoArmado(item){
  const st=item&&item.state;
  if(!st||typeof st!=="object")return [];
  // Etapa 28: una comida que es una idea del catálogo usa las cantidades de la idea (por persona) en vez del cálculo por porciones.
  try{
    const idea=IdeasHoja.ideaDeComida(item);
    if(idea&&Array.isArray(idea.cantidades))return Receta.cantidades(idea).map(([name,q,unit])=>({name,q,unit}))
  }catch(e){
  }
  const out=[],sumar=(nombre,q,unit)=>{
    if(!nombre||!(q>0))return;
    let c=cantidadNormal(nombre,q,unit);
    // Un vaso de licuado de fruta ("Fruta de estación") se cuenta como una fruta, no como 200 ml.
    if(c.unit==="ml"&&nombre===data.frutaGenerica)c={q:Math.max(1,Math.round(c.q/200)),unit:"unidad"};
    if(c.unit==="g")c={q:Math.max(5,Math.round(c.q/5)*5),unit:"g"};
    out.push({name:nombre,q:c.q,unit:c.unit})
  };
  const nombresDe=o=>o&&o.name&&o.name!=="No elegido"&&o.name!=="No sumo grasa"?comprables(o.name):[];
  if(st.type==="desayuno"||st.type==="snack"||st.type==="pre"||(!st.type&&(st.fruta||st.bfprot||st.bfcarb||st.grasa||st.snack||st.pre))){
    for(const k of ["fruta","bfprot","bfcarb","grasa","snack","pre"]){
      const o=st[k],nombres=nombresDe(o);
      if(!nombres.length)continue;
      if(k==="fruta"&&o.quantity&&String(o.quantity).includes(" + ")&&!esFormaDeFruta(o.name)){
        const q=String(o.quantity).split(" + ");
        nombres.forEach((n,i)=>{const p=leerPorcion(q[i]);if(p)sumar(n,p.q,p.unit)});
        continue
      }
      const p=leerPorcion(o.quantity);
      if(p)nombres.forEach(n=>sumar(n,p.q/nombres.length,p.unit));
      else nombres.forEach(n=>sumar(n,1,"unidad"))
    }
  }
  const plato=["verduras","almidones","proteinas","legCarb","legProt"].some(k=>Array.isArray(st[k])&&st[k].length);
  if(plato){
    const base=st.day==="Día de entrenamiento"?{vegetables:"1/3",carbs:"1/3",protein:"1/3"}:{vegetables:"1/2",carbs:"1/4",protein:"1/4"};
    const por=st.customPortions&&typeof st.customPortions==="object"?{...base,...st.customPortions}:base,g=datosEnvases().gramosPorCuarto;
    const grupos=[["verduras",["verduras"],por.vegetables,g.verduras],["almidones",["almidones","legCarb"],por.carbs,g.almidones],["proteinas",["proteinas","legProt"],por.protein,g.proteinas]];
    for(const [,claves,fr,gramos] of grupos){
      const nombres=claves.flatMap(k=>(Array.isArray(st[k])?st[k]:[]).flatMap(nombresDe));
      if(!nombres.length)continue;
      const f=fraccionDelPlato(fr)||0.25,total=f/0.25*gramos;
      // Verduras: porción común de cada una (lechuga 80 g, tomate 100 g…); el resto se reparte lo que queda del medio plato.
      // Etapa 28: porción de adulto de los almidones que se comen por peso (papa, batata, mandioca, choclo, pan), en gramos por cuarto del plato.
      const curada=n=>claves[0]==="verduras"?pesoVerdura(n):claves[0]==="almidones"&&pesoAlmidon(n)?pesoAlmidon(n)*f/0.25:null,fijas=nombres.reduce((t,n)=>t+(curada(n)||0),0),libres=nombres.filter(n=>!curada(n)).length;
      nombres.forEach(n=>{
        const gr=curada(n)||Math.max(40,(total-fijas)/Math.max(1,libres)),pu=datosEnvases().pesoPorcion.Huevo;
        if(nombreEmpiezaCon(n,"Huevo")&&pu&&pu.unidad)sumar(n,Math.max(1,Math.round(gr/pu.unidad)),"unidad");
        // Etapa 26: las tortillas se cuentan de a 2 por persona y por comida (de 40 g cada una) y se compran por paquete.
        else if(claves[0]==="almidones"&&nombreEmpiezaCon(n,"Tortilla"))sumar(n,2,"unidad");
        else sumar(n,gr,"g")
      })
    }
  }
  return out
}
// Etapa 23: cucharadas, cucharaditas y tazas no se compran: se pasan a gramos (o mililitros si es un líquido) con la tabla de
// nutrición y, si no la tiene, con un valor común (1 cucharada ≈ 10 g, 1 cucharadita ≈ 3 g, 1 taza ≈ 120 g; en líquidos, el volumen).
function unidadParaCompra(nombre,q,unit){
  if(!["cucharada","cucharadita","taza"].includes(unit)||!(q>0))return {q,unit};
  const env=envaseDe(nombre);
  let liquido=!!env&&env.u==="ml";
  try{
    const it=Precios.itemDe(nombre);
    if(it&&it.b==="l")liquido=true
  }catch(e){
  }
  if(liquido){
    const ml={cucharada:14.787,cucharadita:4.929,taza:236.588}[unit]*q;
    return {q:Math.round(ml),unit:"ml"}
  }
  const g=typeof nutritionFor==="function"?nutritionGrams(nutritionFor(nombre),q,unit):null;
  return {q:Math.round(g!==null?g:q*{cucharada:10,cucharadita:3,taza:120}[unit]),unit:"g"}
}
// Porción común por persona de una verdura (g), de datos/envases.json ("porcionVerdura"), o null.
function pesoVerdura(nombre){
  const t=datosEnvases().porcionVerdura;
  if(!t)return null;
  for(const [n,g] of Object.entries(t))if(nombreEmpiezaCon(nombre,n))return g;
  return null
}
// Porción de adulto (g por cuarto del plato) de un almidón que se come por peso, de datos/envases.json ("porcionAlmidon"), o null.
function pesoAlmidon(nombre){
  const t=datosEnvases().porcionAlmidon;
  if(!t)return null;
  for(const [n,g] of Object.entries(t))if(nombreEmpiezaCon(nombre,n))return g;
  return null
}
// Peso (g) de una unidad común del ingrediente, de la tabla curada; null si no está.
function pesoUnidadCurado(nombre){
  const t=datosEnvases().pesoUnidad;
  if(!t)return null;
  for(const [n,g] of Object.entries(t))if(nombreEmpiezaCon(nombre,n))return g;
  return null
}
// Envase real de un ingrediente, si la tabla curada lo tiene.
function envaseDe(nombre){
  return datosEnvases().envases.find(e=>nombreEmpiezaCon(nombre,e.n))||null
}
function textoNumeroEnvase(n){
  return Number(n.toFixed(2)).toLocaleString("es-AR",{maximumFractionDigits:2})
}
// Redondea lo que falta comprar a envases enteros. units: Map unidad→cantidad. Devuelve
// {texto, units (lo que se compra, para el precio), envases} o null si no se puede (sin envase típico o sin unidad compatible).
function envasar(nombre,units){
  const e=envaseDe(nombre);
  if(!e||!units||!units.size)return null;
  let base=0,hay=false;
  for(const [u,q] of units){
    const i=Ingredientes.unitInfo(u);
    if(e.u==="g"&&i.dim==="masa"){base+=q*i.factor;hay=true}
    else if(e.u==="ml"&&i.dim==="volumen"){base+=q*i.factor;hay=true}
    // v18.8: un líquido cargado en gramos (las ideas traen "Leche descremada" en g) se toma como 1 g ≈ 1 ml.
    else if(e.u==="ml"&&i.dim==="masa"){base+=q*i.factor;hay=true}
    // v18.8: algo que se vende por unidad (un pote de yogur) cargado en gramos se pasa con el peso de la unidad.
    else if(e.u==="unidad"&&i.dim==="masa"&&pesoUnidadCurado(nombre)){base+=q*i.factor/pesoUnidadCurado(nombre);hay=true}
    else if(e.u==="unidad"&&i.dim==="unidad"){base+=q;hay=true}
    else if(e.u==="g"){
      // Cucharadas, tazas o unidades de algo que se vende por peso: se pasan a gramos con la tabla de nutrición.
      const gr=typeof nutritionFor==="function"?nutritionGrams(nutritionFor(nombre),q,u):null;
      if(gr===null)return null;
      base+=gr;hay=true
    }else return null
  }
  if(!hay||!(base>0))return null;
  const n=Math.max(1,Math.ceil(base/e.tam-1e-9)),total=n*e.tam;
  let texto;
  const plural=n===1?e.envase:(/[aeiout]$/.test(e.envase)?e.envase+"s":e.envase+"es");
  if(e.corto)texto=n+" "+plural;
  else texto=n+" "+plural+" de "+textoNumeroEnvase(e.tam)+" "+(e.ut||(e.u==="g"?"g":e.u==="ml"?"ml":"unidades"));
  return {texto,units:new Map([[e.u==="g"?"g":e.u,total]]),envases:n}
}
// Ronda 7 (L-02): lo que se compra por unidad, en unidades enteras ("3 medianas", "1 cabeza", "2 atados"). Solo cambia el texto de la fila:
// el precio y el presupuesto se calculan con las cantidades exactas. units: Map unidad→cantidad. Devuelve {texto, n} o null si la fila no tiene
// unidades (una cantidad en gramos o en envases ya es entera).
function compraEnteros(nombre,units){
  if(!units||!units.size)return null;
  let u=0,g=0;
  for(const [un,q] of units){
    const i=Ingredientes.unitInfo(un);
    if(i.dim==="unidad")u+=q;
    else if(i.dim==="masa")g+=q*i.factor;
    else return null
  }
  // "Cebolla de verdeo" se vende por atado, no por unidad: no entra en el redondeo de la cebolla.
  const e=/verdeo/i.test(nombre)?null:(((datosEnvases().unidadesDeCompra||[]).find(x=>nombreEmpiezaCon(nombre,x.n)))||null);
  // Una cantidad en gramos de algo que se cuenta por unidad ("Brócoli: 200 g") también se dice entera ("1 cabeza").
  if(!(u>0)&&!(e&&g>0))return null;
  // El peso de una unidad: el de la tabla curada, el de la porción por unidad (un huevo, 55 g) o el de la unidad de compra.
  let pu=pesoUnidadCurado(nombre);
  if(!pu){for(const [n,o] of Object.entries(datosEnvases().pesoPorcion||{}))if(o&&o.unidad&&nombreEmpiezaCon(nombre,n)){pu=o.unidad;break}}
  if(!pu&&e)pu=e.pu||e.g;
  let n;
  if(g>0&&!pu)n=Math.ceil(u-1e-9)+1;
  else if(e)n=Math.max(1,Math.ceil((u*(pu||e.g)+g)/e.g-1e-9));
  else n=Math.max(1,Math.ceil(u+(g>0?g/pu:0)-1e-9));
  return {texto:n+" "+(n===1?(e?e.s:"unidad"):(e?e.p:"unidades")),n}
}
// Personas por hogar (Preferencias) y básicos de alacena (Despensa).
function renderHogar(){
  const sel=document.getElementById("hogarPersonas");
  if(sel)sel.value=String(typeof Comensales!=="undefined"&&Comensales.configurado()?Comensales.leer().adultos:personasHogar());
  try{
    Comensales.pintar();
    Comensales.resumen()
  }catch(e){
  }
}
var BASICOS_VISIBLES=["Aceite","Sal","Pimienta","Vinagre","Orégano","Pimentón","Comino","Ají molido"];
function renderBasicos(){
  const box=document.getElementById("basicosChips");
  if(!box)return;
  const faltan=basicosFaltantes().map(x=>normalizeSearchText(x));
  box.replaceChildren(...BASICOS_VISIBLES.map(n=>{
    const on=faltan.includes(normalizeSearchText(n)),b=ce("button","filter-chip"+(on?" is-selected":""),n+(on?" · me falta":""));
    b.type="button";b.dataset.basicoFalta=n;b.setAttribute("aria-pressed",String(on));
    b.setAttribute("aria-label",n+(on?": me falta, tocá para sacarlo de la lista":": lo tengo, tocá si te falta"));
    return b
  }))
}
function alternarBasicoFaltante(nombre){
  const falta=!basicosFaltantes().some(x=>normalizeSearchText(x)===normalizeSearchText(nombre));
  guardarBasicoFaltante(nombre,falta);
  renderBasicos();
  try{renderCompras()}catch(e){}
}
(function(){
  const sel=document.getElementById("hogarPersonas");
  if(sel)sel.addEventListener("change",()=>CantidadesPlatos.cambiarPersonasHogar(sel.value));
  renderHogar();
  renderBasicos()
})();
