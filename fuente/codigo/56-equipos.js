// Mi Plato Fácil · Equipos de cocina (Ronda 8, Etapa 68): qué necesita una receta y si se puede hacer con la cocina de la persona.
// Lo que necesita una receta sale de su campo `equipos` (hornallas, horno, microondas, freidora; vacío = sin cocción) si lo tiene y, si no, de la
// detección de método que ya existía (horno, sartén, olla o sin cocción): horno necesita horno, sartén y olla necesitan hornallas.
// "Horno" se cumple con horno o con freidora de aire; hornallas, microondas y freidora, con lo mismo; sin cocción, siempre.
// Una receta con una variante que se puede hacer cuenta como posible. Los equipos de la persona están en el perfil (Perfil.equipos()): sin perfil, todos.
// Parte 57: los archivos se unen en orden según su número, que define el orden de arranque.
var Equipos={
NOMBRES:{hornallas:"hornallas",horno:"horno",microondas:"microondas",freidora:"freidora de aire"},
// Lo que pide una receta: una lista de equipos (vacía si no necesita ninguno).
necesidades(idea){
  if(idea&&Array.isArray(idea.equipos))return idea.equipos.slice();
  const m=Equipos.metodos([idea&&idea.text,(idea&&idea.tags||[]).join(" "),((idea&&idea.pasos)||[]).join(" ")].join(" "));
  const out=[];
  if(m.has("horno"))out.push("horno");
  if(m.has("sarten")||m.has("olla"))out.push("hornallas");
  return out
},
metodos(texto){
  return typeof metodosDeTexto==="function"?metodosDeTexto(texto):new Set(["sin-coccion"])
},
// Lo que falta de una lista de necesidades con estos equipos (nombres para decir "Necesita horno").
faltantes(necesarias,disponibles){
  const out=[];
  for(const e of necesarias){
    const ok=e==="horno"?(disponibles.includes("horno")||disponibles.includes("freidora")):disponibles.includes(e);
    if(!ok&&!out.includes(e))out.push(e)
  }
  return out
},
// ¿Se puede hacer la idea (o alguna de sus variantes) con esos equipos? `disponibles` es la cocina de la persona (por omisión, la del perfil).
puedeIdea(idea,disponibles){
  const d=disponibles||Perfil.equipos();
  if(!idea)return true;
  if(!Equipos.faltantes(Equipos.necesidades(idea),d).length)return true;
  return Array.isArray(idea.variantes)&&idea.variantes.some(v=>Array.isArray(v.equipos)&&!Equipos.faltantes(v.equipos,d).length)
},
// "Necesita horno" (o "Necesita horno y hornallas"); "" si se puede hacer.
motivoIdea(idea,disponibles){
  const d=disponibles||Perfil.equipos();
  if(Equipos.puedeIdea(idea,d))return "";
  const f=Equipos.faltantes(Equipos.necesidades(idea),d).map(e=>Equipos.NOMBRES[e]||e);
  return "Necesita "+(f.length>1?f.slice(0,-1).join(", ")+" y "+f[f.length-1]:f[0])
},
// Una comida guardada: si viene de una idea, la de la idea; si es una receta propia, por lo que dicen sus pasos; lo demás (armado con el método del plato) no necesita nada.
puedeComida(item,disponibles){
  return Equipos.motivoComida(item,disponibles)===""
},
motivoComida(item,disponibles){
  try{
    const idea=IdeasHoja.ideaDeComida(item);
    if(idea)return Equipos.motivoIdea(idea,disponibles);
    if(item&&item.recipeSourceId){
      const r=loadRecipeDetails()[item.recipeSourceId];
      if(r){
        const necesarias=[],m=Equipos.metodos([r.title,(r.tags||[]).join(" "),(r.steps||[]).join(" ")].join(" "));
        if(m.has("horno"))necesarias.push("horno");
        if(m.has("sarten")||m.has("olla"))necesarias.push("hornallas");
        return Equipos.motivoIdea({equipos:necesarias},disponibles)
      }
    }
  }catch(e){}
  return ""
}
};
