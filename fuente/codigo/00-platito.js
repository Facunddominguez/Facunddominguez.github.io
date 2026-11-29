// Mi Plato Fácil · El platito (Ronda 7, V-06): un anillo de 4 segmentos (verdura, proteína, almidón y fruta), proporcional a los grupos
// de una comida, con un texto para lectores de pantalla que lo dice en palabras. Los grupos salen de los mismos datos que usa el resto de
// la app (plateGroups, las listas de ingredientes y las porciones del plato armado).
var Platito={
GRUPOS:[["verdura","verduras"],["proteina","proteína"],["almidon","almidón"],["fruta","fruta"]],
// Pesos de cada grupo en una comida: { verdura, proteina, almidon, fruta } que suman 1 (o todo en 0 si no se pudo saber).
pesos(it){
  const w={verdura:0,proteina:0,almidon:0,fruta:0};
  if(!it)return w;
  let g=[],names=[];
  try{g=plateGroups(it)}catch(e){}
  if(Array.isArray(it.componentes)){try{g=g.concat(plateGroups({componentes:it.componentes,state:it.state}))}catch(e){}}
  try{names=Array.isArray(it.componentes)?it.componentes:Semana.extractIngredients(it)}catch(e){}
  const norm=t=>normalizeSearchText(String(t)).replace(/\(.*$/,"").trim(),primera=t=>norm(t).split(" ")[0],listas=new Map(),
    claves=l=>{if(!listas.has(l))listas.set(l,(l||[]).map(x=>Array.isArray(x)?x[0]:x).filter(x=>!/^opcion/.test(norm(x))).map(x=>[norm(x),primera(x)]));return listas.get(l)},
    tiene=l=>names.some(n=>{const a=norm(n),p=primera(n);return a&&claves(l).some(([b,q])=>a===b||(p&&p===q))}),st=it.state&&typeof it.state==="object"?it.state:null;
  if(g.includes("verduras")||tiene(data.verduras))w.verdura=1;
  if(g.includes("almidones")||tiene(data.almidones)||tiene(data.bfcarb))w.almidon=1;
  if(g.includes("proteinas")||g.includes("pescado")||tiene(data.proteinas)||tiene(data.bfprot))w.proteina=1;
  if(g.includes("legumbres")){
    if(st&&Array.isArray(st.legCarb)&&st.legCarb.length)w.almidon=1;
    if(!(st&&Array.isArray(st.legCarb)&&st.legCarb.length)||(st&&Array.isArray(st.legProt)&&st.legProt.length))w.proteina=1
  }
  if(tiene(data.legumbres)&&!st)w.proteina=1;
  if(g.includes("fruta")||tiene(data.frutas))w.fruta=1;
  // Un plato armado con el método del plato: las proporciones reales (mitad verduras, un cuarto y un cuarto).
  if(st&&st.type==="plato"&&Array.isArray(st.verduras)){
    try{
      const base=st.day==="Día de entrenamiento"?{vegetables:"1/3",carbs:"1/3",protein:"1/3"}:{vegetables:"1/2",carbs:"1/4",protein:"1/4"},por=st.customPortions&&typeof st.customPortions==="object"?{...base,...st.customPortions}:base;
      if(w.verdura)w.verdura=frac(por.vegetables)||w.verdura;
      if(w.almidon)w.almidon=frac(por.carbs)||w.almidon;
      if(w.proteina)w.proteina=frac(por.protein)||w.proteina;
      if(w.fruta)w.fruta=0.15
    }catch(e){}
  }
  const suma=w.verdura+w.proteina+w.almidon+w.fruta;
  if(suma>0)for(const k in w)w[k]=w[k]/suma;
  return w
},
// El texto que dice el platito en palabras.
texto(w){
  const partes=Platito.GRUPOS.filter(([k])=>w[k]>0).map(([k,n])=>n+" "+Math.round(w[k]*100)+" %");
  return partes.length?"El plato lleva: "+partes.join(", "):"No se pudo saber qué grupos lleva esta comida"
},
// SVG del anillo para una comida (it) o para pesos ya calculados (w). tam en px.
svg(it,tam,w){
  w=w||Platito.pesos(it);
  const R=20,C=2*Math.PI*R,hay=Platito.GRUPOS.filter(([k])=>w[k]>0),hueco=hay.length>1?2.5:0;
  let desde=0,segs="";
  for(const [k] of hay){
    const largo=w[k]*C,visible=Math.max(1,largo-hueco);
    segs+=`<circle class="platito__seg platito__seg--${k}" cx="28" cy="28" r="${R}" stroke-dasharray="${visible.toFixed(2)} ${(C-visible).toFixed(2)}" stroke-dashoffset="${(-desde).toFixed(2)}" transform="rotate(-90 28 28)"/>`;
    desde+=largo
  }
  return `<svg class="platito" viewBox="0 0 56 56" width="${tam||56}" height="${tam||56}" role="img" aria-label="${Platito.texto(w)}"><circle class="platito__pista" cx="28" cy="28" r="${R}"/>${segs}</svg>`
},
el(it,tam){
  const t=document.createElement("template");t.innerHTML=Platito.svg(it,tam);return t.content.firstChild
},
// Chips de los grupos de una comida ("verdura", "proteína"…), cada uno con su punto de color.
chips(it){
  const w=Platito.pesos(it),f=document.createDocumentFragment();
  for(const [k,n] of Platito.GRUPOS)if(w[k]>0){
    const s=document.createElement("span");s.className="chip-g chip-g--"+k;s.innerHTML=`<span class="punto-g punto-g--${k}" aria-hidden="true"></span>`;s.append(document.createTextNode(n));f.append(s)
  }
  return f
}
};
