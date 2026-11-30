// Mi Plato Fácil · Comidas (v15.3): tarjeta única para platos y recetas, detalle de cada comida, "+ Nueva",
// el segmento "Mis comidas | Ideas", "Con lo que tengo" y los nutrientes de cada ingrediente.
// Parte 40: los archivos se unen en orden según su número, que define el orden de arranque.
// init() corre antes de este archivo: todo lo que se llama al pintar es una declaración function y el estado va en var.
// El adaptador solo lee: los platos (miPlatoFacil_saved) y las recetas (miPlatoFacil_recipeDetails_v1) siguen separados.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como Comidas.nombre().
var Comidas={
// Etapa 51: si la ficha se abrió desde un hueco de la semana, sus cantidades usan las porciones de ese hueco; si no, las de siempre.
contexto:null,
porcionesDeFicha(){
  const c=Comidas.contexto;
  return c&&c.dia&&c.slot?porcionesEn(c.dia,c.slot):(typeof personasHogar==="function"?personasHogar():1)
},
abrirComida(origen,id,contexto){
  Comidas.contexto=contexto||null;
  if(origen==="receta"){
    recipeReadReturnTo="misplatos";
    showRecipeRead(id);
    return
  }
  Comidas.mostrarDetallePlato(id)
},
mostrarDetallePlato(id){
  const it=MisPlatos.loadSaved().find(x=>x.id===id);
  if(!it)throw Error("Esa comida ya no está guardada.");
  if(recipeReadId)closeRecipeRead(false);
  document.getElementById("recipeReadView").hidden=true;
  comidaActual={
    origen:"plato",id
  };
  if(stack.at(-1)!=="comida")go("comida");
  pintarDetallePlato(it)
},
textoDeComida(){
  if(!comidaActual)return "";
  if(comidaActual.origen==="plato"){
    const it=MisPlatos.loadSaved().find(x=>x.id===comidaActual.id);
    return it?mealName(it)+"\n"+Semana.extractIngredients(it).map(x=>"• "+x).join("\n"):""
  }
  const r=loadRecipeDetails()[comidaActual.id];
  if(!r)return "";
  const c=comidaDesdeReceta(r,loadRecipeAmounts(),false);
  return r.title+(c.componentes.length?"\nIngredientes: "+c.componentes.join(", "):"")+(r.steps.length?"\n"+r.steps.map((t,i)=>i+1+". "+t).join("\n"):"")
},
compartirComida(){
  const t=Comidas.textoDeComida(),st=document.getElementById("comidaEstado");
  if(!t)return;
  if(navigator.share){
    navigator.share({
      title:"Mi Plato Fácil",text:t
    }).catch(()=>{
    });
    return
  }
  doCopy(t).then(ok=>{
    st.textContent=ok?"Copiada para compartir.":"No se pudo copiar."
  })
},
// ---- Etapa 47 (R6-C-01 a C-06): pasos, ingredientes y lugar en la semana de la comida que se está viendo ----
// Los pasos de la comida: los de su receta o, si es una idea del catálogo, los de la idea.
pasosDeComida(){
  if(!comidaActual)return [];
  const limpios=a=>Array.isArray(a)?a.filter(x=>String(x).trim()):[];
  try{
    if(comidaActual.origen==="receta"){
      const r=loadRecipeDetails()[comidaActual.id];
      return r?limpios(r.steps):[]
    }
    const it=MisPlatos.loadSaved().find(x=>x.id===comidaActual.id);
    if(!it)return [];
    let idea=null;
    try{idea=IdeasHoja.ideaDeComida(it)}catch(e){}
    if(idea&&Array.isArray(idea.pasos)&&idea.pasos.length)return limpios(idea.pasos);
    const rid=recetaDeComida(it),r=rid&&loadRecipeDetails()[rid];
    return r?limpios(r.steps):[]
  }catch(e){
    return []
  }
},
// Lo que necesita el modo cocina: título, ingredientes con las cantidades de la ficha y pasos (o null si no se puede cocinar).
datosDeCocina(){
  if(!comidaActual)return null;
  const pasos=Comidas.pasosDeComida(),personas=Comidas.porcionesDeFicha();
  const filas=receta=>{
    let am=null;
    try{am=loadRecipeAmounts()}catch(e){}
    const a=receta&&receta.amountsTitle&&am&&Object.prototype.hasOwnProperty.call(am,receta.amountsTitle)?am[receta.amountsTitle]:null;
    return a?a.rows.map(row=>row.name+": "+(row.quantity===null?"cantidad desconocida":row.quantity+" "+row.unit)):[]
  };
  let titulo="",ingredientes=[];
  if(comidaActual.origen==="receta"){
    const r=loadRecipeDetails()[comidaActual.id];
    if(!r)return null;
    titulo=r.title;
    ingredientes=filas(r)
  }else{
    const it=MisPlatos.loadSaved().find(x=>x.id===comidaActual.id);
    if(!it)return null;
    titulo=mealName(it);
    let idea=null;
    try{idea=IdeasHoja.ideaDeComida(it)}catch(e){}
    if(idea&&Array.isArray(idea.cantidades)&&idea.cantidades.length)ingredientes=idea.cantidades.map(([n,q,u])=>n+" · "+IdeasHoja.textoCantidad(q*personas,u));
    else{
      const rid=recetaDeComida(it);
      ingredientes=rid?filas(loadRecipeDetails()[rid]):[];
      if(!ingredientes.length)ingredientes=comidaDesdePlato(it).componentes.slice()
    }
  }
  return {
    origen:comidaActual.origen,id:comidaActual.id,titulo,ingredientes,pasos
  }
},
// Los huecos de la semana que se ve donde ya está esta comida (una receta cuenta con sus copias): [[día, comida], …].
huecosEnLaSemana(){
  if(!comidaActual)return [];
  const plan=loadPlan(),ids=new Set([comidaActual.id]);
  if(comidaActual.origen==="receta")MisPlatos.loadSaved().forEach(p=>{
    if(p.recipeSourceId===comidaActual.id)ids.add(p.id)
  });
  const out=[];
  DAYS.forEach(([d])=>SLOTS.forEach(([s])=>{
    const id=plan[d]&&plan[d][s];
    if(id&&ids.has(id))out.push([d,s])
  }));
  return out
},
textoEnSemana(huecos){
  const t=huecos.slice(0,3).map(([d,s])=>Semana.planDayName(d).toLowerCase()+", "+Semana.planSlotName(s).toLowerCase()).join(" · ");
  return "En la semana: "+t+(huecos.length>3?" y "+(huecos.length-3)+" más":"")
},
// Fila principal de la ficha: Cocinar (si hay pasos) y, según esté o no en la semana, "Agregar a la semana" o "En la semana: martes, cena".
pintarPrincipal(){
  const caja=document.getElementById("comidaPrincipal");
  if(!caja)return;
  const pasos=Comidas.pasosDeComida(),h=Comidas.huecosEnLaSemana(),cocinar=caja.querySelector("[data-comida-cocinar]"),agregar=caja.querySelector("[data-comida-agregar]"),enSemana=caja.querySelector("[data-comida-en-semana]");
  cocinar.hidden=!pasos.length;
  const clase="button "+(pasos.length?"button--soft":"button--primary");
  if(h.length){
    enSemana.hidden=false;
    enSemana.textContent=""+Comidas.textoEnSemana(h);
    enSemana.className=clase;
    agregar.textContent="Agregar otra vez";
    agregar.className="button button--soft"
  }else{
    enSemana.hidden=true;
    agregar.textContent="Agregar a la semana";
    agregar.className=clase
  }
},
irASemana(){
  const h=Comidas.huecosEnLaSemana();
  openTab("semana");
  if(h.length)try{Semana.elegirDiaPlan(h[0][0]);renderPlan()}catch(e){}
},
agregarComidaALaSemana(dayKey,slot){
  if(!comidaActual)throw Error("Abrí una comida primero.");
  const antes=(loadPlan()[dayKey]||{})[slot]||null;
  if(comidaActual.origen==="plato"){
    if(!DAYS.some(d=>d[0]===dayKey)||!SLOTS.some(s=>s[0]===slot))throw Error("Elegí un día y una comida.");
    if(setSlot(dayKey,slot,comidaActual.id)===false)throw Error(errorDelPlan)
  }else asignarRecetaAlPlan(comidaActual.id,dayKey,slot,false);
  const ahora=(loadPlan()[dayKey]||{})[slot]||null;
  hoja.estado.replaceChildren(document.createTextNode("Agregada al "+Semana.planSlotName(slot).toLowerCase()+" del "+Semana.planDayName(dayKey).toLowerCase()+"."));
  if(antes&&antes!==ahora){
    const b=ce("button","filter-chip","Deshacer");
    b.type="button";
    b.dataset.comidaDeshacer="";
    b.addEventListener("click",()=>{
      setSlot(dayKey,slot,antes);hoja.estado.textContent="Listo, se deshizo."
    });
    hoja.estado.append(" ",b)
  }
  if(typeof renderToday==="function")renderToday()
},
campoDeHoja(id,texto,opciones,valor){
  const c=ce("div","portion-field"),l=ce("label",null,texto),s=ce("select");
  s.id=id;
  l.htmlFor=id;
  for(const [v,t] of opciones){
    const o=ce("option",null,t);o.value=v;s.append(o)
  }
  s.value=valor;
  c.append(l,s);
  return c
},
abrirAgregarComida(){
  if(!comidaActual)return;
  let slots=SLOTS;
  if(comidaActual.origen==="plato"){
    const it=MisPlatos.loadSaved().find(x=>x.id===comidaActual.id),pool=it&&it.type;
    if(pool==="desayuno"||pool==="plato")slots=SLOTS.filter(s=>slotPool(s[0])===pool)
  }
  const fila=ce("div","pantry-item-qty");
  fila.append(Comidas.campoDeHoja("hojaComidaDia","Día",DAYS,todayPlanDay()),Comidas.campoDeHoja("hojaComidaSlot","Comida",slots.map(([v,t])=>[v,t.replace(/^\S+\s/,"")]),slots[0][0]));
  hoja.abrir({
    titulo:document.getElementById("comidaTitulo").textContent,contenido:[fila],botones:[["Agregar a la semana","button--primary",()=>Comidas.agregarComidaALaSemana(document.getElementById("hojaComidaDia").value,document.getElementById("hojaComidaSlot").value)]]
  })
},
abrirMenuComida(){
  if(!comidaActual)return;
  const boton=(texto,clave,valor,clase,cerrar=true)=>{
    const b=ce("button","button "+(clase||"button--soft"),texto);b.type="button";b.dataset[clave]=valor;if(cerrar)b.addEventListener("click",()=>setTimeout(()=>hoja.cerrar(),0));return b
  };
  let items;
  if(comidaActual.origen==="plato"){
    const it=MisPlatos.loadSaved().find(x=>x.id===comidaActual.id);
    if(!it)return;
    items=[boton(it.fav?"★ Quitar de favoritas":"☆ Favorita","favSaved",it.id),boton("Copiar","copySaved",it.id),boton("Eliminar","delSaved",it.id,"button--danger")];
    if(it.deLaSemana)items.unshift(boton("Guardar en mis comidas","guardarEnMisComidas",it.id,"button--primary"))
  }else{
    const r=(id,texto,clase)=>{
      const b=ce("button","button "+(clase||"button--soft"),texto);b.type="button";b.addEventListener("click",()=>{
        hoja.cerrar();document.getElementById(id).click()
      });return b
    };
    items=[r("recipeReadDuplicate","Duplicar receta"),r("recipeReadToShopping","Agregar lo que falta a Compras"),boton("Eliminar receta","comidaEliminarReceta",comidaActual.id,"button--danger")]
  }
  const caja=ce("div","menu-semana");
  caja.append(...items);
  hoja.abrir({
    titulo:document.getElementById("comidaTitulo").textContent,contenido:[caja],botones:[],foco:false
  })
},
eliminarRecetaDesdeDetalle(id){
  recipeDetailsEditing=id;
  renderRecipeDetails();
  const antes=Object.keys(loadRecipeDetails()).length;
  document.getElementById("recipeDetailsDelete").click();
  if(Object.keys(loadRecipeDetails()).length<antes){
    comidaActual=null;
    closeRecipeRead(false);
    openTab("miscomidas")
  }
},
abrirNutrientesDeIngrediente(nombre,precioPrimero,exacto){
  const limpio=String(nombre||"").split(":")[0].trim();
  const contenido=[nutrientesDeIngrediente(limpio)];
  // Ronda 7 (L-02): la lista dice lo que se compra en unidades enteras; la cantidad exacta del plan queda acá.
  if(exacto)contenido.unshift(ce("p","screen__hint ficha-exacto","Cantidad exacta del plan: "+String(exacto).replace(/^[^:]*:\s*/,"")+". La lista la redondea hacia arriba a unidades enteras."));
  try{
    // Desde "Completar precios" el precio va primero; en los demás casos, después de los nutrientes.
    if(preciosActivos()&&preciosDataset()){
      const f=fichaPrecio(limpio);
      if(precioPrimero)contenido.unshift(f);else contenido.push(f)
    }
  }catch(e){
  }
  hoja.abrir({
    titulo:limpio,contenido,botones:[],foco:false
  })
},
abrirNuevaComida(){
  const opcion=(emoji,texto,desc,accion,attrs)=>{
    const b=ce("button","tool-button");b.type="button";b.append(Iconos.span("tool-button__emoji",emoji),ce("span","tool-button__label",texto),ce("span","tool-button__desc",desc));Object.assign(b.dataset,attrs||{
    });b.addEventListener("click",()=>{
      hoja.cerrar();accion()
    });return b
  };
  const grilla=ce("div","tools-grid nueva-comida");
  grilla.append(opcion("olla","Desayuno o merienda","Armala con el método del plato",()=>{
  },{
    start:"desayuno"
  }),opcion("hoy","Almuerzo o cena","Armala con el método del plato",()=>{
  },{
    start:"plato"
  }),opcion("nota","Escribir receta","Ingredientes y preparación",()=>nuevaRecetaEnBlanco(),{
    nuevaReceta:""
  }),...(loadAiSettings().key?[opcion("chispa","Pegar receta con IA","La IA la ordena y vos la revisás",()=>{
    nuevaRecetaEnBlanco();alternarPanel(document.getElementById("aiRecipeBoton"),true);document.getElementById("aiRecipePanel").scrollIntoView({
      block:"start"
    })
  },{
    pegarReceta:""
  })]:[]));
  hoja.abrir({
    titulo:"Nueva comida",contenido:[grilla],botones:[],foco:false
  })
},
abrirFuentes(){
  go("fuentes");
  const info=document.getElementById("nutritionSourceInfo");
  if(info)info.textContent=nutritionSourceText()
}
};
var comidaActual=null;
var ideasConLoQueTengo=false;
var ideasMenuTodas=false;
var IDEAS_MENU_VISIBLES=8;
function comidaTipoDeComida(type){
  return {
    desayuno:"Desayuno o merienda",plato:"Almuerzo o cena",snack:"Snack",pre:"Pre-entreno"
  }
  [type]||"Comida"
}
function comidaDesdePlato(item){
  const c=item.cooked||0,componentes=[...new Set(Semana.extractIngredients(item).map(x=>String(x).trim()).filter(Boolean))];
  return {
    tipo:"plato",origen:"plato",id:item.id,nombre:mealName(item),componentes,state:item.state,etiquetas:[comidaTipoDeComida(item.type),c>0?"Comido "+c+" ve"+(c===1?"z":"ces"):""].filter(Boolean),fav:!!item.fav,cocinado:c,enPlan:false,fecha:item.savedAt||"",aviso:""
  }
}
// Una copia del plan (plato con recipeSourceId) cuya receta ya no está: se muestra como receta, con aviso.
function comidaDesdeCopia(item,aviso){
  const c=comidaDesdePlato(item);
  c.tipo="receta";
  c.etiquetas=["Receta"].concat(c.etiquetas);
  c.aviso=aviso||"";
  return c
}
function comidaDesdeReceta(r,amounts,enPlan){
  const a=r.amountsTitle&&Object.prototype.hasOwnProperty.call(amounts,r.amountsTitle)?amounts[r.amountsTitle]:null;
  return {
    tipo:"receta",origen:"receta",id:r.id,nombre:r.title,state:null,componentes:MisPlatos.savedRecipeIngredients(r,amounts),etiquetas:["Receta",r.minutes?""+r.minutes+" min":"",a&&a.yield?"Rinde "+String(a.yield).replace(".",","):"",enPlan?"En el plan":""].filter(Boolean),fav:false,cocinado:0,enPlan:!!enPlan,fecha:r.updatedAt||r.createdAt||"",aviso:""
  }
}
function ordenarComidas(lista){
  const orden={
    desayuno:0,plato:1,snack:2,pre:3
  },nombre=c=>normalizeSearchText(c.nombre);
  const s=lista.map((c,i)=>({
    c,i
  }));
  s.sort((x,y)=>{
    if(x.c.fav!==y.c.fav)return x.c.fav?-1:1;
    if(savedSort==="az")return nombre(x.c).localeCompare(nombre(y.c),"es");
    if(savedSort==="cocinado"&&x.c.cocinado!==y.c.cocinado)return y.c.cocinado-x.c.cocinado;
    if(savedSort==="tipo"&&x.c.tipo!==y.c.tipo)return x.c.tipo==="plato"?-1:1;
    return x.i-y.i
  });
  return s.map(x=>x.c)
}
// La tarjeta: nombre, componentes en una línea y etiquetas. Desde la v15.6 suma el "≈ costo por porción" cuando los precios están activos.
function tarjetaComida(c){
  const b=ce("button","comida-card");
  b.type="button";
  b.dataset.comidaTipo=c.tipo;
  b.dataset.comidaId=c.id;
  b.dataset.comidaOrigen=c.origen;
  if(c.origen==="receta")b.dataset.recipeId=c.id;
  b.append(ce("strong","comida-card__nombre",(c.fav?"★ ":"")+c.nombre));
  b.append(ce("span","comida-card__componentes",c.componentes.length?c.componentes.join(", "):"Sin ingredientes cargados"));
  const costo=typeof etiquetaCostoComida==="function"?etiquetaCostoComida(c):"",etiq=costo?c.etiquetas.concat([costo]):c.etiquetas;
  if(etiq.length)b.append(ce("span","comida-card__etiquetas",etiq.join(" · ")));
  if(c.aviso)b.append(ce("span","comida-card__aviso",c.aviso));
  b.append(Platito.el({componentes:c.componentes,state:c.state},44));
  b.setAttribute("aria-label",c.nombre+(c.tipo==="receta"?" (receta)":"")+". Ver detalle");
  return b
}
// Detalle (pantalla "comida"): las acciones comunes arriba y, abajo, el plato o la receta.
function pintarCabeceraComida(nombre,etiquetas,conservarAviso){
  document.getElementById("comidaTitulo").textContent=nombre;
  document.getElementById("comidaEtiquetas").textContent=etiquetas.join(" · ");
  if(!conservarAviso)document.getElementById("comidaEstado").textContent="";
  if(typeof pintarEnlaceRegistro==="function")pintarEnlaceRegistro();
  if(typeof pintarCostoComida==="function")pintarCostoComida();
  Comidas.pintarPrincipal()
}
function mostrarDetalleReceta(r){
  let amounts={
  };
  try{
    amounts=loadRecipeAmounts()
  }catch(e){
  }
  comidaActual={
    origen:"receta",id:r.id
  };
  pintarCabeceraComida(r.title,comidaDesdeReceta(r,amounts,false).etiquetas);
  document.getElementById("comidaPlato").hidden=true;
  document.getElementById("comidaPlatoAcciones").hidden=true
}
// conservarAviso: al repintar después de una acción (Lo cociné, Favorita…) queda a la vista su aviso.
function pintarDetallePlato(it,conservarAviso){
  const c=comidaDesdePlato(it);
  pintarCabeceraComida((it.fav?"★ ":"")+c.nombre,c.etiquetas.concat(it.recipeSourceId?["Copia de una receta"]:[]),conservarAviso);
  const box=document.getElementById("comidaPlato"),ul=document.getElementById("comidaComponentes"),acts=document.getElementById("comidaPlatoAcciones");
  box.hidden=false;
  // Etapa 28: si la comida es una idea del catálogo, "Qué lleva" trae la cantidad para el hogar y debajo "Cómo se hace" con los pasos.
  let idea=null;
  try{idea=IdeasHoja.ideaDeComida(it)}catch(e){}
  const personas=Comidas.porcionesDeFicha(),pasos=document.getElementById("comidaPasos");
  if(idea&&Array.isArray(idea.cantidades)&&idea.cantidades.length){
    ul.replaceChildren(...idea.cantidades.map(([n,q,u])=>{
      const li=ce("li"),b=ce("button","comida-ingrediente",(typeof Estacion!=="undefined"?Estacion.conEjemplos(n):n)+" · "+IdeasHoja.textoCantidad(q*personas,u));b.type="button";b.dataset.nutrienteIngrediente=n;li.append(b);return li
    }))
  }else ul.replaceChildren(...(c.componentes.length?c.componentes.map(n=>{
    const li=ce("li"),b=ce("button","comida-ingrediente",(typeof Estacion!=="undefined"?Estacion.conEjemplos(n):n));b.type="button";b.dataset.nutrienteIngrediente=n;li.append(b);return li
  }):[ce("li",null,"Sin ingredientes cargados")]));
  {
    const h=document.querySelector("#comidaPlato h4");
    if(h)h.textContent=idea&&Array.isArray(idea.cantidades)&&idea.cantidades.length?(personas===0?"Qué lleva · nadie come en casa":"Qué lleva · para "+String(personas).replace(".",",")+(personas===1?" porción":" porciones")):"Qué lleva"
  }
  if(pasos){
    const lista=Comidas.pasosDeComida(),hay=lista.length>0;
    pasos.hidden=!hay;
    document.getElementById("comidaPasosLista").replaceChildren(...(hay?lista.map(p=>ce("li",null,p)):[]));
    document.getElementById("comidaPasosTitulo").textContent="Cómo se hace"+(hay&&idea&&idea.minutos?" · "+idea.minutos+" min":"")
  }
  const boton=(texto,clave,valor,clase)=>{
    const b=ce("button","button "+(clase||"button--soft"),texto);b.type="button";b.dataset[clave]=valor;return b
  };
  // v19.4 (R5-C-03): "Editar receta" si la comida tiene receta; si no, "Añadir receta".
  acts.hidden=false;
  acts.replaceChildren(boton("Lo comí","cookSaved",it.id),boton("Editar nombre","renameSaved",it.id),boton(comidaTieneReceta(it)?"Editar receta":"Añadir receta","comidaRecetaDe",it.id))
}
// La receta propia que corresponde a una comida (su copia de receta, la que se armó desde su idea o la que tiene su mismo nombre), o null.
function recetaDeComida(it){
  try{
    const todas=loadRecipeDetails();
    if(it.recipeSourceId&&todas[it.recipeSourceId])return it.recipeSourceId;
    const idea=IdeasHoja.ideaDeComida(it);
    if(idea){
      const r=Object.values(todas).find(x=>x.sourceTitle===idea.text);
      if(r)return r.id
    }
    const nombre=normalizeSearchText(mealName(it)),r=Object.values(todas).find(x=>normalizeSearchText(x.title)===nombre);
    if(r)return r.id
  }catch(e){
  }
  return null
}
function comidaTieneReceta(it){
  if(recetaDeComida(it))return true;
  try{
    const idea=IdeasHoja.ideaDeComida(it);
    return !!(idea&&Array.isArray(idea.pasos)&&idea.pasos.length)
  }catch(e){
    return false
  }
}
function editarRecetaDeComida(id){
  const it=MisPlatos.loadSaved().find(x=>x.id===id);
  if(!it)return;
  const rid=recetaDeComida(it);
  if(rid){
    recipeDetailsEditing=rid;
    renderRecipeDetails();
    showRecipeView("editor");
    document.getElementById("recipeDetailsTitle").focus({preventScroll:true});
    return
  }
  let idea=null;
  try{idea=IdeasHoja.ideaDeComida(it)}catch(e){}
  Recetas.startRecipeFromComida(it,idea&&Array.isArray(idea.pasos)&&idea.pasos.length?idea:null)
}
function refrescarDetalleComida(){
  if(stack.at(-1)!=="comida"||!comidaActual)return;
  if(comidaActual.origen==="plato"){
    const it=MisPlatos.loadSaved().find(x=>x.id===comidaActual.id);
    if(it)pintarDetallePlato(it,true);else{
      comidaActual=null;back()
    }
  }
}
// "Agregar a la semana": día y comida. Un plato va con setSlot; una receta, como en "Asignar receta al plan
// actual" (asignarRecetaAlPlan, con su copia en los platos del plan). Si reemplaza algo, se puede deshacer.
// Menú ⋯ del detalle: lo ocasional, con los mismos botones (data-*) de siempre.
// Eliminar una receta desde el detalle: el mismo botón del formulario (con su confirmación de siempre).
// Nutrientes de un ingrediente (cada 100 g), en una hoja. Usa los mismos datos que "Consultar nutrientes".
// "+ Nueva": armar con el método del plato, escribir una receta o pegarla con IA.
// Ideas: el filtro "Con lo que tengo" muestra las ideas que usan tu despensa (las de siempre, de 07-despensa.js).
function pintarFiltroConLoQueTengo(){
  const chip=document.getElementById("ideasConLoQueTengoChip"),box=document.getElementById("ideasConLoQueTengo");
  if(!chip||!box)return;
  chip.classList.toggle("is-selected",ideasConLoQueTengo);
  chip.setAttribute("aria-pressed",String(ideasConLoQueTengo));
  box.hidden=!ideasConLoQueTengo;
  if(ideasConLoQueTengo)MarcasDespensa.renderPantryResults()
}
function abrirIdeas(conLoQueTengo){
  if(activeTab!=="miscomidas")openTab("miscomidas");
  if(stack.at(-1)!=="ideas")go("ideas");
  ideasConLoQueTengo=!!conLoQueTengo;
  pintarFiltroConLoQueTengo()
}
// Más: Preferencias, Fuentes de datos y Cómo funciona son pantallas propias.
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("button");
  if(!b)return;
  try{
    const d=b.dataset;
    if(d.comidaId&&b.classList.contains("comida-card"))return Comidas.abrirComida(d.comidaOrigen,d.comidaId);
    if(d.comidaRecetaDe)return editarRecetaDeComida(d.comidaRecetaDe);
    if(d.comidasVista==="ideas")return abrirIdeas(false);
    if(d.comidasVista==="mias")return openTab("miscomidas");
    if(d.comidaNueva!==undefined)return Comidas.abrirNuevaComida();
    if(d.conLoQueTengo!==undefined)return abrirIdeas(true);
    if(d.ideasConLoQueTengo!==undefined){
      ideasConLoQueTengo=!ideasConLoQueTengo;return pintarFiltroConLoQueTengo()
    }
    if(d.ideasVerTodas!==undefined){
      ideasMenuTodas=!ideasMenuTodas;return Ideas.renderMenuIdeas()
    }
    if(d.comidaCocinar!==undefined)return ModoCocina.abrir();
    if(d.comidaEnSemana!==undefined)return Comidas.irASemana();
    if(d.comidaAgregar!==undefined)return Comidas.abrirAgregarComida();
    if(d.comidaCompartir!==undefined)return Comidas.compartirComida();
    if(d.comidaMenu!==undefined)return Comidas.abrirMenuComida();
    if(d.guardarEnMisComidas){
      ArmameSemana.guardarEnMisComidas(d.guardarEnMisComidas);
      renderSaved();
      return planStatus("Guardada en Mis comidas.")
    }
    if(d.comidaEliminarReceta)return Comidas.eliminarRecetaDesdeDetalle(d.comidaEliminarReceta);
    if(d.nutrienteIngrediente)return Comidas.abrirNutrientesDeIngrediente(d.nutrienteIngrediente);
    if(d.openPreferencias!==undefined)return go("preferencias");
    if(d.openFuentes!==undefined)return Comidas.abrirFuentes();
    if(d.openComoFunciona!==undefined)return go("comoFunciona");
    // Después de Favorita, Editar nombre, Lo cociné o Eliminar (los maneja 14), el detalle se actualiza.
    if(d.favSaved||d.renameSaved||d.cookSaved||d.delSaved)setTimeout(refrescarDetalleComida,0)
  }catch(err){
    const st=stack.at(-1)==="comida"?document.getElementById("comidaEstado"):document.getElementById("savedActionStatus");
    if(st)st.textContent=err.message
  }
});
// Los avisos de las acciones de la receta (Compras, despensa) se escriben donde estaban; en el detalle se repiten
// en su línea de estado, para que se vean sin cambiar esas funciones.
(function(){
  const origen=document.getElementById("recipeCatalogCount"),destino=document.getElementById("recipeReadStatus");
  if(!origen||!destino||typeof MutationObserver==="undefined")return;
  new MutationObserver(()=>{
    if(stack.at(-1)==="comida"&&origen.textContent&&destino.textContent!==origen.textContent)destino.textContent=origen.textContent
  }).observe(origen,{
    childList:true,characterData:true,subtree:true
  })
})();
