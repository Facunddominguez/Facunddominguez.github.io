// Mi Plato Fácil · Íconos de trazo propios (Ronda 7, V-03). Los dibujos viven en fuente/iconos.json y se incrustan como un sprite SVG
// al principio de la página; acá solo se pide un ícono por nombre. Los íconos solos (sin texto al lado) llevan aria-label.
var Iconos={
svg(nombre,clase,etiqueta){
  return `<svg class="ico${clase?" "+clase:""}"${etiqueta?` role="img" aria-label="${etiqueta}"`:` aria-hidden="true"`} focusable="false"><use href="#i-${nombre}"/></svg>`
},
el(nombre,clase,etiqueta){
  const t=document.createElement("template");t.innerHTML=Iconos.svg(nombre,clase,etiqueta);return t.content.firstChild
},
// Un <span> con un ícono adentro (los íconos de las tarjetas de Más y de las opciones).
span(clase,nombre){
  const s=document.createElement("span");s.className=clase;s.setAttribute("aria-hidden","true");s.innerHTML=Iconos.svg(nombre,"ico--lg");return s
},
// Botón redondo de 44 px con un ícono solo (Más, Compartir, ⋯, ‹ ›): el aria-label es obligatorio.
boton(nombre,etiqueta,atributos){
  const b=document.createElement("button");b.type="button";b.className="redondo";b.setAttribute("aria-label",etiqueta);b.title=etiqueta;
  b.innerHTML=Iconos.svg(nombre);
  if(atributos)for(const k in atributos)b.setAttribute(k,atributos[k]);
  return b
},
// Un texto con su ícono adelante (para botones): el ícono es decorativo, el texto dice todo.
conTexto(nombre,texto,clase){
  const s=document.createElement("span");s.className="btn-ico";s.innerHTML=Iconos.svg(nombre,clase||"ico--sm");s.append(document.createTextNode(texto));return s
}
};
