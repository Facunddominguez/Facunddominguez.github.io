// Mi Plato Fácil · Armado inicial (Ronda 8, Etapa 65): reemplaza a la bienvenida de tres tarjetas y cuatro pasos. Una pregunta por pantalla, todo con toques,
// hasta "Tu semana está lista". La especificación (orden, tamaños, textos) está en docs/diseno-ronda-8.md.
// Parte 56: los archivos se unen en orden según su número, que define el orden de arranque.
// Reglas: nada se guarda hasta el final (las respuestas viven en `borrador`, en memoria; salir a la mitad no escribe ninguna clave y volver atrás las
// conserva); cada pantalla trae una respuesta ya marcada (la actual, si la persona rehace el armado); al llegar a "Armando tu semana" se escribe todo
// junto (guardar) y se arma la semana; volver atrás desde "Tu semana está lista" devuelve el almacenamiento a como estaba (deshacer).
// Se abre sola al cargar solo para un usuario nuevo (Bienvenida.esUsuarioNuevo) y, a pedido, desde Más → Cómo funciona.
// Cada etapa de la Ronda 8 suma sus pantallas con ArmadoInicial.registrar({...}); el orden lo fija ORDEN.
var ArmadoInicial={
ORDEN:["hola","donde","super","quienes","comidas","dias","entreno","cocina","dieta","estilo","alergias","evitar","casa","gastar","semana","armando","listo"],
mapa:{},
abierto:false,
i:0,
b:null,
confirmadas:null,
previo:null,
armada:null,
// pantalla: {id, titulo, ayuda, opcional, boton (texto o función), accion(A) (si no es avanzar), secundario ({texto, clase, accion(A)}), puede(b), pintar(caja,b), click(boton,b) (devuelve true para volver a pintar todo o "zona" para repintar solo las opciones), alEntrar(b), sinAtras, sinPie}
registrar(p){
  ArmadoInicial.mapa[p.id]=p
},
// Las pantallas que existen y que corresponden ahora (una puede tener `cuando(A)`: "¿Completar los huecos o rehacer la semana?" solo si se rehace y hay semana).
activas(){
  const A=ArmadoInicial;
  return A.ORDEN.filter(id=>A.mapa[id]&&(!A.mapa[id].cuando||A.mapa[id].cuando(A)))
},
actual(){
  return ArmadoInicial.mapa[ArmadoInicial.activas()[ArmadoInicial.i]]
},
// Las respuestas que vienen marcadas: lo que hay hoy en la app (un usuario que rehace el armado) o, si no hay nada, lo de siempre.
desdeActual(){
  const p=Perfil.leer()||Perfil.porOmision(),c=Comensales.leer(),conHogar=localStorage.getItem(HOGAR_KEY)!==null,rutina=Rutina.loadTrainingWeek(),presu=shoppingBudgetRead();
  const filtros=dietaFiltros(),perfilGuardado=Perfil.leer()!==null,palabras=ArmadoInicial.palabrasActuales();
  return {
    region:regionPrecios(),verduras:dondeCompro(),cadena:p.cadena,
    adultos:c?c.adultos:conHogar?Math.min(8,personasHogar()):2,chicos:c?Math.min(8,c.chicos):0,
    comidas:p.comidas.slice(),dias:p.dias.slice(),dobles:p.dobles,entreno:rutina?rutina.days.slice():[],
    equipos:p.equipos.slice(),dieta:filtros.filter(f=>ArmadoInicial.FILTROS_DIETA.includes(f)),
    alergias:[...(filtros.includes("sin_lacteos")?["lacteos"]:[]),...(filtros.includes("sin_huevo")?["huevo"]:[]),...palabras.alergias],
    evitar:palabras.libres,despensa:ArmadoInicial.despensaActual(),estilo:perfilGuardado?p.estilo:"con-gustos",modoSemana:null,
    presupuesto:presu&&presu.currency==="ARS"&&presu.limit>0?(presu.period==="mes"?Math.round(presu.limit*7/30):presu.limit):null,presupuestoAuto:false
  }
},
// Los básicos del armado que ya están marcados en la despensa.
despensaActual(){
  const marcadas=new Set(loadPantry().map(x=>normalizeSearchText(x)));
  return ArmadoInicial.CASA_INFO.filter(x=>marcadas.has(normalizeSearchText(x[3]))).map(x=>x[0])
},
// Porciones de una comida común: adultos + chicos × media porción (2,5 con 2 adultos y 1 chico).
porcionesDe(b){
  return Comensales.redondear(b.adultos+b.chicos*0.5)
},
// Todas las claves de la app que hay ahora (para poder volver atrás desde "Tu semana está lista").
claves(){
  const out=[];
  for(let k=0;k<localStorage.length;k++){
    const c=localStorage.key(k);
    if(c&&c.startsWith("miPlatoFacil_"))out.push(c)
  }
  return out
},
tomarFoto(){
  const f={};
  for(const k of ArmadoInicial.claves())f[k]=localStorage.getItem(k);
  return f
},
volverALaFoto(f){
  for(const k of ArmadoInicial.claves())if(!Object.prototype.hasOwnProperty.call(f,k))localStorage.removeItem(k);
  // Solo se vuelve a escribir lo que cambió: lo que quedó igual no se toca.
  for(const [k,v] of Object.entries(f))if(localStorage.getItem(k)!==v)localStorage.setItem(k,v)
},
// opciones.rehacer: la persona vuelve a recorrer el armado (Más → Cómo funciona o Mi perfil): si ya tiene comidas en la semana, al final se le pregunta qué hacer con ellas.
abrir(opciones){
  ArmadoInicial.rehacer=!!(opciones&&opciones.rehacer);
  // Se mira al abrir (no después): el armado escribe la semana y la lista de pantallas no puede cambiar a mitad de camino.
  ArmadoInicial.semanaConComidas=ArmadoInicial.rehacer&&ArmadoInicial.semanaTieneComidas();
  ArmadoInicial.aviso="";
  ArmadoInicial.busqueda="";
  ArmadoInicial.b=ArmadoInicial.desdeActual();
  ArmadoInicial.confirmadas=new Set();
  ArmadoInicial.previo=null;
  ArmadoInicial.armada=null;
  ArmadoInicial.error=null;
  ArmadoInicial.limites=null;
  ArmadoInicial.modoSemana="vacios";
  ArmadoInicial.b.modoSemana=null;
  ArmadoInicial.i=0;
  ArmadoInicial.abierto=true;
  document.body.classList.add("armando");
  if(stack.at(-1)!=="bienvenida")go("bienvenida");
  ArmadoInicial.pintar()
},
cerrar(){
  ArmadoInicial.abierto=false;
  document.body.classList.remove("armando")
},
terminar(destino){
  ArmadoInicial.cerrar();
  try{RespaldoAviso.pedirPersistencia()}catch(e){}
  // La pila de Hoy vuelve a su raíz antes de cambiar de pestaña: si no, Hoy recordaba la última pantalla del armado.
  restart();
  if(destino&&destino!=="hoy")openTab(destino)
},
restaurarCopia(){
  ArmadoInicial.cerrar();
  restart();
  openTab("mas");
  go("backupScreen")
},
pintar(){
  const A=ArmadoInicial,p=A.actual(),n=A.activas().length,raiz=document.getElementById("bienvenida");
  if(!p)return;
  const barra=document.getElementById("armadoBarra");
  barra.style.setProperty("--avance",(n>1?A.i/(n-1)*100:0).toFixed(1)+"%");
  barra.setAttribute("aria-valuenow",String(Math.round(n>1?A.i/(n-1)*100:0)));
  raiz.dataset.armadoPantalla=p.id;
  document.getElementById("armadoAtras").hidden=A.i===0||!!p.sinAtras;
  const cuerpo=document.getElementById("armadoCuerpo");
  cuerpo.replaceChildren();
  if(p.titulo){
    const h=ce("h2","armado__pregunta",typeof p.titulo==="function"?p.titulo(A.b):p.titulo);
    h.id="armadoPregunta";
    h.tabIndex=-1;
    cuerpo.append(h);
    if(p.ayuda)cuerpo.append(ce("p","armado__ayuda",typeof p.ayuda==="function"?p.ayuda(A.b):p.ayuda))
  }
  const zona=ce("div","armado__zona");
  cuerpo.append(zona);
  p.pintar(zona,A.b);
  A.pintarPie();
  const foco=document.getElementById("armadoPregunta")||cuerpo.querySelector("h1,h2");
  if(foco)foco.focus({preventScroll:true});
  window.scrollTo(0,0);
  if(p.alEntrar)p.alEntrar(A.b)
},
// Repinta solo las opciones y los botones de abajo (un contador, un chip): sin mover el foco a la pregunta ni subir la pantalla. Si el botón tocado tiene data-foco, el foco vuelve a su gemelo.
pintarZona(foco){
  if(!ArmadoInicial.abierto)return;
  const A=ArmadoInicial,p=A.actual(),zona=document.querySelector("#armadoCuerpo .armado__zona");
  if(!zona)return;
  zona.replaceChildren();
  p.pintar(zona,A.b);
  A.pintarPie();
  if(foco){
    const b=zona.querySelector('[data-foco="'+foco+'"]');
    if(b&&!b.disabled)b.focus({preventScroll:true})
  }
},
// Vuelve a pintar las opciones de la pantalla `id` donde estén: en el armado, la zona; en Mi perfil, el editor de esa sección.
repintarAqui(id){
  if(ArmadoInicial.abierto)ArmadoInicial.pintarZona();
  else if(typeof MiPerfil!=="undefined")MiPerfil.repintarEditor(id)
},
// Un chip de 48 px que se toca (elegido: tinte suave y borde de tomate). `dato` queda en data-opcion para el clic de la pantalla.
chip(texto,on,dato,extra){
  const b=ce("button","armado__chip"+(extra?" "+extra:""),texto);
  b.type="button";
  b.dataset.opcion=dato;
  b.setAttribute("aria-pressed",String(!!on));
  return b
},
// Una tarjeta grande con título y ayuda (una opción entre pocas).
tarjetaOpcion(titulo,ayuda,on,dato){
  const b=ce("button","armado__opcion");
  b.type="button";
  b.dataset.opcion=dato;
  b.setAttribute("aria-pressed",String(!!on));
  b.append(ce("span","armado__opcion-titulo",titulo));
  if(ayuda)b.append(ce("span","armado__opcion-ayuda",ayuda));
  return b
},
grupo(caja,titulo,hijos,clase){
  const g=ce("section","armado__grupo");
  if(titulo)g.append(ce("h3","armado__grupo-titulo",titulo));
  const f=ce("div",clase||"armado__chips");
  f.append(...hijos);
  g.append(f);
  caja.append(g);
  return f
},
// Solo los botones de abajo (cuando algo cambia en la pantalla, por ejemplo un contador).
pintarPie(){
  if(!ArmadoInicial.abierto)return;
  const A=ArmadoInicial,p=A.actual(),pie=document.getElementById("armadoPie"),sig=document.getElementById("armadoSiguiente"),sec=document.getElementById("armadoSaltar");
  pie.hidden=!!p.sinPie;
  sig.textContent=typeof p.boton==="function"?p.boton(A.b):(p.boton||"Siguiente");
  sig.disabled=!!p.puede&&!p.puede(A.b);
  if(p.secundario){
    sec.hidden=false;
    sec.textContent=p.secundario.texto;
    sec.className="button "+(p.secundario.clase||"button--text")
  }else if(p.opcional&&!p.conPrincipalQueSalta){
    sec.hidden=false;
    sec.textContent="Saltar por ahora";
    sec.className="button button--text"
  }else sec.hidden=true
},
ir(delta){
  const A=ArmadoInicial,n=A.activas().length;
  A.aviso="";
  A.i=Math.max(0,Math.min(n-1,A.i+delta));
  A.pintar()
},
siguiente(){
  const A=ArmadoInicial,p=A.actual();
  if(p.puede&&!p.puede(A.b))return;
  A.confirmadas.add(p.id);
  A.ir(1)
},
saltar(){
  ArmadoInicial.ir(1)
},
atras(){
  const A=ArmadoInicial;
  // Desde "Tu semana está lista" (o mientras se arma) el almacenamiento vuelve a como estaba: nada queda escrito hasta confirmar.
  if(A.actual().id==="listo"&&A.previo){
    A.volverALaFoto(A.previo);
    A.previo=null;
    A.armada=null;
    A.error=null;
    A.limites=null;
    A.refrescar();
    A.i=A.activas().indexOf("armando")-1;
    A.pintar();
    return
  }
  if(A.i>0)A.ir(-1)
},
// Escribe todo junto lo que se respondió: cada grupo de claves solo si se confirmó su pantalla con "Siguiente" (saltar no cambia nada) y siempre
// con el formato de siempre de cada clave. Devuelve la foto de antes en `previo` para poder volver atrás.
guardar(){
  const A=ArmadoInicial,b=A.b,hay=id=>A.confirmadas.has(id);
  // Se valida antes de escribir nada: un monto que no es un número mayor que 0 no se guarda.
  if(hay("gastar")&&b.presupuesto!==null&&!(typeof b.presupuesto==="number"&&Number.isFinite(b.presupuesto)&&b.presupuesto>0&&b.presupuesto<=100000000000))throw new Error("El presupuesto tiene que ser un número mayor que 0. Si no querés cargarlo, dejalo vacío.");
  A.previo=A.tomarFoto();
  try{
    if(hay("donde")){
      guardarRegionPrecios(b.region);
      guardarDondeCompro(b.verduras)
    }
    if(hay("quienes")){
      // Como en la bienvenida de antes: con la clave de quién come ya cargada se cambian solo adultos y chicos (lo que cuenta un chico y los huecos
      // quedan); con chicos se guarda la clave nueva; sin chicos, las personas del hogar de siempre.
      if(Comensales.configurado())Comensales.cambiar({adultos:b.adultos,chicos:b.chicos});
      else if(b.chicos>0)Comensales.guardar({adultos:b.adultos,chicos:b.chicos,porcionChico:0.5,huecos:{}});
      else if(b.adultos>1||localStorage.getItem(HOGAR_KEY)!==null)guardarPersonasHogar(b.adultos)
    }
    if(hay("entreno")&&(b.entreno.length||localStorage.getItem(TRAINING_KEY)!==null))localStorage.setItem(TRAINING_KEY,JSON.stringify({version:1,days:b.entreno.slice()}));
    if(hay("dieta")||hay("alergias")){
      // "Cómo comés" maneja Vegetariano, Sin carne roja, Sin cerdo y Sin pescado; "Alergias", Sin lácteos y Sin huevo. Lo que no se confirmó queda como estaba.
      const previos=dietaFiltros(),ids=new Set();
      for(const f of hay("dieta")?b.dieta:previos.filter(x=>A.FILTROS_DIETA.includes(x)))ids.add(f);
      if(hay("alergias")){
        if(b.alergias.includes("lacteos"))ids.add("sin_lacteos");
        if(b.alergias.includes("huevo"))ids.add("sin_huevo")
      }else for(const f of previos.filter(x=>A.FILTROS_ALERGIA.includes(x)))ids.add(f);
      Dieta.guardarDietaFiltros([...ids])
    }
    if(hay("alergias")||hay("evitar"))A.guardarPalabras();
    if(hay("casa")&&(b.despensa.length||localStorage.getItem(PANKEY)!==null)){
      const propios=new Set(A.CASA_INFO.map(x=>normalizeSearchText(x[3]))),otros=loadPantry().filter(x=>!propios.has(normalizeSearchText(x)));
      const elegidos=A.CASA_INFO.filter(x=>b.despensa.includes(x[0])).map(x=>x[3]);
      pantrySel=[...otros,...elegidos];
      if(!MarcasDespensa.persistPantry())throw new Error("No se pudo guardar lo que tenés en casa.")
    }
    if(hay("gastar")&&b.presupuesto>0)localStorage.setItem(SHOP_BUDGET_KEY,JSON.stringify({currency:"ARS",limit:b.presupuesto,period:"semana"}));
    // El perfil se escribe si se confirmó alguna de sus pantallas; cada campo, solo si se confirmó la suya (lo demás queda como estaba).
    if(A.PANTALLAS_DEL_PERFIL.some(hay)){
      const p=Perfil.leer()||Perfil.porOmision(),nuevo={...p};
      if(hay("super"))nuevo.cadena=b.cadena;
      if(hay("comidas"))nuevo.comidas=b.comidas;
      if(hay("dias")){nuevo.dias=b.dias;nuevo.dobles=b.dobles}
      if(hay("cocina"))nuevo.equipos=b.equipos;
      if(hay("estilo"))nuevo.estilo=b.estilo;
      Perfil.guardar(nuevo)
    }
    Bienvenida.marcarBienvenidaVista();
    A.refrescar()
  }catch(e){
    A.volverALaFoto(A.previo);
    A.previo=null;
    A.refrescar();
    throw e
  }
},
// Vuelve a pintar lo que muestra lo guardado (Preferencias, rutina, hogar, región, dieta y "Otros"), después de escribir o de volver atrás.
refrescar(){
  try{
    if(typeof Rutina!=="undefined")Rutina.renderTrainingWeek();
    if(typeof renderHogar==="function")renderHogar();
    if(typeof renderRegionPrecios==="function")renderRegionPrecios();
    if(typeof Dieta!=="undefined")Dieta.renderDieta();
    let o=null;
    try{o=JSON.parse(localStorage.getItem(RECIPE_PREF_KEY)||"null")}catch(e){}
    const campo=document.getElementById("recipeAvoidWords"),ocultar=document.getElementById("recipeApplyAvoid");
    if(campo)campo.value=o&&typeof o.words==="string"?o.words:"";
    if(ocultar)ocultar.checked=!!(o&&o.enabled)
  }catch(e){}
},
// Lo que hay hoy en "Otros" de ingredientes a evitar, repartido: las alergias cuyas palabras están todas (maní, gluten…) y las demás palabras (lo que no te gusta).
palabrasActuales(){
  let previas=[];
  try{
    const o=JSON.parse(localStorage.getItem(RECIPE_PREF_KEY)||"null");
    if(o&&typeof o.words==="string")previas=o.words.split(",").map(x=>x.trim()).filter(Boolean)
  }catch(e){}
  const A=ArmadoInicial,claves=new Set(previas.map(x=>normalizeSearchText(x))),alergias=[],propias=new Set();
  for(const [id,lista] of Object.entries(A.PALABRAS_ALERGIA))if(lista.every(w=>claves.has(normalizeSearchText(w)))){alergias.push(id);for(const w of lista)propias.add(normalizeSearchText(w))}
  return {previas,alergias,libres:previas.filter(x=>!propias.has(normalizeSearchText(x))).map(x=>x.toLowerCase())}
},
// "Otros" de ingredientes a evitar (miPlatoFacil_recipePreferences_v1 = {words, enabled}). Lo que no se confirmó queda como estaba; lo que sí, se reemplaza por lo marcado
// (las alergias que se desmarcan sacan sus palabras; lo que no te gusta, lo que se destildó). Lo que ya había y sigue marcado no se toca.
guardarPalabras(){
  const A=ArmadoInicial,b=A.b,act=A.palabrasActuales();
  const marcadasAlergias=A.confirmadas.has("alergias")?b.alergias:act.alergias,libres=A.confirmadas.has("evitar")?b.evitar:act.libres;
  const todas=[],vistas=new Set(),sumar=w=>{const k=normalizeSearchText(w);if(k&&!vistas.has(k)){vistas.add(k);todas.push(w)}};
  // Primero lo que ya había y sigue valiendo (en su orden), después lo nuevo.
  const quedan=new Set([...marcadasAlergias.flatMap(id=>A.PALABRAS_ALERGIA[id]||[]),...libres].map(w=>normalizeSearchText(w)));
  for(const w of act.previas)if(quedan.has(normalizeSearchText(w)))sumar(w);
  for(const id of marcadasAlergias)for(const w of A.PALABRAS_ALERGIA[id]||[])sumar(w);
  for(const w of libres)sumar(w);
  if(!todas.length&&!act.previas.length)return;
  const texto=todas.join(", ").slice(0,400);
  if(!texto&&localStorage.getItem(RECIPE_PREF_KEY)===null)return;
  localStorage.setItem(RECIPE_PREF_KEY,JSON.stringify({words:texto,enabled:texto?true:false}));
  const campo=document.getElementById("recipeAvoidWords"),ocultar=document.getElementById("recipeApplyAvoid");
  if(campo)campo.value=texto;
  if(ocultar)ocultar.checked=!!texto
},
PANTALLAS_DEL_PERFIL:["super","comidas","dias","cocina","estilo"],
FILTROS_DIETA:["vegetariano","sin_carne_roja","sin_cerdo","sin_pescado"],
FILTROS_ALERGIA:["sin_lacteos","sin_huevo"],
// Palabras que se suman a "Otros" por cada alergia (lácteos y huevo van como filtros de dieta).
PALABRAS_ALERGIA:{mani:["maní"],"frutos-secos":["frutos secos","nueces","almendras","avellanas","castañas","pistachos"],gluten:["trigo","harina","fideos","pasta","pan rallado","tostadas","galletitas","avena"],soja:["soja"],mariscos:["mariscos","camarones","langostinos","calamar","pulpo","mejillones"],pescado:["pescado","merluza","atún","salmón","caballa","sardinas"],sesamo:["sésamo","tahini"]},
palabrasDeAlergias(ids){
  return ids.flatMap(id=>ArmadoInicial.PALABRAS_ALERGIA[id]||[])
},
// Los renglones de "Armando tu semana": se tildan a medida que avanza el cálculo de verdad.
PASOS_DE_ARMADO:["Mirando lo de estación","Eligiendo recetas","Calculando la lista","Revisando el presupuesto","Listo"],
// v22.16.0: cuánto se queda cada renglón tildado antes de pasar al siguiente (ms). Suman 2,2 s: con el cálculo, la pantalla dura menos de 3.
RITMO_ARMADO:[450,450,450,450,400],
// Con "reducir movimiento" no hay animación ni esperas de por medio.
sinMovimiento(){
  try{return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}
},
// Escribe todo, arma la semana (completa los huecos vacíos o rehace la semana; lo que ya había no se toca salvo que se pida) y avisa cada paso con `tildar(i)`.
async armarLaSemana(tildar){
  const A=ArmadoInicial,modo=A.b.modoSemana==="todo"?"todo":"vacios";
  let res=null;
  // 1. Lo de estación entra en las preferencias de Armame (v20.11): acá solo se mira qué temporada es.
  // v22.16.0: cada renglón, al tildarse, dice el dato real de ese paso ("Es verano: durazno, damasco o frutilla", "28 comidas"…).
  let estacion="";
  try{if(typeof Estacion!=="undefined"){const t=Estacion.temporada(),f=Estacion.ejemplosFruta();if(t)estacion="Es "+t+(f?": "+f:"")}}catch(e){}
  await tildar(0,estacion);
  // 2. Se escribe todo y se eligen las comidas.
  A.guardar();
  try{
    if(typeof ArmameSemana!=="undefined"&&(modo==="todo"||ArmameSemana.huecosVacios()>0))res=ArmameSemana.armar({modo})
  }catch(e){res=null}
  const n=res&&res.llenos>0?res.llenos:0;
  await tildar(1,n?n+(n===1?" comida":" comidas"):"");
  // 3. Se escribe el plan y se calcula la lista.
  let c=null;
  try{if(res)res=ArmameSemana.aplicar(res);c=costoSemanaPlan()}catch(e){res=null}
  const prods=c&&Array.isArray(c.productos)?c.productos.length:0;
  await tildar(2,prods?prods+(prods===1?" producto":" productos"):"");
  // 4. Se revisa contra el presupuesto y contra lo que evitás.
  A.armada=res;
  try{A.limites=A.diagnosticar(res)}catch(e){A.limites=null}
  let presu="";
  try{const total=c&&c.total>0?Math.round(c.total):0,tope=ArmameSemana.presupuestoSemanal();if(total)presu="≈ "+A.pesos(total)+(tope?" de "+A.pesos(tope):"")}catch(e){}
  await tildar(3,presu);
  await tildar(4,"")
},
// K-06: si lo que evitás o la falta de un equipo dejan pocas opciones (o huecos sin llenar), dice qué limita y qué se ganaría aflojándolo.
// Devuelve null si hay opciones de sobra; si no, {texto, ofertas:[{texto, aplicar(b), confirma}]}.
diagnosticar(res){
  const A=ArmadoInicial,b=A.b,hay=a=>b.comidas.some(c=>a.includes(c));
  const platos=b.comidas.filter(c=>c==="almuerzo"||c==="cena").length*b.dias.length,otros=b.comidas.filter(c=>c==="desayuno"||c==="merienda").length*b.dias.length;
  const sinLlenar=!!res&&res.llenos<res.huecos,ahora=ArmameSemana.opciones(),eq=Perfil.equipos();
  // Cada comida de almuerzo o cena se puede repetir hasta 2 veces: con menos de la mitad de opciones que huecos, no alcanza sin repetir de más.
  const pocas=(platos>0&&ahora.platos*2<platos)||(otros>0&&ahora.desayunos*2<otros);
  if(!sinLlenar&&!pocas)return null;
  const usaPlatos=platos>0,n=usaPlatos?ahora.platos:ahora.desayunos;
  const causas=[],ofertas=[];
  if(dietaFiltros().length||preferenciasEvitar().length)causas.push("lo que evitás");
  for(const e of Perfil.EQUIPOS){
    // La freidora de aire reemplaza al horno: si ya se ofrece el horno, no se repite.
    if(eq.includes(e)||(e==="freidora"&&ofertas.some(o=>o.equipo==="horno")))continue;
    const con=ArmameSemana.opciones([...eq,e]),gana=usaPlatos?con.platos-ahora.platos:con.desayunos-ahora.desayunos;
    if(gana>0){
      causas.push("sin "+Equipos.NOMBRES[e]);
      ofertas.push({texto:"Probar con "+Equipos.NOMBRES[e],equipo:e,gana,aplicar:x=>{x.equipos=[...x.equipos,e]},confirma:"cocina"})
    }
  }
  // Los filtros de dieta del armado (no las alergias: esas no se aflojan) se pueden sacar de a uno.
  for(const [id,nombre] of A.DIETAS_INFO){
    if(!b.dieta.includes(id))continue;
    const previos=dietaFiltros();
    let gana=0;
    try{
      localStorage.setItem(DIETA_KEY,JSON.stringify({filtros:previos.filter(x=>x!==id)}));
      if(previos.filter(x=>x!==id).length===0)localStorage.removeItem(DIETA_KEY);
      const o=ArmameSemana.opciones();
      gana=usaPlatos?o.platos-ahora.platos:o.desayunos-ahora.desayunos
    }finally{
      localStorage.setItem(DIETA_KEY,JSON.stringify({filtros:previos}));
      if(!previos.length)localStorage.removeItem(DIETA_KEY)
    }
    if(gana>0)ofertas.push({texto:"Dejar de evitar «"+nombre+"»",gana,aplicar:x=>{x.dieta=x.dieta.filter(d=>d!==id)},confirma:"dieta"})
  }
  ofertas.sort((x,y)=>y.gana-x.gana);
  const plural=(k,uno,varios)=>k===1?uno:varios,cual=!usaPlatos?plural(n,"desayuno o merienda","desayunos y meriendas"):b.comidas.includes("almuerzo")&&b.comidas.includes("cena")?plural(n,"almuerzo o cena","almuerzos y cenas"):b.comidas.includes("cena")?plural(n,"cena","cenas"):plural(n,"almuerzo","almuerzos");
  const con=causas.length?"Con "+(causas.length>1?causas.slice(0,-1).join(", ")+" y "+causas[causas.length-1]:causas[0])+", hay ":"Hay ";
  return {texto:con+n+" "+cual+" "+plural(n,"posible","posibles")+(sinLlenar?". Quedaron "+(res.huecos-res.llenos)+" huecos sin llenar":""),ofertas:ofertas.slice(0,2)}
},
// Afloja lo que limita (con un toque): vuelve a como estaba antes de armar, cambia la respuesta y arma de nuevo.
aflojar(i){
  const A=ArmadoInicial,o=A.limites&&A.limites.ofertas[i];
  if(!o)return;
  if(A.previo)A.volverALaFoto(A.previo);
  A.previo=null;
  A.armada=null;
  A.limites=null;
  o.aplicar(A.b);
  A.confirmadas.add(o.confirma);
  A.i=A.activas().indexOf("armando")-1;
  A.ir(1)
}
};
// ---- Las pantallas ----
ArmadoInicial.registrar({
  id:"hola",sinAtras:true,boton:"Empezar",
  secundario:{texto:"Ya la usaba: restaurar una copia",clase:"button--text",accion:A=>A.restaurarCopia()},
  pintar(caja){
    const marca=ce("p","armado__marca");
    marca.setAttribute("aria-label","Mi Plato Fácil");
    marca.innerHTML='<span class="wordmark-mi">mi</span> plato <span class="wordmark-facil">fácil</span>';
    const h=ce("h2","armado__lema","Comé bien, gastá menos");
    h.id="armadoPregunta";
    h.tabIndex=-1;
    caja.append(marca,h,ce("p","armado__ayuda","Te armo la semana en unos toques: lo que comés, la lista de compras y cuánto gastás."))
  }
});
ArmadoInicial.REGIONES=["GBA","Pampeana","Noreste","Noroeste","Cuyo","Patagonia"];
ArmadoInicial.registrar({
  id:"donde",titulo:"¿Dónde comprás?",ayuda:"Así uso los precios de tu zona y de tu verdulería o tu súper.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,"Tu región",A.REGIONES.map(r=>A.chip(r,b.region===r,"region:"+r)));
    A.grupo(caja,"La verdura",[A.tarjetaOpcion("En la verdulería","Frutas y verduras al precio de la verdulería.",b.verduras==="verduleria","verduras:verduleria"),A.tarjetaOpcion("En el súper","Todo en el mismo lugar.",b.verduras==="super","verduras:super")],"armado__opciones")
  },
  click(boton,b){
    const [k,v]=String(boton.dataset.opcion||"").split(":");
    if(k==="region"&&ArmadoInicial.REGIONES.includes(v))b.region=v;
    else if(k==="verduras"&&(v==="verduleria"||v==="super"))b.verduras=v;
    else return false;
    return "zona"
  }
});
// Los súper (D-02): nombres en texto, sin logos. Lo que se guarda en el perfil es el código (sin tildes ni espacios).
ArmadoInicial.CADENAS=[...CADENAS_DATOS.cadenas.map(c=>[c.id,c.nombre]),["otro","Otro o varios"]];
ArmadoInicial.registrar({
  id:"super",titulo:"¿En qué súper?",ayuda:"Es opcional. Si lo sabés, uso sus precios cuando los tenga.",opcional:true,
  pintar(caja,b){
    const A=ArmadoInicial;
    // v22.15.0: si hay comparación de precios para tu región (datos/precios.json → cadenasIndice), cada súper dice cuánto más barato o caro
    // suele salir y van del más barato al más caro: elegís sabiendo, sin una sugerencia aparte después. Sin datos de la región, los nombres como siempre.
    const conIndice=A.CADENAS.filter(([id])=>id!=="otro").map(([id,nombre])=>[id,nombre,Perfil.indiceCadena(id,b.region)]);
    if(!conIndice.some(c=>c[2])){
      A.grupo(caja,null,A.CADENAS.map(([id,nombre])=>A.chip(nombre,b.cadena===id,"cadena:"+id)));
      return
    }
    // v22.17.0: los súper sin datos en tu zona no se muestran (antes decían "Sin datos de tu zona"). Si el que ya tenías elegido es uno de
    // ellos, sigue a la vista, marcado y sin leyenda, para que tu elección no desaparezca.
    const orden=conIndice.map((c,i)=>[...c,i]).filter(c=>c[2]||b.cadena===c[0]).sort((x,y)=>(x[2]?x[2][0]:9)-(y[2]?y[2][0]:9)||x[3]-y[3]);
    A.grupo(caja,null,[...orden.map(([id,nombre,x])=>A.tarjetaOpcion(nombre,x?Perfil.textoIndiceCadena(x):"",b.cadena===id,"cadena:"+id)),
      A.tarjetaOpcion("Otro o varios","Uso el promedio de tu zona",b.cadena==="otro","cadena:otro")],"armado__opciones armado__cadenas");
    caja.append(ce("p","armado__nota armado__cadenas-nota",Perfil.notaCadenas(b.region)))
  },
  click(boton,b){
    const [k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="cadena"||!ArmadoInicial.CADENAS.some(c=>c[0]===v))return false;
    // Tocar el elegido lo desmarca: se puede volver a "sin súper".
    b.cadena=b.cadena===v?null:v;
    return "zona"
  }
});
// Quiénes comen (D-03): adultos de 1 a 8 y chicos de 0 a 8; un chico cuenta media porción.
ArmadoInicial.registrar({
  id:"quienes",titulo:"¿Quiénes comen?",ayuda:"Con esto calculo las cantidades y lo que cuesta cada comida.",
  pintar(caja,b){
    const A=ArmadoInicial,fila=(id,nombre,min,max)=>{
      const f=ce("div","armado__contador"),menos=ce("button","armado__paso-boton","−"),mas=ce("button","armado__paso-boton","+"),n=ce("output","armado__contador-n",String(b[id]));
      menos.type=mas.type="button";
      menos.dataset.opcion="menos:"+id;mas.dataset.opcion="mas:"+id;
      menos.dataset.foco="menos-"+id;mas.dataset.foco="mas-"+id;
      menos.setAttribute("aria-label","Un "+nombre.toLowerCase().replace(/s$/,"")+" menos");
      mas.setAttribute("aria-label","Un "+nombre.toLowerCase().replace(/s$/,"")+" más");
      menos.disabled=b[id]<=min;
      mas.disabled=b[id]>=max;
      n.setAttribute("aria-label",nombre);
      f.append(ce("span","armado__contador-nombre",nombre),menos,n,mas);
      return f
    };
    caja.append(fila("adultos","Adultos",1,8),fila("chicos","Chicos",0,8));
    const por=ce("p","armado__porciones","Porciones por comida: "+A.porcionesDe(b).toLocaleString("es-AR"));
    por.setAttribute("aria-live","polite");
    caja.append(por,ce("p","armado__ayuda","Un chico cuenta como media porción."))
  },
  click(boton,b){
    const [k,id]=String(boton.dataset.opcion||"").split(":");
    if(!["menos","mas"].includes(k)||!["adultos","chicos"].includes(id))return false;
    const min=id==="adultos"?1:0;
    b[id]=Math.max(min,Math.min(8,b[id]+(k==="mas"?1:-1)));
    return "zona"
  }
});
// Qué comidas se planifican (C-01): al menos una. Lo que no se elige queda "Sin planificar" y se puede llenar a mano.
ArmadoInicial.COMIDAS_INFO=[["desayuno","Desayuno","rápido y repetible"],["almuerzo","Almuerzo","va bien con sobras"],["merienda","Merienda","algo liviano"],["cena","Cena","el plato fuerte"]];
ArmadoInicial.DIAS_INFO=[["lunes","Lunes"],["martes","Martes"],["miercoles","Miércoles"],["jueves","Jueves"],["viernes","Viernes"],["sabado","Sábado"],["domingo","Domingo"]];
ArmadoInicial.registrar({
  id:"comidas",titulo:"¿Qué comidas planificás?",ayuda:"Las que no elijas quedan sin planificar: las podés llenar a mano cuando quieras.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,A.COMIDAS_INFO.map(([id,nombre,ayuda])=>A.tarjetaOpcion(nombre,ayuda,b.comidas.includes(id),"comida:"+id)),"armado__opciones");
    if(A.aviso){
      const p=ce("p","armado__ayuda armado__aviso",A.aviso);
      p.setAttribute("role","status");
      caja.append(p)
    }
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="comida"||!A.COMIDAS_INFO.some(c=>c[0]===v))return false;
    A.aviso="";
    if(b.comidas.includes(v)){
      if(b.comidas.length===1)A.aviso="Tiene que quedar al menos una comida.";
      else b.comidas=b.comidas.filter(x=>x!==v)
    }else b.comidas=A.COMIDAS_INFO.map(c=>c[0]).filter(x=>x===v||b.comidas.includes(x));
    boton.dataset.foco="comida-"+v;
    return "zona"
  }
});
// Qué días se cocina en casa (C-03) y "Cociná una vez, comé dos días" (C-04, apagado de entrada).
ArmadoInicial.registrar({
  id:"dias",titulo:"¿Qué días cocinás?",ayuda:"Los días que no elijas quedan sin planificar.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,A.DIAS_INFO.map(([id,nombre])=>A.chip(nombre,b.dias.includes(id),"dia:"+id)));
    const n=b.dias.length,cuenta=ce("p","armado__porciones","Planificás "+n+(n===1?" día":" días"));
    cuenta.setAttribute("aria-live","polite");
    caja.append(cuenta);
    const dobles=A.tarjetaOpcion("Cociná una vez, comé dos días","La cena de un día es el almuerzo del siguiente: cocinás menos y las sobras no se pierden.",b.dobles,"dobles");
    dobles.removeAttribute("aria-pressed");
    dobles.setAttribute("role","switch");
    dobles.setAttribute("aria-checked",String(!!b.dobles));
    caja.append(dobles);
    if(A.aviso){
      const p=ce("p","armado__ayuda armado__aviso",A.aviso);
      p.setAttribute("role","status");
      caja.append(p)
    }
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    A.aviso="";
    if(k==="dobles")b.dobles=!b.dobles;
    else if(k==="dia"&&A.DIAS_INFO.some(d=>d[0]===v)){
      if(b.dias.includes(v)){
        if(b.dias.length===1)A.aviso="Tiene que quedar al menos un día.";
        else b.dias=b.dias.filter(x=>x!==v)
      }else b.dias=A.DIAS_INFO.map(d=>d[0]).filter(x=>x===v||b.dias.includes(x))
    }else return false;
    return "zona"
  }
});
// Qué días se entrena (C-05, opcional): la rutina de siempre (miPlatoFacil_trainingWeek), con el número de día de JavaScript (lunes 1 … domingo 0).
ArmadoInicial.DIAS_ENTRENO=[[1,"Lunes"],[2,"Martes"],[3,"Miércoles"],[4,"Jueves"],[5,"Viernes"],[6,"Sábado"],[0,"Domingo"]];
ArmadoInicial.registrar({
  id:"entreno",titulo:"¿Qué días entrenás?",ayuda:"Es opcional: así sé qué comidas sugerirte cada día.",opcional:true,
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,A.DIAS_ENTRENO.map(([n,nombre])=>A.chip(nombre,b.entreno.includes(n),"entreno:"+n)))
  },
  click(boton,b){
    const [k,v]=String(boton.dataset.opcion||"").split(":"),n=Number(v);
    if(k!=="entreno"||!ArmadoInicial.DIAS_ENTRENO.some(d=>d[0]===n))return false;
    b.entreno=b.entreno.includes(n)?b.entreno.filter(x=>x!==n):[...b.entreno,n];
    return "zona"
  }
});
// Con qué se cocina (K-01): hornallas, horno, microondas y freidora de aire. Vienen marcados los tres primeros.
ArmadoInicial.EQUIPOS_INFO=[["hornallas","Hornallas"],["horno","Horno"],["microondas","Microondas"],["freidora","Freidora de aire"]];
ArmadoInicial.registrar({
  id:"cocina",titulo:"¿Con qué cocinás?",ayuda:"Armame no te propone lo que no se puede hacer con tu cocina.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,A.EQUIPOS_INFO.map(([id,nombre])=>A.chip(nombre,b.equipos.includes(id),"equipo:"+id)));
    if(!b.equipos.length)caja.append(ce("p","armado__ayuda armado__aviso","Sin ninguno, solo quedan las recetas que no se cocinan."))
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="equipo"||!A.EQUIPOS_INFO.some(e=>e[0]===v))return false;
    b.equipos=b.equipos.includes(v)?b.equipos.filter(x=>x!==v):A.EQUIPOS_INFO.map(e=>e[0]).filter(x=>x===v||b.equipos.includes(x));
    return "zona"
  }
});
// Cómo se come (K-03): "Como de todo" o uno o más filtros de dieta (los de siempre, en `dieta_v1`).
ArmadoInicial.DIETAS_INFO=[["vegetariano","Vegetariano"],["sin_carne_roja","Sin carne roja"],["sin_cerdo","Sin cerdo"],["sin_pescado","Sin pescado"]];
ArmadoInicial.registrar({
  id:"dieta",titulo:"¿Cómo comés?",ayuda:"Podés combinar. Después lo cambiás en Mi perfil.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,[A.chip("Como de todo",!b.dieta.length,"dieta:todo"),...A.DIETAS_INFO.map(([id,nombre])=>A.chip(nombre,b.dieta.includes(id),"dieta:"+id))])
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="dieta")return false;
    if(v==="todo")b.dieta=[];
    else if(A.DIETAS_INFO.some(d=>d[0]===v))b.dieta=b.dieta.includes(v)?b.dieta.filter(x=>x!==v):A.DIETAS_INFO.map(d=>d[0]).filter(x=>x===v||b.dieta.includes(x));
    else return false;
    return "zona"
  }
});
// Alergias e intolerancias (K-04): lácteos y huevo son filtros de la dieta; el resto, palabras en "Otros" de ingredientes a evitar.
ArmadoInicial.ALERGIAS_INFO=[["mani","Maní"],["frutos-secos","Frutos secos"],["lacteos","Lácteos"],["huevo","Huevo"],["gluten","Gluten (TACC)"],["soja","Soja"],["mariscos","Mariscos"],["pescado","Pescado"],["sesamo","Sésamo"]];
ArmadoInicial.registrar({
  id:"alergias",titulo:"¿Alergias o intolerancias?",ayuda:"Lo que marques no aparece en lo que te armo.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,[A.chip("Ninguna",!b.alergias.length,"alergia:ninguna"),...A.ALERGIAS_INFO.map(([id,nombre])=>A.chip(nombre,b.alergias.includes(id),"alergia:"+id))]);
    const nota=ce("p","armado__ayuda armado__aviso","La app no verifica alérgenos: revisá siempre las etiquetas.");
    caja.append(nota)
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="alergia")return false;
    if(v==="ninguna")b.alergias=[];
    else if(A.ALERGIAS_INFO.some(x=>x[0]===v))b.alergias=b.alergias.includes(v)?b.alergias.filter(x=>x!==v):A.ALERGIAS_INFO.map(x=>x[0]).filter(x=>x===v||b.alergias.includes(x));
    else return false;
    return "zona"
  }
});
// Lo que no te gusta (K-05, opcional): un buscador y 24 chips con los ingredientes más usados en el recetario. Se suma a "Otros" de ingredientes a evitar.
ArmadoInicial.ingredientesFrecuentes=function(){
  if(ArmadoInicial._frecuentes)return ArmadoInicial._frecuentes;
  const cuenta=new Map();
  for(const idea of data.menuCatalog.concat(data.desayunoCatalog||[]))for(const c of Array.isArray(idea.cantidades)?idea.cantidades:[]){
    const nombre=String(c[0]||"").trim(),k=normalizeSearchText(nombre);
    if(!k||/^(sal|agua|pimienta|aceite)$/.test(k)||esBasicoDeAlacena(nombre))continue;
    const e=cuenta.get(k)||{nombre,n:0};
    e.n++;
    cuenta.set(k,e)
  }
  ArmadoInicial._frecuentes=[...cuenta.values()].sort((x,y)=>y.n-x.n||x.nombre.localeCompare(y.nombre,"es"));
  return ArmadoInicial._frecuentes
};
ArmadoInicial.registrar({
  id:"evitar",titulo:"¿Algo que no te guste?",ayuda:"Es opcional. Tocá lo que no quieras ver en tus comidas, o buscalo.",opcional:true,conPrincipalQueSalta:true,
  boton:b=>b.evitar.length?"Siguiente":"Saltar por ahora",
  accion:A=>{if(A.b.evitar.length)A.siguiente();else A.saltar()},
  pintar(caja,b){
    const A=ArmadoInicial,busca=ce("input","armado__buscador");
    busca.type="search";busca.id="armadoBuscar";busca.placeholder="Buscar un ingrediente";busca.autocomplete="off";busca.value=A.busqueda||"";
    busca.setAttribute("aria-label","Buscar un ingrediente");
    busca.addEventListener("input",()=>{A.busqueda=busca.value;A.pintarOpcionesEvitar()});
    caja.append(busca);
    const f=ce("div","armado__chips");
    f.id="armadoEvitarChips";
    caja.append(f);
    A.pintarOpcionesEvitar(f)
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="evitar")return false;
    const w=decodeURIComponent(v),clave=normalizeSearchText(w),i=b.evitar.findIndex(x=>normalizeSearchText(x)===clave);
    if(i>=0)b.evitar.splice(i,1);else b.evitar.push(w.toLowerCase());
    A.pintarOpcionesEvitar();
    A.pintarPie();
    const nuevo=[...document.querySelectorAll("#armadoEvitarChips [data-opcion]")].find(x=>x.dataset.opcion===boton.dataset.opcion);
    if(nuevo)nuevo.focus({preventScroll:true});
    return false
  }
});
ArmadoInicial.pintarOpcionesEvitar=function(contenedor){
  const A=ArmadoInicial,f=contenedor||document.getElementById("armadoEvitarChips");
  if(!f)return;
  const q=normalizeSearchText(String(A.busqueda||"").trim()),elegidos=A.b.evitar,todos=A.ingredientesFrecuentes();
  // Sin buscar: los 24 más usados (y lo ya elegido, aunque no esté entre ellos). Buscando: los que coinciden (hasta 24).
  let lista=q?todos.filter(e=>normalizeSearchText(e.nombre).includes(q)).slice(0,24).map(e=>e.nombre.toLowerCase()):todos.slice(0,24).map(e=>e.nombre.toLowerCase());
  for(const w of elegidos)if(!lista.some(x=>normalizeSearchText(x)===normalizeSearchText(w))&&(!q||normalizeSearchText(w).includes(q)))lista.push(w);
  f.replaceChildren(...lista.map(w=>A.chip(w.charAt(0).toUpperCase()+w.slice(1),elegidos.some(x=>normalizeSearchText(x)===normalizeSearchText(w)),"evitar:"+encodeURIComponent(w))));
  if(!lista.length)f.append(ce("p","armado__ayuda","No encuentro ese ingrediente en las recetas."))
};
// Qué hay en casa (P-01, opcional): 24 básicos con filtros Frescos, Heladera y Alacena. Se guardan en la despensa de siempre (miPlatoFacil_pantry): los que tienen
// "Lo básico" con su código ("huevo", "papa"…) y el resto con su nombre; la lista los descuenta (MarcasDespensa.pantryMarkedMatcher).
ArmadoInicial.CASA_INFO=[
  ["papa","Papa","frescos","papa"],["cebolla","Cebolla","frescos","Cebolla"],["ajo","Ajo","frescos","Ajo"],["tomate","Tomate","frescos","tomate"],["zanahoria","Zanahoria","frescos","zanahoria"],["zapallo","Zapallo","frescos","calabaza"],["limon","Limón","frescos","Limón"],["banana","Banana","frescos","Banana"],
  ["huevos","Huevos","heladera","huevo"],["leche","Leche","heladera","Leche"],["queso","Queso","heladera","queso"],["yogur","Yogur","heladera","yogur"],["manteca","Manteca","heladera","Manteca"],["pollo","Pollo","heladera","pollo"],["carne","Carne","heladera","carne"],
  ["arroz","Arroz","alacena","arroz"],["fideos","Fideos","alacena","fideos"],["aceite","Aceite","alacena","Aceite"],["harina","Harina","alacena","Harina"],["azucar","Azúcar","alacena","Azúcar"],["sal","Sal","alacena","Sal"],["lentejas","Lentejas","alacena","lentejas"],["atun","Atún en lata","alacena","Atún en lata"],["panrallado","Pan rallado","alacena","Pan rallado"]
];
ArmadoInicial.GRUPOS_CASA=[["frescos","Frescos"],["heladera","Heladera"],["alacena","Alacena"]];
ArmadoInicial.registrar({
  id:"casa",titulo:"¿Qué tenés en casa?",ayuda:"Es opcional. Lo que marques no te lo pongo en la lista de compras.",opcional:true,
  boton:b=>b.despensa.length?"Seguir · "+b.despensa.length+(b.despensa.length===1?" elegido":" elegidos"):"Seguir",
  pintar(caja,b){
    const A=ArmadoInicial,f=A.filtroCasa||"todos";
    // v22.14.2: los filtros eran chips iguales a los de los productos y se confundían con algo para marcar. Ahora son un selector segmentado
    // (una barra con cuatro partes, la elegida resaltada) y los productos van debajo, con su título.
    const filtros=A.grupo(caja,null,[["todos","Todos"],...A.GRUPOS_CASA].map(([id,nombre])=>{
      const s=ce("button","armado__segmento",nombre);
      s.type="button";
      s.dataset.opcion="filtro:"+id;
      s.setAttribute("aria-pressed",String(f===id));
      return s
    }),"armado__segmentos");
    filtros.setAttribute("role","group");
    filtros.setAttribute("aria-label","Mostrar");
    const visibles=A.CASA_INFO.filter(x=>f==="todos"||x[2]===f);
    A.grupo(caja,"Tocá lo que tenés",visibles.map(([id,nombre])=>A.chip(nombre,b.despensa.includes(id),"casa:"+id)))
  },
  click(boton,b){
    const A=ArmadoInicial,[k,v]=String(boton.dataset.opcion||"").split(":");
    if(k==="filtro"){A.filtroCasa=v;return "zona"}
    if(k!=="casa"||!A.CASA_INFO.some(x=>x[0]===v))return false;
    b.despensa=b.despensa.includes(v)?b.despensa.filter(x=>x!==v):A.CASA_INFO.map(x=>x[0]).filter(x=>x===v||b.despensa.includes(x));
    return "zona"
  }
});
// Cuánto querés gastar (P-02 y P-03): el monto en grande, un deslizador y, debajo, lo que cuesta de verdad la semana con tus respuestas (Armame, sin escribir nada).
ArmadoInicial.redondearArriba=(n,paso)=>Math.ceil(n/paso)*paso;
ArmadoInicial.pesos=n=>"$"+Math.round(n).toLocaleString("es-AR");
// Corre `f` con todo lo respondido hasta ahora escrito en el almacenamiento y lo deja como estaba (también el plan y el Deshacer de la semana).
ArmadoInicial.conBorrador=function(f){
  const A=ArmadoInicial,foto=A.tomarFoto(),confirmadas=new Set(A.confirmadas),previo=A.previo,deshacer=typeof deshacerPlan!=="undefined"?deshacerPlan:null;
  try{
    A.confirmadas.add("gastar");
    A.guardar();
    return f()
  }finally{
    A.volverALaFoto(foto);
    A.confirmadas=confirmadas;
    A.previo=previo;
    if(typeof deshacerPlan!=="undefined")deshacerPlan=deshacer;
    try{A.refrescar();renderPlan()}catch(e){}
  }
};
// La semana con tus respuestas: lo que cuesta, cuántas porciones son y si entra en `monto` (armada con ese presupuesto, con Abaratar de Armame si hace falta). null si no hay precios.
ArmadoInicial.calcular=function(monto){
  const A=ArmadoInicial,b=A.b;
  const correr=conMonto=>A.conBorrador(()=>{
    if(conMonto===null)localStorage.removeItem(SHOP_BUDGET_KEY);
    else localStorage.setItem(SHOP_BUDGET_KEY,JSON.stringify({currency:"ARS",limit:conMonto,period:"semana"}));
    const res=ArmameSemana.huecosVacios()>0?ArmameSemana.aplicar(ArmameSemana.armar({modo:"vacios"})):null,c=costoSemanaPlan();
    return c?{costo:Math.round(c.total),pasado:!!(conMonto!==null&&c.total>conMonto+0.5),llenos:res?res.llenos:0}:null
  });
  const clave=JSON.stringify({...b,presupuesto:0,presupuestoAuto:0});
  if(!A._natural||A._natural.clave!==clave)A._natural={clave,v:correr(null)};
  const natural=A._natural.v;
  if(!natural)return null;
  const porcionesComida=A.porcionesDe(b),slots=b.comidas.length*b.dias.length,porciones=Math.round(porcionesComida*slots*10)/10;
  // Con un monto, Armame arma con ese presupuesto (elige mirando el costo y abarata lo más caro hasta entrar): es la misma semana que después se arma.
  let r=natural;
  if(monto!==null)r=correr(monto)||natural;
  return {natural:natural.costo,costo:r.costo,entra:monto===null||r.costo<=monto,porciones,porPorcion:porciones>0?r.costo/porciones:0}
};
ArmadoInicial.registrar({
  id:"gastar",titulo:"¿Cuánto querés gastar por semana?",ayuda:"Tocá el monto para escribirlo, o deslizá.",
  puede:b=>typeof b.presupuesto==="number"&&Number.isFinite(b.presupuesto)&&b.presupuesto>0,
  pintar(caja,b){
    const A=ArmadoInicial;
    if(b.presupuesto===null||b.presupuestoAuto){
      const c=A.calcular(null);
      if(c){b.presupuesto=Math.max(1000,A.redondearArriba(c.natural,1000));b.presupuestoAuto=true}
    }
    const p=Math.max(1,A.porcionesDe(b)),est=A._natural&&A._natural.v?A._natural.v.costo:0;
    const min=Math.max(5000,Math.round(10000*p/1000)*1000);
    const max=Math.max(Math.round(80000*p/1000)*1000,A.redondearArriba(Math.max(est*1.5,b.presupuesto||0),1000));
    const caja2=ce("div","armado__monto-caja");
    const monto=ce("button","armado__monto",b.presupuesto?A.pesos(b.presupuesto):"$ —");
    monto.type="button";monto.id="armadoMonto";monto.dataset.opcion="monto";
    monto.setAttribute("aria-label","Monto por semana: "+(b.presupuesto?A.pesos(b.presupuesto):"sin monto")+". Tocá para escribirlo");
    const desliza=ce("input","armado__deslizador");
    desliza.type="range";desliza.id="armadoDeslizador";desliza.min=String(Math.min(min,Math.floor((b.presupuesto||min)/1000)*1000));desliza.max=String(max);desliza.step="1000";desliza.value=String(b.presupuesto||min);
    desliza.setAttribute("aria-label","Presupuesto semanal en pesos");
    const por=ce("p","armado__ayuda armado__por-semana","por semana");
    caja2.append(monto,por,desliza);
    caja.append(caja2);
    const res=ce("div","armado__tarjeta armado__resultado");
    res.id="armadoResultado";
    caja.append(res);
    const nota=ce("p","armado__ayuda armado__aviso");
    nota.id="armadoPreciosViejos";
    caja.append(nota);
    A.pintarResultado();
    let espera=null;
    desliza.addEventListener("input",()=>{
      b.presupuesto=Number(desliza.value);b.presupuestoAuto=false;
      monto.textContent=A.pesos(b.presupuesto);
      monto.setAttribute("aria-label","Monto por semana: "+A.pesos(b.presupuesto)+". Tocá para escribirlo");
      clearTimeout(espera);
      espera=setTimeout(()=>{A.pintarResultado();A.pintarPie()},60)
    })
  },
  click(boton,b){
    const A=ArmadoInicial;
    if(boton.dataset.opcion!=="monto")return false;
    const campo=ce("input","armado__monto-campo");
    campo.type="text";campo.inputMode="numeric";campo.id="armadoMontoCampo";campo.maxLength=12;campo.value=b.presupuesto?String(b.presupuesto):"";
    campo.setAttribute("aria-label","Monto por semana en pesos");
    boton.replaceWith(campo);
    campo.focus();
    const aceptar=()=>{
      const n=Number(campo.value.replace(/\./g,"").replace(",","."));
      b.presupuesto=campo.value.trim()===""?null:n;
      b.presupuestoAuto=false;
      A.repintarAqui("gastar")
    };
    campo.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();aceptar()}});
    campo.addEventListener("blur",aceptar);
    return false
  }
});
ArmadoInicial.pintarResultado=function(){
  const A=ArmadoInicial,b=A.b,res=document.getElementById("armadoResultado"),nota=document.getElementById("armadoPreciosViejos");
  if(!res)return;
  res.replaceChildren();
  const valido=typeof b.presupuesto==="number"&&Number.isFinite(b.presupuesto)&&b.presupuesto>0;
  if(!valido){
    res.append(ce("p","armado__ayuda armado__aviso","El presupuesto tiene que ser un número mayor que 0."));
    if(nota)nota.textContent="";
    return
  }
  const c=A.calcular(b.presupuesto);
  if(!c){
    res.append(ce("p","armado__ayuda","No tengo precios para calcular cuánto cuesta la semana. Igual podés fijar el monto."));
    return
  }
  const linea=(id,txt,clase)=>{const p=ce("p",clase||"armado__resultado-linea",txt);p.id=id;res.append(p)};
  linea("armadoSale","La semana te sale ≈ "+A.pesos(c.costo),"armado__tarjeta-titulo");
  if(c.entra)linea("armadoDiferencia","Te sobran "+A.pesos(b.presupuesto-c.costo));
  else linea("armadoDiferencia","Te faltan "+A.pesos(c.costo-b.presupuesto)+" (con "+A.pesos(c.costo)+" entra)");
  linea("armadoPorPorcion",A.pesos(c.porPorcion)+" por porción");
  linea("armadoPorciones",String(c.porciones).replace(".",",")+" porciones por semana");
  if(nota){
    let dias=null;
    try{dias=diasDeLosPrecios()}catch(e){}
    nota.textContent=dias!==null&&dias>14?"Precios de hace "+dias+" días: el total puede variar.":""
  }
};
// Qué tipo de comida (B-04): "Equilibrada", "Equilibrada con gustos" (viene marcada) o "Comida de casa". Se guarda en el perfil (equilibrada, con-gustos o casera).
ArmadoInicial.ESTILOS_INFO=[["equilibrada","Equilibrada","La mitad del plato, verduras. Lo de siempre de la app."],["con-gustos","Equilibrada con gustos","Casi todo equilibrado y hasta 2 clásicos de casa por semana: milanesas, pizza, empanadas."],["casera","Comida de casa","Equilibrada y clásicos de casa, sin límite."]];
ArmadoInicial.registrar({
  id:"estilo",titulo:"¿Qué tipo de comida?",ayuda:"Podés cambiarlo cuando quieras en Más → Mi perfil.",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,A.ESTILOS_INFO.map(([id,nombre,ayuda])=>A.tarjetaOpcion(nombre,ayuda,b.estilo===id,"estilo:"+id)),"armado__opciones")
  },
  click(boton,b){
    const [k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="estilo"||!ArmadoInicial.ESTILOS_INFO.some(e=>e[0]===v))return false;
    b.estilo=v;
    return "zona"
  }
});
// ¿Completar los huecos o rehacer la semana? (Y-02): solo si se rehace el armado y la semana ya tiene comidas. No se borra nada sin esta respuesta.
ArmadoInicial.semanaTieneComidas=function(){
  try{
    const plan=loadPlan(),ids=new Set(MisPlatos.loadSaved().map(x=>x.id));
    return DAYS.some(([d])=>SLOTS.some(([s])=>ids.has((plan[d]||{})[s])))
  }catch(e){return false}
};
ArmadoInicial.registrar({
  id:"semana",titulo:"¿Completar los huecos o rehacer la semana?",ayuda:"No borro nada hasta que elijas.",
  cuando:A=>A.rehacer&&A.semanaConComidas,
  puede:b=>b.modoSemana==="vacios"||b.modoSemana==="todo",
  pintar(caja,b){
    const A=ArmadoInicial;
    A.grupo(caja,null,[A.tarjetaOpcion("Completar los huecos","Lo que ya armaste queda como está.",b.modoSemana==="vacios","semana:vacios"),A.tarjetaOpcion("Rehacer la semana","Armo todo de nuevo con lo que contaste. Después lo podés deshacer.",b.modoSemana==="todo","semana:todo")],"armado__opciones")
  },
  click(boton,b){
    const [k,v]=String(boton.dataset.opcion||"").split(":");
    if(k!=="semana"||!["vacios","todo"].includes(v))return false;
    b.modoSemana=v;
    return "zona"
  }
});
ArmadoInicial.registrar({
  id:"armando",titulo:"Armando tu semana",ayuda:"Un momento: estoy eligiendo las comidas y calculando la lista.",sinPie:true,sinAtras:true,
  pintar(caja){
    const A=ArmadoInicial,ol=ce("ol","armado__pasos");
    ol.id="armadoPasos";
    ol.setAttribute("aria-live","polite");
    if(A.sinMovimiento())ol.dataset.sinMovimiento="";
    // v22.16.0: arriba, el platito de la app se va armando por cuartos a medida que avanza (verdura, proteína, almidón y fruta) y al final
    // lleva el tilde en el centro. Es decorativo: lo que pasa lo dicen los renglones.
    const plato=ce("div","armado__plato");
    plato.id="armadoPlato";
    plato.setAttribute("aria-hidden","true");
    const R=20,C=2*Math.PI*R,cuarto=C/4,hueco=2.5;
    plato.innerHTML=`<svg class="platito armado__plato-svg" viewBox="0 0 56 56" width="112" height="112"><circle class="platito__pista" cx="28" cy="28" r="${R}"/>`+
      Platito.GRUPOS.map(([k],i)=>`<circle class="platito__seg platito__seg--${k} armado__seg" data-seg="${i}" cx="28" cy="28" r="${R}" style="--largo:${(cuarto-hueco).toFixed(2)}" stroke-dashoffset="${(-i*cuarto).toFixed(2)}" transform="rotate(-90 28 28)"/>`).join("")+
      `</svg><span class="armado__plato-tilde">${Iconos.svg("check")}</span>`;
    for(const t of A.PASOS_DE_ARMADO){
      const li=ce("li","armado__paso"),tilde=ce("span","armado__tilde"),textos=ce("span","armado__paso-textos");
      tilde.setAttribute("aria-hidden","true");
      tilde.innerHTML=Iconos.svg("check","ico--sm");
      textos.append(ce("span","armado__paso-texto",t),ce("span","armado__paso-detalle",""));
      li.append(tilde,textos);
      ol.append(li)
    }
    caja.append(plato,ol)
  },
  alEntrar(){
    const A=ArmadoInicial,quieto=A.sinMovimiento();
    const lis=()=>[...document.querySelectorAll("#armadoPasos .armado__paso")];
    const actual=i=>lis().forEach((li,k)=>li.classList.toggle("is-actual",k===i&&!li.classList.contains("is-hecho")));
    const tildar=async(i,detalle)=>{
      const li=lis()[i];
      if(li){
        li.classList.remove("is-actual");
        li.classList.add("is-hecho");
        li.setAttribute("data-hecho","");
        const d=li.querySelector(".armado__paso-detalle");
        if(d&&detalle)d.textContent=detalle
      }
      const seg=document.querySelector('#armadoPlato [data-seg="'+i+'"]');
      if(seg)seg.classList.add("is-visible");
      if(i>=A.PASOS_DE_ARMADO.length-1){const p=document.getElementById("armadoPlato");if(p)p.classList.add("is-listo")}
      actual(i+1);
      // v22.16.0: un respiro para que se lea cada renglón con su dato (unos 2 segundos en total; antes, 0,8). Los tildes siguen al cálculo:
      // la espera va después de cada paso, nunca antes. Con "reducir movimiento", ninguna.
      await new Promise(r=>setTimeout(r,quieto?0:A.RITMO_ARMADO[i]||0))
    };
    (async()=>{
      actual(0);
      await new Promise(r=>setTimeout(r,0));
      if(!A.abierto||A.actual().id!=="armando")return;
      try{
        await A.armarLaSemana(tildar)
      }catch(e){
        A.error=e.message
      }
      if(A.abierto&&A.actual().id==="armando")A.ir(1)
    })()
  }
});
ArmadoInicial.registrar({
  id:"listo",titulo:"Tu semana está lista",boton:"Me sirve",sinAtras:false,
  accion:A=>A.terminar("compras"),
  secundario:{texto:"Ver la semana",clase:"button--secondary",accion:A=>A.terminar("semana")},
  pintar(caja){
    const A=ArmadoInicial,pesos=A.pesos;
    let costo=null,productos=0;
    try{
      const c=costoSemanaPlan();
      if(c){costo=Math.round(c.total);productos=(c.productos||[]).length}
    }catch(e){}
    const presupuesto=ArmameSemana.presupuestoSemanal();
    // Una tarjeta con el costo, la barra y lo que sobra (o lo que te pasás).
    const tarjeta=ce("div","armado__tarjeta armado__costo");
    tarjeta.id="armadoCosto";
    tarjeta.append(ce("p","armado__comida-slot","Lo que cuesta tu semana"));
    tarjeta.append(ce("p","armado__tarjeta-titulo",costo?"≈ "+pesos(costo)+(presupuesto?" de "+pesos(presupuesto):""):"La semana está armada"));
    if(presupuesto&&costo){
      const barra=ce("div","armado__barra-costo"),relleno=ce("span",costo>presupuesto?"es-pasado":"");
      barra.setAttribute("role","img");
      barra.setAttribute("aria-label",costo<=presupuesto?"Usás el "+Math.round(costo/presupuesto*100)+" % del presupuesto":"Te pasás del presupuesto");
      relleno.style.setProperty("--uso",Math.min(100,costo/presupuesto*100).toFixed(1)+"%");
      barra.append(relleno);
      tarjeta.append(barra,ce("p","armado__ayuda armado__diferencia",costo<=presupuesto?"Te sobran "+pesos(presupuesto-costo):"Te pasás "+pesos(costo-presupuesto)))
    }
    caja.append(tarjeta);
    const lista=ce("div","armado__tarjeta");
    lista.id="armadoLista";
    lista.append(ce("p","armado__tarjeta-titulo","Lista · "+productos+(productos===1?" producto":" productos")));
    caja.append(lista);
    if(A.limites){
      const aviso=ce("div","armado__tarjeta armado__limites");
      aviso.append(ce("p","armado__ayuda armado__aviso",A.limites.texto+"."));
      A.limites.ofertas.forEach((o,i)=>{
        const bo=ce("button","button button--secondary",o.texto);
        bo.type="button";
        bo.dataset.aflojar=String(i);
        aviso.append(bo)
      });
      caja.append(aviso)
    }
    // Las comidas planificadas por día, con minutos, costo y "Cambiar" (abre el selector de siempre).
    const plan=loadPlan(),porId=new Map(MisPlatos.loadSaved().map(x=>[x.id,x])),dias=ce("div","armado__dias");
    dias.id="armadoDias";
    for(const [dia,nombreDia] of DAYS){
      const filas=[];
      for(const [slot,nombreSlot] of SLOTS.slice().sort((a,b2)=>["desayuno","almuerzo","merienda","cena"].indexOf(a[0])-["desayuno","almuerzo","merienda","cena"].indexOf(b2[0]))){
        const it=porId.get((plan[dia]||{})[slot]);
        if(!it)continue;
        const fila=ce("div","armado__comida"),texto=ce("div","armado__comida-texto");
        let min="";
        try{const d=detalleCortoHueco(it);if(/^\d+ min/.test(d))min=d}catch(e){}
        let precio="";
        try{precio=costoDeLaComida(it,undefined,dia,slot)}catch(e){}
        texto.append(ce("span","armado__comida-slot",nombreSlot),ce("span","armado__comida-nombre",nombreCortoDeComida(it)));
        const detalle=[min,precio].filter(Boolean).join(" · ");
        if(detalle)texto.append(ce("span","armado__comida-detalle",detalle));
        const cambiar=ce("button","button button--secondary armado__cambiar","Cambiar");
        cambiar.type="button";
        cambiar.dataset.cambiar=dia+"|"+slot;
        cambiar.setAttribute("aria-label","Cambiar "+nombreSlot.toLowerCase()+" del "+nombreDia.toLowerCase());
        fila.append(texto,cambiar);
        filas.push(fila)
      }
      if(!filas.length)continue;
      const g=ce("section","armado__dia");
      g.append(ce("h3","armado__grupo-titulo",nombreDia),...filas);
      dias.append(g)
    }
    caja.append(dias);
    if(A.error)caja.append(ce("p","armado__ayuda",A.error))
  },
  click(boton){
    if(boton.dataset.aflojar!==undefined){
      ArmadoInicial.aflojar(Number(boton.dataset.aflojar));
      return false
    }
    if(boton.dataset.cambiar){
      const [dia,slot]=boton.dataset.cambiar.split("|");
      // El selector de siempre; al cerrarlo se actualizan el total, la lista y las comidas.
      hoja.avisarAlCerrar(()=>{if(ArmadoInicial.abierto&&ArmadoInicial.actual().id==="listo")ArmadoInicial.pintarZona()});
      abrirSelector(dia,slot);
      return false
    }
    return false
  }
});
document.getElementById("bienvenida").addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b||!ArmadoInicial.abierto)return;
  const A=ArmadoInicial,p=A.actual();
  try{
    if(b.id==="armadoAtras")A.atras();
    else if(b.id==="armadoSiguiente"){
      if(p.accion)p.accion(A);
      else A.siguiente()
    }else if(b.id==="armadoSaltar"){
      if(p.secundario)p.secundario.accion(A);
      else A.saltar()
    }else if(p.click){
      const r=p.click(b,A.b);
      if(r===true)A.pintar();
      else if(r==="zona")A.pintarZona(b.dataset.foco)
    }
  }catch(err){
    const st=document.getElementById("armadoEstado");
    if(st)st.textContent=err.message
  }
});
// Al cargar: solo para un usuario nuevo (corre después de init(), así Hoy ya está pintado debajo).
try{
  if(Bienvenida.esUsuarioNuevo())ArmadoInicial.abrir()
}catch(e){
}
