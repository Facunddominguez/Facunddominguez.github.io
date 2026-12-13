// Mi Plato Fácil · "Armame la semana" (Etapa 15): completa los huecos de la Semana con reglas fijas, sin IA.
// Parte 46: los archivos se unen en orden según su número, que define el orden de arranque.
// Solo se arma el módulo y se registran los clics: nada corre durante el arranque.
// Reglas: tipo de comida (desayuno y merienda / almuerzo y cena), día de rutina, lo que evitás, lo que hay en la Despensa,
// reutilizar ingredientes ya elegidos en la semana, "cociná doble" (la cena de un día es el almuerzo del siguiente) y
// nunca más de 2 veces la misma comida. Con presupuesto, primero se elige con el costo en cuenta y después se reemplaza lo
// más caro por algo parecido y más barato hasta entrar. El resultado es el mismo para los mismos datos (semilla = la
// semana). No escribe nada hasta aplicar: una sola escritura de Mis comidas y una del plan, con Deshacer.
var ArmameSemana=(function(){
  const ORDEN=["almuerzo","cena","desayuno","merienda"],MAX_REPETIDA=2,PESO_SLOT={desayuno:0.12,merienda:0.1,almuerzo:0.4,cena:0.38};
  function hash(s){
    let h=2166136261;
    for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
    return h>>>0
  }
  function azar(semilla){
    let a=semilla>>>0;
    return function(){
      a=(a+0x6D2B79F5)|0;
      let t=Math.imul(a^(a>>>15),1|a);
      t=(t+Math.imul(t^(t>>>7),61|t))^t;
      return((t^(t>>>14))>>>0)/4294967296
    }
  }
  // Variedad (Etapa 22): una proteína base como mucho 3 veces por semana en almuerzos y cenas, y el arroz como mucho 3.
  const MAX_PROTEINA=3,MAX_ARROZ=3;
  const BASES=[["lentejas",/lentej/],["pollo",/(^|[^a-z])pollo|pechuga|muslo/],["carne",/carne|vacio|asado|nalga|cuadril|bife|lomo|picada/],["pescado",/merluza|atun|salmon|pescado|caballa|sardina|lenguado|abadejo/],["huevo",/huevo/],["arroz",/^arroz/]];
  const basesDe=ings=>{
    const out=new Set();
    for(const g of ings)for(const [n,re] of BASES)if(re.test(g))out.add(n);
    return out
  };
  const topeDe=n=>n==="arroz"?MAX_ARROZ:MAX_PROTEINA;
  // Combinaciones que no se arman nunca: huevo con granola, queso con granola.
  const prohibido=ings=>{
    const t=ings.join(" ");
    return /granola/.test(t)&&/huevo|queso/.test(t)
  };
  const esPlatoPos=pos=>/\|(almuerzo|cena)$/.test(pos);
  // Objetivos semanales (Etapa 27): grupos de hábitos (verduras, legumbres, pescado, fruta) que tiene una candidata o una comida del plan.
  const GRUPOS_META=["verduras","legumbres","pescado","fruta"],cacheGrupos=new Map();
  function gruposDe(x){
    const c=x&&x.cand?x.cand:x,id=c&&c.k;
    if(id!==undefined&&cacheGrupos.has(id))return cacheGrupos.get(id);
    let g=new Set();
    try{
      const it=c.item||x.item||{state:c.estado||(c.idea?IdeasHoja.ideaComoComida(c.idea,"Día libre"):null)};
      g=new Set(plateGroups(it).filter(n=>GRUPOS_META.includes(n)))
    }catch(e){
    }
    if(id!==undefined)cacheGrupos.set(id,g);
    return g
  }
  const clave=texto=>normalizeSearchText(String(texto||"")).replace(/[^a-z0-9ñ]+/g," ").trim();
  const semilla=extra=>hash(Semana.semanaActual()+"|"+extra);
  // Presupuesto de la semana en pesos, o null (sin presupuesto o en otra moneda).
  function presupuestoSemanal(){
    const b=shoppingBudgetRead();
    if(!b||b.currency!=="ARS"||!(b.limit>0))return null;
    return b.period==="mes"?b.limit*7/30:b.limit
  }
  function estadoBase(tipo){
    const st=JSON.parse(JSON.stringify(state));
    Object.assign(st,{type:tipo,day:"",fruta:null,bfprot:null,bfcarb:null,grasa:null,pre:null,snack:null,verduras:[],almidones:[],proteinas:[],legCarb:[],legProt:[],replaceCarb:false,replaceProt:false,customPortions:null,nombreSugerido:""});
    return st
  }
  function snapDeEstado(st,nota){
    const antes=JSON.parse(JSON.stringify(state));
    let snap;
    try{
      Object.assign(state,st);
      snap=MisPlatos.currentSnapshot()
    }finally{
      Object.assign(state,antes)
    }
    if(nota)snap.note=String(nota).slice(0,80);
    return snap
  }
  // ¿El día del plan es de entrenamiento? "Día de entrenamiento", "Día libre" o "" si no hay rutina.
  const diaDeRutinaDe=dia=>diaDeRutina(fechaDelDiaDelPlan(dia));
  // Candidatas de cada tipo de comida. cand: {k, nombre, tipo:"idea"|"mia"|"combo", ings:[claves], item?, idea?, estado?}
  // `eq` son los equipos de la cocina (por omisión, los del perfil): el diagnóstico de "Tu semana está lista" los cambia para ver qué ganaría la persona.
  function candidatosPlato(eq){
    eq=eq||Perfil.equipos();
    const por=new Map(),ver=(txt,ings)=>textoPermitido(txt+" "+ings.join(" "));
    for(const it of MisPlatos.loadSaved()){
      if(!it||it.type!=="plato")continue;
      let ings=[];
      try{ings=Semana.extractIngredients(it)}catch(e){}
      const nombre=mealName(it);
      if(!ings.length||!ver(nombre,ings)||!Equipos.puedeComida(it,eq))continue;
      const k=clave(nombre),idea=Receta.ideaDe(it);
      // Ronda 8 (B-05): con el estilo "equilibrada" no se arma con clásicos de casa.
      if(Receta.esCasero(idea)&&Perfil.estilo()==="equilibrada")continue;
      if(!por.has(k))por.set(k,{k,nombre,tipo:"mia",item:it,ings:ings.map(ingredientKey),casero:Receta.esCasero(idea)})
    }
    for(const idea of data.menuCatalog){
      const ings=ideaIngredientes(idea),k=clave(idea.text);
      if(!ings.length||por.has(k)||!ver(textoDeIdea(idea),ings)||!Equipos.puedeIdea(idea,eq)||(Receta.esCasero(idea)&&Perfil.estilo()==="equilibrada"))continue;
      por.set(k,{k,nombre:idea.text,tipo:"idea",idea,ings:ings.map(ingredientKey),casero:Receta.esCasero(idea)})
    }
    return [...por.values()]
  }
  function candidatosDesayuno(sem,eq){
    eq=eq||Perfil.equipos();
    const out=[],vistas=new Set(),r=azar(semilla("combos|"+sem));
    for(const it of MisPlatos.loadSaved()){
      if(!it||it.type!=="desayuno")continue;
      let ings=[];
      try{ings=Semana.extractIngredients(it)}catch(e){}
      const nombre=mealName(it);
      const casero=Receta.esCasero(Receta.ideaDe(it));
      if(!ings.length||!textoPermitido(nombre+" "+ings.join(" "))||!Equipos.puedeComida(it,eq)||vistas.has(clave(nombre))||(casero&&Perfil.estilo()==="equilibrada"))continue;
      vistas.add(clave(nombre));
      out.push({k:clave(nombre),nombre,tipo:"mia",item:it,ings:ings.map(ingredientKey),casero})
    }
    // Etapa 29: las ideas de desayuno y merienda (con sus cantidades) entran como candidatas. Las plantillas de abajo quedan solo de
    // respaldo, cuando los filtros de dieta dejan menos de 6 ideas.
    const deIdeas=[];
    for(const idea of data.desayunoCatalog||[]){
      const k=clave(idea.text);
      if(vistas.has(k)||!textoPermitido(textoDeIdea(idea))||!Equipos.puedeIdea(idea,eq)||(Receta.esCasero(idea)&&Perfil.estilo()==="equilibrada"))continue;
      vistas.add(k);
      deIdeas.push({k,nombre:idea.text,tipo:"idea",idea,estado:IdeasHoja.ideaComoComida(idea),ings:IdeasHoja.nombresDeIdea(idea).map(ingredientKey),casero:Receta.esCasero(idea)})
    }
    out.push(...deIdeas);
    if(deIdeas.length>=6)return out;
    // Plantillas lógicas (Etapa 22): yogur + fruta + avena o granola; tostadas + queso + fruta; licuado de leche + fruta;
    // huevo + pan + fruta. Nunca huevo ni queso con granola.
    const frutas=data.frutas.filter(f=>textoPermitido(f[0])),prot=data.bfprot.filter(p=>textoPermitido(p[0])),cer=data.bfcarb.filter(c=>textoPermitido(c[0]));
    const buscar=(lista,re)=>lista.filter(o=>re.test(normalizeSearchText(o[0])));
    const yogur=buscar(prot,/yogur/),queso=buscar(prot,/queso/),leche=buscar(prot,/^leche/),huevo=buscar(prot,/huevo/),avena=buscar(cer,/avena|granola/),pan=buscar(cer,/^pan/);
    // v17.6: siempre con proteína (el método del plato la pide). Fruta + cereal solo, sin proteína, queda únicamente si
    // los filtros de dieta dejan sin ninguna proteína de desayuno.
    let plantillas=[
      {prot:yogur,cer:avena,forma:()=>r()<0.5?"Entera":"En trozos"},
      {prot:queso,cer:pan,forma:()=>"En trozos"},
      {prot:leche,cer:[null],forma:()=>"Licuado"},
      {prot:huevo,cer:pan,forma:()=>"Entera"}
    ].filter(t=>t.prot.length&&t.cer.length&&frutas.length);
    if(!plantillas.length&&frutas.length&&avena.concat(pan).length)plantillas=[{prot:[null],cer:avena.concat(pan),forma:()=>"En trozos"}];
    let intentos=0;
    while(out.length<18&&plantillas.length&&intentos++<300){
      const t=plantillas[intentos%plantillas.length],f=frutas[Math.floor(r()*frutas.length)],p=t.prot[Math.floor(r()*t.prot.length)],c=t.cer[Math.floor(r()*t.cer.length)];
      const st=estadoBase("desayuno");
      st.fruta={name:f[0],quantity:f[1],forma:t.forma()};
      if(p)st.bfprot={name:p[0],quantity:p[1]};
      if(c)st.bfcarb={name:c[0],quantity:c[1]};
      const nombre=nombreDesdeEstado(st,"desayuno"),k=clave(nombre);
      if(vistas.has(k))continue;
      vistas.add(k);
      out.push({k,nombre,tipo:"combo",estado:st,ings:[...comprables(f[0]),...(p?comprables(p[0]):[]),...(c?comprables(c[0]):[])].map(ingredientKey)})
    }
    return out
  }
  // Cantidades de una candidata ({yield, rows}) o null.
  function filasDe(c,dia){
    let a=null;
    if(c.item)a=cantidadesDeComida("plato",c.item.id);
    else if(c.idea&&Array.isArray(c.idea.cantidades))a={yield:1,rows:Receta.cantidades(c.idea).map(([name,quantity,unit])=>({name,quantity,unit}))};
    else{
      const st=c.estado||IdeasHoja.ideaComoComida(c.idea,diaDeRutinaDe(dia)||"Día libre"),cant=cantidadesDePlatoArmado({state:st});
      if(cant.length)a={yield:1,rows:cant.map(x=>({name:x.name,quantity:x.q,unit:x.unit}))}
    }
    return a
  }
  // ≈ costo para el hogar de una candidata (null si no hay precios), con una caché por corrida. Incluye estimados (Etapa 20).
  function costoDe(c,dia,memo,slot){
    const id=c.k+"|"+(c.tipo==="idea"?diaDeRutinaDe(dia):"")+"|"+porcionesEn(dia,slot);
    if(memo.has(id))return memo.get(id);
    let v=null;
    try{
      const a=filasDe(c,dia);
      if(a){
        const r=costoDeFilas(a.rows,Semana.portionFactor(null,a)*porcionesEn(dia,slot));
        v=r.costo>0?r.costo:null;
        // "Completo": todos sus ingredientes tienen precio, real o estimado (nada cuenta $0 en silencio).
        memo.set(id+"|completo",r.sinPrecio===0&&r.costo>0)
      }
    }catch(e){
      v=null
    }
    memo.set(id,v);
    return v
  }
  function completoDe(c,dia,memo,slot){
    costoDe(c,dia,memo,slot);
    return !!memo.get(c.k+"|"+(c.tipo==="idea"?diaDeRutinaDe(dia):"")+"|"+porcionesEn(dia,slot)+"|completo")
  }
  function mediana(xs){
    const a=xs.filter(x=>x!==null).sort((p,q)=>p-q);
    return a.length?a[a.length>>1]:null
  }
  function despensaMatcher(){
    const tengo=MarcasDespensa.pantryMarkedMatcher(),stock=Object.values(loadStockQuantities()).filter(s=>s.quantity>0).map(s=>ingredientKey(s.name));
    return n=>tengo.has(n)||stock.includes(n)
  }
  // Estado de la semana: qué comidas hay en cada hueco, cuántas veces se usa cada una y qué ingredientes se repiten.
  function leerSemana(plan,salvo){
    const items=new Map(MisPlatos.loadSaved().map(x=>[x.id,x])),sem={comidas:new Map(),cuenta:new Map(),ings:new Map(),bases:new Map()};
    for(const [dia] of DAYS)for(const [slot] of SLOTS){
      if(salvo&&salvo.has(dia+"|"+slot))continue;
      const it=items.get((plan[dia]||{})[slot]);
      if(!it)continue;
      let ings=[];
      try{ings=Semana.extractIngredients(it)}catch(e){}
      const k=clave(mealName(it));
      sem.comidas.set(dia+"|"+slot,{k,ings:ings.map(ingredientKey),item:it,casero:Receta.esCasero(Receta.ideaDe(it))});
      sem.cuenta.set(k,(sem.cuenta.get(k)||0)+1);
      for(const g of new Set(ings.map(ingredientKey)))sem.ings.set(g,(sem.ings.get(g)||0)+1);
      if(esPlatoPos(dia+"|"+slot))for(const b of basesDe(ings.map(ingredientKey)))sem.bases.set(b,(sem.bases.get(b)||0)+1)
    }
    return sem
  }
  function sumar(sem,pos,c,delta){
    if(delta>0)sem.comidas.set(pos,{k:c.k,ings:c.ings,cand:c,casero:!!c.casero});else sem.comidas.delete(pos);
    sem.cuenta.set(c.k,(sem.cuenta.get(c.k)||0)+delta);
    for(const g of new Set(c.ings))sem.ings.set(g,Math.max(0,(sem.ings.get(g)||0)+delta));
    if(esPlatoPos(pos))for(const b of basesDe(c.ings))sem.bases.set(b,Math.max(0,(sem.bases.get(b)||0)+delta))
  }
  // Las claves de los almuerzos y cenas de la semana anterior a la que se arma (esta, para la que viene; si no, la copia fechada).
  function comidasDeLaSemanaAnterior(){
    const out=new Set();
    try{
      const actual=SemanaAjustes.lunesDelContexto(),d=new Date(actual+"T12:00:00");
      d.setDate(d.getDate()-7);
      const prev=Rutina.localTrainingDate(d);
      let plan=null,saved=MisPlatos.loadSaved();
      if(prev===Semana.semanaActual())plan=Semana.planDeLaSemana("esta");
      else{
        const w=loadDatedWeeks()[prev];
        if(w){plan=Semana.migratePlan(w.plan);saved=w.saved.concat(saved)}
      }
      if(plan){
        const byId=new Map(saved.map(x=>[x.id,x]));
        for(const [dia] of DAYS)for(const slot of ["almuerzo","cena"]){
          const it=byId.get((plan[dia]||{})[slot]);
          if(it)out.add(clave(mealName(it)))
        }
      }
    }catch(e){}
    return out
  }
  // Arma la semana (sin escribir). opciones.modo: "vacios" (por defecto) o "todo". Devuelve el plan propuesto y sus números.
  function armar(opciones){
    const modo=opciones&&opciones.modo==="todo"?"todo":"vacios",plan=JSON.parse(JSON.stringify(loadPlan())),items=new Map(MisPlatos.loadSaved().map(x=>[x.id,x]));
    const aFillar=[];
    for(const [dia] of DAYS)for(const slot of ORDEN){
      const id=(plan[dia]||{})[slot];
      // Etapa 48: un hueco marcado "Afuera" no se llena.
      if(!id&&typeof SemanaAjustes!=="undefined"&&SemanaAjustes.afuera(dia,slot))continue;
      // Etapa 51: donde nadie come en casa no hace falta una comida.
      if(!id&&Comensales.nadieEn(dia,slot))continue;
      // Ronda 8 (C-02): lo que no se planifica (comida o día que no elegiste en el armado) no se llena; si ya tenía algo a mano, ni siquiera "rehacer" lo toca.
      if(Perfil.sinPlanificar(dia,slot)&&(!id||modo==="todo"))continue;
      if(modo==="todo"||!id||!items.has(id))aFillar.push([dia,slot])
    }
    const salvo=new Set(aFillar.map(([d,s])=>d+"|"+s)),sem=leerSemana(plan,salvo),memo=new Map(),sd=semilla(modo),r=azar(sd);
    const cp=candidatosPlato(),cd=candidatosDesayuno(modo),enDespensa=despensaMatcher();
    // Etapa 49: lo que aprende de vos. Favoritas, lo que dijiste que te gustó, lo que más comiste, lo que no te gustó, lo de la semana
    // pasada (no se repite) y los huecos de poco tiempo (recetas de hasta N minutos).
    const gustos=Gustos.cargar(),veces=Gustos.vecesComidas(),reglas=ArmameReglas.leer(),previas=comidasDeLaSemanaAnterior();
    const esFavorita=c=>c.tipo==="mia"&&!!c.item&&!!c.item.fav;
    let detalles=null;
    const minutosDe=c=>{
      let m=null;
      try{
        if(c.item&&c.item.recipeSourceId){
          // Una receta propia (o importada) trae sus minutos en sus detalles.
          if(!detalles)detalles=loadRecipeDetails();
          const r=detalles[c.item.recipeSourceId];
          if(r&&Number.isFinite(Number(r.minutes)))m=Number(r.minutes)
        }else{
          const idea=c.idea||(c.item?IdeasHoja.ideaDeComida(c.item):null);
          if(idea&&Number.isFinite(Number(idea.minutos)))m=Number(idea.minutos)
        }
      }catch(e){}
      return m
    };
    const esPoco=pos=>reglas.huecos.includes(pos);
    const porque={favoritas:new Set(),gustadas:new Set(),poco:0,sinPoco:[],repetidas:[],estacion:new Set()};
    const presupuesto=presupuestoSemanal(),imputados={plato:null,desayuno:null},cocinaDoble=Perfil.dobles();
    const pool=slot=>slotPool(slot)==="plato"?cp:cd;
    const medianaDe=slot=>{
      const p=slotPool(slot);
      if(imputados[p]===null)imputados[p]=mediana(pool(slot).map(c=>costoDe(c,"lunes",memo)));
      return imputados[p]
    };
    const costo=(c,dia,slot)=>{const v=costoDe(c,dia,memo,slot);return v===null?medianaDe(slot):v};
    const hayPrecios=cp.concat(cd).some(c=>costoDe(c,"lunes",memo)!==null);
    // Pasadas: 1) con todo (sin repetir la semana pasada y con el tiempo), 2) repitiendo, 3) sin mirar el tiempo, 4) sin ninguna.
    const PASADA_COMPLETA={repite:false,tiempo:false},PASADAS=[PASADA_COMPLETA,{repite:true,tiempo:false},{repite:false,tiempo:true},{repite:true,tiempo:true}];
    const asignadas=new Map(),dobles=[],vecina=(dia,slot,delta)=>{const i=DAYS.findIndex(d=>d[0]===dia)+delta;return i>=0&&i<DAYS.length?(sem.comidas.get(DAYS[i][0]+"|"+slot)||{}).k:undefined};
    // Ronda 8 (B-05): el estilo de comida. Con "con-gustos", hasta 2 clásicos de casa por semana; con "casera", al menos la mitad de los almuerzos y cenas equilibrados.
    const estilo=Perfil.estilo(),totalPlato=DAYS.reduce((n,[d])=>n+["almuerzo","cena"].filter(s=>!Perfil.sinPlanificar(d,s)).length,0);
    const cuantosCaseros=(soloPlato)=>{let n=0;for(const [p,x] of sem.comidas)if(x.casero&&(!soloPlato||esPlatoPos(p)))n++;return n};
    const valido=(c,dia,slot,pos,pasada,sinTopeDeBases)=>{
      if((sem.cuenta.get(c.k)||0)>=MAX_REPETIDA)return false;
      if(c.casero){
        if(estilo==="equilibrada")return false;
        if(estilo==="con-gustos"&&cuantosCaseros(false)>=Receta.MAX_CON_GUSTOS)return false;
        if(estilo==="casera"&&esPlatoPos(pos)&&cuantosCaseros(true)+1>Math.floor(totalPlato/2))return false
      }
      // Etapa 49: dos o más "No" seguidos sin un "Sí" después: no se elige.
      if(Gustos.disgustada(c.k,gustos))return false;
      if(pasada){
        // No repite lo de la semana pasada (salvo favoritas) ni sale de los minutos en los huecos de poco tiempo, mientras haya otras opciones.
        if(!pasada.repite&&esPlatoPos(pos)&&previas.has(c.k)&&!esFavorita(c))return false;
        if(!pasada.tiempo&&esPoco(pos)&&esPlatoPos(pos)){const m=minutosDe(c);if(m===null||m>reglas.minutos)return false}
      }
      if(prohibido(c.ings))return false;
      if(!sinTopeDeBases&&esPlatoPos(pos))for(const b of basesDe(c.ings))if((sem.bases.get(b)||0)>=topeDe(b))return false;
      if(c.tipo==="mia"&&c.item&&c.item.state&&typeof c.item.state.day==="string"&&c.item.state.day){
        const d=diaDeRutinaDe(dia);
        if(d&&c.item.state.day!==d&&slotPool(slot)==="plato")return false
      }
      if(vecina(dia,slot,-1)===c.k||vecina(dia,slot,1)===c.k)return false;
      const otro=slot==="almuerzo"?"cena":slot==="cena"?"almuerzo":slot==="desayuno"?"merienda":"desayuno";
      return (sem.comidas.get(dia+"|"+otro)||{}).k!==c.k
    };
    let gastado=0;
    // v17.6: las comidas que pidió el usuario (las ideas de la bienvenida) entran sí o sí, una vez cada una, en el primer
    // almuerzo o cena válido; el ajuste por presupuesto no las cambia.
    const primero=new Set(Array.isArray(opciones&&opciones.primero)?opciones.primero:[]),fijas=new Set();
    for(const id of primero){
      const c=cp.find(x=>x.tipo==="mia"&&x.item&&x.item.id===id);
      if(!c||(sem.cuenta.get(c.k)||0)>0)continue;
      const lugar=aFillar.find(([d,s])=>slotPool(s)==="plato"&&!asignadas.has(d+"|"+s)&&valido(c,d,s,d+"|"+s));
      if(!lugar)continue;
      const pos=lugar[0]+"|"+lugar[1];
      sumar(sem,pos,c,1);
      asignadas.set(pos,c);
      fijas.add(pos);
      gastado+=costo(c,lugar[0],lugar[1])
    }
    // Objetivos de hábitos (Etapa 27): mientras la semana no llegue al objetivo de un grupo, las candidatas con ese grupo suman 3 puntos.
    const metas=(()=>{try{return loadHabitGoals()}catch(e){return {}}})(),contarGrupo=g=>{let n=0;for(const x of sem.comidas.values())if(gruposDe(x).has(g))n++;return n};
    const objetivo=slot=>presupuesto&&hayPrecios?Math.max(1,(presupuesto-gastado)*PESO_SLOT[slot]/Math.max(0.2,aFillar.filter(([d,s])=>!asignadas.has(d+"|"+s)).reduce((t,[,s])=>t+PESO_SLOT[s],0))):null;
    for(const [dia,slot] of aFillar){
      const pos=dia+"|"+slot;
      if(asignadas.has(pos))continue;
      const meta=objetivo(slot),faltaGrupo={};
      for(const g of GRUPOS_META)if(metas[g])faltaGrupo[g]=metas[g]-contarGrupo(g);
      let mejor=null,mejorPuntos=-1e9,mejorEst=0;
      for(const pasada of PASADAS){
      for(const c of pool(slot)){
        if(!valido(c,dia,slot,pos,pasada))continue;
        const reuso=Math.min(3,c.ings.filter(g=>(sem.ings.get(g)||0)>0).length),desp=Math.min(3,c.ings.filter(enDespensa).length);
        // En el desayuno y la merienda reutilizar pesa poco: si no, toda la semana sería banana con huevo y avena.
        let puntos=1+(slotPool(slot)==="plato"?0.6:0.1)*reuso+0.4*desp+r()*0.8;
        // Lo que guardaste (por ejemplo las ideas que elegiste en la bienvenida) entra primero; lo armado antes "de la semana" no.
        if(c.tipo==="mia"&&c.item&&!c.item.deLaSemana)puntos+=2;
        // Ronda 8 (B-05): los clásicos de casa entran, con "con-gustos", de preferencia en las cenas de viernes a domingo; con "casera", un empujón.
        if(c.casero){
          if(estilo==="con-gustos")puntos+=(slot==="cena"&&["viernes","sabado","domingo"].includes(dia))?3:-2;
          else if(estilo==="casera")puntos+=1.5
        }
        for(const g of gruposDe(c))if(metas[g]&&faltaGrupo[g]>0)puntos+=3;
        if(meta){const v=costo(c,dia,slot);if(v>meta)puntos-=1.5*(v/meta-1)}
        // Etapa 49: prefiere tus favoritas, las comidas con "Sí" y las que más comiste; baja lo que tiene más "No" que "Sí".
        if(esFavorita(c))puntos+=4;
        // Ronda 8 (C-04): para cocinar una vez y comer dos días, la cena prefiere las recetas que rinden para dos días.
        if(cocinaDoble&&slot==="cena"&&c.idea&&Array.isArray(c.idea.etiquetas)&&c.idea.etiquetas.includes("rinde para dos días"))puntos+=1.5;
        puntos+=1.5*Gustos.puntaje(c.k,gustos)+0.5*Math.min(4,veces.get(c.k)||0);
        // v20.11 (R6-E-04): desempate por frutas y verduras de estación. Solo entre opciones casi iguales (a 0,05 puntos o
        // menos) gana la que tiene más cosas de estación; si no, manda el puntaje, como siempre.
        const est=typeof Estacion!=="undefined"?Math.min(2,Estacion.deLista(c.ings).length):0;
        if(puntos>mejorPuntos+0.05||(puntos>mejorPuntos-0.05&&(est!==mejorEst?est>mejorEst:puntos>mejorPuntos))){mejor=c;mejorPuntos=puntos;mejorEst=est}
      }
      if(mejor)break
      }
      if(!mejor)continue;
      sumar(sem,pos,mejor,1);
      asignadas.set(pos,mejor);
      gastado+=costo(mejor,dia,slot);
      // Cociná doble: la cena de hoy es el almuerzo de mañana.
      // Ronda 8 (C-04): con "Cociná una vez, comé dos días" prendido, la cena de cada día pasa sola a ser el almuerzo de mañana (con la marca "Sobra de…")
      // cuando los dos huecos se planifican; apagado, queda el 30 % de siempre.
      if(slot==="cena"&&(cocinaDoble||r()<0.3)){
        const i=DAYS.findIndex(d=>d[0]===dia),sig=DAYS[i+1]&&DAYS[i+1][0],p2=sig&&sig+"|almuerzo";
        if(p2&&salvo.has(p2)&&!asignadas.has(p2)&&valido(mejor,sig,"almuerzo",p2,undefined,cocinaDoble)){
          const d2=diaDeRutinaDe(sig),ok=!(mejor.tipo==="mia"&&mejor.item&&mejor.item.state&&mejor.item.state.day&&d2&&mejor.item.state.day!==d2);
          if(ok){
            sumar(sem,p2,mejor,1);asignadas.set(p2,mejor);gastado+=costo(mejor,sig,"almuerzo");
            dobles.push({de:dia,a:sig,comida:mejor.nombre});
            // Ronda 8 (C-04): una cena y su almuerzo de mañana son una sola cocción: el ajuste por presupuesto no los separa.
            if(cocinaDoble){fijas.add(pos);fijas.add(p2)}
          }
        }
      }
    }
    // Total de la semana (lo que ya había + lo nuevo) y, si pasa el presupuesto, reemplazar lo más caro por algo más barato.
    // Mismo cálculo que Semana y Compras (costoSemanaDeFilas): lo que usa toda la semana, con envases.
    const costoSemana=()=>{
      const grupos=[];
      let extra=0;
      for(const [pos,x] of sem.comidas){
        const [dia,slot]=pos.split("|");
        let a=null;
        try{a=x.cand?filasDe(x.cand,dia):x.item?cantidadesDeComida("plato",x.item.id):null}catch(e){a=null}
        if(a)grupos.push({rows:a.rows,factor:Semana.portionFactor(null,a)*porcionesEn(dia,slot)});
        else extra+=medianaDe(slot)||0
      }
      const c=costoSemanaDeFilas(grupos);
      return (c?c.total:0)+extra
    };
    let total=costoSemana(),cambios=0;
    if(presupuesto&&hayPrecios){
      let guardia=0;
      while(total>presupuesto&&guardia++<80){
        let mejor=null;
        // Primero sin dejar ningún objetivo por debajo de lo que ya tenía (o del objetivo); si así no se baja el costo, sin esa condición.
        for(const cuidar of [true,false]){
          for(const [pos,c] of asignadas){
            if(fijas.has(pos))continue;
            const [dia,slot]=pos.split("|"),actual=costo(c,dia,slot),gc=gruposDe(c),antes={};
            if(cuidar)for(const g of GRUPOS_META)if(metas[g])antes[g]=contarGrupo(g);
            sumar(sem,pos,c,-1);
            for(const o of pool(slot)){
              if(o.k===c.k||!valido(o,dia,slot,pos,PASADA_COMPLETA))continue;
              if(cuidar){
                const go=gruposDe(o);
                if(Object.keys(antes).some(g=>antes[g]-(gc.has(g)?1:0)+(go.has(g)?1:0)<Math.min(metas[g],antes[g])))continue
              }
              const ahorro=actual-costo(o,dia,slot);
              const parecido=o.ings.filter(g=>c.ings.includes(g)).length;
              if(ahorro>1&&(!mejor||ahorro+parecido*5>mejor.ahorro+mejor.parecido*5))mejor={pos,dia,slot,o,ahorro,parecido,c}
            }
            sumar(sem,pos,c,1)
          }
          if(mejor)break
        }
        if(!mejor)break;
        sumar(sem,mejor.pos,mejor.c,-1);
        sumar(sem,mejor.pos,mejor.o,1);
        asignadas.set(mejor.pos,mejor.o);
        cambios++;
        total=costoSemana()
      }
    }
    // "Ver detalle": se cuenta desde lo que quedó asignado al final (incluido lo que cambió el ajuste por presupuesto).
    for(const [pos,c] of asignadas){
      if(esFavorita(c))porque.favoritas.add(c.nombre);
      else if(Gustos.estado(c.k,gustos).si>0)porque.gustadas.add(c.nombre);
      if(typeof Estacion!=="undefined")for(const e of Estacion.deLista(c.ings))porque.estacion.add(e);
      if(esPlatoPos(pos)){
        if(esPoco(pos)){
          const m=minutosDe(c);
          if(m!==null&&m<=reglas.minutos)porque.poco++;
          else{const [d,sl]=pos.split("|");porque.sinPoco.push(Semana.nombreDelHueco(d,sl).toLowerCase())}
        }
        if(previas.has(c.k)&&!esFavorita(c))porque.repetidas.push(c.nombre)
      }
    }
    const reutilizados=[...sem.ings.values()].filter(n=>n>=2).length;
    // Lo que se usa de la Despensa y los objetivos de hábitos que no se alcanzaron (para "Ver detalle").
    const usoDespensa=new Set();
    for(const x of sem.comidas.values())for(const g of x.ings||[])if(enDespensa(g))usoDespensa.add(g);
    const sinObjetivo=GRUPOS_META.filter(g=>metas[g]&&contarGrupo(g)<metas[g]).map(g=>({g,n:contarGrupo(g),meta:metas[g]}));
    const resultado={modo,plan,asignadas:[...asignadas].map(([pos,c])=>({dia:pos.split("|")[0],slot:pos.split("|")[1],cand:c})),huecos:aFillar.length,
      llenos:asignadas.size,costo:Math.round(total),presupuesto:presupuesto===null?null:Math.round(presupuesto),pasado:!!(presupuesto&&hayPrecios&&total>presupuesto),
      sinPrecios:!!(presupuesto&&!hayPrecios),dobles,marcarSobra:cocinaDoble,reutilizados,cambios,usoDespensa:usoDespensa.size,sinObjetivo,
      porque:{favoritas:[...porque.favoritas],gustadas:[...porque.gustadas],poco:porque.poco,sinPoco:porque.sinPoco,repetidas:porque.repetidas,minutos:reglas.minutos,estacion:[...porque.estacion],temporada:typeof Estacion!=="undefined"?Estacion.temporada():null}};
    return resultado
  }
  // Escribe lo armado: Mis comidas una vez, el plan una vez, con historial y Deshacer.
  function aplicar(res){
    const antes={plan:loadPlan(),porciones:Semana.loadPlanPortions()},saved=MisPlatos.loadSaved(),nuevos=[],porSig=new Map(saved.map(x=>[x.sig||x.text,x])),plan=JSON.parse(JSON.stringify(antes.plan));
    for(const [dia] of DAYS)if(!plan[dia])plan[dia]={desayuno:null,merienda:null,almuerzo:null,cena:null};
    if(res.modo==="todo")for(const [dia] of DAYS)for(const [slot] of SLOTS)if(Perfil.planifica(dia,slot))plan[dia][slot]=null;
    const idDe=(c,dia)=>{
      if(c.item)return c.item.id;
      const snap=c.estado?snapDeEstado(c.estado,c.idea?c.idea.text:null):IdeasHoja.ideaComoGuardada(c.idea,diaDeRutinaDe(dia)||"Día libre"),igual=porSig.get(snap.sig||snap.text);
      if(igual)return igual.id;
      snap.deLaSemana=true;
      porSig.set(snap.sig||snap.text,snap);nuevos.push(snap);
      return snap.id
    };
    for(const a of res.asignadas)plan[a.dia][a.slot]=idDe(a.cand,a.dia);
    if(nuevos.length&&!MisPlatos.persistSaved(nuevos.reverse().concat(saved)))throw Error("No se pudo guardar (falta de espacio u otro error).");
    if(!Semana.persistPlan(plan))throw Error(errorDelPlan||"No se pudo guardar el plan.");
    Semana.prunePlanPortions(antes.plan,plan);
    // Ronda 8 (C-04): cada cena que pasó a ser el almuerzo de mañana lleva la marca "Sobra de…" (la misma que "Que sobre para mañana").
    if(res.marcarSobra&&res.dobles&&res.dobles.length){
      try{SemanaAjustes.cambiar(x=>{for(const d of res.dobles){x.sobra[d.a+"|almuerzo"]=d.de+"|cena";delete x.afuera[d.a+"|almuerzo"]}})}catch(e){}
    }
    const texto=res.modo==="todo"?"Armaste la semana entera":"Completaste "+res.llenos+" huecos";
    Semana.logPlanChange("Armame la semana: "+res.llenos+" comidas"+(res.costo?" (≈ $"+res.costo.toLocaleString("es-AR")+")":""));
    deshacerPlan={texto,plan:antes.plan,porciones:antes.porciones};
    renderPlan();
    // El total del aviso es el de Semana y Compras: se calcula con lo ya guardado (costoSemanaPlan).
    try{
      const c=costoSemanaPlan();
      if(c){
        res.costo=Math.round(c.total);
        res.faltan=c.estimados;
        res.sinEstimar=c.sinEstimar;
        if(res.presupuesto)res.pasado=c.total>res.presupuesto
      }
    }catch(e){
    }
    return res
  }
  // Etapa 27: el aviso de semana armada es una línea (lo que importa) y, aparte, el detalle que se abre con "Ver detalle".
  const pesosAviso=n=>"$"+Math.round(n).toLocaleString("es-AR");
  const minuscula=s=>{s=String(s||"");return s.charAt(0).toLowerCase()+s.slice(1)};
  // Los 3 productos que más pesan en el costo de la semana (nombre corto, en minúscula).
  function masPesan(){
    try{
      const c=costoSemanaPlan();
      if(!c)return [];
      const vistos=new Set();
      // v18.8: solo la primera palabra ("leche", "carne", "queso"): alcanza para saber qué pesa y el aviso no crece.
      return c.productos.filter(p=>p.costo>0).sort((x,y)=>y.costo-x.costo).map(p=>minuscula(Compras.nombreCorto(p.name)).split(/\s+/)[0]).filter(n=>n&&!vistos.has(n)&&vistos.add(n)).slice(0,3)
    }catch(e){
      return []
    }
  }
  const listaY=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];
  // Primera línea: "Listo: 28 comidas armadas · ≈ $X la semana." y, si hay presupuesto, si entra o cuánto se pasa y qué pesa más.
  function lineaDe(res){
    const clasicos=Receta.textoClasicos((res.asignadas||[]).filter(a=>a.cand&&a.cand.casero).length);
    let t="Listo: "+res.llenos+(res.llenos===1?" comida armada":" comidas armadas")+(res.costo?" · "+(res.sinEstimar?"al menos ":"")+"≈ "+pesosAviso(res.costo)+" la semana":"")+(clasicos?" · "+clasicos:"")+".";
    if(res.presupuesto&&res.costo){
      if(res.pasado){
        const pesan=masPesan();
        t+=" Te pasás "+pesosAviso(res.costo-res.presupuesto)+" de tu presupuesto de "+pesosAviso(res.presupuesto)+"."+(pesan.length?" Lo que más pesa: "+listaY(pesan)+".":"")
      }else t+=" Entra en tu presupuesto de "+pesosAviso(res.presupuesto)+"."
    }
    return t
  }
  // El resto (se ve en "Ver detalle"): precios estimados, cociná doble, Despensa, objetivos que no se alcanzaron, dieta y huecos sin llenar.
  function detalleDe(res){
    const out=[];
    if(res.costo&&res.faltan)out.push("Incluye "+res.faltan+(res.faltan===1?" precio estimado":" precios estimados")+".");
    if(res.sinPrecios)out.push("No tengo precios para controlar el presupuesto.");
    if(res.dobles&&res.dobles.length)out.push("Cociná doble: "+res.dobles.map(d=>"la cena del "+Semana.planDayName(d.de).toLowerCase()+" es el almuerzo del "+Semana.planDayName(d.a).toLowerCase()).join("; ")+".");
    // Etapa 49 (A-06): por qué eligió.
    const pq=res.porque;
    if(pq){
      if(pq.favoritas.length)out.push("Puse tus favoritas: "+listaY(pq.favoritas.slice(0,4))+".");
      if(pq.gustadas.length)out.push("Elegí comidas que te gustaron: "+listaY(pq.gustadas.slice(0,4))+".");
      if(pq.poco>0)out.push("En tus días con poco tiempo puse recetas de hasta "+pq.minutos+" minutos ("+pq.poco+(pq.poco===1?" hueco":" huecos")+").");
      if(pq.sinPoco.length)out.push("No encontré recetas de hasta "+pq.minutos+" minutos para "+listaY(pq.sinPoco.slice(0,4))+": puse otra comida.");
      if(pq.estacion&&pq.estacion.length)out.push("Entre opciones parecidas elegí lo de estación. De estación ("+Estacion.NOMBRES[pq.temporada]+") esta semana: "+listaY(pq.estacion.slice(0,5))+".");
      if(pq.repetidas.length)out.push("Repetí de la semana pasada: "+listaY([...new Set(pq.repetidas)].slice(0,4))+", porque no alcanzaban las otras opciones.")
    }
    if(res.usoDespensa>0)out.push("Usé "+res.usoDespensa+(res.usoDespensa===1?" producto":" productos")+" de tu despensa.");
    for(const o of res.sinObjetivo||[])out.push("No llegué a tu objetivo de "+o.g+" ("+o.n+" de "+o.meta+")"+(res.presupuesto?" para no pasarme del presupuesto.":": no hay más comidas con eso que cumplan lo que evitás."));
    const pocas=dietaAvisoPocas();
    if(pocas)out.push(pocas);
    if(res.llenos<res.huecos)out.push("Quedaron "+(res.huecos-res.llenos)+" huecos sin llenar: faltan comidas que cumplan lo que evitás.");
    return out
  }
  function resumen(res){
    return [lineaDe(res)].concat(detalleDe(res)).join(" ")
  }
  // El total de ahora (si se completan precios después de armar, no queda el total viejo).
  function conTotalDeAhora(res){
    const r={...res};
    try{
      const c=costoSemanaPlan();
      if(c){
        r.costo=Math.round(c.total);
        r.faltan=c.estimados;
        r.sinEstimar=c.sinEstimar;
        if(r.presupuesto)r.pasado=c.total>r.presupuesto
      }
    }catch(e){
    }
    return r
  }
  // Texto de la línea del aviso de semana armada (sin el punto final, para que siga "Deshacer").
  function avisoDe(res){
    return lineaDe(conTotalDeAhora(res)).replace(/\.$/,"")
  }
  // Lo que va dentro de "Ver detalle" (puede estar vacío).
  function avisoDetalle(res){
    return detalleDe(conTotalDeAhora(res))
  }
  // Los huecos vacíos que se planifican (lo que no se planifica no cuenta: se ve "Sin planificar").
  function huecosVacios(){
    const plan=loadPlan(),ids=new Set(MisPlatos.loadSaved().map(x=>x.id));
    let n=0;
    for(const [dia] of DAYS)for(const [slot] of SLOTS)if(Perfil.planifica(dia,slot)&&!ids.has((plan[dia]||{})[slot]))n++;
    return n
  }
  function abrir(){
    const vacios=huecosVacios();
    // Con la semana vacía no hay nada que elegir: se arma directo (con Deshacer).
    if(vacios===Perfil.cuantasPlanifica()){correr("vacios");return}
    const caja=ce("div","armame-hoja");
    caja.append(ce("p","screen__hint",presupuestoSemanal()?"Armo la semana sin pasarme de tu presupuesto.":"Armo la semana con tus comidas e ideas."));
    const acc=ce("div","hueco-hoja__acciones");
    if(vacios>0)acc.append(botonHoja("Completar los "+vacios+" huecos vacíos","button--primary",{armameModo:"vacios"}));
    if(vacios<Perfil.cuantasPlanifica())acc.append(botonHoja("Rehacer la semana entera",vacios>0?"button--soft":"button--primary",{armameModo:"todo"}));
    caja.append(acc);
    huecoAbierto=null;
    hoja.abrir({titulo:"Armame la semana",contenido:[caja],botones:[],foco:false})
  }
  function correr(modo,primero){
    try{
      const res=aplicar(armar({modo,primero}));
      hoja.cerrar();
      // El aviso queda en la Semana, con Deshacer y el mismo total que Semana y Compras, hasta la próxima acción.
      if(deshacerPlan){
        deshacerPlan.res=res;
        renderPlan()
      }
    }catch(e){
      hoja.estado.textContent=e.message
    }
  }
  // Cambiar un solo hueco: "parecida" (más ingredientes en común) o "barata" (cuesta menos). No toca los demás.
  function cambiarHueco(dia,slot,como,simular){
    const plan=loadPlan(),items=new Map(Semana.guardadosActivos().map(x=>[x.id,x])),actual=items.get((plan[dia]||{})[slot]);
    if(!actual)return {ok:false,texto:"Ese hueco está vacío."};
    const memo=new Map(),sem=leerSemana(plan,new Set([dia+"|"+slot])),kActual=clave(mealName(actual));
    let ingsActual=[];
    try{ingsActual=Semana.extractIngredients(actual).map(ingredientKey)}catch(e){}
    const lista=slotPool(slot)==="plato"?candidatosPlato():candidatosDesayuno("cambio"),r=azar(semilla("hueco|"+dia+"|"+slot+"|"+actual.id+"|"+como));
    const candActual={k:kActual,nombre:mealName(actual),tipo:"mia",item:actual,ings:ingsActual},costoActual=costoDe(candActual,dia,memo,slot);
    const med=mediana(lista.map(c=>costoDe(c,dia,memo,slot)));
    // "Más barata" solo compara comidas con todos sus precios (reales o estimados) y elige la de menor costo.
    if(como==="barata"&&(costoActual===null||!completoDe(candActual,dia,memo,slot)))return {ok:false,texto:"A esta comida le faltan precios y no puedo compararla. Completá los precios y probá de nuevo."};
    const vecina=delta=>{const i=DAYS.findIndex(d=>d[0]===dia)+delta;return i>=0&&i<DAYS.length?(sem.comidas.get(DAYS[i][0]+"|"+slot)||{}).k:undefined};
    let mejor=null,mejorPuntos=-1e9;
    for(const c of lista){
      if(c.k===kActual||(sem.cuenta.get(c.k)||0)>=MAX_REPETIDA||vecina(-1)===c.k||vecina(1)===c.k)continue;
      // v18.8: no repetir en el mismo día la comida de otro hueco (sopa de lentejas al almuerzo y a la cena).
      if(SLOTS.some(([o])=>o!==slot&&(sem.comidas.get(dia+"|"+o)||{}).k===c.k))continue;
      if(c.tipo==="mia"&&c.item&&c.item.state&&c.item.state.day&&slotPool(slot)==="plato"){const d=diaDeRutinaDe(dia);if(d&&c.item.state.day!==d)continue}
      if(prohibido(c.ings))continue;
      if(slotPool(slot)==="plato"&&[...basesDe(c.ings)].some(b=>(sem.bases.get(b)||0)>=topeDe(b)))continue;
      const v=costoDe(c,dia,memo,slot),vc=v===null?med:v,base=costoActual===null?med:costoActual;
      if(como==="barata"&&!(v!==null&&completoDe(c,dia,memo,slot)&&v<costoActual-1))continue;
      const parecido=ingsActual.length?c.ings.filter(g=>ingsActual.includes(g)).length/ingsActual.length:0;
      const puntos=como==="barata"?-v+r()*0.01:parecido+r()*0.05;
      if(puntos>mejorPuntos){mejor=c;mejorPuntos=puntos;mejor._costo=vc}
    }
    if(!mejor)return {ok:false,texto:como==="barata"?"No encontré una opción más barata para este hueco.":"No encontré otra opción parecida para este hueco."};
    // v18.8: "Ajustar al presupuesto" pregunta primero cuánto ahorraría cada hueco, sin cambiar nada.
    if(simular)return {ok:true,ahorro:(costoActual===null?med:costoActual)-mejor._costo};
    let id;
    if(mejor.item)id=mejor.item.id;
    else{
      const snap=mejor.estado?snapDeEstado(mejor.estado,mejor.idea?mejor.idea.text:null):IdeasHoja.ideaComoGuardada(mejor.idea,diaDeRutinaDe(dia)||"Día libre"),a=MisPlatos.loadSaved(),igual=a.find(x=>(x.sig||x.text)===snap.sig);
      if(igual)id=igual.id;
      else{
        snap.deLaSemana=true;
        a.unshift(snap);
        if(!MisPlatos.persistSaved(a))return {ok:false,texto:"No se pudo guardar (falta de espacio u otro error)."};
        id=snap.id
      }
    }
    if(setSlot(dia,slot,id)===false)return {ok:false,texto:errorDelPlan||"No se pudo cambiar."};
    const pesos=n=>"$"+Math.round(n).toLocaleString("es-AR");
    const texto="Cambié por "+mejor.nombre+(mejor._costo?" (≈ "+pesos(mejor._costo)+(costoActual?", antes ≈ "+pesos(costoActual):"")+")":"")+".";
    planStatus(texto);
    return {ok:true,texto,id}
  }
  // v18.8: ¿la semana de ahora se pasa del presupuesto? (para mostrar "Ajustar al presupuesto").
  function sePasa(){
    const p=presupuestoSemanal();
    if(!p)return false;
    try{const c=costoSemanaPlan();return !!c&&c.total>p+1}catch(e){return false}
  }
  // v18.8: "Ajustar al presupuesto": cambia, de a una, la comida que más ahorra por otra más barata (con los mismos topes de
  // variedad que "Cambiar por una más barata") hasta entrar o hasta que no haya cambios que ahorren. Todo con un solo Deshacer.
  function ajustarPresupuesto(){
    const p=presupuestoSemanal(),pesos=n=>"$"+Math.round(n).toLocaleString("es-AR");
    if(!p)return {ok:false,texto:"Cargá un presupuesto semanal en Compras para poder ajustarlo."};
    const total0=costoSemanaPlan();
    if(!total0)return {ok:false,texto:"No tengo precios para ajustar la semana."};
    if(total0.total<=p)return {ok:false,texto:"La semana ya entra en tu presupuesto."};
    const antes={plan:loadPlan(),porciones:Semana.loadPlanPortions()},ids=new Set(MisPlatos.loadSaved().map(x=>x.id));
    let total=total0.total,n=0;
    for(let vuelta=0;vuelta<28&&total>p;vuelta++){
      const plan=loadPlan();
      let mejor=null;
      for(const [dia] of DAYS)for(const slot of ORDEN){
        if(!ids.has((plan[dia]||{})[slot]))continue;
        const r=cambiarHueco(dia,slot,"barata",true);
        if(r.ok&&r.ahorro>1&&(!mejor||r.ahorro>mejor.ahorro))mejor={dia,slot,ahorro:r.ahorro}
      }
      if(!mejor)break;
      const r=cambiarHueco(mejor.dia,mejor.slot,"barata");
      if(!r.ok)break;
      n++;
      MisPlatos.loadSaved().forEach(x=>ids.add(x.id));
      const c=costoSemanaPlan();
      if(!c)break;
      total=c.total
    }
    if(!n){planStatus("No encontré comidas más baratas para cambiar: es lo más barato que puedo armar con tus comidas e ideas.");return {ok:false}}
    if(n)Semana.logPlanChange("Ajustar al presupuesto: "+n+(n===1?" comida cambiada":" comidas cambiadas")+" (≈ "+pesos(total)+")");
    const texto="Cambié "+n+(n===1?" comida por otra más barata":" comidas por otras más baratas")+": la semana queda en ≈ "+pesos(total)+(total<=p?" y entra en tu presupuesto de "+pesos(p):". No encontré más cambios que ahorren: te pasás "+pesos(total-p));
    deshacerPlan={texto,plan:antes.plan,porciones:antes.porciones};
    planStatus("");
    renderPlan();
    return {ok:true,texto,total,n}
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest&&e.target.closest("button");
    if(!b)return;
    const d=b.dataset;
    if(d.armame!==undefined)return abrir();
    if(d.armameAjustar!==undefined)return ajustarPresupuesto();
    if(d.armameModo)return correr(d.armameModo);
    if(d.huecoParecida||d.huecoBarata){
      const [dia,slot]=(d.huecoParecida||d.huecoBarata).split("|"),r=cambiarHueco(dia,slot,d.huecoParecida?"parecida":"barata");
      if(r.ok){huecoAbierto=null;hoja.cerrar()}
      else if(hoja.estado)hoja.estado.textContent=r.texto
    }
  });
  // Las comidas que "Armame la semana" creó en versiones anteriores (las que se guardaron justo antes de cada entrada
  // "Armame la semana" del historial del plan) se marcan "de la semana". Se puede correr dos veces; no borra nada.
  function marcarDeLaSemana(){
    try{
      const historial=Semana.loadPlanHistory().filter(h=>/^Armame la semana:/.test(h.text)).map(h=>Date.parse(h.at)).filter(Number.isFinite);
      if(!historial.length)return 0;
      const a=MisPlatos.loadSaved();
      let n=0;
      for(const it of a){
        if(!it||it.deLaSemana||it.fav||it.cooked>0||it.recipeSourceId)continue;
        const t=Date.parse(it.savedAt);
        if(Number.isFinite(t)&&historial.some(h=>t<=h&&h-t<=30000)){it.deLaSemana=true;n++}
      }
      if(n)MisPlatos.persistSaved(a);
      return n
    }catch(e){
      return 0
    }
  }
  // "Guardar en mis comidas": la comida deja de ser "de la semana" y aparece en Mis comidas.
  function guardarEnMisComidas(id){
    const a=MisPlatos.loadSaved(),it=a.find(x=>x.id===id);
    if(!it)return false;
    delete it.deLaSemana;
    return MisPlatos.persistSaved(a)
  }
  try{marcarDeLaSemana()}catch(e){}
  // Cuántas comidas distintas puede elegir Armame con los filtros de ahora (K-06): {platos, desayunos}. `eq` cambia los equipos para ver qué se ganaría.
  function opciones(eq){
    return {platos:candidatosPlato(eq).length,desayunos:candidatosDesayuno("opciones",eq).length}
  }
  return {opciones,armar,aplicar,resumen,avisoDe,avisoDetalle,filasDe,abrir,correr,cambiarHueco,sePasa,ajustarPresupuesto,presupuestoSemanal,huecosVacios,marcarDeLaSemana,guardarEnMisComidas}
})();
