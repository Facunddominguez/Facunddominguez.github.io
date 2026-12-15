// Mi Plato Fácil · Explorar (Ronda 8, Etapa 76): el catálogo de recetas con buscador, filas por categoría, filtros en una hoja y "Agregar a la semana" en 3 toques.
// Reemplaza a "Ideas" como entrada de Recetas → Explorar. La pantalla vieja (buscar por tiempo y método, "con lo que tengo", ideas de la IA, consejos de menú,
// cocción, snacks y pre-entreno) sigue a un toque en "Búsqueda avanzada": no se elimina ninguna función.
// Parte 60: los archivos se unen en orden según su número, que define el orden de arranque.
var Explorar={
consulta:"",
filtros:{tiempo:null,equipos:[],tipo:null,momento:null,dificultad:null,tengo:false},
_indice:null,
// Sin tildes, mayúsculas ni plural simple ("milanesas" → "milanesa").
singular(p){
  return p.length>3&&p.endsWith("s")?p.slice(0,-1):p
},
palabras(texto){
  return normalizeSearchText(texto).replace(/[^a-z0-9ñ ]/g," ").split(/\s+/).filter(Boolean).map(Explorar.singular)
},
ideas(){
  return data.menuCatalog.concat(data.desayunoCatalog||[]).filter(i=>i&&i.text&&Array.isArray(i.cantidades))
},
// El texto buscable de cada idea: nombre, nombre corto, ingredientes, etiquetas y tags (se arma una vez por cantidad de ideas).
indice(){
  const todas=Explorar.ideas();
  if(!Explorar._indice||Explorar._indice.n!==todas.length){
    Explorar._indice={n:todas.length,filas:todas.map(idea=>({idea,texto:" "+Explorar.palabras([idea.text,idea.corto||"",idea.cantidades.map(c=>c[0]).join(" "),(idea.etiquetas||[]).join(" "),(idea.tags||[]).join(" ")].join(" ")).join(" ")+" "}))}
  }
  return Explorar._indice.filas
},
buscar(consulta){
  const t=Explorar.palabras(consulta);
  // Plural en "-es" ("limones", "panes"): si "limone" no está, se prueba sin la "e".
  // Ronda 8 (Etapa 79): se coincide por comienzo de palabra ("sal" encuentra "sal" y "salsa", pero no "ensalada"); el texto del índice lleva un espacio antes de cada palabra.
  const esta=(f,x)=>f.texto.includes(" "+x)||(x.length>3&&x.endsWith("e")&&f.texto.includes(" "+x.slice(0,-1)));
  return Explorar.indice().filter(f=>t.every(x=>esta(f,x))).map(f=>f.idea)
},
// ---- filtros ----
activos(){
  const f=Explorar.filtros;
  return (f.tiempo?1:0)+f.equipos.length+(f.tipo?1:0)+(f.momento?1:0)+(f.dificultad?1:0)+(f.tengo?1:0)
},
minutosDe(idea){
  return Receta.minutos(idea)||idea.minutos||0
},
// Lo que tenés en la despensa: la mitad de los ingredientes (sin contar los básicos de alacena) o más.
conLoQueTengo(idea){
  try{
    const tengo=MarcasDespensa.pantryMarkedMatcher(),stock=Object.values(loadStockQuantities()).filter(s=>s.quantity>0).map(s=>ingredientKey(s.name));
    const nombres=idea.cantidades.map(c=>c[0]).filter(n=>!esBasicoDeAlacena(n));
    if(!nombres.length)return false;
    const hay=nombres.filter(n=>tengo.has(n)||stock.includes(ingredientKey(n))).length;
    return hay>0&&hay/nombres.length>=0.5
  }catch(e){return false}
},
cumple(idea){
  const f=Explorar.filtros,m=Explorar.minutosDe(idea);
  if(f.tiempo==="20"&&m>20)return false;
  if(f.tiempo==="40"&&m>40)return false;
  if(f.tiempo==="mas"&&m<=40)return false;
  if(f.equipos.length&&!Receta.formas(idea).some(x=>x.equipos.some(e=>f.equipos.includes(e))))return false;
  if(f.tipo&&(idea.estilo==="casero"?"casero":"equilibrado")!==f.tipo)return false;
  const des=!!idea.desayuno,et=idea.etiquetas||[];
  if(f.momento==="desayuno"&&!(des&&et.includes("desayuno")))return false;
  if(f.momento==="merienda"&&!(des&&et.includes("merienda")))return false;
  if(f.momento==="almuerzo-cena"&&des)return false;
  if(f.dificultad&&idea.dificultad!==f.dificultad)return false;
  if(f.tengo&&!Explorar.conLoQueTengo(idea))return false;
  return true
},
// Por qué una idea se ve apagada: la dieta o la cocina ("Necesita horno"); "" si se puede.
motivo(idea){
  try{return dietaMotivo(textoDeIdea(idea))||Equipos.motivoIdea(idea)}catch(e){return ""}
},
// ---- las filas por categoría ----
FILAS:[
  ["estacion","De estación",i=>typeof Estacion!=="undefined"&&Estacion.deLista(i.cantidades.map(c=>c[0])).length>0],
  ["rapidas","Rápidas, 20 min o menos",i=>Explorar.minutosDe(i)<=20],
  ["clasicos","Clásicos de casa",i=>i.estilo==="casero"],
  ["horno","Al horno",i=>Receta.formas(i).some(f=>f.principal&&f.equipos.includes("horno"))],
  ["dosdias","Cociná una vez, comé dos días",i=>(i.etiquetas||[]).includes("rinde para dos días")],
  ["desayunos","Desayunos y meriendas",i=>!!i.desayuno],
  ["vegetarianas","Vegetarianas",i=>(i.etiquetas||[]).includes("vegetariano")]
],
tarjeta(idea){
  const b=ce("button","explorar-card");b.type="button";b.dataset.explorarIdea=idea.text;
  const motivo=Explorar.motivo(idea),datos=[Explorar.minutosDe(idea)+" min"];
  let costo=null;
  try{costo=Bienvenida.costoPorPorcionDeIdea(idea)}catch(e){}
  if(costo)datos.push("≈ $"+Math.round(costo).toLocaleString("es-AR"));
  b.append(ce("strong","explorar-card__nombre",idea.corto||idea.text),ce("span","explorar-card__datos",datos.join(" · ")));
  if(idea.estilo==="casero")b.append(ce("span","explorar-card__etiqueta","Clásico de casa"));
  if(motivo){b.classList.add("is-apagado");b.append(ce("span","explorar-card__motivo",motivo));b.setAttribute("aria-label",(idea.corto||idea.text)+". "+motivo)}
  try{b.append(Platito.el({componentes:IdeasHoja.nombresDeIdea(idea),state:IdeasHoja.ideaComoComida(idea)},44))}catch(e){}
  return b
},
// ---- la pantalla ----
abrir(){
  if(activeTab!=="miscomidas")openTab("miscomidas");
  // Ronda 8 (Etapa 79): desde "Búsqueda avanzada" se vuelve a la Explorar que ya está en la pila, sin apilar otra.
  const i=stack.lastIndexOf("explorar");
  if(i>=0&&stack.at(-1)!=="explorar"){stack.length=i+1;go("explorar")}
  else if(stack.at(-1)!=="explorar")go("explorar");
  Explorar.pintar()
},
pintar(){
  const filas=document.getElementById("explorarFilas");
  if(!filas)return;
  const q=document.getElementById("explorarBuscar"),n=Explorar.activos(),buscando=!!Explorar.consulta.trim()||n>0;
  if(q&&q.value!==Explorar.consulta)q.value=Explorar.consulta;
  document.getElementById("explorarLimpiar").hidden=!Explorar.consulta;
  Explorar.etiquetaFiltrar();
  const res=document.getElementById("explorarResultados"),vacio=document.getElementById("explorarVacio"),cuenta=document.getElementById("explorarCuenta");
  filas.hidden=buscando;res.hidden=!buscando;cuenta.hidden=!buscando;
  if(buscando){
    let r=Explorar.consulta.trim()?Explorar.buscar(Explorar.consulta):Explorar.ideas();
    r=r.filter(Explorar.cumple);
    // Lo que se puede hacer primero; lo apagado, al final.
    const ok=r.filter(i=>!Explorar.motivo(i)),mal=r.filter(i=>Explorar.motivo(i));
    r=ok.concat(mal);
    cuenta.textContent=r.length===1?"1 receta":r.length>60?"Mostrando 60 de "+r.length+" recetas: escribí o filtrá para acotar":r.length+" recetas";
    res.replaceChildren(...r.slice(0,60).map(Explorar.tarjeta));
    vacio.hidden=r.length>0
  }else{
    vacio.hidden=true;
    const todas=Explorar.ideas();
    filas.replaceChildren(...Explorar.FILAS.map(([id,titulo,pred])=>{
      const l=todas.filter(pred);
      if(!l.length)return null;
      const s=ce("section","explorar-seccion");s.dataset.explorarFila=id;
      s.append(ce("h3","explorar-seccion__titulo",titulo));
      const fila=ce("div","explorar-fila");
      fila.append(...l.slice(0,12).map(Explorar.tarjeta));
      s.append(fila);
      return s
    }).filter(Boolean))
  }
},
// ---- Mis comidas (Ronda 8, U-08): la misma hoja de filtros y el orden en ⋯ ----
// Una comida guardada (el modelo de tarjetaComida) cumple los filtros según lo que se sabe de ella: minutos, equipos de su idea o de sus pasos, momento, tipo y despensa.
cumpleComida(c){
  const f=Explorar.filtros;
  if(!Explorar.activos())return true;
  let idea=null,item=null;
  try{item=c.origen==="plato"?MisPlatos.loadSaved().find(x=>x.id===c.id):null;idea=item?IdeasHoja.ideaDeComida(item):null}catch(e){}
  const m=idea?Explorar.minutosDe(idea):(c.minutos||0);
  if(f.tiempo==="20"&&!(m>0&&m<=20))return false;
  if(f.tiempo==="40"&&!(m>0&&m<=40))return false;
  if(f.tiempo==="mas"&&!(m>40))return false;
  if(f.equipos.length){
    let eq=[];
    if(idea)eq=Receta.formas(idea).flatMap(x=>x.equipos);
    else if(c.origen==="receta"){try{const r=loadRecipeDetails()[c.id];const mt=Equipos.metodos([r.title,(r.steps||[]).join(" ")].join(" "));if(mt.has("horno"))eq.push("horno");if(mt.has("sarten")||mt.has("olla"))eq.push("hornallas")}catch(e){}}
    if(!eq.some(e=>f.equipos.includes(e)))return false
  }
  if(f.tipo&&((c.etiquetas||[]).includes("Clásico de casa")?"casero":"equilibrado")!==f.tipo)return false;
  const des=item?item.type==="desayuno":(c.etiquetas||[]).includes("Desayuno o merienda");
  if(f.momento==="desayuno"&&!(des&&(!idea||(idea.etiquetas||[]).includes("desayuno"))))return false;
  if(f.momento==="merienda"&&!(des&&(!idea||(idea.etiquetas||[]).includes("merienda"))))return false;
  if(f.momento==="almuerzo-cena"&&des)return false;
  if(f.dificultad&&!(idea&&idea.dificultad===f.dificultad))return false;
  if(f.tengo){
    try{
      const tengo=MarcasDespensa.pantryMarkedMatcher(),stock=Object.values(loadStockQuantities()).filter(s=>s.quantity>0).map(s=>ingredientKey(s.name));
      const nombres=(c.componentes||[]).filter(n=>!esBasicoDeAlacena(n));
      const hay=nombres.filter(n=>tengo.has(n)||stock.includes(ingredientKey(n))).length;
      if(!(hay>0&&hay/nombres.length>=0.5))return false
    }catch(e){return false}
  }
  return true
},
etiquetaFiltrar(){
  const n=Explorar.activos();
  document.querySelectorAll("[data-explorar-filtrar]").forEach(b=>{b.textContent=n?"Filtrar · "+n:"Filtrar"})
},
// "Limpiar" solo aparece con texto escrito.
pintarGuardadas(){
  const q=document.getElementById("savedSearch"),l=document.querySelector("#misplatos [data-clear-search]");
  if(l)l.hidden=!(q&&q.value.trim());
  Explorar.etiquetaFiltrar()
},
abrirOrden(){
  const caja=ce("div","explorar-filtros"),g=ce("div","ideas-filtro");g.setAttribute("role","group");g.setAttribute("aria-label","Ordenar");
  g.append(ce("span","ideas-filtro__titulo","Ordenar por"));
  const fila=ce("div","filter-row");
  for(const [v,t] of [["reciente","Reciente"],["az","A–Z"],["tipo","Tipo"],["cocinado","Más comido"]]){
    const b=ce("button","filter-chip"+(savedSort===v?" is-selected":""),t);b.type="button";b.dataset.sort=v;b.setAttribute("aria-pressed",savedSort===v?"true":"false");fila.append(b)
  }
  g.append(fila);caja.append(g);
  hoja.abrir({titulo:"Ordenar",contenido:[caja],botones:[["Listo","button--primary",()=>hoja.cerrar()]],foco:false})
},
// ---- la hoja de filtros ----
GRUPOS:[
  ["tiempo","Tiempo",[["20","20 min o menos"],["40","40 min o menos"],["mas","Más de 40 min"]],false],
  ["equipos","Equipo",[["hornallas","Hornallas"],["horno","Horno"],["microondas","Microondas"],["freidora","Freidora de aire"]],true],
  ["tipo","Tipo de comida",[["equilibrado","Equilibradas"],["casero","Clásicos de casa"]],false],
  ["momento","Momento del día",[["desayuno","Desayuno"],["merienda","Merienda"],["almuerzo-cena","Almuerzo o cena"]],false],
  ["dificultad","Dificultad",[["facil","Fácil"],["media","Media"]],false]
],
abrirFiltros(){
  const caja=ce("div","explorar-filtros");
  const pintarCaja=()=>{
    const f=Explorar.filtros,n=Explorar.activos();
    // Ronda 8 (Etapa 79): al repintar la hoja el foco vuelve al mismo chip (si no, el teclado y el lector de pantalla lo pierden).
    const antes=document.activeElement&&caja.contains(document.activeElement)?(document.activeElement.dataset.explorarFiltro||document.activeElement.dataset.savedKind||(document.activeElement.dataset.explorarBorrar!==undefined?"borrar":"")):"";
    caja.replaceChildren();
    if(document.getElementById("misplatos")&&document.getElementById("misplatos").classList.contains("is-active")){
      const gk=ce("div","ideas-filtro");gk.setAttribute("role","group");gk.setAttribute("aria-label","Qué mostrar");gk.append(ce("span","ideas-filtro__titulo","Qué mostrar"));
      const fk=ce("div","filter-row");
      for(const [v,t] of [["todo","Todo"],["platos","Platos"],["recetas","Recetas"],["semana","De la semana"]]){const b=ce("button","filter-chip"+(savedKind===v?" is-selected":""),t);b.type="button";b.dataset.savedKind=v;b.setAttribute("aria-pressed",savedKind===v?"true":"false");fk.append(b)}
      gk.append(fk);caja.append(gk)
    }
    for(const [clave,titulo,opciones,multiple] of Explorar.GRUPOS){
      const g=ce("div","ideas-filtro");g.setAttribute("role","group");g.setAttribute("aria-label",titulo);
      g.append(ce("span","ideas-filtro__titulo",titulo));
      const fila=ce("div","filter-row");
      for(const [v,t] of opciones){
        const on=multiple?f.equipos.includes(v):f[clave]===v;
        const b=ce("button","filter-chip"+(on?" is-selected":""),t);b.type="button";b.dataset.explorarFiltro=clave+":"+v;b.setAttribute("aria-pressed",on?"true":"false");
        fila.append(b)
      }
      g.append(fila);caja.append(g)
    }
    const g=ce("div","ideas-filtro");
    const b=ce("button","filter-chip"+(f.tengo?" is-selected":""),"Con lo que tengo");b.type="button";b.dataset.explorarFiltro="tengo:1";b.setAttribute("aria-pressed",f.tengo?"true":"false");
    const fl=ce("div","filter-row");fl.append(b);g.append(ce("span","ideas-filtro__titulo","Despensa"),fl);caja.append(g);
    if(n){const bb=ce("button","button button--text","Borrar filtros");bb.type="button";bb.dataset.explorarBorrar="";caja.append(bb)}
    if(antes){
      const vuelve=[...caja.querySelectorAll("button")].find(b=>(b.dataset.explorarFiltro||b.dataset.savedKind||(b.dataset.explorarBorrar!==undefined?"borrar":""))===antes)||caja.querySelector("button");
      if(vuelve)vuelve.focus()
    }
  };
  Explorar._repintarFiltros=pintarCaja;
  pintarCaja();
  hoja.abrir({titulo:"Filtrar",contenido:[caja],botones:[["Listo","button--primary",()=>hoja.cerrar()]]})
},
alternar(clave,valor){
  const f=Explorar.filtros;
  if(clave==="equipos")f.equipos=f.equipos.includes(valor)?f.equipos.filter(x=>x!==valor):f.equipos.concat(valor);
  else if(clave==="tengo")f.tengo=!f.tengo;
  else f[clave]=f[clave]===valor?null:valor;
  Explorar.pintar();
  try{renderSaved()}catch(e){}
  if(Explorar._repintarFiltros)Explorar._repintarFiltros()
},
borrarFiltros(){
  Explorar.filtros={tiempo:null,equipos:[],tipo:null,momento:null,dificultad:null,tengo:false};
  Explorar.pintar();
  try{renderSaved()}catch(e){}
  if(Explorar._repintarFiltros)Explorar._repintarFiltros()
},
// ---- una receta: Agregar a la semana (día y comida en un solo toque) o Ver receta ----
abrirIdea(idea){
  const motivo=Explorar.motivo(idea),datos=[Explorar.minutosDe(idea)+" min"];
  if(idea.estilo==="casero")datos.push("Clásico de casa");
  const nombres=[...new Set(idea.cantidades.map(c=>c[0]).filter(n=>!esBasicoDeAlacena(n)))];
  const cuerpo=ce("div","explorar-hoja");
  cuerpo.append(ce("p","screen__hint",datos.join(" · ")+(motivo?" · "+motivo:"")),ce("p",null,"Lleva: "+nombres.slice(0,8).map((x,i)=>i?x.toLowerCase():x).join(", ")+"."),ce("p","screen__hint","Ver receta la guarda en Mis comidas."));
  hoja.abrir({titulo:idea.corto||idea.text,contenido:[cuerpo],botones:[
    ["Agregar a la semana","button--primary",()=>Explorar.abrirDias(idea)],
    ["Ver receta","button--secondary",()=>Explorar.verReceta(idea)]
  ]})
},
abrirDias(idea){
  const pool=idea.desayuno?"desayuno":"plato",slots=SLOTS.filter(s=>slotPool(s[0])===pool),caja=ce("div","explorar-dias");
  let sinPlan=0;
  for(const [d,dn] of DAYS){
    const fila=ce("div","explorar-dia");
    fila.append(ce("span","explorar-dia__nombre",dn));
    for(const [s,sn] of slots){
      const plan=Perfil.planifica(d,s),nombre=sn.replace(/^\S+\s/,"");
      const b=ce("button","filter-chip"+(plan?"":" is-sinplan"),nombre);b.type="button";b.dataset.explorarAgregar=d+"|"+s;b.setAttribute("aria-label",dn+", "+nombre+(plan?"":", sin planificar"));
      if(!plan)sinPlan++;
      fila.append(b)
    }
    caja.append(fila)
  }
  Explorar._idea=idea;
  const avisos=[ce("p","screen__hint",(idea.corto||idea.text)+": tocá el día y la comida.")];
  if(sinPlan)avisos.push(ce("p","screen__hint","En gris, lo que no planificás: se puede llenar a mano igual."));
  hoja.abrir({titulo:"Agregar a la semana",contenido:avisos.concat(caja),botones:[["Volver","button--text",()=>Explorar.abrirIdea(idea)]]})
},
agregar(dia,slot){
  const idea=Explorar._idea;
  if(!idea)return;
  IdeasHoja.agregarIdeaALaSemana(idea,dia,slot)
},
verReceta(idea){
  const dia=diaDeRutina(new Date())||"Día libre",{item}=IdeasHoja.guardarIdea(idea,dia);
  hoja.cerrar();
  Comidas.abrirComida("plato",item.id)
}
};
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("button");
  if(!b)return;
  const d=b.dataset;
  try{
    if(d.explorarIdea!==undefined){const i=IdeasHoja.ideaPorTexto(d.explorarIdea);if(i)Explorar.abrirIdea(i);return}
    if(d.explorarFiltrar!==undefined)return Explorar.abrirFiltros();
    if(d.explorarFiltro!==undefined){const [k,v]=d.explorarFiltro.split(":");return Explorar.alternar(k,v)}
    if(d.explorarBorrar!==undefined)return Explorar.borrarFiltros();
    if(d.explorarLimpiar!==undefined){Explorar.consulta="";Explorar.pintar();const q=document.getElementById("explorarBuscar");if(q)q.focus();return}
    if(d.explorarAvanzada!==undefined)return abrirIdeas(false);
    if(d.guardadasMenu!==undefined)return Explorar.abrirOrden();
    if(d.explorarAgregar!==undefined){const [dia,slot]=d.explorarAgregar.split("|");return Explorar.agregar(dia,slot)}
  }catch(err){
    if(typeof hoja!=="undefined"&&hoja.estado)hoja.estado.textContent=err.message
  }
});
document.addEventListener("input",e=>{
  if(e.target&&e.target.id==="explorarBuscar"){Explorar.consulta=e.target.value;Explorar.pintar()}
});

document.addEventListener("input",e=>{if(e.target&&e.target.id==="savedSearch")Explorar.pintarGuardadas()});
