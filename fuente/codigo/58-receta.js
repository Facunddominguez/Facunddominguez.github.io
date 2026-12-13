// Mi Plato Fácil · La receta (Ronda 8, Etapa 73): cómo se ve y cómo se elige la forma de preparar una idea del catálogo.
// Una idea puede traer `variantes` ([{nombre, equipos, prep, coccion, pasos, cantidades}]): la receta de siempre es la forma principal y cada variante
// cambia equipos, tiempos, pasos y las cantidades que cambian (las demás se heredan). La elección se guarda en miPlatoFacil_variantes_v1 =
// {"v":1,"elegidas":{"<texto de la idea>":"<nombre de la forma>"}} (opcional en el respaldo). Sin elección vale la primera forma que se puede hacer
// con la cocina de la persona (Perfil.equipos(); sin perfil, todas), o sea la principal. Todo el que lee pasos, cantidades o minutos de una idea
// lo hace por acá (Receta.forma(idea)), así la Lista, Armame, la ficha y el modo cocina usan lo mismo.
// Parte 59: los archivos se unen en orden según su número, que define el orden de arranque.
var VARIANTES_KEY="miPlatoFacil_variantes_v1";
var Receta={
// ---- formas de preparación ----
// El nombre de la forma principal: el campo `forma` de la idea o, si no lo tiene, lo que dicen sus equipos.
nombreForma(idea){
  if(idea&&typeof idea.forma==="string"&&idea.forma.trim())return idea.forma.trim();
  return Receta.nombreDeEquipos(Equipos.necesidades(idea||{}),(idea&&idea.etiquetas)||[])
},
nombreDeEquipos(equipos,etiquetas){
  if(equipos.includes("horno"))return "Al horno";
  if(equipos.includes("freidora"))return "En freidora de aire";
  if(equipos.includes("microondas"))return "En microondas";
  if(equipos.includes("hornallas"))return (etiquetas||[]).includes("de olla")?"A la olla":"En sartén";
  return "Sin cocción"
},
// Las filas de la forma principal con las que cambia una variante (misma clave de ingrediente: reemplaza; si no estaba: se suma).
mezclarCantidades(base,cambios){
  if(!Array.isArray(cambios)||!cambios.length)return base.slice();
  const filas=base.map(f=>f.slice()),clave=n=>ingredientKey(n);
  for(const c of cambios){
    if(!Array.isArray(c)||!c[0])continue;
    const i=filas.findIndex(f=>clave(f[0])===clave(c[0]));
    if(i>=0)filas[i]=c.slice();else filas.push(c.slice())
  }
  return filas
},
// Todas las formas de la idea: [{nombre, principal, equipos, prep, coccion, minutos, pasos, cantidades}]. La primera es la principal.
formas(idea){
  if(!idea)return [];
  const num=x=>typeof x==="number"&&isFinite(x)&&x>=0?x:null;
  const baseCant=Array.isArray(idea.cantidades)?idea.cantidades:[],basePasos=Array.isArray(idea.pasos)?idea.pasos:[];
  const base={nombre:Receta.nombreForma(idea),principal:true,equipos:Equipos.necesidades(idea),prep:num(idea.prep),coccion:num(idea.coccion),minutos:num(idea.minutos),pasos:basePasos,cantidades:baseCant};
  const out=[base],usados=new Set([base.nombre]);
  for(const v of Array.isArray(idea.variantes)?idea.variantes:[]){
    if(!v||typeof v.nombre!=="string"||!v.nombre.trim()||usados.has(v.nombre.trim()))continue;
    const prep=num(v.prep)!==null?num(v.prep):base.prep,coccion=num(v.coccion)!==null?num(v.coccion):base.coccion;
    usados.add(v.nombre.trim());
    out.push({
      nombre:v.nombre.trim(),principal:false,equipos:Array.isArray(v.equipos)?v.equipos.slice():base.equipos,prep,coccion,
      minutos:prep!==null&&coccion!==null?prep+coccion:base.minutos,
      pasos:Array.isArray(v.pasos)&&v.pasos.length?v.pasos:basePasos,cantidades:Receta.mezclarCantidades(baseCant,v.cantidades)
    })
  }
  return out
},
tieneVariantes(idea){
  return Receta.formas(idea).length>1
},
// ¿Se puede hacer esa forma con la cocina de la persona?
puede(forma){
  return !Equipos.faltantes(forma.equipos,Perfil.equipos()).length
},
// "Necesita horno" si no se puede; "" si sí.
motivo(forma){
  const f=Equipos.faltantes(forma.equipos,Perfil.equipos()).map(e=>Equipos.NOMBRES[e]||e);
  return f.length?"Necesita "+(f.length>1?f.slice(0,-1).join(", ")+" y "+f[f.length-1]:f[0]):""
},
// La forma que vale ahora: la elegida si existe y sigue siendo una forma de la idea; si no, la primera que se puede hacer; si ninguna, la principal.
forma(idea){
  const fs=Receta.formas(idea);
  if(fs.length<2)return fs[0]||null;
  const e=Receta.elegidas()[idea.text],hit=e&&fs.find(f=>f.nombre===e);
  return hit||fs.find(f=>Receta.puede(f))||fs[0]
},
pasos(idea){
  const f=Receta.forma(idea);
  return f?f.pasos:[]
},
cantidades(idea){
  const f=Receta.forma(idea);
  return f?f.cantidades:[]
},
minutos(idea){
  const f=Receta.forma(idea);
  return f&&f.minutos?f.minutos:0
},
// ---- estilo de comida: "Clásico de casa" (Ronda 8, Etapa 74) ----
// Una idea con estilo `casero` es un clásico de casa; sin estilo (o equilibrado) es equilibrada. El estilo de la persona (Perfil.estilo()):
// equilibrada = nunca se proponen clásicos; con-gustos = hasta 2 por semana, de preferencia en cenas de viernes a domingo;
// casera = sin tope, pero con al menos la mitad de los almuerzos y cenas equilibrados. A mano siempre se pueden elegir.
MAX_CON_GUSTOS:2,
esCasero(idea){
  return !!idea&&idea.estilo==="casero"
},
// La idea de una comida guardada (o null).
ideaDe(item){
  try{return IdeasHoja.ideaDeComida(item)}catch(e){return null}
},
// Cuántos clásicos de casa tiene la semana (el plan de ahora).
caserosEnLaSemana(plan,saved){
  try{
    plan=plan||loadPlan();saved=saved||MisPlatos.loadSaved();
    const por=new Map(saved.map(x=>[x.id,x]));
    let n=0;
    for(const [d] of DAYS)for(const [s] of SLOTS){
      const it=por.get((plan[d]||{})[s]);
      if(it&&Receta.esCasero(Receta.ideaDe(it)))n++
    }
    return n
  }catch(e){return 0}
},
// ¿Sugerime (y Armame, al armar) puede proponer esta idea con el estilo de ahora? `yaHay` = clásicos que ya tiene la semana.
permiteEstilo(idea,yaHay){
  if(!Receta.esCasero(idea))return true;
  const e=Perfil.estilo();
  if(e==="equilibrada")return false;
  if(e==="con-gustos")return (yaHay===undefined?Receta.caserosEnLaSemana():yaHay)<Receta.MAX_CON_GUSTOS;
  return true
},
// "2 clásicos de casa" (o "1 clásico de casa"); "" si no hay ninguno.
textoClasicos(n){
  return n>0?n+(n===1?" clásico de casa":" clásicos de casa"):""
},
// ---- la elección (miPlatoFacil_variantes_v1) ----
validVariantes(o){
  if(!o||typeof o!=="object"||Array.isArray(o)||o.v!==1)return false;
  if(Object.keys(o).some(k=>k!=="v"&&k!=="elegidas"))return false;
  if(o.elegidas===undefined)return true;
  const e=o.elegidas;
  if(!e||typeof e!=="object"||Array.isArray(e))return false;
  const ks=Object.keys(e);
  return ks.length<=1000&&ks.every(k=>k.length>0&&k.length<=300&&!["__proto__","constructor","prototype"].includes(k)&&typeof e[k]==="string"&&e[k].length>0&&e[k].length<=80)
},
// Las elecciones guardadas ({texto de la idea: nombre de la forma}); {} si no hay o no se entiende.
elegidas(){
  try{
    const raw=localStorage.getItem(VARIANTES_KEY);
    if(raw===null)return {};
    const o=JSON.parse(raw);
    return Receta.validVariantes(o)&&o.elegidas?o.elegidas:{}
  }catch(e){
    return {}
  }
},
// Guarda la forma elegida para una idea. Devuelve false si esa forma no existe en la idea (no escribe nada).
elegir(idea,nombre){
  if(!idea||!Receta.formas(idea).some(f=>f.nombre===nombre))return false;
  const e=Object.assign({},Receta.elegidas());
  e[idea.text]=nombre;
  const o={v:1,elegidas:e};
  if(!Receta.validVariantes(o))return false;
  try{localStorage.setItem(VARIANTES_KEY,JSON.stringify(o))}catch(err){return false}
  return true
},
// ---- pasos: ingredientes que nombra cada uno y grupos Preparación / Cocción ----
// ¿El paso nombra al ingrediente? Por el nombre entero o, si el nombre tiene varias palabras, por su primera palabra (cuando ningún otro
// ingrediente que la comparta está nombrado entero). Sin importar tildes, mayúsculas ni plural simple.
palabras(texto){
  return normalizeSearchText(texto).replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim()
},
_aparece(paso,nombre){
  const p=" "+Receta.palabras(paso)+" ",n=Receta.palabras(nombre);
  if(!n)return false;
  const esc=n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),forma=new RegExp("(^|[^a-z0-9ñ])"+esc.replace(/ /g," +")+"(s|es)?(?![a-z0-9ñ])");
  return forma.test(p)
},
_cabeza(nombre){
  const w=Receta.palabras(nombre).split(" ").filter(x=>x.length>=4&&!["para","with"].includes(x));
  return w[0]||""
},
// Las filas de `cantidades` (índices) que nombra este paso.
ingredientesDelPaso(paso,cantidades){
  const completos=new Set(),cabezas=new Set();
  cantidades.forEach((f,i)=>{if(Receta._aparece(paso,f[0]))completos.add(i)});
  const nombradasEnteras=new Set([...completos].map(i=>Receta._cabeza(cantidades[i][0])).filter(Boolean));
  cantidades.forEach((f,i)=>{
    if(completos.has(i))return;
    const c=Receta._cabeza(f[0]);
    if(c&&c!==Receta.palabras(f[0])&&!nombradasEnteras.has(c)&&Receta._aparece(paso,c))cabezas.add(i)
  });
  return [...completos,...cabezas].sort((a,b)=>a-b)
},
// ¿Cada ingrediente de la idea se nombra en algún paso? Devuelve los que no (lista de nombres).
sinNombrar(cantidades,pasos){
  const vistos=new Set();
  for(const p of pasos)Receta.ingredientesDelPaso(p,cantidades).forEach(i=>vistos.add(i));
  return cantidades.map((f,i)=>vistos.has(i)?null:f[0]).filter(Boolean)
},
// ¿El paso usa horno, sartén, olla, microondas o freidora? (donde empieza la Cocción).
usaCoccion(paso){
  // Prender o precalentar el horno o la freidora es preparación: la Cocción empieza en el paso que cocina de verdad.
  if(/^\s*(prend[eé]|precalent[aá]|calent[aá]|encend[eé])(?=\s)[^.]*\b(horno|freidora)\b[^.]*\.?\s*$/i.test(String(paso).split(/[.;]/)[0]+"."))return false;
  const m=Equipos.metodos(paso);
  return m.has("horno")||m.has("sarten")||m.has("olla")||/microondas|freidora|hornalla|fuego/.test(normalizeSearchText(paso))
},
// Los pasos en grupos: [{titulo, desde, pasos}] (desde = número del primer paso). Con prep y coccion, o cuando algún paso usa horno, sartén u olla,
// "Preparación" (lo anterior) y "Cocción" (desde el primero que cocina); si no, un solo grupo sin título (la lista numerada de siempre).
grupos(pasos){
  const lista=pasos.map(String).filter(x=>x.trim());
  if(!lista.length)return [];
  const iCoccion=lista.findIndex(p=>Receta.usaCoccion(p));
  if(iCoccion<0)return [{titulo:null,desde:1,pasos:lista}];
  const out=[];
  if(iCoccion>0)out.push({titulo:"Preparación",desde:1,pasos:lista.slice(0,iCoccion)});
  out.push({titulo:"Cocción",desde:iCoccion+1,pasos:lista.slice(iCoccion)});
  return out
},
// ---- lo que se ve en la ficha ----
// "Preparación 15 min · Cocción 25 min · Fácil" (solo lo que hay).
lineaTiempos(idea,forma){
  const partes=[];
  if(forma.prep!==null&&forma.prep!==undefined)partes.push("Preparación "+forma.prep+" min");
  if(forma.coccion!==null&&forma.coccion!==undefined)partes.push("Cocción "+forma.coccion+" min");
  const d={facil:"Fácil",media:"Media"}[idea.dificultad];
  if(d&&partes.length)partes.push(d);
  return partes.join(" · ")
},
// "Por porción: ≈ 520 kcal · 32 g de proteína (orientativo)", solo si todos los ingredientes tienen dato de nutrición y se pueden pasar a gramos (los básicos de alacena, como la sal o el comino, no cuentan); si no, "".
lineaNutricion(cantidades){
  try{
    const rows=cantidades.filter(f=>Array.isArray(f)&&f[0]&&!(typeof esBasicoDeAlacena==="function"&&esBasicoDeAlacena(f[0]))).map(([name,quantity,unit])=>({name,quantity,unit}));
    if(!rows.length)return "";
    const r=recipeNutrition({rows,yield:1});
    if(r.missing.length||r.used.length!==rows.length)return "";
    const kcal=Math.round(r.perPortion[0]/10)*10,prot=Math.round(r.perPortion[1]);
    if(!(kcal>0))return "";
    return "Por porción: ≈ "+kcal.toLocaleString("es-AR")+" kcal · "+prot.toLocaleString("es-AR")+" g de proteína (orientativo)"
  }catch(e){
    return ""
  }
},
// El título largo (`text`) va debajo del corto, en gris, solo si dice algo más.
textoLargoSiAporta(idea){
  if(!idea||!idea.corto||!idea.text)return "";
  const c=Receta.palabras(idea.corto),t=Receta.palabras(idea.text);
  return t&&t!==c&&t.length>c.length?idea.text:""
}
};
