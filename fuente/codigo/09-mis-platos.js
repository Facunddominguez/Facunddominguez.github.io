// Mi Plato Fácil · Mis platos guardados, importar y exportar.
// Parte 10: los archivos se unen en orden según su número, que define el orden de arranque.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como MisPlatos.nombre().
var MisPlatos={
loadSaved(){
  try{
    const raw=localStorage.getItem(SKEY);
    const a=raw?JSON.parse(raw):[];
    return Array.isArray(a)?a:[]
  }catch(e){
    return []
  }
},
persistSaved(a){
  try{
    localStorage.setItem(SKEY,JSON.stringify(a));
    // Los costos leen lo guardado una vez por turno (contextoCostos): al guardar se descarta, si no una comida recién guardada no tiene costo (Etapa 25).
    if(typeof PRECIOS_CAZUELA!=="undefined")PRECIOS_CAZUELA=null;
    // Etapa 32: al guardar comidas se pide (una vez por sesión) que el navegador no borre los datos.
    if(Array.isArray(a)&&a.length&&typeof RespaldoAviso!=="undefined")RespaldoAviso.pedirPersistencia();
    return true
  }catch(e){
    return false
  }
},
plateSignature(){
  return state.type+"|"+Compartir.plateLines().join("|")
},
currentSnapshot(){
  const L=Compartir.plateLines(),st=JSON.parse(JSON.stringify(state));
  delete st.nombreSugerido;
  return {
    id:Date.now()+"_"+Math.random().toString(36).slice(2,7),savedAt:new Date().toISOString(),type:state.type,title:L[0],lines:L.slice(1),sig:MisPlatos.plateSignature(),text:Compartir.plateText(),cooked:0,state:st
  }
},
savePlate(nombre){
  if(!state.type){
    shareStatus("Primero armá un plato.");
    return
  }
  const a=MisPlatos.loadSaved();
  const snap=MisPlatos.currentSnapshot();
  const igual=a.find(x=>(x.sig||x.text)===snap.sig);
  if(igual){
    shareStatus("Este plato ya está guardado.");
    return igual
  }
  if(typeof nombre==="string"&&nombre.trim())snap.note=nombre.trim().slice(0,80);
  a.unshift(snap);
  const ok=MisPlatos.persistSaved(a);
  shareStatus(ok?"¡Guardado en Comidas!":"No se pudo guardar (almacenamiento no disponible).");
  return ok?snap:null
},
deleteSaved(id){
  const a=MisPlatos.loadSaved().filter(x=>x.id!==id);
  MisPlatos.persistSaved(a);
  renderSaved();
  savedStatus("Plato eliminado.")
},
toggleFav(id){
  const a=MisPlatos.loadSaved();
  const it=a.find(x=>x.id===id);
  if(!it)return;
  it.fav=!it.fav;
  MisPlatos.persistSaved(a);
  renderSaved();
  savedStatus(it.fav?"Marcado como favorito.":"Quitado de favoritos.")
},
cookedPlate(id){
  const a=MisPlatos.loadSaved();
  const it=a.find(x=>x.id===id);
  if(!it)return;
  const antes=registroFoto();
  try{
    const rec=cookingHistoryRecord(it,Rutina.localTrainingDate(new Date()),"Otra");
    rec.title=String(mealName(it)||rec.title).slice(0,200);
    agregarPreparacion(rec)
  }catch(err){
    savedStatus(err.message||"No se pudo anotar.");
    return
  }
  it.cooked=(it.cooked||0)+1;
  if(!MisPlatos.persistSaved(a)){
    for(const [k,v] of Object.entries(antes)){
      if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)
    }
    savedStatus("No se pudo guardar (falta de espacio u otro error). No se modificó nada.");
    return
  }
  renderSaved();
  const msg="¡Registrado! Comiste este plato "+it.cooked+" ve"+(it.cooked===1?"z":"ces")+".";
  savedStatus(msg);
  const det=document.getElementById("comidaEstado");
  registroAviso(stack.at(-1)==="comida"&&det?det:document.getElementById("savedStatus"),msg,antes);
  try{if(typeof Gustos!=="undefined")Gustos.preguntar(mealName(it))}catch(e){}
  try{
    if(stack.at(-1)==="registro")renderRegistro()
  }catch(e){
  }
},
clearAllSaved(){
  const a=MisPlatos.loadSaved();
  if(!a.length){
    savedStatus("No hay platos para borrar.");
    return
  }
  if(window.confirm("¿Seguro que querés borrar TODOS los platos guardados? Esta acción no se puede deshacer.")){
    MisPlatos.persistSaved([]);
    renderSaved();
    savedStatus("Se borraron todos los platos.")
  }
},
matchSaved(it,q){
  if(!q)return true;
  const hay=normalizeSearchText(mealName(it)+" "+savedItemTitle(it)+" "+(it.title||"")+" "+savedItemLines(it).join(" ")+" "+(it.note||""));
  return hay.includes(q)
},
fmtWhen(iso){
  const d=new Date(iso);
  if(isNaN(d.getTime()))return "";
  return d.toLocaleDateString("es-AR")+" "+d.toLocaleTimeString("es-AR",{
    hour:"2-digit",minute:"2-digit"
  })
},
toggleSavedActions(id){
  if(expandedSaved.has(id))expandedSaved.delete(id);
  else expandedSaved.add(id);
  renderSaved()
},
sortSaved(arr){
  const s=arr.slice();
  if(savedSort==="az"){
    s.sort((x,y)=>normalizeSearchText(mealName(x)).localeCompare(normalizeSearchText(mealName(y))))
  }else if(savedSort==="tipo"){
    const ord={
      desayuno:0,plato:1,snack:2,pre:3
    };
    s.sort((x,y)=>(ord[x.type]??9)-(ord[y.type]??9))
  }else if(savedSort==="cocinado"){
    s.sort((x,y)=>(y.cooked||0)-(x.cooked||0))
  }
  return s
},
savedRecipeIngredients(r,amounts){
  const a=r.amountsTitle&&Object.prototype.hasOwnProperty.call(amounts,r.amountsTitle)?amounts[r.amountsTitle]:null;
  return a?a.rows.map(x=>String(x.name||"").trim()).filter(Boolean):[]
},
matchSavedRecipe(r,amounts,q){
  if(!q)return true;
  return normalizeSearchText([r.title,r.sourceTitle||"",r.notes||"",...(r.steps||[]),...(r.tags||[]),...MisPlatos.savedRecipeIngredients(r,amounts)].join(" ")).includes(q)
},
savedRecipeCard(r,amounts,inPlan){
  const card=ce("div","summary__line recipe-lib-card"),names=MisPlatos.savedRecipeIngredients(r,amounts),a=r.amountsTitle&&Object.prototype.hasOwnProperty.call(amounts,r.amountsTitle)?amounts[r.amountsTitle]:null;
  card.dataset.recipeId=r.id;
  card.append(ce("strong",null,""+r.title));
  const ul=ce("ul","recipe-lib-card__lines");
  ul.append(ce("li",null,names.length?"Ingredientes: "+names.join(", "):"Sin ingredientes cargados"));
  card.append(ul);
  const meta=[r.minutes?""+r.minutes+" min":"",a&&a.yield?"Rinde "+String(a.yield).replace(".",",")+" porci"+(a.yield===1?"ón":"ones"):"",r.steps.length?r.steps.length+" paso"+(r.steps.length===1?"":"s"):"",inPlan?"En el plan":""].filter(Boolean).join(" · ");
  if(meta)card.append(ce("div","recipe-lib-card__meta",meta));
  const acts=ce("div","recipe-lib-card__actions");
  for(const [text,key] of [["Ver receta","savedRecipeView"],["Lo comí","savedRecipeCook"],["Planificar","savedRecipePlan"],["Editar","savedRecipeEdit"]]){
    const b=ce("button","button button--soft",text);
    b.type="button";
    b.dataset[key]=r.id;
    b.setAttribute("aria-label",text+": "+r.title);
    acts.append(b)
  }
  card.append(acts);
  return card
},
exportPlates(){
  const a=MisPlatos.loadSaved();
  if(!a.length){
    savedStatus("No hay platos para exportar.");
    return
  }
  try{
    const blob=new Blob([JSON.stringify(a,null,2)],{
      type:"application/json"
    });
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="mis-platos.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    savedStatus("Exportado: mis-platos.json")
  }catch(e){
    savedStatus("No se pudo exportar en este navegador.")
  }
},
importHasForbiddenKeys(v){
  if(!v||typeof v!=="object")return false;
  return Object.keys(v).some(k=>["__proto__","constructor","prototype"].includes(k)||MisPlatos.importHasForbiddenKeys(v[k]))
},
importedPlateType(it){
  if(IMPORT_PLATE_TYPES.includes(it.type))return it.type;
  if(it.type!==undefined)return null;
  const head=String(typeof it.title==="string"?it.title:(it.text.split(NL)[1]||"")).trim();
  if(head==="Desayuno / Merienda")return "desayuno";
  if(head.indexOf("Almuerzo / Cena")===0)return "plato";
  if(head==="Snack")return "snack";
  if(head==="Pre-entreno")return "pre";
  return null
},
validImportedState(st){
  if(st===null)return true;
  if(typeof st!=="object"||Array.isArray(st))return false;
  const named=o=>!!o&&typeof o==="object"&&!Array.isArray(o)&&typeof o.name==="string"&&o.name.length<=300;
  return ["verduras","almidones","proteinas","legCarb","legProt"].every(k=>st[k]===undefined||Array.isArray(st[k])&&st[k].length<=200&&st[k].every(named))&&["fruta","bfprot","bfcarb","grasa","snack","pre"].every(k=>st[k]===undefined||st[k]===null||named(st[k]))
},
normalizeImportedPlate(it,usedIds){
  if(!it||typeof it!=="object"||Array.isArray(it)||MisPlatos.importHasForbiddenKeys(it))return null;
  if(typeof it.text!=="string"||!it.text.trim()||it.text.length>20000)return null;
  const type=MisPlatos.importedPlateType(it);
  if(!type)return null;
  const lines=it.lines===undefined?it.text.split(NL).slice(2).map(x=>x.replace(/^•\s*/,"")).filter(Boolean):it.lines;
  if(!Array.isArray(lines)||lines.length>200||lines.some(x=>typeof x!=="string"||x.length>2000))return null;
  const optional=(v,max)=>v===undefined||v===null||typeof v==="string"&&v.length<=max;
  if(!optional(it.title,500)||!optional(it.note,1000)||!optional(it.sig,20000)||!optional(it.savedAt,100)||!optional(it.recipeSourceId,200))return null;
  if(it.fav!==undefined&&typeof it.fav!=="boolean")return null;
  if(it.cooked!==undefined&&!(Number.isInteger(it.cooked)&&it.cooked>=0&&it.cooked<=100000))return null;
  if(it.recipeIngredients!==undefined&&!(Array.isArray(it.recipeIngredients)&&it.recipeIngredients.length<=200&&it.recipeIngredients.every(x=>typeof x==="string"&&x.length<=100)))return null;
  if(it.state!==undefined&&!MisPlatos.validImportedState(it.state))return null;
  let id=typeof it.id==="string"&&/^[A-Za-z0-9_.:-]{1,120}$/.test(it.id)?it.id:null;
  if(!id||usedIds.has(id)){
    do{
      id=Date.now()+"_"+Math.random().toString(36).slice(2,9)
    }while(usedIds.has(id))
  }
  usedIds.add(id);
  const out=JSON.parse(JSON.stringify(it));
  out.id=id;
  out.type=type;
  out.lines=lines.slice();
  return out
},
importPlatesFile(file){
  if(file.size>10000000){
    savedStatus("El archivo supera el límite de 10 MB. No se importó nada.");
    return
  }
  const r=new FileReader();
  r.onload=()=>{
    let arr;
    try{
      arr=JSON.parse(r.result)
    }catch(e){
      savedStatus("Archivo inválido. Debe ser un JSON exportado por la app.");
      return
    }
    if(!Array.isArray(arr)||arr.length>5000){
      savedStatus("Archivo inválido. Debe ser un JSON exportado por la app.");
      return
    }
    const cur=MisPlatos.loadSaved();
    const seen=new Set(cur.map(x=>x.sig||x.text));
    const usedIds=new Set(cur.map(x=>x&&x.id).filter(x=>typeof x==="string"));
    let added=0,existing=0,invalid=0;
    for(const raw of arr){
      const it=MisPlatos.normalizeImportedPlate(raw,usedIds);
      if(!it){
        invalid++;
        continue
      }
      const key=it.sig||it.text;
      if(seen.has(key)){
        existing++;
        continue
      }
      seen.add(key);
      cur.push(it);
      added++
    }
    if(added&&!MisPlatos.persistSaved(cur)){
      savedStatus("No se pudo guardar la importación (espacio insuficiente). Tus platos no se modificaron.");
      return
    }
    renderSaved();
    const parts=["Importados "+added+" plato"+(added===1?"":"s")+" nuevo"+(added===1?"":"s")+"."];
    if(existing)parts.push(existing+" ya estaba"+(existing===1?"":"n")+" guardado"+(existing===1?"":"s")+".");
    if(invalid)parts.push(invalid+" omitido"+(invalid===1?"":"s")+" por formato inválido.");
    savedStatus(parts.join(" "))
  };
  r.onerror=()=>savedStatus("No se pudo leer el archivo.");
  r.readAsText(file)
}
};
const SKEY="miPlatoFacil_saved";
let savedStatusTimer=null;
function savedStatus(msg){
  const s=document.getElementById("savedStatus");
  if(!s)return;
  s.textContent=msg;
  // v15.3: si se actuó desde el detalle de la comida, el aviso también se ve ahí.
  const det=document.getElementById("comidaEstado");
  if(det&&stack.at(-1)==="comida")det.textContent=msg;
  clearTimeout(savedStatusTimer);
  savedStatusTimer=setTimeout(()=>{
    s.textContent=""
  },3600)
}
// Guarda la comida armada. Desde la v15 el nombre (la hoja "Guardar comida") va en note, el campo de "Renombrar".
function renameSaved(id){
  const a=MisPlatos.loadSaved();
  const it=a.find(x=>x.id===id);
  if(!it)return;
  const cur=it.note||mealName(it);
  const val=window.prompt("Nombre de esta comida:",cur);
  if(val===null)return;
  it.note=val.trim();
  MisPlatos.persistSaved(a);
  renderSaved();
  savedStatus(it.note?"Nota guardada.":"Nota eliminada.")
}
// Lo cociné de un plato: suma el contador, como siempre, y desde la v15.5 también anota la preparación de hoy en el
// historial (el mismo formato que una receta), así se ve en el Registro. Deshacer vuelve las dos cosas.
function savedCard(item){
  const card=ce("div","summary__line");
  const head=ce("div",null);
  head.append(ce("strong",null,(item.fav?"★ ":"")+mealName(item)));
  const lines=(Array.isArray(item.lines)?savedItemLines(item):(item.text?item.text.split(NL).slice(1).map(x=>x.replace(/^•\s*/,"")):[])).map(textoCorregido);
  const ul=ce("ul");
  ul.style.margin="6px 0 0";
  ul.style.paddingLeft="18px";
  ul.style.color="var(--muted)";
  ul.style.fontSize="13px";
  lines.forEach(t=>ul.append(ce("li",null,t)));
  const c=item.cooked||0;
  const meta=ce("div",null,MisPlatos.fmtWhen(item.savedAt)+(c>0?" · Comido "+c+" ve"+(c===1?"z":"ces"):""));
  meta.style.color="var(--muted)";
  meta.style.fontSize="12px";
  meta.style.marginTop="6px";
  const open=expandedSaved.has(item.id);
  const tog=ce("button","button button--soft saved-toggle",(open?"Opciones ▴":"Opciones ▾"));
  tog.type="button";
  tog.dataset.toggleActions=item.id;
  tog.setAttribute("aria-expanded",String(open));
  const acts=ce("div","summary-actions"+(open?"":" is-hidden"));
  const bCook=ce("button","button button--soft","Lo comí");
  bCook.type="button";
  bCook.dataset.cookSaved=item.id;
  const bFav=ce("button","button button--soft",item.fav?"★ Favorito":"☆ Favorito");
  bFav.type="button";
  bFav.dataset.favSaved=item.id;
  bFav.setAttribute("aria-pressed",String(!!item.fav));
  const bNote=ce("button","button button--soft","Renombrar");
  bNote.type="button";
  bNote.dataset.renameSaved=item.id;
  const bCopy=ce("button","button button--soft","Copiar");
  bCopy.type="button";
  bCopy.dataset.copySaved=item.id;
  const bDel=ce("button","button button--danger","Eliminar");
  bDel.type="button";
  bDel.dataset.delSaved=item.id;
  acts.append(bCook,bFav,bNote,bCopy,bDel);
  card.append(head,ul,meta,tog,acts);
  return card
}
// Mis comidas (v14.9.92): una sola biblioteca con los platos guardados y las recetas propias.
// Solo muestra: no cambia ni mezcla datos. Las copias que se crean al asignar una receta al plan
// (guardan nombre e ingredientes por si la receta se borra) se ven en el modo completo.
let savedKind="todo";
function renderSaved(){
  const list=document.getElementById("savedList"),hint=document.getElementById("savedHint");
  if(!list)return;
  const a=MisPlatos.loadSaved(),q=normalizeSearchText(savedQuery);
  let store={},storeError="",amounts={};
  try{
    store=loadRecipeDetails()
  }catch(err){
    storeError=err.message
  }
  try{
    amounts=loadRecipeAmounts()
  }catch(err){
  }
  // Si las recetas no se pueden leer, las copias del plan no se tratan como "receta borrada".
  const plates=a.filter(x=>!x.recipeSourceId&&(savedKind==="semana"?!!x.deLaSemana:!x.deLaSemana)),copies=a.filter(x=>x.recipeSourceId),orphans=storeError?[]:copies.filter(x=>!Object.prototype.hasOwnProperty.call(store,x.recipeSourceId)),recipes=Object.values(store).sort((x,y)=>x.title.localeCompare(y.title,"es"));
  const plan=loadPlan(),planned=new Set();
  DAYS.forEach(([d])=>SLOTS.forEach(([s])=>{
    const id=plan[d]&&plan[d][s];if(id)planned.add(id)
  }));
  const recipesInPlan=new Set(copies.filter(x=>planned.has(x.id)).map(x=>x.recipeSourceId));
  const platesF=MisPlatos.sortSaved(plates.filter(it=>MisPlatos.matchSaved(it,q))).sort((x,y)=>(y.fav?1:0)-(x.fav?1:0)),recipesF=recipes.filter(r=>MisPlatos.matchSavedRecipe(r,amounts,q)),orphansF=orphans.filter(it=>MisPlatos.matchSaved(it,q)),copiesF=copies.filter(it=>!orphans.includes(it)&&MisPlatos.matchSaved(it,q));
  document.querySelectorAll("[data-saved-kind]").forEach(b=>{
    const on=b.dataset.savedKind===savedKind;b.classList.toggle("is-selected",on);b.setAttribute("aria-pressed",String(on))
  });
  const nP=plates.length,nR=storeError?copies.length:recipes.length+orphans.length,plural=(n,one,many)=>n+" "+(n===1?one:many);
  if(hint){
    if(!nP&&!nR)hint.textContent="";
    else if(q)hint.textContent="Encontré "+plural((savedKind==="recetas"?0:platesF.length)+(savedKind==="platos"?0:recipesF.length+orphansF.length),"comida","comidas")+".";
    else hint.textContent="Tenés "+plural(nP+nR,"comida guardada","comidas guardadas")+"."
  }
  // Ronda 7 (O-02): sin comidas, una frase y una sola acción principal ("+ Nueva"); el buscador y los filtros no tienen nada que buscar.
  const vacia=!nP&&!nR&&!copies.length&&!storeError;
  const pantalla=document.getElementById("misplatos");
  if(pantalla)pantalla.classList.toggle("is-vacia",vacia);
  // Ronda 8 (U-08): con comidas, "+ Nueva" es secundaria; sin ninguna es la única acción de la pantalla y sigue siendo la principal (R7-O-02).
  const nueva=document.querySelector("#misplatos [data-comida-nueva]");
  if(nueva){nueva.classList.toggle("button--primary",vacia);nueva.classList.toggle("button--secondary",!vacia)}
  if(vacia){
    list.replaceChildren(Interfaz.emptyState("recetas","Todavía no guardaste comidas","Tocá + Nueva para armar un plato o escribir una receta."));
    return
  }
  // v15.3: una sola lista con la misma tarjeta para platos y recetas (39-comidas.js). Los datos siguen separados:
  // el adaptador solo los lee. Las copias de recetas borradas se ven como recetas, con su aviso.
  const comidas=[];
  if(savedKind!=="recetas")comidas.push(...platesF.map(comidaDesdePlato));
  if(savedKind!=="platos"&&savedKind!=="semana"){
    if(storeError)comidas.push(...copies.filter(it=>MisPlatos.matchSaved(it,q)).map(it=>comidaDesdeCopia(it,"")));
    else{
      comidas.push(...recipesF.map(r=>comidaDesdeReceta(r,amounts,recipesInPlan.has(r.id))));
      comidas.push(...orphansF.map(it=>comidaDesdeCopia(it,"Copia del plan: la receta original se borró.")))
    }
  }
  // Ronda 8 (U-08): los filtros de la hoja (tiempo, equipo, tipo, momento, dificultad y despensa) valen también acá.
  if(typeof Explorar!=="undefined"&&Explorar.activos()){const sin=comidas.length;const ok=comidas.filter(Explorar.cumpleComida);comidas.length=0;comidas.push(...ok);if(!ok.length&&sin&&hint)hint.textContent="Ninguna comida cumple los filtros. Tocá Filtrar → Borrar filtros."}
  if(typeof Explorar!=="undefined")Explorar.pintarGuardadas();
  const nodes=[];
  if(storeError&&savedKind!=="platos")nodes.push(ce("p","screen__hint",storeError));
  if(comidas.length)nodes.push(...ordenarComidas(comidas).map(tarjetaComida));
  else nodes.push(ce("p","screen__hint",q?"Ninguna comida coincide con tu búsqueda.":savedKind==="recetas"?"Todavía no tenés recetas. Tocá + Nueva → Escribir receta.":savedKind==="platos"?"Todavía no guardaste platos. Armá una comida y tocá Guardar.":"Todavía no guardaste comidas."));
  if(savedKind!=="platos"&&savedKind!=="semana"&&!storeError&&copiesF.length){
    // v19.9 (R5-G-01): a la vista, sin desplegable.
    const box=ce("div","home-group saved-recipes");
    box.setAttribute("data-avanzado","misplatos");
    box.append(ce("h3","plan-day__title","Copias de recetas usadas en el plan ("+copiesF.length+")"),ce("p","screen__hint","Se crean al asignar una receta al plan y guardan su nombre e ingredientes por si la receta se borra."),...copiesF.map(savedCard));
    nodes.push(box)
  }
  list.replaceChildren(...nodes)
}
// Acciones de la biblioteca: filtro y botones de las recetas.
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  if(b.dataset.savedKind){
    savedKind=b.dataset.savedKind;
    renderSaved();
    return
  }
  const view=b.dataset.savedRecipeView,edit=b.dataset.savedRecipeEdit,plan=b.dataset.savedRecipePlan;
  try{
    if(view){
      go("ingredientes");
      showRecipeView("browse");
      recipeReadReturnTo="misplatos";
      showRecipeRead(view)
    }else if(edit){
      go("ingredientes");
      recipeDetailsEditing=edit;
      renderRecipeDetails();
      showRecipeView("editor")
    }else if(plan)planSavedRecipe(plan)
  }catch(err){
    savedStatus(err.message)
  }
});
// "Planificar": abre Semana con el selector del almuerzo de hoy, ya buscando la receta elegida (desde la v19.1; antes iba a "Buscar en mis recetas").
function planSavedRecipe(id){
  let titulo="";
  try{
    titulo=(loadRecipeDetails()[id]||{}).title||""
  }catch(e){
  }
  if(activeTab!=="semana")openTab("semana");
  go("plan");
  abrirSelector(todayPlanDay(),"almuerzo");
  const buscar=document.getElementById("selectorBuscar");
  if(buscar&&titulo){
    buscar.value=titulo;
    buscar.dispatchEvent(new Event("input",{bubbles:true}))
  }
}
const IMPORT_PLATE_TYPES=["desayuno","plato","snack","pre"];
