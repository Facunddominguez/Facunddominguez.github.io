// Mi Plato Fácil · Productos extra de la lista de compras.
// Parte 18: los archivos se unen en orden según su número, que define el orden de arranque.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como ProductosExtra.nombre().
var ProductosExtra={
// Ronda 8 (U-06): "+ Agregar algo" y cada renglón agregado abren una hoja con producto y cantidad (la misma de siempre, movida a la hoja mientras está abierta).
// Un renglón agregado deja editar y borrar en su hoja; borrar pide confirmación (botón con borde rojo oscuro).
abrirHoja(id){
  const form=document.getElementById("manualShoppingForm"),panel=document.getElementById("manualShoppingPanel");
  if(!form||!panel)return;
  ProductosExtra.resetManualShoppingForm();
  let item=null;
  if(id){
    item=loadManualShopping().find(x=>x.id===id)||null;
    if(item){
      manualShopEditing=item.id;
      document.getElementById("manualShopName").value=item.name;
      document.getElementById("manualShopAmount").value=item.amount;
      document.getElementById("manualShopSubmit").textContent="Guardar"
    }
  }
  document.querySelector("[data-manual-cancel]").classList.add("is-hidden");
  const botones=[];
  if(item)botones.push(["Borrar","button--danger",b=>{
    if(!b.dataset.confirmar){b.dataset.confirmar="1";b.textContent="¿Borrar "+item.name+"? Tocá otra vez";return}
    const todos=loadManualShopping();
    if(persistManualShopping(todos.filter(x=>x.id!==item.id))){
      ProductosExtra.resetManualShoppingForm();renderManualShopping();document.getElementById("manualShopStatus").textContent="Quitado: "+item.name+".";hoja.cerrar()
    }
  }]);
  // Dentro de la hoja, "Agregar" (o "Guardar") es la acción principal; al cerrar vuelve a ser la de siempre.
  const enviar=document.getElementById("manualShopSubmit");
  enviar.classList.replace("button--soft","button--primary");
  hoja.abrir({titulo:item?"Editar producto":"Agregar algo",contenido:[form],botones,foco:!item});
  hoja.avisarAlCerrar(()=>{enviar.classList.replace("button--primary","button--soft");panel.append(form);ProductosExtra.resetManualShoppingForm()})
},
resetManualShoppingForm(){
  manualShopEditing=null;
  document.getElementById("manualShoppingForm").reset();
  document.getElementById("manualShopSubmit").textContent="Agregar";
  document.querySelector("[data-manual-cancel]").classList.add("is-hidden")
}
};
const MANUAL_SHOP_KEY="miPlatoFacil_manualShopping_v1";
let manualShopEditing=null;
function loadManualShopping(){
  try{
    const a=JSON.parse(localStorage.getItem(MANUAL_SHOP_KEY)||"[]");
    return Array.isArray(a)?a.filter(x=>x&&typeof x.id==="string"&&typeof x.name==="string"&&x.name.trim()).map(x=>({
      id:x.id,name:x.name.slice(0,100),amount:typeof x.amount==="string"?x.amount.slice(0,80):"",done:x.done===true
    })):[]
  }catch(e){
    return []
  }
}
function persistManualShopping(a){
  try{
    localStorage.setItem(MANUAL_SHOP_KEY,JSON.stringify(a));
    return true
  }catch(e){
    document.getElementById("manualShopStatus").textContent="No se pudo guardar. Revisá el almacenamiento del dispositivo.";
    return false
  }
}
function renderManualShopping(){
  const box=document.getElementById("manualShopList"),a=loadManualShopping();
  box.replaceChildren(...a.map(item=>{
    const row=ce("div","manual-shop-row"),remove=ce("button","filter-chip filter-chip--danger");remove.innerHTML=Iconos.svg("basura","ico--sm");remove.type="button";remove.dataset.manualDelete=item.id;remove.setAttribute("aria-label","Eliminar "+item.name);remove.title="Eliminar producto";const label=ce("label","shop-item"+(item.done?" is-done":"")),check=ce("input");check.type="checkbox";check.checked=item.done;check.dataset.manualCheck=item.id;const text=ce("button",null,item.name+(item.amount?" · "+item.amount:""));text.type="button";text.dataset.manualAbrir=item.id;text.setAttribute("aria-label","Editar o borrar: "+item.name);if(item.done)text.style.textDecoration="line-through";text.className="manual-shop-nombre";label.append(check,text);const edit=ce("button","filter-chip");edit.innerHTML=Iconos.svg("editar","ico--sm");edit.type="button";edit.title="Editar producto";edit.className+=" manual-shop-oculto";remove.className+=" manual-shop-oculto";edit.dataset.manualEdit=item.id;edit.setAttribute("aria-label","Editar "+item.name);row.append(label,edit,remove);return row
  }));
  if(!a.length)box.append(ce("p","screen__hint","Nada agregado a mano."))
}
function manualShoppingText(){
  return loadManualShopping().filter(x=>!x.done).map(x=>"• "+x.name+(x.amount?" ("+x.amount+")":"")).join(NL)
}
document.getElementById("manualShoppingForm").addEventListener("submit",e=>{
  e.preventDefault();const name=document.getElementById("manualShopName").value.trim(),amount=document.getElementById("manualShopAmount").value.trim(),status=document.getElementById("manualShopStatus");if(!name){
    status.textContent="Escribí un producto.";return
  }const a=loadManualShopping();if(manualShopEditing){
    const item=a.find(x=>x.id===manualShopEditing);if(!item){
      status.textContent="El producto ya no está disponible. Cancelá la edición.";return
    }item.name=name;item.amount=amount
  }else a.push({
    id:Date.now().toString(36)+"_"+Math.random().toString(36).slice(2),name,amount,done:false
  });if(persistManualShopping(a)){
    ProductosExtra.resetManualShoppingForm();renderManualShopping();status.textContent="Producto guardado.";if(typeof hoja!=="undefined"&&hoja.abierta()&&hoja.elemento.contains(document.getElementById("manualShoppingForm")))hoja.cerrar()
  }
});
document.addEventListener("change",e=>{
  if(!e.target.dataset.manualCheck)return;const a=loadManualShopping(),item=a.find(x=>x.id===e.target.dataset.manualCheck);if(item){
    item.done=e.target.checked;if(persistManualShopping(a))renderManualShopping();else e.target.checked=!e.target.checked
  }
});
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;if(b.dataset.manualAbrir!==undefined){e.preventDefault();return ProductosExtra.abrirHoja(b.dataset.manualAbrir||null)}if(b.dataset.manualCancel!==undefined)return ProductosExtra.resetManualShoppingForm();if(b.dataset.manualEdit){
    const item=loadManualShopping().find(x=>x.id===b.dataset.manualEdit);if(item){
      manualShopEditing=item.id;document.getElementById("manualShopName").value=item.name;document.getElementById("manualShopAmount").value=item.amount;document.getElementById("manualShopSubmit").textContent="Guardar cambios";document.querySelector("[data-manual-cancel]").classList.remove("is-hidden");document.getElementById("manualShopName").focus()
    }
  }if(b.dataset.manualDelete){
    // Sin confirmación y, desde la v19.8 (R5-K-01), sin Deshacer en Compras.
    const todos=loadManualShopping(),quitado=todos.find(x=>x.id===b.dataset.manualDelete);if(!quitado)return;if(persistManualShopping(todos.filter(x=>x.id!==quitado.id))){
      if(manualShopEditing===quitado.id)ProductosExtra.resetManualShoppingForm();renderManualShopping();document.getElementById("manualShopStatus").textContent="Quitado: "+quitado.name+"."
    }
  }
});
Existencias.startupGuard("Productos extra",renderManualShopping);
