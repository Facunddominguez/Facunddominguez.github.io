// Mi Plato Fácil · Plan semanal, variaciones, recetas en el plan, porciones e historial.
// Parte 11: los archivos se unen en orden según su número, que define el orden de arranque.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como Semana.nombre().
var Semana={
migratePlan(o){
  const out={
  };
  DAYS.forEach(function(d){
    const key=d[0];const v=o?o[key]:null;if(v&&!Array.isArray(v)&&typeof v==="object"){
      out[key]={
        desayuno:v.desayuno||null,merienda:v.merienda||null,almuerzo:v.almuerzo||null,cena:v.cena||null
      }
    }else if(Array.isArray(v)){
      const slot={
        desayuno:null,merienda:null,almuerzo:null,cena:null
      };const saved=MisPlatos.loadSaved();const byId={
      };saved.forEach(p=>{
        byId[p.id]=p
      });v.forEach(function(id){
        const it=byId[id];const t=it?it.type:"plato";if(t==="desayuno"){
          if(!slot.desayuno)slot.desayuno=id;else if(!slot.merienda)slot.merienda=id
        }else{
          if(!slot.almuerzo)slot.almuerzo=id;else if(!slot.cena)slot.cena=id
        }
      });out[key]=slot
    }else{
      out[key]={
        desayuno:null,merienda:null,almuerzo:null,cena:null
      }
    }
  });
  return out
},
persistPlan(o){
  errorDelPlan="";
  // v19.2: en "Semanas anteriores y mes" los cambios se guardan en la copia de esa semana (con su fecha), no en el plan de esta semana.
  if(semanaFechada)return Semana.persistirEnCopia(o);
  if(Semana.viendoProxima()){
    Semana.alDiaProxima();
    try{
      localStorage.setItem(PROX_KEY,JSON.stringify({
        lunes:Semana.lunesSiguiente(),plan:o
      }));
      deshacerPlan=null;
      return true
    }catch(e){
      errorDelPlan="No se pudo guardar el cambio (falta de espacio u otro error). Tu plan no cambió.";
      return false
    }
  }
  if(!Semana.copiaAutomaticaDeSemana())return false;
  try{
    localStorage.setItem(PKEY,JSON.stringify(o));
    deshacerPlan=null;
    return true
  }catch(e){
    errorDelPlan="No se pudo guardar el cambio (falta de espacio u otro error). Tu plan no cambió.";
    return false
  }
},
loadVars(){
  try{
    const raw=localStorage.getItem(VKEY);
    const o=raw?JSON.parse(raw):{
    };
    return (o&&typeof o==="object")?o:{
    }
  }catch(e){
    return {
    }
  }
},
persistVars(o){
  try{
    localStorage.setItem(VKEY,JSON.stringify(o));
    return true
  }catch(e){
    return false
  }
},
clearSlot(dayKey,slot){
  setSlot(dayKey,slot,null)
},
// Guarda con un nombre el plan de la semana que se ve en "Semanas anteriores y mes" (la copia, o el plan de esta semana si no hay copia).
saveVariation(plan){
  const name=window.prompt("Nombre para este plan (ej: Semana finde):","");
  if(name===null)return;
  const nm=name.trim();
  if(!nm){
    planStatus("Poné un nombre para guardar el plan.");
    return
  }
  const vars=Semana.loadVars();
  vars[nm]=plan||loadPlan();
  if(!Semana.persistVars(vars)){
    SemanasFechadas.datedWeekMessage("No se pudo guardar el plan (falta de espacio u otro error).");
    return
  }
  renderDatedWeek();
  SemanasFechadas.datedWeekMessage('Plan "'+nm+'" guardado'+(plan?".":" (el plan de esta semana: esta semana no tiene copia)."))
},
// v19.1: aplica un plan guardado a la semana que se ve, con Deshacer (el plan de antes y sus porciones vuelven).
usarPlanGuardado(nm){
  const vars=Semana.loadVars();
  if(!nm||!vars[nm])return;
  const antes={plan:loadPlan(),porciones:Semana.loadPlanPortions()};
  if(Semana.persistPlan(Semana.migratePlan(vars[nm]))===false){
    if(semanaFechada)SemanasFechadas.datedWeekMessage(errorDelPlan);else planStatus(errorDelPlan);
    return
  }
  if(!Semana.viendoProxima())Semana.prunePlanPortions(antes.plan,loadPlan());
  Semana.logPlanChange('Plan guardado "'+nm+'" aplicado');
  deshacerPlan={texto:'Aplicaste el plan "'+nm+'"',...antes};
  renderPlan();
  if(semanaFechada){
    SemanasFechadas.datedWeekMessage('Listo: aplicaste el plan "'+nm+'" a esta copia.');
    return
  }
  planStatus('Listo: aplicaste el plan "'+nm+'".')
},
deleteVariation(nm){
  const vars=Semana.loadVars();
  if(!nm||!vars[nm])return false;
  if(!window.confirm('¿Borrar el plan guardado "'+nm+'"?'))return false;
  delete vars[nm];
  Semana.persistVars(vars);
  return true
},
savedRecipeTitle(it){
  if(!it||!it.recipeSourceId)return null;
  let raw=null;
  try{
    raw=localStorage.getItem("miPlatoFacil_recipeDetails_v1")
  }catch(e){
  }
  if(raw!==savedRecipeTitleCache.raw){
    let map={
    };
    try{
      map=Object.fromEntries(Object.values(loadRecipeDetails()).map(r=>[r.id,r.title]))
    }catch(e){
    }
    savedRecipeTitleCache={
      raw,map
    }
  }
  return savedRecipeTitleCache.map[it.recipeSourceId]||null
},
planPlateLabel(it,label){
  return (it.fav?"★ ":"")+(it.recipeSourceId?"Receta · ":"")+(label||mealName(it))
},
fechaCorta(d){
  return d.getDate()+" "+["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][d.getMonth()]
},
semanaActual(){
  return mondayOf(Rutina.localTrainingDate(new Date()))
},
// ---- v17.6: la semana que viene ----
// Se arma en su propia clave (miPlatoFacil_planProxima_v1 = {lunes, plan}) para no tocar el plan de esta semana.
// Mientras se mira en Semana, loadPlan y persistPlan trabajan sobre ella; Hoy, Compras y lo demás siguen con esta semana.
// Cuando llega su lunes pasa a ser el plan (antes se guarda la copia fechada de la semana que termina).
lunesSiguiente(){
  const d=new Date(Semana.semanaActual()+"T12:00:00");
  d.setDate(d.getDate()+7);
  return Rutina.localTrainingDate(d)
},
validProxima(v){
  return !!v&&typeof v==="object"&&!Array.isArray(v)&&typeof v.lunes==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v.lunes)&&!!v.plan&&typeof v.plan==="object"&&!Array.isArray(v.plan)
},
loadProxima(){
  try{
    const v=JSON.parse(localStorage.getItem(PROX_KEY)||"null");
    return Semana.validProxima(v)?v:null
  }catch(e){
    return null
  }
},
viendoProxima(){
  return semanaVista===1&&activeTab==="semana"
},
verSemana(n){
  semanaVista=n===1?1:0;
  planDiaElegido=semanaVista===1?"lunes":todayPlanDay();
  deshacerPlan=null;
  renderPlan()
},
pintarNavSemana(prox){
  // Ronda 7 (S-01): dos botones redondos, ‹ y ›. En esta semana, ‹ abre las semanas anteriores y › lleva a la que viene;
  // en la que viene, ‹ vuelve a esta semana y › no tiene a dónde ir. El que cambia de semana lleva el id planSemanaNav (data-semana-vista).
  const cont=document.getElementById("planSemanaBotones"),menu=cont&&cont.querySelector("[data-plan-menu]");
  if(!cont||!menu)return;
  let ant=cont.querySelector(".semana-nav__ant"),sig=cont.querySelector(".semana-nav__sig");
  if(!ant){
    ant=ce("button","redondo semana-nav__boton semana-nav__ant");
    ant.type="button";
    sig=ce("button","redondo semana-nav__boton semana-nav__sig");
    sig.type="button";
    menu.before(ant,sig)
  }
  for(const b of [ant,sig]){b.removeAttribute("id");b.removeAttribute("data-semana-vista");b.removeAttribute("data-plan-herr");b.removeAttribute("aria-disabled");b.disabled=false}
  ant.textContent="‹";
  sig.textContent="›";
  if(prox){
    ant.id="planSemanaNav";
    ant.dataset.semanaVista="0";
    ant.setAttribute("aria-label","Volver a esta semana");
    ant.title="Esta semana";
    sig.id="planSemanaSig";
    sig.disabled=true;
    sig.setAttribute("aria-label","No hay una semana más adelante");
    sig.title="Semana que viene"
  }else{
    ant.id="planSemanaAnt";
    ant.dataset.planHerr="semanas";
    ant.setAttribute("aria-label","Semana anterior: Semanas anteriores y mes");
    ant.title="Semanas anteriores";
    sig.id="planSemanaNav";
    sig.dataset.semanaVista="1";
    sig.setAttribute("aria-label","Ver y armar la semana que viene");
    sig.title="Semana que viene"
  }
},
adoptarProxima(){
  const p=Semana.loadProxima(),actual=Semana.semanaActual();
  if(!p||p.lunes>actual)return;
  try{
    const prox=Semana.migratePlan(p.plan),raw=localStorage.getItem(PKEY),plan=Semana.migratePlan(raw?JSON.parse(raw)||{}:{}),s=Semana.semanaDelPlan(),saved=MisPlatos.loadSaved();
    if(p.lunes===actual){
      if(Semana.planTieneComidas(prox)){
        // La semana que termina se guarda siempre antes de reemplazarla (sin fecha en el historial: el lunes anterior).
        const antes=s&&s<actual?s:Semana.lunesAnterior();
        if(Semana.planTieneComidas(plan))Semana.guardarCopiaDeSemana(antes,plan,saved,false);
        localStorage.setItem(PKEY,JSON.stringify(prox));
        Semana.prunePlanPortions(plan,prox);
        Semana.logPlanChange("Empieza la semana que habías armado")
      }
    }else if(Semana.planTieneComidas(prox))Semana.guardarCopiaDeSemana(p.lunes,prox,saved,false);
    localStorage.removeItem(PROX_KEY)
  }catch(e){
  }
},
lunesAnterior(){
  const d=new Date(Semana.semanaActual()+"T12:00:00");
  d.setDate(d.getDate()-7);
  return Rutina.localTrainingDate(d)
},
// Si la app quedó abierta mirando la semana que viene y cambió la semana, lo armado ya es de esta semana.
alDiaProxima(){
  const p=Semana.loadProxima();
  if(p&&p.lunes!==Semana.lunesSiguiente())Semana.adoptarProxima()
},
rangoDeSemana(lunes){
  const a=new Date(lunes+"T12:00:00"),b=new Date(a);
  b.setDate(b.getDate()+6);
  return Semana.fechaCorta(a)+" – "+Semana.fechaCorta(b)
},
diaPlanElegido(){
  return DAYS.some(d=>d[0]===planDiaElegido)?planDiaElegido:todayPlanDay()
},
elegirDiaPlan(dia){
  if(DAYS.some(d=>d[0]===dia))planDiaElegido=dia;
  renderPlan()
},
planTieneComidas(plan){
  return DAYS.some(([d])=>SLOTS.some(([s])=>plan&&plan[d]&&plan[d][s]))
},
semanaDelPlan(){
  const h=Semana.loadPlanHistory();
  if(!h.length)return null;
  const d=new Date(h[0].at);
  return isNaN(d.getTime())?null:mondayOf(Rutina.localTrainingDate(d))
},
semanaNuevaPendiente(plan){
  const s=Semana.semanaDelPlan();
  return !!s&&s<Semana.semanaActual()&&Semana.planTieneComidas(plan||loadPlan())
},
nombreDelHueco(dia,slot){
  return Semana.planSlotName(slot)+" del "+Semana.planDayName(dia).toLowerCase()
},
// Guarda un plan en la copia fechada que se está viendo. Las comidas nuevas entran con su detalle (la copia no depende del plato original).
persistirEnCopia(o){
  const key=semanaFechada,w=loadDatedWeeks()[key];
  let weeks=null;
  try{weeks=JSON.parse(localStorage.getItem(DATED_WEEKS_KEY)||"{}")}catch(e){}
  if(!w||!weeks||typeof weeks!=="object"||Array.isArray(weeks)){
    errorDelPlan="La copia de esta semana ya no está.";
    return false
  }
  const actuales=new Map(MisPlatos.loadSaved().map(p=>[p.id,p])),saved=w.saved.slice();
  for(const [d] of DAYS)for(const [s] of SLOTS){
    const id=o[d]&&o[d][s];
    if(!id||saved.some(p=>p.id===id))continue;
    const it=actuales.get(id);
    if(!it){
      errorDelPlan="Esa comida ya no está guardada.";
      return false
    }
    saved.push(JSON.parse(JSON.stringify(it)))
  }
  try{
    weeks[key]=datedWeekSnapshot(o,saved);
    localStorage.setItem(DATED_WEEKS_KEY,JSON.stringify(weeks));
    deshacerPlan=null;
    return true
  }catch(e){
    errorDelPlan="No se pudo guardar el cambio (falta de espacio u otro error). La copia no cambió.";
    return false
  }
},
// Las comidas que conoce la pantalla: con una copia fechada abierta, las de esa copia y después las guardadas.
guardadosActivos(){
  const actuales=MisPlatos.loadSaved();
  if(!semanaFechada)return actuales;
  const w=loadDatedWeeks()[semanaFechada];
  if(!w)return actuales;
  const ids=new Set(w.saved.map(p=>p.id));
  return [...w.saved,...actuales.filter(p=>!ids.has(p.id))]
},
deshacerCambioDelPlan(){
  const d=deshacerPlan;
  if(!d)return;
  if(!Semana.persistPlan(d.plan)){
    planStatus(errorDelPlan||"No se pudo deshacer.");
    return
  }
  try{
    Semana.savePlanPortions(d.porciones)
  }catch(e){
  }
  Semana.logPlanChange("Deshecho: "+d.texto);
  renderPlan();
  planStatus("Listo, se deshizo.")
},
mismoPlan(a,b){
  const x=Semana.migratePlan(a&&typeof a==="object"?a:{}),y=Semana.migratePlan(b&&typeof b==="object"?b:{});
  return DAYS.every(([d])=>SLOTS.every(([s])=>(x[d][s]||null)===(y[d][s]||null)))
},
guardarCopiaDeSemana(lunes,plan,saved,conVariacion){
  const weeks=loadDatedWeeks();
  if(!weeks[lunes]){
    weeks[lunes]=datedWeekSnapshot(plan,saved);
    localStorage.setItem(DATED_WEEKS_KEY,JSON.stringify(weeks));
    return {
      copia:true,variacion:null
    }
  }
  if(!conVariacion||Semana.mismoPlan(weeks[lunes].plan,plan))return {
    copia:false,variacion:null
  };
  const vars=Semana.loadVars(),base="Semana del "+typedAppDateLabel(lunes).slice(0,5);
  let nombre=base,n=2;
  while(vars[nombre]&&!Semana.mismoPlan(vars[nombre],plan))nombre=base+" ("+(n++)+")";
  if(!vars[nombre]){
    vars[nombre]=JSON.parse(JSON.stringify(plan));
    if(!Semana.persistVars(vars))throw Error("No se pudo guardar la variación.")
  }
  return {
    copia:false,variacion:nombre
  }
},
copiaAutomaticaDeSemana(){
  // Mirando la semana que viene no se toca el plan de esta semana ni sus copias fechadas.
  if(Semana.viendoProxima())return true;
  try{
    const s=Semana.semanaDelPlan();
    if(!s||s>=Semana.semanaActual())return true;
    const plan=loadPlan();
    if(!Semana.planTieneComidas(plan))return true;
    Semana.guardarCopiaDeSemana(s,plan,MisPlatos.loadSaved(),false);
    return true
  }catch(e){
    errorDelPlan="No se pudo guardar la copia de la semana anterior, así que el cambio no se hizo. Liberá espacio y probá de nuevo.";
    return false
  }
},
repetirPlanEstaSemana(){
  const s=Semana.semanaDelPlan();
  let extra="";
  if(s)try{
    Semana.guardarCopiaDeSemana(s,loadPlan(),MisPlatos.loadSaved(),false)
  }catch(e){
    extra=" No se pudo guardar la copia de la semana anterior."
  }
  Semana.logPlanChange("Plan repetido para la semana del "+typedAppDateLabel(Semana.semanaActual()).slice(0,5));
  renderPlan();
  planStatus("Listo: seguís con el mismo plan esta semana."+extra)
},
empezarSemanaDeCero(){
  const s=Semana.semanaDelPlan()||mondayOf(Rutina.localTrainingDate(new Date(Date.now()-7*864e5))),plan=loadPlan(),porciones=Semana.loadPlanPortions();
  let r;
  try{
    r=Semana.guardarCopiaDeSemana(s,plan,MisPlatos.loadSaved(),true)
  }catch(e){
    renderPlan();
    planStatus("No se pudo guardar una copia; tu plan no cambió.");
    return false
  }
  const vacio=Semana.migratePlan({});
  if(!Semana.persistPlan(vacio)){
    planStatus(errorDelPlan||"No se pudo vaciar el plan.");
    return false
  }
  Semana.prunePlanPortions(plan,vacio);
  const donde=r.variacion?"en Planes guardados (\""+r.variacion+"\")":"en Semanas anteriores ("+typedAppDateLabel(s).slice(0,5)+")";
  Semana.logPlanChange("Semana nueva: plan vaciado; el anterior quedó "+donde);
  deshacerPlan={
    texto:"Empezaste de cero. Tu plan anterior quedó "+donde,plan,porciones
  };
  renderPlan();
  return true
},
copiarDiaDelPlan(desde,hacia){
  const destinos=(hacia||[]).filter(d=>d!==desde&&DAYS.some(x=>x[0]===d));
  if(!DAYS.some(x=>x[0]===desde)||!destinos.length)throw Error("Elegí al menos un día.");
  const plan=loadPlan(),porciones=Semana.loadPlanPortions(),nuevo=JSON.parse(JSON.stringify(plan));
  for(const d of destinos)nuevo[d]={
    ...plan[desde]
  };
  if(!Semana.persistPlan(nuevo))throw Error(errorDelPlan||"No se pudo copiar.");
  Semana.prunePlanPortions(plan,nuevo);
  const texto=Semana.planDayName(desde)+" copiado a "+juntarY(destinos.map(d=>Semana.planDayName(d).toLowerCase()));
  Semana.logPlanChange(texto);
  deshacerPlan={
    texto,plan,porciones
  };
  renderPlan();
  planStatus(texto+".")
},
validPlanPortions(o){
  return !!o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length<=28&&Object.entries(o).every(([k,v])=>/^(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\|(desayuno|merienda|almuerzo|cena)$/.test(k)&&typeof v==="number"&&Number.isFinite(v)&&v>=0.25&&v<=100)
},
loadPlanPortions(){
  if(Semana.viendoProxima()||semanaFechada)return {
  };
  try{
    const o=JSON.parse(localStorage.getItem(PLAN_PORTIONS_KEY)||"{}");
    return Semana.validPlanPortions(o)?o:{
    }
  }catch(e){
    return {
    }
  }
},
savePlanPortions(o){
  if(!Semana.validPlanPortions(o))throw Error("Porciones inválidas.");
  if(Semana.viendoProxima()||semanaFechada)return;
  if(Object.keys(o).length)localStorage.setItem(PLAN_PORTIONS_KEY,JSON.stringify(o));
  else localStorage.removeItem(PLAN_PORTIONS_KEY)
},
validPlanHistory(a){
  return Array.isArray(a)&&a.length<=100&&a.every(x=>!!x&&typeof x==="object"&&typeof x.at==="string"&&x.at.length<=40&&typeof x.text==="string"&&x.text.trim().length>0&&x.text.length<=200)
},
loadPlanHistory(){
  try{
    const a=JSON.parse(localStorage.getItem(PLAN_HISTORY_KEY)||"[]");
    return Semana.validPlanHistory(a)?a:[]
  }catch(e){
    return []
  }
},
logPlanChange(text){
  if(Semana.viendoProxima()||semanaFechada)return;
  try{
    const a=Semana.loadPlanHistory();
    a.unshift({
      at:new Date().toISOString(),text:String(text).slice(0,200)
    });
    localStorage.setItem(PLAN_HISTORY_KEY,JSON.stringify(a.slice(0,100)))
  }catch(e){
  }
},
planEntriesFlat(){
  const plan=loadPlan(),saved=MisPlatos.loadSaved(),byId={
  };
  saved.forEach(p=>{
    byId[p.id]=p
  });
  const portions=Semana.loadPlanPortions(),out=[];
  DAYS.forEach(([day])=>SLOTS.forEach(([slot])=>{
    const id=plan[day]?plan[day][slot]:null;if(id&&byId[id])out.push({
      day,slot,item:byId[id],portions:portions[day+"|"+slot]||null
    })
  }));
  return out
},
// Etapa 46 (R6-L-01 a L-04): el plan de esta semana o de la que viene, sin depender de lo que se esté viendo en Semana
// (Compras elige su período por separado). "esta" cuenta de hoy al domingo; las comidas de días que ya pasaron no entran.
planDeLaSemana(cual){
  if(cual==="proxima"){
    Semana.alDiaProxima();
    const p=Semana.loadProxima();
    return Semana.migratePlan(p&&p.plan||{
    })
  }
  Semana.adoptarProxima();
  try{
    const raw=localStorage.getItem(PKEY),o=raw?JSON.parse(raw):{
    };
    return Semana.migratePlan(o&&typeof o==="object"?o:{
    })
  }catch(e){
    return Semana.migratePlan({
    })
  }
},
porcionesDeEsta(){
  try{
    const o=JSON.parse(localStorage.getItem(PLAN_PORTIONS_KEY)||"{}");
    return Semana.validPlanPortions(o)?o:{
    }
  }catch(e){
    return {
    }
  }
},
planEntriesDe(cual){
  const plan=Semana.planDeLaSemana(cual),byId={
  };
  MisPlatos.loadSaved().forEach(p=>{
    byId[p.id]=p
  });
  const lunes=cual==="proxima"?Semana.lunesSiguiente():Semana.semanaActual(),port=cual==="proxima"?{
  }:Semana.porcionesDeEsta(),hoy=cual==="proxima"?0:DAYS.findIndex(d=>d[0]===todayPlanDay()),out=[];
  DAYS.forEach(([day],i)=>{
    if(i<hoy)return;
    SLOTS.forEach(([slot])=>{
      const id=plan[day]?plan[day][slot]:null;
      if(id&&byId[id])out.push({
        day,slot,item:byId[id],portions:port[day+"|"+slot]||null,lunes
      })
    })
  });
  return out
},
semanasDelPeriodo(periodo){
  return periodo==="dos"?[Semana.semanaActual(),Semana.lunesSiguiente()]:periodo==="proxima"?[Semana.lunesSiguiente()]:[Semana.semanaActual()]
},
entradasDelPeriodo(periodo){
  return periodo==="dos"?Semana.planEntriesDe("esta").concat(Semana.planEntriesDe("proxima")):Semana.planEntriesDe(periodo==="proxima"?"proxima":"esta")
},
portionFactor(portions,amount){
  return portions&&amount&&amount.yield>0?portions/amount.yield:1
},
planDayName(key){
  const d=DAYS.find(x=>x[0]===key);
  return d?d[1]:key
},
planSlotName(key){
  const s=SLOTS.find(x=>x[0]===key);
  return s?s[1].replace(/^\S+\s/,""):key
},
prunePlanPortions(oldPlan,newPlan){
  try{
    const p=Semana.loadPlanPortions();
    let changed=false;
    for(const k of Object.keys(p)){
      const [d,s]=k.split("|");
      if(!newPlan[d]||!oldPlan[d]||!newPlan[d][s]||newPlan[d][s]!==oldPlan[d][s]){
        delete p[k];
        changed=true
      }
    }
    if(changed)Semana.savePlanPortions(p)
  }catch(e){
  }
},
// Reemplaza el plan de esta semana por una copia. Con la copia abierta (semanaFechada), loadPlan/persistPlan apuntarían a la copia:
// se apagan mientras se lee y escribe el plan real y se vuelven a poner al terminar.
reuseDatedWeek(key){
  const viendo=semanaFechada;
  semanaFechada=null;
  try{
    return Semana.reuseDatedWeekReal(key)
  }finally{
    semanaFechada=viendo;
    if(viendo)renderPlan()
  }
},
reuseDatedWeekReal(key){
  const week=loadDatedWeeks()[key];
  if(!week)throw Error("La copia ya no está disponible.");
  if(!window.confirm("¿Reemplazar el plan actual por las comidas de esta semana? Si querés conservar el plan actual, guardalo antes como variación."))return false;
  const saved=MisPlatos.loadSaved(),ids=new Set(saved.map(p=>p.id)),plan=Semana.migratePlan({
  });
  let added=0;
  for(const [day] of DAYS)for(const [slot] of SLOTS){
    const id=week.plan[day]&&week.plan[day][slot];
    if(!id)continue;
    if(!ids.has(id)){
      const snap=week.saved.find(p=>p&&p.id===id);
      if(!snap)continue;
      saved.push(JSON.parse(JSON.stringify(snap)));
      ids.add(id);
      added++
    }
    plan[day][slot]=id
  }
  if(added&&!MisPlatos.persistSaved(saved))throw Error("No se pudieron recuperar los platos de esa semana. El plan no cambió.");
  const old=loadPlan();
  if(!Semana.persistPlan(plan))throw Error("No se pudo actualizar el plan.");
  Semana.prunePlanPortions(old,plan);
  Semana.logPlanChange("Semana del "+typedAppDateLabel(key)+" usada como plan actual"+(added?" ("+added+" platos recuperados)":""));
  renderPlan();
  return added
},
planItemsFlat(){
  const plan=loadPlan();
  const saved=MisPlatos.loadSaved();
  const byId={
  };
  saved.forEach(p=>{
    byId[p.id]=p
  });
  const out=[];
  DAYS.forEach(function(d){
    SLOTS.forEach(function(s){
      const id=plan[d[0]]?plan[d[0]][s[0]]:null;if(id&&byId[id])out.push(byId[id])
    })
  });
  return out
},
extractIngredients(item){
  const out=[];
  if(item&&Array.isArray(item.recipeIngredients))return item.recipeIngredients.filter(x=>typeof x==="string"&&x.trim());
  const st=item.state;
  if(st&&typeof st==="object"){
    ["verduras","almidones","proteinas","legCarb","legProt"].forEach(function(k){
      (Array.isArray(st[k])?st[k]:[]).forEach(function(o){
        if(o&&o.name)out.push(...comprables(o.name))
      })
    });
    ["fruta","bfprot","bfcarb","grasa","snack","pre"].forEach(function(k){
      const o=st[k];if(o&&o.name&&o.name!=="No sumo grasa"&&o.name!=="No elegido")out.push(...comprables(o.name))
    });
    return out
  }
  const lines=Array.isArray(item.lines)?item.lines:[];
  lines.forEach(function(ln){
    const idx=ln.indexOf(": ");if(idx<0)return;ln.slice(idx+2).split(", ").forEach(function(part){
      const name=part.trim();if(name&&name!=="No elegido"&&name!=="No sumo grasa")out.push(...comprables(name))
    })
  });
  return out
}
};
const PKEY="miPlatoFacil_plan",VKEY="miPlatoFacil_planVars",PROX_KEY="miPlatoFacil_planProxima_v1";
// 0: esta semana; 1: la semana que viene (solo mientras se mira en la pestaña Semana).
var semanaVista=0;
// v19.2: clave (lunes) de la copia fechada que se está viendo en "Semanas anteriores y mes", o null. Solo vale mientras esa pantalla está abierta.
var semanaFechada=null;
function loadPlan(){
  if(semanaFechada){
    const w=loadDatedWeeks()[semanaFechada];
    return Semana.migratePlan(w&&w.plan||{
    })
  }
  if(Semana.viendoProxima()){
    Semana.alDiaProxima();
    const p=Semana.loadProxima();
    return Semana.migratePlan(p&&p.plan||{
    })
  }
  Semana.adoptarProxima();
  try{
    const raw=localStorage.getItem(PKEY);
    const o=raw?JSON.parse(raw):{
    };
    return Semana.migratePlan(o&&typeof o==="object"?o:{
    })
  }catch(e){
    return Semana.migratePlan({
    })
  }
}
// Toda escritura del plan pasa por acá: antes guarda la copia de la semana anterior si hace falta (si no se puede,
// no se escribe nada y queda el motivo en errorDelPlan), y después el Deshacer anterior deja de valer (cada acción
// que se puede deshacer lo vuelve a armar).
var errorDelPlan="";
let planStatusTimer=null;
function planStatus(msg){
  const s=document.getElementById("planStatus");
  if(!s)return;
  // Nunca se ven los dos mensajes a la vez: mientras está el aviso de la semana armada, no se muestra otro (Etapa 27).
  if(deshacerPlan&&deshacerPlan.res&&document.getElementById("planAviso").textContent)return;
  s.textContent=msg;
  clearTimeout(planStatusTimer);
  planStatusTimer=setTimeout(()=>{
    s.textContent=""
  },3600)
}
function setSlot(dayKey,slot,id){
  const plan=loadPlan(),antes={
    plan:JSON.parse(JSON.stringify(plan)),porciones:Semana.loadPlanPortions()
  };
  if(!plan[dayKey])plan[dayKey]={
    desayuno:null,merienda:null,almuerzo:null,cena:null
  };
  const before=plan[dayKey][slot]||null;
  plan[dayKey][slot]=id||null;
  if(!Semana.persistPlan(plan)){
    planStatus(errorDelPlan);
    return false
  }
  if(id&&typeof SemanaAjustes!=="undefined")SemanaAjustes.limpiarAfuera(dayKey,slot);
  if(before!==(id||null)){
    try{
      const p=Semana.loadPlanPortions();
      if(p[dayKey+"|"+slot]!==undefined){
        delete p[dayKey+"|"+slot];
        Semana.savePlanPortions(p)
      }
    }catch(e){
    }
    const it=id?MisPlatos.loadSaved().find(x=>x.id===id):null,texto=Semana.planDayName(dayKey)+" · "+Semana.planSlotName(slot)+": "+(it?"asignado "+mealName(it):"quitado");
    Semana.logPlanChange(texto);
    // tab: desde qué pestaña se hizo (Hoy muestra su propio aviso con Deshacer).
    deshacerPlan={
      texto,plan:antes.plan,porciones:antes.porciones,tab:activeTab
    }
  }
  renderPlan();
  planStatus(id?"Asignado.":"Quitado.");
  return true
}
function clearPlan(){
  if(window.confirm("¿Empezar de nuevo? Se vacía todo el plan semanal y lo podés deshacer.")){
    const old=loadPlan(),porciones=Semana.loadPlanPortions();
    if(!Semana.persistPlan(Semana.migratePlan({
    }))){
      renderPlan();
      planStatus(errorDelPlan);
      return
    }
    Semana.prunePlanPortions(old,Semana.migratePlan({
    }));
    Semana.logPlanChange("Plan vaciado");
    deshacerPlan={
      texto:"Plan vaciado",plan:old,porciones
    };
    renderPlan();
    planStatus("Plan vaciado.")
  }
}
let savedRecipeTitleCache={
  raw:undefined,map:{
  }
};
function savedItemTitle(it){
  return Semana.savedRecipeTitle(it)||it.title||"Plato"
}
// v18.8: debajo del nombre, en la tarjeta de Semana: "40 min" si la comida es una idea con receta; si no, solo lo que lleva
// ("Lechuga, Tomate, Arroz, Huevo"), sin las etiquetas del plato ni lo "No elegido". Lo completo queda en la hoja y la receta.
function detalleCortoHueco(it){
  try{
    const idea=IdeasHoja.ideaDeComida(it);
    if(idea&&idea.minutos&&Array.isArray(idea.pasos)&&idea.pasos.length)return ""+Receta.minutos(idea)+" min"
  }catch(e){
  }
  return savedItemLines(it).map(l=>/^Ingredientes:/.test(l)?l:l.replace(/^[^:]{1,40}:\s*/,"")).filter(v=>v&&!/^No elegid/.test(v)).join(", ").replace(/\s*\([^)]*\)/g,"")
}
function savedItemLines(it){
  const lines=Array.isArray(it.lines)?it.lines:[];
  if(lines.length||!it.recipeSourceId||!Array.isArray(it.recipeIngredients)||!it.recipeIngredients.length)return lines;
  return ["Ingredientes: "+it.recipeIngredients.join(", ")]
}
// Nombre de una comida en el plan y en los selectores (desde la v15, con mealName y sin repetir con mealLabels).
function asignarRecetaAlPlan(id,day,slot,confirmar){
  if(!DAYS.some(d=>d[0]===day)||!SLOTS.some(d=>d[0]===slot))throw Error("Seleccioná un día y una comida válidos.");
  const recipe=loadRecipeDetails()[id];
  if(!recipe)throw Error("Seleccioná una receta guardada.");
  const amounts=loadRecipeAmounts(),amount=recipe.amountsTitle&&amounts[recipe.amountsTitle];
  if(!amount||!amount.rows.length)throw Error("Esta receta necesita sus ingredientes para incorporarse al plan y a Compras. Abrila en Comidas, tocá Editar receta y cargalos.");
  if(amount.rows.some(row=>!row.name||!row.name.trim()))throw Error("Revisá los ingredientes de esta receta.");
  const plan=loadPlan(),existing=plan[day]&&plan[day][slot];
  if(confirmar&&existing&&!window.confirm("Ya hay una comida asignada. ¿Reemplazarla por esta receta?"))return false;
  const saved=MisPlatos.loadSaved(),signature="recipe-ref:"+id+":"+slotPool(slot);
  let snapshot=saved.find(x=>x.recipeSourceId===id&&x.type===slotPool(slot));
  if(!snapshot){
    snapshot={
      id:"recipe_plan_"+Date.now()+"_"+Math.random().toString(36).slice(2,8),savedAt:new Date().toISOString(),type:slotPool(slot),title:recipe.title,lines:[],sig:signature,text:recipe.title,cooked:0,state:null,recipeSourceId:id,recipeIngredients:amount.rows.map(row=>row.name.trim())
    };
    saved.unshift(snapshot)
  }else{
    snapshot={
      ...snapshot,title:recipe.title,recipeIngredients:amount.rows.map(row=>row.name.trim())
    };
    saved[saved.findIndex(x=>x.id===snapshot.id)]=snapshot
  }
  if(!MisPlatos.persistSaved(saved))throw Error("No se pudo guardar la receta en los platos del plan.");
  if(setSlot(day,slot,snapshot.id)===false)throw Error(errorDelPlan);
  renderCompras();
  return true
}
// Semana (desde la v15.1): un día a la vez. Chips de lunes a domingo con cuántas comidas tiene cada uno y, debajo,
// las 4 comidas del día elegido. Tocar una comida abre el Selector (si está vacía) o sus opciones (si está llena).
// El plan sigue guardado por día de la semana: las fechas son solo de presentación. Son var (y funciones) porque
// renderPlan puede correr antes de que carguen los archivos siguientes.
var planDiaElegido=null,deshacerPlan=null;
// Nombre que se ve en Semana, Hoy y los selectores (el corto si es una idea sin renombrar). Antes de que cargue IdeasHoja (el arranque
// pinta Hoy y Semana primero), o si algo falla, es el nombre de siempre.
function nombreCortoDeComida(item){
  try{
    return IdeasHoja.nombreCorto(item)
  }catch(e){
    return mealName(item)
  }
}
// Tarjeta de una comida (Semana y "Semanas anteriores y mes"): etiqueta del hueco, nombre, detalle y costo.
function crearHueco(dia,slot,it,porciones){
    const b=ce("button","hueco"+(it?"":" hueco--vacio")),texto=ce("span","hueco__texto");
    b.type="button";
    b.dataset.hueco=dia+"|"+slot;
    texto.append(ce("span","hueco__comida",SLOTS.find(s=>s[0]===slot)[1]));
    if(it){
      // Etapa 27: el ícono va solo en la etiqueta del hueco (🍳 Desayuno, ☕ Merienda…); el nombre de la comida va sin emoji.
      texto.append(ce("span","hueco__plato",nombreCortoDeComida(it)+(it.fav?" ★":"")));
      const pk=dia+"|"+slot,detalle=detalleCortoHueco(it)+(porciones[pk]!==undefined?" · "+String(porciones[pk]).replace(".",",")+" porciones":"");
      // v18.8: con receta, minutos y costo en una sola línea ("40 min · ≈ $3.415").
      const fila=/^\d+ min/.test(detalle)?ce("span","hueco__linea"):texto;
      if(detalle)fila.append(ce("span","hueco__detalle",detalle));
      if(fila!==texto)texto.append(fila);
      // ≈ costo de esta comida para el hogar (con los precios encendidos y cantidades conocidas).
      try{
        const ct=typeof costoDeLaComida==="function"?costoDeLaComida(it,porciones[dia+"|"+slot],dia,slot):null;
        if(ct)fila.append(ce("span","hueco__costo",ct))
      }catch(e){
      }
      // Etapa 48: "Sobra de la cena del lunes".
      let sobra="";
      try{sobra=SemanaAjustes.textoSobra(dia,slot,loadPlan())}catch(e){}
      if(sobra)texto.append(ce("span","hueco__sobra",sobra));
      // Etapa 51: "Nadie come en casa" (la comida no suma a la lista ni a los costos).
      if(typeof Comensales!=="undefined"&&Comensales.nadieEn(dia,slot))texto.append(ce("span","hueco__sobra","Nadie come en casa"));
      b.setAttribute("aria-label",Semana.nombreDelHueco(dia,slot)+": "+mealName(it)+(sobra?". "+sobra:"")+". Cambiar, quitar y más")
    }else{
      // Etapa 48: "Comemos afuera" (con el gasto, si se anotó).
      let afuera=null;
      try{afuera=SemanaAjustes.afuera(dia,slot)}catch(e){}
      if(afuera){
        b.classList.add("hueco--afuera");
        b.classList.remove("hueco--vacio");
        texto.append(ce("span","hueco__plato",SemanaAjustes.textoAfuera(dia,slot)));
        b.setAttribute("aria-label",Semana.nombreDelHueco(dia,slot)+": comemos afuera. Cambiar o quitar")
      }else{
        const nadie=typeof Comensales!=="undefined"&&Comensales.nadieEn(dia,slot),sinPlan=!nadie&&typeof Perfil!=="undefined"&&Perfil.sinPlanificar(dia,slot);
        texto.append(ce("span","hueco__plato"+(nadie?"":" is-empty")+(sinPlan?" is-sinplan":""),nadie?"Nadie come en casa":sinPlan?"Sin planificar":"Sin elegir"));
        if(sinPlan)b.classList.add("hueco--sinplan");
        // Ronda 8 (C-02): una comida que no planificás se puede llenar a mano igual.
        b.setAttribute("aria-label",(sinPlan?"Sin planificar. Elegir ":"Elegir ")+Semana.nombreDelHueco(dia,slot).toLowerCase())
      }
    }
    b.append(texto,ce("span","hueco__accion",it||b.classList.contains("hueco--afuera")?"›":"Elegir"));
    return b
}
// Ronda 8 (U-02): el detalle del resumen de la Semana (lo que antes estaba a la vista): presupuesto, equilibrio, objetivos, precios, la semana armada con Deshacer y su detalle.
function abrirResumenSemana(){
  const caja=ce("div","semana-resumen-hoja"),txt=id=>{const e=document.getElementById(id);return e&&!e.hidden?e.textContent.trim():""};
  for(const t of [txt("planPresupuesto"),txt("planEquilibrio")])if(t)caja.append(ce("p","semana-resumen-hoja__linea",t));
  const obj=document.getElementById("planObjetivos");
  if(obj&&obj.textContent.trim()){
    const p=ce("p","screen__hint",obj.firstChild?obj.firstChild.textContent.replace(/[\s·]+$/,""):"");
    if(p.textContent)caja.append(p)
  }
  const q=document.getElementById("planPreciosEstado");
  if(q&&q.textContent.trim()){
    const p=ce("p","screen__hint",[...q.childNodes].filter(n=>n.nodeType===3||n.tagName==="SPAN").map(n=>n.textContent).join("").trim());
    caja.append(p);
    q.querySelectorAll("button").forEach(b=>{const c=b.cloneNode(true);c.removeAttribute("id");caja.append(c)})
  }
  const dif=txt("planDiferencia");
  if(dif)caja.append(ce("p","screen__hint",dif));
  const armado=deshacerPlan&&deshacerPlan.res&&typeof ArmameSemana!=="undefined";
  if(deshacerPlan){
    const bloque=ce("div","semana-resumen-hoja__armado");
    bloque.append(ce("p",null,(armado?ArmameSemana.avisoDe(deshacerPlan.res):deshacerPlan.texto)+"."));
    const d=ce("button","button button--secondary","Deshacer");d.type="button";d.dataset.planDeshacer="";bloque.append(d);
    if(armado){
      let pasa=false;try{pasa=ArmameSemana.sePasa()}catch(e){}
      if(pasa&&!Semana.viendoProxima()){const aj=ce("button","button button--secondary","Abaratar");aj.type="button";aj.dataset.armameAjustar="";bloque.append(aj)}
      try{const det=ArmameSemana.avisoDetalle(deshacerPlan.res);if(det.length)bloque.append(ce("p","screen__hint",det.join(" ")))}catch(e){}
    }
    caja.append(bloque)
  }
  if(!caja.childNodes.length)caja.append(ce("p","screen__hint","Todavía no hay nada para resumir."));
  hoja.abrir({titulo:"Resumen de la semana",contenido:[caja],botones:[["Listo","button--primary",()=>hoja.cerrar()]],foco:false})
}
document.addEventListener("click",e=>{
  const r=e.target.closest&&e.target.closest("[data-plan-resumen]");
  if(r&&!e.target.closest("button"))abrirResumenSemana()
});
document.addEventListener("keydown",e=>{
  if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("[data-plan-resumen]")){e.preventDefault();abrirResumenSemana()}
});
// Ronda 7 (S-03): el detalle de un día (las 4 comidas, cada una con su hoja de siempre) se abre al tocar su fila.
function abrirDiaSemana(dia){
  const prox=Semana.viendoProxima(),plan=loadPlan(),byId=new Map(MisPlatos.loadSaved().map(p=>[p.id,p])),porciones=Semana.loadPlanPortions(),lunes=prox?Semana.lunesSiguiente():Semana.semanaActual(),i=DAYS.findIndex(d=>d[0]===dia),f=new Date(lunes+"T12:00:00");
  f.setDate(f.getDate()+i);
  const caja=ce("div","semana-huecos semana-huecos--hoja");
  // Ronda 8 (U-03): cada comida del día trae sus acciones a un toque: Cambiar, Lo comí (hoy) y Ver receta.
  const esHoyDia=!prox&&dia===todayPlanDay();
  caja.append(...["desayuno","almuerzo","merienda","cena"].map(slot=>{
    const id=plan[dia]&&plan[dia][slot],it=id?byId.get(id):null,hueco=crearHueco(dia,slot,it,porciones);
    if(!it)return hueco;
    const grupo=ce("div","hueco-dia");
    const acc=ce("div","hueco-dia__acciones"),pk=dia+"|"+slot;
    const mk=(texto,clave,valor)=>{const b=ce("button","button button--secondary",texto);b.type="button";b.dataset[clave]=valor;b.setAttribute("aria-label",texto+": "+Semana.nombreDelHueco(dia,slot).toLowerCase());return b};
    acc.append(mk("Cambiar","huecoCambiar",pk));
    if(esHoyDia)acc.append(mk("Lo comí","planEaten",pk));
    acc.append(mk("Ver receta","huecoReceta",it.id));
    grupo.append(hueco,acc);
    return grupo
  }));
  hoja.abrir({titulo:Semana.planDayName(dia)+" "+f.getDate()+(!prox&&dia===todayPlanDay()?" · hoy":""),contenido:[caja],botones:[],foco:false})
}
// La semana del plan es la de su último cambio (el historial guarda la hora en UTC; se pasa a la fecha local).
function renderPlan(){
  const cont=document.getElementById("planList");
  if(!cont)return;
  // v19.2: con una copia fechada abierta, el cambio se ve en esa pantalla; la Semana se repinta al volver.
  if(semanaFechada){
    deshacerPlan=null;
    if(typeof renderDatedWeek==="function")renderDatedWeek();
    return
  }
  const prox=Semana.viendoProxima(),plan=loadPlan(),byId=new Map(MisPlatos.loadSaved().map(p=>[p.id,p])),dia=Semana.diaPlanElegido(),lunes=prox?Semana.lunesSiguiente():Semana.semanaActual(),hoy=prox?null:todayPlanDay(),porciones=Semana.loadPlanPortions();
  // Ronda 7 (S-01): la etiqueta del rango, el título "Tu semana" y los botones redondos ‹ ›.
  document.getElementById("planSemanaRango").textContent=(prox?"Semana que viene · ":"")+Semana.rangoDeSemana(lunes);
  document.getElementById("planSemanaTitulo").textContent="Tu semana";
  Semana.pintarNavSemana(prox);
  let total=0;
  // Ronda 7 (S-03): los 7 días a la vista en filas (el día en círculo, almuerzo en negrita, cena debajo y los puntos de los grupos).
  const chips=DAYS.map(([key,label],i)=>{
    const n=SLOTS.filter(([s])=>plan[key]&&plan[key][s]&&byId.has(plan[key][s])).length,f=new Date(lunes+"T12:00:00"),b=ce("button","semana-dia-chip semana-fila"+(key===hoy?" es-hoy":""));
    total+=n;
    f.setDate(f.getDate()+i);
    b.type="button";
    b.dataset.planDia=key;
    b.setAttribute("aria-pressed",String(key===dia));
    b.dataset.comidas=String(n);
    const circulo=ce("span","semana-fila__dia");
    circulo.append(ce("span","semana-dia-chip__letra",label.charAt(0)),ce("span","semana-dia-chip__num",String(f.getDate())));
    const textos=ce("span","semana-fila__comidas"),grupos=new Set(),resumen=[];
    // Ronda 8 (U-01): cada comida planificada lleva su nombre (Desayuno, Almuerzo, Merienda, Cena) en una línea chica antes del plato. El almuerzo y la cena se ven siempre.
    for(const slot of ["desayuno","almuerzo","merienda","cena"]){
      const id=plan[key]&&plan[key][slot],it=id?byId.get(id):null;
      if(!it&&slot!=="almuerzo"&&slot!=="cena")continue;
      let txt="",clase="semana-fila__"+slot;
      if(it)txt=nombreCortoDeComida(it);
      else{
        let afuera="";
        try{afuera=SemanaAjustes.textoAfuera(key,slot)}catch(e){}
        if(afuera){txt=afuera;clase+=" is-afuera"}
        else{txt=(typeof Comensales!=="undefined"&&Comensales.nadieEn(key,slot))?"Nadie come en casa":(typeof Perfil!=="undefined"&&Perfil.sinPlanificar(key,slot))?"Sin planificar":"Sin elegir";clase+=" is-vacio"+(txt==="Sin planificar"?" is-sinplan":"")}
      }
      const l=ce("span",clase,txt),momento=ce("span","semana-fila__momento",Semana.planSlotName(slot));
      textos.append(momento,l);
      if(it){
        let sobra="";
        try{sobra=SemanaAjustes.textoSobra(key,slot,plan)}catch(e){}
        if(sobra)textos.append(ce("span","semana-fila__sobra",sobra))
      }
      resumen.push(Semana.planSlotName(slot)+": "+txt)
    }
    for(const slot of SLOTS.map(x=>x[0])){
      const id=plan[key]&&plan[key][slot],it=id?byId.get(id):null;
      if(it)try{const w=Platito.pesos(it);for(const [g] of Platito.GRUPOS)if(w[g]>0)grupos.add(g)}catch(e){}
    }
    // Ronda 8 (U-01): los puntos de colores se reemplazan por el platito chico del día, con su texto para lectores de pantalla.
    const puntos=ce("span","semana-fila__puntos"),pesosDia={verdura:0,proteina:0,almidon:0,fruta:0};
    for(const slot of SLOTS.map(x=>x[0])){
      const id=plan[key]&&plan[key][slot],it=id?byId.get(id):null;
      if(it)try{const w=Platito.pesos(it);for(const g in pesosDia)pesosDia[g]+=w[g]||0}catch(e){}
    }
    const sumaDia=Object.values(pesosDia).reduce((t,x)=>t+x,0);
    if(sumaDia>0){for(const g in pesosDia)pesosDia[g]/=sumaDia;try{const t=document.createElement("template");t.innerHTML=Platito.svg(null,32,pesosDia);puntos.append(t.content.firstChild)}catch(e){}}
    b.setAttribute("aria-label",label+" "+f.getDate()+(key===hoy?" (hoy)":"")+". "+resumen.join(". ")+". Tocá para ver el día: "+n+" de 4 comidas");
    b.append(circulo,textos,puntos);
    // Un hueco marcado "Afuera" también cuenta como resuelto para el día completo (la cuenta "N de 4" sigue siendo de comidas).
    // (El módulo SemanaAjustes se carga después de este archivo: si todavía no está, no hay marcas.)
    let afuera=0;
    try{afuera=SLOTS.filter(([sl])=>!(plan[key]&&plan[key][sl])&&SemanaAjustes.afuera(key,sl)).length}catch(e){}
    total+=afuera;
    // Ronda 8 (C-02): el día está completo cuando está todo lo que se planifica (lo que no se planifica no hace falta).
    const restantes=SLOTS.filter(([sl])=>!(plan[key]&&plan[key][sl]&&byId.has(plan[key][sl]))&&!(typeof SemanaAjustes!=="undefined"&&SemanaAjustes.afuera(key,sl))&&(typeof Perfil==="undefined"||Perfil.planifica(key,sl))).length;
    if(n+afuera>0&&restantes===0)b.classList.add("es-completo");
    return b
  });
  document.getElementById("planDias").replaceChildren(...chips);
  const i=DAYS.findIndex(d=>d[0]===dia),f=new Date(lunes+"T12:00:00");
  f.setDate(f.getDate()+i);
  document.getElementById("planDiaTitulo").textContent=Semana.planDayName(dia)+" "+f.getDate()+(dia===hoy?" · hoy":"");
  if(typeof pintarCostoDia==="function")pintarCostoDia();
  cont.replaceChildren(...["desayuno","almuerzo","merienda","cena"].map(slot=>{
    const id=plan[dia]&&plan[dia][slot];
    return crearHueco(dia,slot,id?byId.get(id):null,porciones)
  }));
  const hint=document.getElementById("planHint");
  const pendiente=!prox&&Semana.semanaNuevaPendiente(plan),vacia=!pendiente&&total===0;
  // planHint (oculto) sigue diciendo "N de 28 comidas en la semana." (lo leen las pruebas y los lectores de pantalla); la frase visible es la del estado vacío.
  if(hint){hint.textContent=total?total+" de 28 comidas en la semana.":(prox?"Todavía no elegiste nada para la semana que viene.":"Todavía no elegiste nada para esta semana.");hint.hidden=true}
  const frase=document.getElementById("planVaciaFrase");
  if(frase)frase.textContent=prox?"Todavía no elegiste nada para la semana que viene.":"Todavía no elegiste nada para esta semana.";
  const planes=document.querySelector("#plan [data-planes-guardados]");
  if(planes)planes.hidden=!Object.keys(Semana.loadVars()).length;
  // Ronda 7 (S-06 y O-02): con la semana vacía, una frase y una sola acción principal; con la semana nueva sin armar, "¿Repetís el plan o empezás de cero?".
  // En los demás casos, las 7 filas, los objetivos y abajo "Armame la semana" (secundario) y "Ver la lista" (principal).
  const hay=id=>{const e=document.getElementById(id);return e};
  if(hay("planVacia"))hay("planVacia").hidden=!vacia;
  if(hay("planDias"))hay("planDias").hidden=vacia||pendiente;
  if(hay("planPie"))hay("planPie").hidden=vacia||pendiente;
  const obj=document.getElementById("planObjetivos");
  if(obj){
    let t="";
    try{
      t=resumenObjetivosSemana(plan,MisPlatos.loadSaved(),loadHabitGoals())
    }catch(e){
      // init() puede pintar antes de que 24 defina sus constantes: se repinta al terminar la carga.
    }
    // Ronda 8 (B-05): "2 clásicos de casa" cuando la semana tiene clásicos.
    try{const cl=Receta.textoClasicos(Receta.caserosEnLaSemana(plan));if(cl)t=t?t+" · "+cl:cl}catch(e){}
    obj.textContent=t;
    // Ronda 8 (U-02): el resumen de arriba son dos líneas (el presupuesto y el equilibrio); el detalle está en una hoja que se abre tocando cualquiera.
    try{
      const eq=document.getElementById("planEquilibrio"),te=equilibrioSemana(plan,MisPlatos.loadSaved(),loadHabitGoals());
      if(eq){eq.textContent=te;eq.hidden=!te||vacia||pendiente}
    }catch(e){}
    // Ronda 7 (S-02): "Completar N precios" (y los otros enlaces de la línea de precios) quedan en la línea de los objetivos, como enlaces.
    const q=document.getElementById("planPreciosEstado"),enlaces=q?[...q.querySelectorAll("button")]:[];
    enlaces.forEach((c,k)=>{
      const b=c.cloneNode(true);
      b.className="button button--text semana-objetivos__enlace";
      if(t||k)obj.append(document.createTextNode(" · "));
      obj.append(b)
    });
    obj.hidden=(!t&&!enlaces.length)||vacia||pendiente
  }
  const barra=document.getElementById("planPresupuesto");
  if(barra&&(vacia||pendiente))barra.hidden=true;
  const nueva=document.getElementById("planSemanaNueva");
  if(nueva){
    nueva.hidden=!pendiente;
    if(pendiente)document.getElementById("planSemanaNuevaTexto").textContent="Tu plan es de la semana del "+typedAppDateLabel(Semana.semanaDelPlan()).slice(0,5)+"."
  }
  const aviso=document.getElementById("planAviso");
  if(aviso){
    aviso.replaceChildren();
    if(deshacerPlan){
      const b=ce("button","filter-chip","Deshacer");
      b.type="button";
      b.dataset.planDeshacer="";
      const armado=deshacerPlan.res&&typeof ArmameSemana!=="undefined";
      aviso.append(document.createTextNode((armado?ArmameSemana.avisoDe(deshacerPlan.res):deshacerPlan.texto)+". "),b);
      // v18.8: "Abaratar" en el aviso cuando la línea de precios ya tiene otros enlaces (si no, va en esa línea).
      if(armado&&!prox&&!document.querySelector("#planPreciosEstado [data-armame-ajustar]")){
        let pasa=false;
        try{pasa=ArmameSemana.sePasa()}catch(e){}
        if(pasa){
          const aj=ce("button","filter-chip","Abaratar");
          aj.type="button";
          aj.dataset.armameAjustar="";
          aj.setAttribute("aria-label","Abaratar la semana para entrar en tu presupuesto");
          aj.title="Cambia comidas por otras más baratas hasta entrar en tu presupuesto";
          aviso.append(aj)
        }
      }
      // Etapa 27: la línea es lo que importa; el resto (estimados, cociná doble, despensa, objetivos) va en "Ver detalle", cerrado.
      let detalle=[];
      if(armado)try{detalle=ArmameSemana.avisoDetalle(deshacerPlan.res)}catch(e){}
      if(detalle.length){
        const d=ce("details","semana-aviso__detalle"),s=ce("summary",null,"Ver detalle");
        d.append(s,ce("p",null,detalle.join(" ")));
        aviso.append(d)
      }
      // Un solo mensaje a la vez: con el aviso de la semana armada, el mensaje temporal se vacía.
      if(armado){
        const st=document.getElementById("planStatus");
        if(st)st.textContent=""
      }
    }
    // Ronda 8 (U-02): el aviso de la semana armada se ve 10 segundos; "Deshacer" y el detalle quedan en la hoja del resumen.
    // Los demás Deshacer (vaciar, repetir la semana, Cambiar, ajustes) no se esconden solos: sin precios ni metas no hay hoja del resumen donde buscarlos.
    clearTimeout(window.__avisoSemanaTimer);
    if(deshacerPlan&&deshacerPlan.res&&typeof ArmameSemana!=="undefined"){
      if(!deshacerPlan.cuando)deshacerPlan.cuando=performance.now();
      const resta=10000-(performance.now()-deshacerPlan.cuando);
      aviso.hidden=resta<=0;
      if(resta>0)window.__avisoSemanaTimer=setTimeout(()=>{try{renderPlan()}catch(e){}},resta+60)
    }else aviso.hidden=!deshacerPlan
  }
  if(typeof refrescarHojaHueco==="function")refrescarHojaHueco();
  // Hoy muestra el mismo plan: se repinta con cada cambio.
  if(typeof renderToday==="function")renderToday()
}
// Deshacer: vuelve el plan y las porciones de antes del último cambio hecho desde la Semana.
// Copia fechada de una semana. Si esa fecha ya tiene otra copia, no se pisa: el plan va también a una variación
// "Semana del 19/10" (o se reutiliza la que ya tiene el mismo contenido). Si algo no se puede guardar, tira un error.
// Primera escritura de una semana nueva (plan o porciones): si la semana anterior tenía comidas y no tiene copia,
// se guarda antes. Devuelve false si no se pudo: entonces no se escribe el cambio (se puede volver a intentar).
// Semana nueva: seguir con el mismo plan (queda registrado y el aviso no vuelve).
// Semana nueva: empezar de cero. Antes guarda la copia (o la variación); si no se puede, el plan no cambia.
// Deshacer devuelve el plan y las porciones; la copia y la variación quedan guardadas.
// Copiar un día a otros días (una sola escritura, con historial y Deshacer).
const PLAN_PORTIONS_KEY="miPlatoFacil_planPortions_v1",PLAN_HISTORY_KEY="miPlatoFacil_planHistory_v1";
// Desde la v15 devuelve alimentos que se compran (comprables, en 35-comida-real.js): nunca formas ni opciones dobles.
// v17.6: "Semana que viene ›" y "‹ Esta semana".
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-semana-vista]");
  if(b)Semana.verSemana(Number(b.dataset.semanaVista))
});
