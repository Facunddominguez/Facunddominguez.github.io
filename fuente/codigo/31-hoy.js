// Mi Plato Fácil · Hoy: las comidas de hoy según el plan de la semana (desde la v15.2, con el Selector de comida).
// Parte 32: los archivos se unen en orden según su número, que define el orden de arranque.
// "Lo comí" usa el mismo registro que el plan (se ve en Más → Registro): no cambia el plan ni las compras.
// renderToday corre durante el arranque (la pestaña recordada la pinta antes de que carguen 36 a 38): por eso todo
// lo que lee son funciones o var; la hoja, el Selector y las sugerencias se usan recién al tocar.
// El tipo de día lo dice el chip de entrenamiento: la línea de ayuda queda vacía.
// Último "Lo comí" registrado desde Hoy, para poder deshacerlo.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como Hoy.nombre().
var Hoy={
todayHint(){
  return ""
},
cambiarEntrenamientoDeHoy(valor){
  const key=Rutina.localTrainingDate(new Date()),antes=localStorage.getItem(TRAINING_EXCEPTIONS_KEY);
  let o={};
  if(antes!==null){
    try{
      o=JSON.parse(antes)
    }catch(e){
      o=null
    }
    if(!o||typeof o!=="object"||Array.isArray(o))throw Error("No se pudieron leer tus días de entrenamiento. Revisalos en Más → Días de entrenamiento.")
  }
  const semana=Rutina.loadTrainingWeek(),rutina=semana?semana.days.includes(new Date().getDay()):null;
  if(rutina===valor)delete o[key];else o[key]=valor;
  const texto=JSON.stringify(o);
  try{
    if(antes===null&&!Object.keys(o).length)localStorage.removeItem(TRAINING_EXCEPTIONS_KEY);else localStorage.setItem(TRAINING_EXCEPTIONS_KEY,texto)
  }catch(e){
    try{
      if(antes===null)localStorage.removeItem(TRAINING_EXCEPTIONS_KEY);else localStorage.setItem(TRAINING_EXCEPTIONS_KEY,antes)
    }catch(e2){
    }
    throw Error("No se pudo guardar. Hoy sigue igual.")
  }
  return {
    key,antes,despues:localStorage.getItem(TRAINING_EXCEPTIONS_KEY)
  }
},
deshacerEntrenamientoDeHoy(u){
  if(localStorage.getItem(TRAINING_EXCEPTIONS_KEY)!==u.despues)throw Error("No se puede deshacer: tus días de entrenamiento cambiaron después.");
  try{
    if(u.antes===null)localStorage.removeItem(TRAINING_EXCEPTIONS_KEY);else localStorage.setItem(TRAINING_EXCEPTIONS_KEY,u.antes)
  }catch(e){
    throw Error("No se pudo deshacer.")
  }
},
avisoHoy(texto,undoAttr){
  const st=document.getElementById("todayStatus");
  if(!st)return;
  st.replaceChildren(document.createTextNode(texto));
  if(undoAttr){
    const u=ce("button","filter-chip","Deshacer");
    u.type="button";
    u.dataset[undoAttr]="";
    st.append(" ",u)
  }
},
aplicarEntrenoHoy(valor){
  try{
    hoyEntrenoUndo=Hoy.cambiarEntrenamientoDeHoy(valor);
    renderToday();
    Hoy.avisoHoy(valor?"Hoy entrenás.":"Hoy descansás.","hoyEntrenoDeshacer");
    try{
      Rutina.renderTrainingExceptions()
    }catch(e){
    }
  }catch(err){
    Hoy.avisoHoy(err.message)
  }
},
// Ronda 7 (H-01): la fecha como etiqueta ("lunes 26 de octubre"; el estilo la pone en mayúsculas) y el título según la rutina.
fechaCorta(){
  return new Date().toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"}).replace(",","")
},
tituloDelDia(){
  let t=null;
  try{t=Rutina.trainingDayForDate(new Date())}catch(e){}
  return t===true?"Hoy entrenás.":t===false?"Día de descanso.":"¿Entrenás hoy?"
},
// Ronda 7 (H-02): la comida de "Ahora" según la hora: desayuno hasta las 10:30, almuerzo hasta las 15, merienda hasta las 19 y después la cena.
// Ronda 8 (C-02): "Sin planificar" donde la comida o el día no se planifican; "Sin elegir" en el resto.
textoVacio(day,slot){
  return typeof Perfil!=="undefined"&&Perfil.sinPlanificar(day,slot)?"Sin planificar":"Sin elegir"
},
slotPorHora(fecha){
  const m=fecha.getHours()*60+fecha.getMinutes();
  return m<630?"desayuno":m<900?"almuerzo":m<1140?"merienda":"cena"
},
// Si esa comida ya se comió (o nadie la come en casa), pasa a la siguiente; si no queda ninguna, la de la hora.
slotAhora(day,plan,byId,fecha){
  const orden=["desayuno","almuerzo","merienda","cena"],ini=orden.indexOf(Hoy.slotPorHora(fecha));
  const pendiente=s=>{
    const it=plan[day]&&plan[day][s]?byId.get(plan[day][s]):null;
    if(!it)return !(typeof Perfil!=="undefined"&&Perfil.sinPlanificar(day,s));
    return !eatenToday(it,s)&&!(typeof Comensales!=="undefined"&&Comensales.nadieEn(day,s))
  };
  for(let k=0;k<orden.length;k++){
    const s=orden[(ini+k)%4];
    if(pendiente(s))return s
  }
  return orden[ini]
},
tienePasos(it){
  try{
    const idea=IdeasHoja.ideaDeComida(it);
    if(idea&&Array.isArray(idea.pasos)&&idea.pasos.length)return true;
    const rid=recetaDeComida(it),r=rid&&loadRecipeDetails()[rid];
    return !!(r&&Array.isArray(r.steps)&&r.steps.some(x=>String(x).trim()))
  }catch(e){
    return false
  }
},
// "Cocinar" desde Hoy: abre la ficha de la comida de ese hueco y, encima, el modo cocina; al salir vuelve a Hoy.
cocinar(day,slot){
  const id=(loadPlan()[day]||{})[slot],it=id?MisPlatos.loadSaved().find(p=>p.id===id):null;
  if(!it)return;
  Comidas.abrirComida("plato",it.id,{dia:day,slot});
  ModoCocina.abrir();
  if(ModoCocina.abierto())ModoCocina.alCerrar=()=>openTab("hoy")
},
// Ronda 7 (H-06): los seis botones de antes, en una hoja a un toque.
abrirOtraIdea(){
  const caja=ce("div","hueco-hoja__acciones");
  for(const [texto,attrs,id] of [["Ver tu registro de hoy",{openRegistro:""},"todayRegistro"],["Mañana",{hoyManana:""},"todayMananaBoton"],["Desayuno o merienda",{start:"desayuno"}],["Almuerzo o cena",{start:"plato"}],["Sugerime algo",{sugerime:""}],["Con lo que tengo",{conLoQueTengo:""}]]){
    const b=ce("button","button button--soft",texto);
    b.type="button";
    if(id)b.id=id;
    Object.assign(b.dataset,attrs);
    b.addEventListener("click",()=>hoja.cerrar());
    caja.append(b)
  }
  hoja.abrir({titulo:"¿Otra idea para hoy?",contenido:[caja],botones:[],foco:false})
},
abrirEntrenoHoy(){
  const caja=ce("div","hueco-hoja__acciones"),si=ce("button","button button--primary","Sí, entreno"),no=ce("button","button button--soft","No, descanso"),rutina=ce("button","button button--soft","Configurar mi rutina");
  for(const b of [si,no,rutina])b.type="button";
  si.dataset.hoyEntrenoValor="si";
  no.dataset.hoyEntrenoValor="no";
  rutina.dataset.openTraining="";
  caja.append(si,no,rutina);
  hoja.abrir({
    titulo:"¿Entrenás hoy?",contenido:[ce("p","screen__hint","Así las ideas y el armado de hoy saben qué tipo de día es."),caja],botones:[],foco:false
  })
}
};
var todayUndoId=null;
// Último cambio del tipo de día hecho con el chip, para poder deshacerlo.
var hoyEntrenoUndo=null;
// El último Deshacer del plan que se mostró en Hoy.
var hoyAvisoPlan=null;
var HOY_COMIDAS=["desayuno","almuerzo","merienda","cena"];
function diaSiguienteDelPlan(dia){
  const i=DAYS.findIndex(d=>d[0]===dia);
  return DAYS[(i+1)%7][0]
}
// Primera vez: sin comidas guardadas y sin nada para hoy, una línea con el método del plato y el primer paso.
function esPrimeraVez(plan,day){
  return !MisPlatos.loadSaved().length&&!HOY_COMIDAS.some(s=>plan[day]&&plan[day][s])
}
function filaHoyAntes(day,slot,plan,byId,esHoy,primera,principal){
  const label=SLOTS.find(s=>s[0]===slot)[1],name=Semana.planSlotName(slot),id=plan[day]&&plan[day][slot],it=id?byId.get(id):null,row=ce("div","today-row"+(it?"":" today-row--vacia"));
  row.dataset.todaySlot=slot;
  // Etapa 48: un hueco marcado "Afuera" se lee "Afuera" (con el gasto, si se anotó).
  let textoAfuera="";
  if(!it)try{textoAfuera=SemanaAjustes.textoAfuera(day,slot)}catch(e){}
  // Etapa 51: donde nadie come en casa (miPlatoFacil_comensales_v1) se lee "Nadie come en casa".
  const nadie=typeof Comensales!=="undefined"&&Comensales.nadieEn(day,slot);
  const plato=ce("span","today-row__plate"+(it||textoAfuera||nadie?"":" is-empty"),it?nombreCortoDeComida(it)+(nadie?" · Nadie come en casa":""):(textoAfuera||(nadie?"Nadie come en casa":Hoy.textoVacio(day,slot))));
  // El botón de acción va primero (es el principal de la fila); el nombre, al lado, abre las opciones del hueco.
  let action=null;
  if(!it){
    action=ce("button","button "+((primera&&slot==="almuerzo")||principal===slot?"button--primary":"button--soft"),"Elegir");
    action.type="button";
    if(esHoy)action.dataset.todayChoose=slot;else action.dataset.huecoHoy=day+"|"+slot;
    action.setAttribute("aria-label","Elegir "+Semana.nombreDelHueco(day,slot).toLowerCase())
  }else if(esHoy&&nadie){
    // Etapa 51: donde nadie come en casa no hay nada para anotar.
    action=null
  }else if(esHoy&&eatenToday(it,slot))action=ce("span","today-row__done","✓ Lo comí");
  else if(esHoy){
    action=ce("button","button "+(principal===slot?"button--primary":"button--soft"),"Lo comí");
    action.type="button";
    action.dataset.planEaten=day+"|"+slot;
    // Marca de Hoy: el manejador del plan repinta Hoy antes que el de acá, y el botón ya no está en #todayPanel.
    action.dataset.todayEaten="";
    action.setAttribute("aria-label","Lo comí: "+mealName(it)+" ("+name+")")
  }
  if(action)row.append(action);
  if(it){
    const b=ce("button","today-row__nombre");
    b.type="button";
    b.dataset.huecoHoy=day+"|"+slot;
    b.setAttribute("aria-label",Semana.nombreDelHueco(day,slot)+": "+mealName(it)+". Cambiar, quitar y más");
    b.append(ce("span","today-row__slot",label),plato);
    row.append(b)
  }else row.append(ce("span","today-row__slot",label),plato);
  return row
}
// Fila del resto del día (Ronda 7, H-03): un círculo (lleno y con el nombre tachado si se comió) y el nombre; tocar la fila abre la hoja de siempre.
// En los huecos vacíos va "Elegir" al lado. La fila de Mañana (hoja) sigue siendo la de antes.
function filaHoy(day,slot,plan,byId,esHoy,primera,principal){
  if(!esHoy)return filaHoyAntes(day,slot,plan,byId,esHoy,primera,principal);
  const label=SLOTS.find(s=>s[0]===slot)[1],id=plan[day]&&plan[day][slot],it=id?byId.get(id):null,row=ce("div","today-row today-row--resto"+(it?"":" today-row--vacia"));
  row.dataset.todaySlot=slot;
  let textoAfuera="";
  if(!it)try{textoAfuera=SemanaAjustes.textoAfuera(day,slot)}catch(e){}
  const nadie=typeof Comensales!=="undefined"&&Comensales.nadieEn(day,slot),comido=!!it&&!nadie&&eatenToday(it,slot);
  const circulo=ce("span","today-row__circulo"+(comido?" is-hecho":""));
  circulo.setAttribute("aria-hidden","true");
  if(comido)circulo.innerHTML=Iconos.svg("check","ico--sm");
  const plato=ce("span","today-row__plate"+(it||textoAfuera||nadie?"":" is-empty")+(comido?" is-tachado":""),it?nombreCortoDeComida(it)+(nadie?" · Nadie come en casa":""):(textoAfuera||(nadie?"Nadie come en casa":Hoy.textoVacio(day,slot))));
  const texto=ce("span","today-row__texto");
  texto.append(ce("span","today-row__slot",label),plato);
  if(it){
    const b=ce("button","today-row__nombre");
    b.type="button";
    b.dataset.huecoHoy=day+"|"+slot;
    b.setAttribute("aria-label",Semana.nombreDelHueco(day,slot)+": "+mealName(it)+(comido?" (ya lo comiste)":"")+". Cambiar, quitar y más");
    b.append(circulo,texto);
    row.append(b)
  }else{
    const b=ce("button","today-row__nombre");
    b.type="button";
    b.dataset.todayChoose=slot;
    b.setAttribute("aria-label","Elegir "+Semana.nombreDelHueco(day,slot).toLowerCase());
    b.append(circulo,texto,ce("span","today-row__elegir","Elegir"));
    row.append(b)
  }
  return row
}
// La tarjeta "Ahora" (Ronda 7, H-02): la próxima comida según la hora, con su nombre en serif, los minutos, las porciones, el costo,
// el platito, los chips de grupos, Cocinar (principal, si tiene pasos) y Lo comí.
function tarjetaAhora(day,slot,plan,byId,principalSiempre){
  const label=SLOTS.find(s=>s[0]===slot)[1],id=plan[day]&&plan[day][slot],it=id?byId.get(id):null;
  const card=ce("article","today-row today-row--ahora"+(it?"":" today-row--vacia"));
  card.dataset.todaySlot=slot;
  card.append(ce("p","etiqueta ahora__etiqueta","Ahora · "+label));
  const nadie=typeof Comensales!=="undefined"&&Comensales.nadieEn(day,slot);
  let textoAfuera="";
  if(!it)try{textoAfuera=SemanaAjustes.textoAfuera(day,slot)}catch(e){}
  if(!it){
    card.append(ce("p","nombre-comida ahora__nombre"+(textoAfuera||nadie?"":" is-empty"),textoAfuera||(nadie?"Nadie come en casa":Hoy.textoVacio(day,slot))));
    const ac=ce("div","ahora__acciones");
    if(!nadie){
      const el=ce("button","button button--primary","Elegir");
      el.type="button";
      el.dataset.todayChoose=slot;
      el.setAttribute("aria-label","Elegir "+Semana.nombreDelHueco(day,slot).toLowerCase());
      ac.append(el)
    }
    card.append(ac);
    return card
  }
  const comido=eatenToday(it,slot),cuerpo=ce("div","ahora__cuerpo"),txt=ce("div","ahora__texto");
  const nombre=ce("button","today-row__nombre ahora__nombre nombre-comida");
  nombre.type="button";
  nombre.dataset.huecoHoy=day+"|"+slot;
  nombre.setAttribute("aria-label",Semana.nombreDelHueco(day,slot)+": "+mealName(it)+". Cambiar, quitar y más");
  nombre.textContent=nombreCortoDeComida(it)+(nadie?" · Nadie come en casa":"");
  const meta=[];
  try{const d=detalleCortoHueco(it);if(/^\d+ min/.test(d))meta.push(d)}catch(e){}
  try{const n=porcionesEn(day,slot);if(n>0)meta.push("para "+String(n).replace(".",","))}catch(e){}
  try{const ct=costoDeLaComida(it,undefined,day,slot);if(ct)meta.push("≈ "+ct.replace(/^≈\s*/,""))}catch(e){}
  txt.append(nombre);
  if(meta.length)txt.append(ce("p","ahora__meta",meta.join(" · ")));
  cuerpo.append(txt,Platito.el(it,64));
  card.append(cuerpo);
  const chips=Platito.chips(it);
  if(chips.childNodes.length){const c=ce("div","ahora__chips");c.append(chips);card.append(c)}
  const ac=ce("div","ahora__acciones");
  if(comido){
    ac.append(ce("span","today-row__done","Lo comí"))
  }else if(!nadie){
    const pasos=Hoy.tienePasos(it);
    if(pasos){
      const co=ce("button","button button--primary","Cocinar");
      co.type="button";
      co.dataset.hoyCocinar=day+"|"+slot;
      co.setAttribute("aria-label","Cocinar: "+mealName(it));
      ac.append(co)
    }
    const lc=ce("button","button "+(pasos?"button--secondary":"button--primary"),"Lo comí");
    lc.type="button";
    lc.dataset.planEaten=day+"|"+slot;
    lc.dataset.todayEaten="";
    lc.setAttribute("aria-label","Lo comí: "+mealName(it)+" ("+Semana.planSlotName(slot)+")");
    ac.append(lc)
  }
  card.append(ac);
  return card
}
// Sin comidas en el plan de hoy (Ronda 7, H-07): la tarjeta "Ahora" ofrece armar la semana o una sugerencia.
function tarjetaSinPlan(){
  const card=ce("article","today-row--ahora today-row--sinplan");
  card.append(ce("p","etiqueta ahora__etiqueta","Ahora"),ce("p","nombre-comida ahora__nombre","Todavía no hay comidas para hoy"),ce("p","ahora__meta","Armá la semana o pedí una idea y listo."));
  const ac=ce("div","ahora__acciones"),a=ce("button","button button--primary","Armame la semana"),b=ce("button","button button--secondary","Sugerime algo");
  a.type="button";a.dataset.hoyArmame="";
  b.type="button";b.dataset.sugerime="";
  ac.append(a,b);
  card.append(ac);
  return card
}
function renderEntrenoHoy(){
  const box=document.getElementById("todayEntreno");
  if(!box)return;
  let t=null;
  try{
    t=Rutina.trainingDayForDate(new Date())
  }catch(e){
  }
  const b=ce("button","button button--text today__chip");
  b.type="button";
  b.dataset.hoyEntreno=t===null?"elegir":"cambiar";
  b.append(ce("span","today__chip-accion",t===null?"Elegir":"Cambiar"));
  b.setAttribute("aria-label",t===null?"¿Entrenás hoy? Elegir":(t?"Hoy entrenás":"Hoy descansás")+". Cambiar solo por hoy");
  box.replaceChildren(b)
}
// Etapa 31: "Hoy ≈ $9.020 · Plato completo: verduras, almidón, proteína y fruta" o "Hoy ≈ $6.300 · Te falta: fruta". Sin comidas planificadas para
// hoy, no hay línea; con los precios apagados, no se muestra el costo.
var HOY_GRUPOS=[["verduras","verduras"],["almidones","almidón"],["proteinas","proteína"],["fruta","fruta"]];
function textoCostoHoy(day,plan,byId){
  const items=["desayuno","merienda","almuerzo","cena"].map(s=>plan[day]&&plan[day][s]?byId.get(plan[day][s]):null).filter(Boolean);
  if(!items.length)return "";
  const partes=[];
  try{
    if(preciosActivos()&&preciosDataset()){
      const c=costoDelDiaPlan(day);
      if(c>0)partes.push("Hoy "+formatoPesos(c))
    }
  }catch(e){
  }
  try{
    const tiene=new Set();
    for(const it of items){
      for(const g of plateGroups(it))tiene.add(g);
      // Las legumbres cuentan: las de "legCarb" como almidón y las de "legProt" como proteína.
      const st=it.state;
      if(st&&Array.isArray(st.legCarb)&&st.legCarb.length)tiene.add("almidones");
      if(st&&Array.isArray(st.legProt)&&st.legProt.length)tiene.add("proteinas")
    }
    const faltan=HOY_GRUPOS.filter(([k])=>!tiene.has(k)).map(x=>x[1]);
    partes.push(faltan.length?"Te falta: "+(faltan.length>1?faltan.slice(0,-1).join(", ")+" y "+faltan.at(-1):faltan[0]):"Plato completo: verduras, almidón, proteína y fruta")
  }catch(e){
  }
  return partes.join(" · ")
}
function renderToday(){
  const box=document.getElementById("todayRows");
  if(!box)return;
  const day=todayPlanDay(),plan=loadPlan(),byId=new Map(MisPlatos.loadSaved().map(p=>[p.id,p])),primera=esPrimeraVez(plan,day);
  renderEntrenoHoy();
  // El título de Hoy dice el tipo de día ("Hoy entrenás." o "Día de descanso."): se actualiza si se cambió solo por hoy.
  {const ti=document.querySelector("#home .screen__title");if(ti&&activeTab==="hoy")ti.textContent=Hoy.tituloDelDia()}
  try{RespaldoAviso.pintar()}catch(e){}
  const tc=document.getElementById("todayCosto");
  if(tc){
    const txt=textoCostoHoy(day,plan,byId);
    tc.textContent=txt;
    tc.hidden=!txt
  }
  const pv=document.getElementById("todayPrimera");
  if(pv){
    pv.hidden=!primera;
    pv.textContent=primera?"Medio plato de verduras, un cuarto de almidones y un cuarto de proteínas. Empezá eligiendo tu almuerzo.":""
  }
  // En el orden del día (el plan las guarda como desayuno, merienda, almuerzo, cena).
  // Etapa 53 (R6-O-03): una sola acción principal: "Lo comí" de la primera comida por anotar (o, sin comidas, "Elegir" el almuerzo).
  const hayAlgo=HOY_COMIDAS.some(s=>plan[day]&&plan[day][s]&&byId.get(plan[day][s])),
    principal=HOY_COMIDAS.find(s=>{const it=plan[day]&&plan[day][s]?byId.get(plan[day][s]):null;return !!it&&!eatenToday(it,s)&&!(typeof Comensales!=="undefined"&&Comensales.nadieEn(day,s))})||(hayAlgo?null:"almuerzo");
  // Ronda 7: "Ahora" (la próxima comida según la hora) y, debajo, el resto del día. Sin comidas en el plan, la tarjeta ofrece armar la semana.
  const hijos=[];
  if(hayAlgo){
    const ahora=Hoy.slotAhora(day,plan,byId,new Date());
    hijos.push(tarjetaAhora(day,ahora,plan,byId),ce("p","etiqueta hoy-resto__titulo","El resto del día"),...HOY_COMIDAS.filter(s=>s!==ahora).map(slot=>filaHoy(day,slot,plan,byId,true,primera,principal)))
  }else hijos.push(tarjetaSinPlan(),ce("p","etiqueta hoy-resto__titulo","Las comidas de hoy"),...HOY_COMIDAS.map(slot=>filaHoy(day,slot,plan,byId,true,primera,principal)));
  box.replaceChildren(...hijos);
  try{HoyAnticipa.pintar()}catch(e){}
  // v19.5 (R5-H-01): sin Deshacer debajo de las comidas. El cambio hecho desde Hoy se cuenta en una línea y se va con el siguiente.
  const st=document.getElementById("todayStatus");
  if(!st)return;
  const vale=deshacerPlan&&deshacerPlan.tab==="hoy"?deshacerPlan:null;
  if(vale&&vale!==hoyAvisoPlan){
    hoyAvisoPlan=vale;
    st.textContent=vale.texto+"."
  }else if(!vale&&hoyAvisoPlan&&st.textContent===hoyAvisoPlan.texto+".")st.textContent=""
}
// v19.5 (R5-H-05): "Mañana" es un botón que abre las comidas de mañana en una hoja (antes era un desplegable).
function abrirMananaHoy(){
  // v20.11: mañana de un domingo es el lunes de la semana que viene (antes mostraba el lunes de esta semana, que ya pasó).
  // v20.12: ese lunes se ve y se cambia en Semana, en la semana que viene (desde Hoy, elegir guardaba en esta semana).
  const day=todayPlanDay();
  if(day==="domingo"){
    openTab("semana");
    Semana.verSemana(1);
    return
  }
  const plan=loadPlan(),byId=new Map(MisPlatos.loadSaved().map(p=>[p.id,p])),manana=diaSiguienteDelPlan(day),filas=ce("div","today__rows");
  filas.append(...HOY_COMIDAS.map(slot=>filaHoy(manana,slot,plan,byId,false,false)));
  hoja.abrir({
    titulo:"Mañana · "+Semana.planDayName(manana).toLowerCase(),contenido:[filas],botones:[],foco:false
  })
}
// El chip cambia el tipo de día solo por hoy: escribe la excepción de hoy en miPlatoFacil_trainingExceptions (el
// mismo formato que Días de entrenamiento) partiendo del texto guardado, así no se pierde ninguna otra entrada. Si el
// valor nuevo es el de la rutina, quita la excepción de hoy en vez de guardar una de más.
// Deshacer: solo si nada cambió después; lo único distinto entre antes y después es la entrada de hoy.
// Sin rutina ni excepción: Sí o No guardan la excepción de hoy, y se puede ir a configurar la rutina.
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  if(b.dataset.planEaten&&b.dataset.todayEaten!==undefined){
    // El registro lo hace el manejador del plan (24-consumo-y-habitos.js), que corre antes que este.
    const slot=b.dataset.planEaten.split("|")[1],status=document.getElementById("todayStatus"),plan=loadPlan(),id=plan[todayPlanDay()]&&plan[todayPlanDay()][slot],it=id?MisPlatos.loadSaved().find(p=>p.id===id):null,today=Rutina.localTrainingDate(new Date());
    renderToday();
    const rec=it?loadConsumption().filter(x=>x.date===today&&x.meal===slot&&x.sourceId===it.id).at(-1):null;
    if(!rec){
      status.textContent="No se pudo registrar. Probá desde Más → Registro.";
      return
    }
    todayUndoId=null;
    // v19.5 (R5-H-01): sin botón Deshacer debajo de las comidas; el registro se corrige o se quita desde Registro.
    status.textContent="Anotado en tu registro ("+Semana.planSlotName(slot)+"). El plan no cambió.";
    return
  }
  if(b.dataset.todayChoose){
    // Abre el Selector de esa comida sobre Hoy: elegir asigna ahí mismo.
    abrirSelector(todayPlanDay(),b.dataset.todayChoose);
    return
  }
  if(b.dataset.huecoHoy){
    const [dia,slot]=b.dataset.huecoHoy.split("|");
    abrirHueco(dia,slot);
    return
  }
  if(b.dataset.hoyEntreno){
    if(b.dataset.hoyEntreno==="elegir")return Hoy.abrirEntrenoHoy();
    let t=null;
    try{
      t=Rutina.trainingDayForDate(new Date())
    }catch(err){
    }
    if(t!==null)Hoy.aplicarEntrenoHoy(!t);
    return
  }
  if(b.dataset.hoyEntrenoValor){
    hoja.cerrar();
    Hoy.aplicarEntrenoHoy(b.dataset.hoyEntrenoValor==="si");
    return
  }
  if(b.dataset.hoyEntrenoDeshacer!==undefined&&hoyEntrenoUndo){
    const u=hoyEntrenoUndo;
    hoyEntrenoUndo=null;
    try{
      Hoy.deshacerEntrenamientoDeHoy(u);
      renderToday();
      Hoy.avisoHoy("Listo, se deshizo.");
      try{
        Rutina.renderTrainingExceptions()
      }catch(err){
      }
    }catch(err){
      renderToday();
      Hoy.avisoHoy(err.message)
    }
    return
  }
  if(b.dataset.hoyCocinar){
    const [d,s]=b.dataset.hoyCocinar.split("|");
    return Hoy.cocinar(d,s)
  }
  if(b.dataset.hoyArmame!==undefined){
    openTab("semana");
    const a=document.querySelector("#plan [data-armame]");
    if(a)a.click();
    return
  }
  if(b.id==="hoyOtraIdea")return Hoy.abrirOtraIdea();
  if(b.dataset.sugerime!==undefined)return abrirSugerime();
  if(b.dataset.hoyManana!==undefined)return abrirMananaHoy()
});
