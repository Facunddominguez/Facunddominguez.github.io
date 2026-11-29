// Mi Plato Fácil · Tema claro/oscuro y piezas de interfaz reutilizables.
// Parte 3: los archivos se unen en orden según su número, que define el orden de arranque.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como Interfaz.nombre().
var Interfaz={
prefersDark(){
  try{
    return window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches
  }catch(e){
    return false
  }
},
autoIsDark(){
  const h=new Date().getHours();
  return h>=19||h<7
},
getThemeMode(){
  try{
    return localStorage.getItem(TKEY)||"auto"
  }catch(e){
    return "auto"
  }
},
resolveTheme(mode){
  if(mode==="dark")return "dark";
  if(mode==="light")return "light";
  return (Interfaz.autoIsDark()||Interfaz.prefersDark())?"dark":"light"
},
applyTheme(){
  const mode=Interfaz.getThemeMode(),eff=Interfaz.resolveTheme(mode);
  document.documentElement.setAttribute("data-theme",eff);
  const btn=document.getElementById("themeToggle");
  if(btn){
    const icon=eff==="dark"?"luna":"sol",label=mode==="auto"?"Auto":(mode==="dark"?"Oscuro":"Claro");
    const ico=btn.querySelector(".tool-button__emoji"),lab=btn.querySelector(".tool-button__label");
    if(ico&&lab){ico.replaceChildren(Iconos.el(icon,"ico--lg"));lab.textContent="Tema: "+label}else btn.textContent=label;
    btn.setAttribute("aria-label","Tema: "+label+". Tocar para cambiar")
  }
},
setThemeMode(m){
  try{
    localStorage.setItem(TKEY,m)
  }catch(e){
  }
  Interfaz.applyTheme()
},
cycleTheme(){
  const order=["auto","light","dark"],cur=Interfaz.getThemeMode();
  Interfaz.setThemeMode(order[(order.indexOf(cur)+1)%order.length])
},
getUiMode(){
  if(uiModeMemory)return uiModeMemory;
  try{
    return localStorage.getItem(UI_MODE_KEY)==="completo"?"completo":"simple"
  }catch(e){
    return "simple"
  }
},
isSimpleMode(){
  return Interfaz.getUiMode()==="simple"
},
emptyState(emoji,title,text,action){
  const w=ce("div","empty-state");
  w.append(Iconos.span("empty-state__emoji",emoji),ce("p","empty-state__title",title),ce("p","empty-state__text",text));
  if(action){
    const b=ce("button","button button--soft",action.label);
    b.type="button";
    b.dataset[action.key]=action.value||"";
    b.style.marginTop="14px";
    w.append(b)
  }
  return w
},
renderChoice(id,items,key,next){
  document.getElementById(id).replaceChildren(...items.map(([label,quantity])=>choice({
    label,quantity,key,next
  })))
},
renderMulti(id,items,key){
  document.getElementById(id).replaceChildren(...items.map(label=>choice({
    label,key,multi:true
  })))
},
protBtn(fullName){
  const b=ce("button","choice");
  b.type="button";
  b.dataset.name=fullName;
  b.dataset.multi="proteinas";
  b.setAttribute("aria-pressed","false");
  let disp=fullName.indexOf(OCC)===0?fullName.slice(OCC.length):fullName;
  if(fullName.indexOf(OCC)===0&&disp)disp=disp.charAt(0).toUpperCase()+disp.slice(1);
  b.append(ce("span","choice__title",disp));
  return b
},
renderProteins(){
  const box=document.getElementById("boxp");
  if(!box)return;
  const main=data.proteinas.filter(x=>x.indexOf("Opción ocasional:")!==0);
  const occ=data.proteinas.filter(x=>x.indexOf("Opción ocasional:")===0);
  const nodes=[];
  nodes.push(ce("p","home-section-label","Proteínas principales"));
  main.forEach(n=>nodes.push(Interfaz.protBtn(n)));
  if(occ.length){
    nodes.push(ce("p","home-section-label","Opción ocasional"));
    occ.forEach(n=>nodes.push(Interfaz.protBtn(n)))
  }
  box.replaceChildren(...nodes)
},
liList(target,items){
  target.replaceChildren(...items.map(x=>ce("li",null,x)))
},
snackLabel(x){
  return x[1]?`${x[0]} · ${x[1]}`:x[0]
},
snackList(target,items){
  target.replaceChildren(...items.map(x=>{
    const li=ce("li",null,Interfaz.snackLabel(x));if(target===el.adviceSnacks)li.append(adviceFavButton("snack",Interfaz.snackLabel(x)));return li
  }))
},
methodCards(target,items){
  target.replaceChildren(...items.map(x=>ce("li","advice-card-item",`${x}: ${data.cookingTips[x]||""}`)))
},
ideaBoton(obj,texto){
  const t=obj?obj.text:String(texto);
  if(!obj)return document.createTextNode(t);
  const b=ce("button","idea-link",t);
  b.type="button";
  b.dataset.ideaOpen=t;
  return b
},
renderMenuList(target,items,showTags=false){
  target.replaceChildren(...items.map(item=>{
    const obj=typeof item==="string"?data.menuCatalog.find(x=>x.text===item):item;const li=ce("li");li.append(Interfaz.ideaBoton(obj,item));if(target===el.menuIdeas||target.id==="menuSearchList")li.append(adviceFavButton("menu",obj?obj.text:item));if(showTags&&obj&&obj.tags){
      const wrap=ce("div","menu-item-tags");obj.tags.slice(0,5).forEach(t=>wrap.append(ce("span","tag-chip",t)));li.append(wrap)
    }
    try{
      // Etapa 29: "Económica" si el costo por porción está en el tercio más barato de las ideas de su tipo.
      if(obj&&IdeasHoja.esEconomica(obj))li.append(ce("span","tag-chip tag-chip--eco","Económica"))
    }catch(e){
    }return li
  }))
}
};
const TKEY="miPlatoFacil_theme";
// Modo simple (predeterminado) o completo. Solo cambia qué herramientas se ven: no borra ni cambia datos.
// Es un ajuste de cada dispositivo, como la clave de IA: no va en los respaldos (así siguen sirviendo en versiones anteriores).
const UI_MODE_KEY="miPlatoFacil_uiMode_v1";
let uiModeMemory=null;
function applyUiMode(){
  document.documentElement.setAttribute("data-modo",Interfaz.getUiMode())
}
applyUiMode();
function ce(t,c,txt){
  const e=document.createElement(t);
  if(c)e.className=c;
  if(txt!==undefined)e.textContent=txt;
  return e
}
function choice({
  label,quantity="",key,next,multi=false
}){
  const b=ce("button","choice");
  b.type="button";
  b.dataset.name=label;
  b.dataset.quantity=quantity;
  if(multi){
    b.dataset.multi=key;
    b.setAttribute("aria-pressed","false")
  }else{
    b.dataset.pick=key;
    b.dataset.next=next
  }
  b.append(ce("span","choice__title",opcionVisible(label)));
  if(quantity)b.append(ce("span","quantity",cantidadVisible(quantity)));
  return b
}
const OCC="Opción ocasional: ";
// Una idea del catálogo que se puede tocar: abre su detalle (Guardar y Agregar a la semana, 37-ideas-y-hoja.js).
