// Mi Plato Fácil · Mi perfil (Ronda 8, Etapa 71): Más → Mi perfil. Lo que se contó en el armado, en secciones que se cambian en el lugar, cada una con su "Guardar".
// Reusa las pantallas del armado (55-armado-inicial.js): cada sección dibuja las de ArmadoInicial.mapa con las respuestas de ahora, y "Guardar" escribe solo
// esas con ArmadoInicial.guardar (con los formatos de siempre de cada clave). Armame usa lo nuevo la próxima vez que arma.
// Parte 58: los archivos se unen en orden según su número, que define el orden de arranque.
var MiPerfil={
// {id, titulo, pantallas: ids de las pantallas del armado que edita, resumen(b): texto de lo que hay hoy}
SECCIONES:[
  {id:"donde",titulo:"Dónde comprás",pantallas:["donde","super"],resumen:b=>{
    const cad=ArmadoInicial.CADENAS.find(c=>c[0]===b.cadena);
    return b.region+" · verdura "+(b.verduras==="super"?"en el súper":"en la verdulería")+(cad?" · "+cad[1]:"")
  }},
  {id:"quienes",titulo:"Quiénes comen",pantallas:["quienes"],resumen:b=>b.adultos+(b.adultos===1?" adulto":" adultos")+(b.chicos?" y "+b.chicos+(b.chicos===1?" chico":" chicos"):"")+" · "+ArmadoInicial.porcionesDe(b).toLocaleString("es-AR")+" porciones por comida"},
  {id:"comidas",titulo:"Comidas y días",pantallas:["comidas","dias"],resumen:b=>{
    const c=ArmadoInicial.COMIDAS_INFO.filter(x=>b.comidas.includes(x[0])).map(x=>x[1].toLowerCase()),n=b.dias.length;
    return c.join(", ")+" · "+(n===7?"todos los días":n+(n===1?" día":" días"))+(b.dobles?" · cociná una vez, comé dos días":"")
  }},
  {id:"cocina",titulo:"Cocina",pantallas:["cocina"],resumen:b=>b.equipos.length?ArmadoInicial.EQUIPOS_INFO.filter(x=>b.equipos.includes(x[0])).map(x=>x[1].toLowerCase()).join(", "):"Sin equipos: solo recetas que no se cocinan"},
  {id:"estilo",titulo:"Tipo de comida",pantallas:["estilo"],resumen:b=>(ArmadoInicial.ESTILOS_INFO.find(x=>x[0]===b.estilo)||[])[1]||"Equilibrada"},
  {id:"dieta",titulo:"Dieta y alergias",pantallas:["dieta","alergias"],resumen:b=>{
    const d=b.dieta.length?ArmadoInicial.DIETAS_INFO.filter(x=>b.dieta.includes(x[0])).map(x=>x[1]).join(", "):"Como de todo",a=ArmadoInicial.ALERGIAS_INFO.filter(x=>b.alergias.includes(x[0])).map(x=>x[1]);
    return d+(a.length?" · Alergias: "+a.join(", "):" · Sin alergias")
  }},
  {id:"evitar",titulo:"No me gusta",pantallas:["evitar"],resumen:b=>b.evitar.length?b.evitar.join(", "):"Nada anotado"},
  {id:"gastar",titulo:"Presupuesto",pantallas:["gastar"],resumen:b=>b.presupuesto?ArmadoInicial.pesos(b.presupuesto)+" por semana":"Sin presupuesto"}
],
editando:null,
abrir(){
  go("miPerfil");
  MiPerfil.editando=null;
  MiPerfil.pintar()
},
pintar(){
  const A=ArmadoInicial,caja=document.getElementById("miPerfilSecciones");
  if(!caja)return;
  const b=A.desdeActual();
  b.estilo=Perfil.estilo();
  caja.replaceChildren(...MiPerfil.SECCIONES.filter(s=>s.pantallas.every(id=>A.mapa[id])).map(s=>{
    const sec=ce("section","perfil-seccion"+(MiPerfil.editando===s.id?" is-editando":""));
    sec.dataset.seccion=s.id;
    const cab=ce("div","perfil-seccion__cabeza"),textos=ce("div","perfil-seccion__textos");
    textos.append(ce("h3","perfil-seccion__titulo",s.titulo),ce("p","perfil-seccion__resumen",s.resumen(b)));
    cab.append(textos);
    if(MiPerfil.editando!==s.id){
      const bt=ce("button","button button--secondary perfil-seccion__cambiar","Cambiar");
      bt.type="button";bt.dataset.perfilCambiar=s.id;
      bt.setAttribute("aria-label","Cambiar "+s.titulo.toLowerCase());
      cab.append(bt)
    }
    sec.append(cab);
    if(MiPerfil.editando===s.id)sec.append(MiPerfil.editor(s));
    return sec
  }))
},
// El editor de una sección: los controles de sus pantallas del armado, con las respuestas de ahora.
editor(s){
  const A=ArmadoInicial,ed=ce("div","perfil-editor");
  A.abierto=false;
  A.b=A.desdeActual();
  A.b.estilo=Perfil.estilo();
  A.confirmadas=new Set(s.pantallas);
  A.busqueda="";
  A.aviso="";
  s.pantallas.forEach((id,i)=>{
    const p=A.mapa[id],zona=ce("div","armado__zona perfil-editor__zona");
    zona.dataset.pantalla=id;
    if(s.pantallas.length>1||p.titulo)zona.append(ce("h4","perfil-editor__titulo",typeof p.titulo==="function"?p.titulo(A.b):p.titulo));
    const cont=ce("div","armado__zona");
    cont.dataset.cont=id;
    zona.append(cont);
    p.pintar(cont,A.b);
    ed.append(zona)
  });
  const acc=ce("div","perfil-editor__acciones"),g=ce("button","button button--primary","Guardar"),c=ce("button","button button--text","Cancelar");
  g.type=c.type="button";g.dataset.perfilGuardar=s.id;c.dataset.perfilCancelar="";
  acc.append(g,c);
  ed.append(acc);
  return ed
},
repintarEditor(id){
  const A=ArmadoInicial,cont=document.querySelector('#miPerfilSecciones [data-cont="'+id+'"]'),p=A.mapa[id];
  if(!cont||!p)return;
  cont.replaceChildren();
  p.pintar(cont,A.b)
},
guardar(id){
  const A=ArmadoInicial,s=MiPerfil.SECCIONES.find(x=>x.id===id),st=document.getElementById("miPerfilEstado");
  if(!s)return;
  try{
    A.confirmadas=new Set(s.pantallas);
    A.guardar();
    A.confirmadas=new Set();
    MiPerfil.editando=null;
    MiPerfil.pintar();
    st.textContent="Guardado: "+s.titulo+". Armame lo usa la próxima vez que arma."
  }catch(e){
    st.textContent=e.message
  }
}
};
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("button");
  if(!b)return;
  if(b.dataset.openMiPerfil!==undefined){MiPerfil.abrir();return}
  const raiz=document.getElementById("miPerfil");
  if(!raiz||!raiz.contains(b))return;
  const A=ArmadoInicial;
  if(b.dataset.perfilCambiar){MiPerfil.editando=b.dataset.perfilCambiar;document.getElementById("miPerfilEstado").textContent="";MiPerfil.pintar();return}
  if(b.dataset.perfilCancelar!==undefined){MiPerfil.editando=null;MiPerfil.pintar();return}
  if(b.dataset.perfilGuardar){MiPerfil.guardar(b.dataset.perfilGuardar);return}
  // Un control de una pantalla del armado dentro de un editor.
  const zona=b.closest("[data-pantalla]");
  if(!zona)return;
  const p=A.mapa[zona.dataset.pantalla];
  if(!p||!p.click)return;
  const r=p.click(b,A.b);
  if(r===true||r==="zona")MiPerfil.repintarEditor(zona.dataset.pantalla)
});
