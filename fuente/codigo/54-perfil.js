// Mi Plato Fácil · Perfil (Ronda 8, Etapa 65): lo que la persona contó en el armado y no tiene otra clave donde vivir.
// miPlatoFacil_perfil_v1 = {"v":1,"comidas":["desayuno","almuerzo","merienda","cena"],"dias":["lunes",…,"domingo"],"dobles":false,
//   "equipos":["hornallas","horno","microondas"],"estilo":"equilibrada","cadena":null}
// comidas y dias: qué comidas y qué días se planifican (lo demás se ve "Sin planificar"); dobles: "cociná una vez, comé dos días";
// equipos: con qué se cocina (hornallas, horno, microondas, freidora); estilo: equilibrada, con-gustos o casera; cadena: el súper (o null).
// Se valida al leer: si no se entiende, vale como si no existiera. Es opcional en el respaldo. Sin ella la app hace lo de siempre:
// las 4 comidas, los 7 días, todos los equipos y solo recetas equilibradas.
// Parte 55: los archivos se unen en orden según su número, que define el orden de arranque.
var PERFIL_KEY="miPlatoFacil_perfil_v1";
// Los súper del armado (datos/cadenas.json, incrustado al construir): [{id, nombre}]. Sin logos.
var CADENAS_DATOS=__DATOS_CADENAS__;
var Perfil={
COMIDAS:["desayuno","almuerzo","merienda","cena"],
DIAS:["lunes","martes","miercoles","jueves","viernes","sabado","domingo"],
EQUIPOS:["hornallas","horno","microondas","freidora"],
ESTILOS:["equilibrada","con-gustos","casera"],
// Lo que viene marcado en el armado de un usuario nuevo.
porOmision(){
  return {v:1,comidas:Perfil.COMIDAS.slice(),dias:Perfil.DIAS.slice(),dobles:false,equipos:["hornallas","horno","microondas"],estilo:"equilibrada",cadena:null}
},
validPerfil(o){
  if(!o||typeof o!=="object"||Array.isArray(o)||o.v!==1)return false;
  if(Object.keys(o).some(k=>!["v","comidas","dias","dobles","equipos","estilo","cadena"].includes(k)))return false;
  const conjunto=(a,validos,min)=>Array.isArray(a)&&a.length>=min&&a.length<=validos.length&&a.every((x,i)=>validos.includes(x)&&a.indexOf(x)===i);
  if(o.comidas!==undefined&&!conjunto(o.comidas,Perfil.COMIDAS,1))return false;
  if(o.dias!==undefined&&!conjunto(o.dias,Perfil.DIAS,1))return false;
  if(o.equipos!==undefined&&!conjunto(o.equipos,Perfil.EQUIPOS,0))return false;
  if(o.dobles!==undefined&&typeof o.dobles!=="boolean")return false;
  if(o.estilo!==undefined&&!Perfil.ESTILOS.includes(o.estilo))return false;
  if(o.cadena!==undefined&&o.cadena!==null&&!(typeof o.cadena==="string"&&/^[a-z0-9-]{1,30}$/.test(o.cadena)))return false;
  return true
},
// Lo guardado, completo y en el orden de siempre, o null si no hay nada o no se entiende.
leer(){
  try{
    const raw=localStorage.getItem(PERFIL_KEY);
    if(raw===null)return null;
    const o=JSON.parse(raw);
    if(!Perfil.validPerfil(o))return null;
    const p=Perfil.porOmision(),orden=(a,todos)=>todos.filter(x=>a.includes(x));
    if(o.comidas)p.comidas=orden(o.comidas,Perfil.COMIDAS);
    if(o.dias)p.dias=orden(o.dias,Perfil.DIAS);
    if(o.equipos)p.equipos=orden(o.equipos,Perfil.EQUIPOS);
    if(o.dobles!==undefined)p.dobles=o.dobles;
    if(o.estilo)p.estilo=o.estilo;
    if(o.cadena!==undefined)p.cadena=o.cadena;
    return p
  }catch(e){
    return null
  }
},
guardar(p){
  const o={v:1,comidas:Perfil.COMIDAS.filter(x=>p.comidas.includes(x)),dias:Perfil.DIAS.filter(x=>p.dias.includes(x)),dobles:!!p.dobles,
    equipos:Perfil.EQUIPOS.filter(x=>p.equipos.includes(x)),estilo:p.estilo,cadena:p.cadena||null};
  if(!Perfil.validPerfil(o))throw new Error("No se pudo guardar tu perfil.");
  localStorage.setItem(PERFIL_KEY,JSON.stringify(o))
},
// ¿Esta comida de este día se planifica? Sin perfil, todas.
planifica(dia,slot){
  const p=Perfil.leer();
  return !p||(p.comidas.includes(slot)&&p.dias.includes(dia))
},
// ¿Un hueco vacío está "Sin planificar" (su comida o su día no se planifican)? Se puede llenar a mano igual.
sinPlanificar(dia,slot){
  return !Perfil.planifica(dia,slot)
},
// Cuántas comidas se planifican por semana (28 sin perfil).
cuantasPlanifica(){
  const p=Perfil.leer();
  return p?p.comidas.length*p.dias.length:28
},
dobles(){
  const p=Perfil.leer();
  return !!p&&p.dobles
},
// Los equipos de la cocina: sin perfil, todos.
equipos(){
  const p=Perfil.leer();
  return p?p.equipos:Perfil.EQUIPOS.slice()
},
// "equilibrada", "con-gustos" o "casera". Sin perfil, equilibrada.
estilo(){
  const p=Perfil.leer();
  return p?p.estilo:"equilibrada"
},
cadena(){
  const p=Perfil.leer();
  return p?p.cadena:null
},
// v22.15.0: cuánto suele costar en una cadena lo que usa la app, contra la región (con las marcas que vende cada una):
// [índice, ingredientes, mismo producto?] de datos/precios.json → cadenasIndice, o null si no hay datos.
indiceCadena(id,region){
  try{
    const d=preciosDataset(),m=d&&d.meta&&d.meta.cadenasIndice&&d.meta.cadenasIndice[region],x=m&&m[id];
    return Array.isArray(x)&&x[0]>0&&x[1]>0?x:null
  }catch(e){return null}
},
// "≈ 11 % más barato que el promedio de tu zona"; a menos de 3 %, "En el promedio de tu zona".
textoIndiceCadena(x){
  const pct=Math.round((x[0]-1)*100);
  if(Math.abs(pct)<3)return "En el promedio de tu zona";
  return "≈ "+Math.abs(pct)+" % más "+(pct<0?"barato":"caro")+" que el promedio de tu zona"
},
// La nota de "¿En qué súper?": de dónde sale la comparación y, si hay datos, cuánto cambia el MISMO producto (mismo código de barras) entre súper.
notaCadenas(region){
  let m={};
  try{const d=preciosDataset();m=(d&&d.meta&&d.meta.cadenasIndice&&d.meta.cadenasIndice[region])||{}}catch(e){}
  const f=Perfil.fechaPreciosCadena(),mp=Object.values(m).filter(x=>Array.isArray(x)&&x.length===3).map(x=>Math.round(Math.abs(x[2]-1)*100));
  let t="Comparo lo que suele costar en cada súper lo que usa la app"+(f?", con precios del "+f:"")+".";
  if(mp.length){
    const n=Math.max(...mp);
    t+=n<2?" Con el mismo producto, los precios son casi iguales: la diferencia la hacen las marcas que vende cada uno.":" Con el mismo producto, la diferencia es de hasta "+n+" %: el resto lo hacen las marcas que vende cada uno."
  }
  return t
},
// La fecha de los precios de góndola (SEPA) como "15/12", o "".
fechaPreciosCadena(){
  try{
    const d=preciosDataset(),f=d&&d.meta&&d.meta.sepa&&d.meta.sepa.fecha;
    return /^\d{4}-\d{2}-\d{2}$/.test(f||"")?f.slice(8,10)+"/"+f.slice(5,7):""
  }catch(e){return ""}
},
// El nombre visible de un súper ("coto" → "Coto"); "otro" → "Otro o varios"; null si no se conoce.
nombreCadena(id){
  if(id==="otro")return "Otro o varios";
  const c=CADENAS_DATOS.cadenas.find(x=>x.id===id);
  return c?c.nombre:null
}
};
