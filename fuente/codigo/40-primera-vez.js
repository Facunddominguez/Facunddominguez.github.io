// Mi Plato Fácil · Primera vez. Desde la v22.0 (Ronda 8) la pantalla de bienvenida es el armado (55-armado-inicial.js); acá quedan la marca
// "ya vio la bienvenida", cuándo corresponde abrirla y las ideas para arrancar (ideasParaArrancar).
// Parte 41: los archivos se unen en orden según su número, que define el orden de arranque.
// Se abre sola al cargar solo si no hay comidas, recetas ni plan y no existe la marca miPlatoFacil_bienvenida_v1.
// La marca ({"vista":true}) se escribe solo al tocar Saltar o "Armar mi semana"; mirar la bienvenida no escribe nada.
// Va en el respaldo como módulo opcional (18-respaldo-completo.js): al restaurar en otro teléfono no vuelve a aparecer.
// Funciones de este archivo, agrupadas (Etapa 18). El resto de la app las llama como Bienvenida.nombre().
var Bienvenida={
bienvenidaVista(){
  try{
    return Respaldo.validBienvenida(JSON.parse(localStorage.getItem(BIENVENIDA_KEY)||"null"))
  }catch(e){
    return false
  }
},
marcarBienvenidaVista(){
  if(Bienvenida.bienvenidaVista())return true;
  try{
    localStorage.setItem(BIENVENIDA_KEY,JSON.stringify({
      vista:true
    }));
    return true
  }catch(e){
    return false
  }
},
esUsuarioNuevo(){
  if(Bienvenida.bienvenidaVista())return false;
  try{
    if(MisPlatos.loadSaved().length)return false;
    if(Object.keys(loadRecipeDetails()).length)return false
  }catch(e){
    return false
  }
  const plan=loadPlan();
  return !DAYS.some(([d])=>SLOTS.some(([s])=>plan[d]&&plan[d][s]))
},
ideasParaArrancar(){
  // Etapa 29: las 8 ideas de almuerzo o cena más baratas por porción que pasan los filtros de dieta, con al menos 4 proteínas base
  // distintas (carne, pollo, huevo, legumbres, pescado o queso). Sin precios, las primeras del catálogo que pasan los filtros.
  const evitar=typeof recipeAvoidTerms==="function"?recipeAvoidTerms():[];
  const pasan=data.menuCatalog.filter(x=>(!evitar.length||!evitar.some(t=>normalizeSearchText(x.text).includes(t)))&&(typeof textoPermitido!=="function"||textoPermitido(textoDeIdea(x))));
  let costos=null;
  try{costos=new Map(pasan.map(x=>[x,Bienvenida.costoPorPorcionDeIdea(x)]))}catch(e){}
  if(!costos||pasan.every(x=>costos.get(x)===null))return pasan.slice(0,8);
  const base=x=>Bienvenida.proteinaBaseDeIdea(x),orden=pasan.filter(x=>costos.get(x)!==null).sort((a,b)=>costos.get(a)-costos.get(b));
  const elegidas=[],bases=new Set();
  // Primero la más barata de cada proteína base (hasta 4 distintas); después, las más baratas que falten.
  for(const x of orden){
    const b=base(x);
    if(b&&!bases.has(b)&&bases.size<4){bases.add(b);elegidas.push(x)}
  }
  for(const x of orden)if(elegidas.length<8&&!elegidas.includes(x))elegidas.push(x);
  return elegidas.sort((a,b)=>costos.get(a)-costos.get(b)).slice(0,8)
},
// ≈ costo de una porción de una idea (una persona), o null si no hay precios o cantidades.
costoPorPorcionDeIdea(idea){
  if(!Array.isArray(idea.cantidades)||typeof preciosActivos!=="function"||!preciosActivos()||!preciosDataset())return null;
  const c=costoDeFilas(Receta.cantidades(idea).map(([name,quantity,unit])=>({name,quantity,unit})),1);
  // Con un ingrediente sin precio ni estimado el costo quedaría subestimado: mejor no dar costo.
  return c.costo>0&&!c.sinPrecio?c.costo:null
},
// Proteína base de una idea: carne, pollo, pescado, legumbres, huevo o queso (la primera que aparece en sus cantidades).
proteinaBaseDeIdea(idea){
  const nombres=(idea.cantidades||[]).map(c=>normalizeSearchText(c[0]));
  for(const [b,re] of [["carne",/^carne/],["pollo",/^pollo/],["pescado",/^(merluza|atun|salmon)/],["legumbres",/^(lenteja|garbanzo|poroto)/],["huevo",/^huevo/],["queso",/^queso/]])if(nombres.some(n=>re.test(n)))return b;
  return null
},
abrirBienvenida(){
  // Ronda 8 (M-01): la bienvenida de tres tarjetas y cuatro pasos se reemplazó por el armado (55-armado-inicial.js).
  ArmadoInicial.abrir()
}
};
var BIENVENIDA_KEY="miPlatoFacil_bienvenida_v1";
document.addEventListener("click",e=>{
  if(e.target.closest&&e.target.closest("[data-ver-bienvenida]"))ArmadoInicial.abrir({rehacer:true})
});
