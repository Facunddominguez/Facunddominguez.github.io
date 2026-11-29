// Mi Plato Fácil · Barra de pestañas: Hoy, Semana, Comidas, Compras y Más.
// Parte 33: los archivos se unen en orden según su número, que define el orden de arranque.
// Cada pestaña recuerda su recorrido (por ejemplo, un plato a medio armar). Tocar la pestaña activa,
// o el botón de arriba, vuelve a su pantalla de inicio. Las pestañas no guardan nada en el dispositivo.
let openTab=()=>{
};
// Vuelve todas las pestañas a su inicio (lo usa restart(), por ejemplo con "Armar otro plato").
// Es var para que restart() pueda consultarla aunque se llame antes de que corra este archivo.
var resetTabs=null;
(()=>{
  const home=document.getElementById("home"),bar=document.getElementById("sectionNav"),theme=document.getElementById("themeToggle");
  let switching=false;
  const memories={
  };
  function measure(){
    const height=bar.getBoundingClientRect().height;
    document.documentElement.style.setProperty("--section-nav-h",height+"px");
    document.documentElement.style.setProperty("--step-nav-h",el.bottom.classList.contains("is-visible")?el.bottom.getBoundingClientRect().height+"px":"0px")
  }
  function homeTexts(){
    if(activeTab==="mas")return ["Más","Tu rutina, tus preferencias y tus datos."];
    return ["Hoy · "+new Date().toLocaleDateString("es-AR",{
      weekday:"long",day:"numeric",month:"long"
    }),Hoy.todayHint()]
  }
  function paint(){
    // Si se llegó a la portada desde otra pestaña (por ejemplo, con "Armar otro plato"), es Hoy.
    if(stack.at(-1)==="home"&&Armado.activeTabRoot()!=="home")activeTab="hoy";
    home.dataset.homeTab=activeTab==="mas"?"mas":"hoy";
    document.querySelectorAll("[data-section-tab]").forEach(b=>{
      if(b.dataset.sectionTab===activeTab)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")
    });
    const [title,hint]=homeTexts();
    home.querySelector(".screen__kicker").textContent=title;
    home.querySelector(".screen__title").textContent=title;
    home.querySelector(".screen__hint").textContent=hint;
    theme.classList.toggle("is-hidden",!(stack.at(-1)==="home"&&activeTab==="mas"));
    el.homeTop.classList.toggle("is-visible",!Armado.esRaizDePestana(stack.at(-1)));
    el.homeTop.textContent="← "+TABS[activeTab].label;
    el.homeTop.setAttribute("aria-label","Volver al inicio de "+TABS[activeTab].label);
    if(stack.at(-1)==="home"&&activeTab==="hoy")renderToday();
    measure()
  }
  function remember(){
    memories[activeTab]={
      state:JSON.parse(JSON.stringify(state)),stack:stack.slice(),editReturn,portionEditReturn,lastRandomType
    }
  }
  function showScreen(id){
    if(typeof Gustos!=="undefined")Gustos.cerrarPregunta();
    document.querySelectorAll(".screen").forEach(s=>{
      const on=s.id===id;s.classList.toggle("is-active",on);if(on)s.removeAttribute("aria-hidden");else s.setAttribute("aria-hidden","true")
    });
    // Las mismas actualizaciones que hace go() al abrir cada pantalla.
    if(id!=="planHerramientas")semanaFechada=null;
    else if(typeof renderDatedWeek==="function")renderDatedWeek();
    if(id==="resumen")summary();
    if(id==="misplatos")renderSaved();
    if(id==="plan")renderPlan();
    if(id==="compras")renderCompras();
    if(id==="ingredientes")renderPantry();
    if(id==="ideas")Armado.renderContextAdvice();
    if(id==="registro"&&typeof renderRegistro==="function")renderRegistro();
    if(id==="backupScreen"&&typeof RespaldoAviso!=="undefined")RespaldoAviso.pintar();
    if(id==="preferencias"&&typeof renderObjetivosPreferencias==="function")renderObjetivosPreferencias();
    if(id==="preferencias"&&typeof ArmameReglas!=="undefined")ArmameReglas.pintar();
    nav()
  }
  function switchTab(tab){
    if(!TABS[tab])return;
    remember();
    switching=true;
    if(tab===activeTab){
      stack=[TABS[tab].root];
      // v17.6: tocar Semana estando en la semana que viene vuelve a esta semana (el inicio de la pestaña).
      if(tab==="semana"&&typeof semanaVista!=="undefined"&&semanaVista===1){semanaVista=0;planDiaElegido=todayPlanDay();deshacerPlan=null}
    }
    else{
      activeTab=tab;
      // Etapa 27: al abrir Semana desde otra pestaña, el mensaje temporal anterior ("Registrado como comido hoy…") ya no corresponde.
      if(tab==="semana"){const st=document.getElementById("planStatus");if(st)st.textContent=""}
      const saved=memories[tab];
      stack=saved?saved.stack.slice():[TABS[tab].root];
      if(saved){
        Object.assign(state,JSON.parse(JSON.stringify(saved.state)));
        AlAzar.syncMultiSelection();
        Armado.setReplace("carb",state.replaceCarb);
        Armado.setReplace("prot",state.replaceProt);
        if(state.type==="plato")Armado.updatePlate();
        editReturn=saved.editReturn;
        portionEditReturn=saved.portionEditReturn;
        lastRandomType=saved.lastRandomType
      }
    }
    showScreen(stack.at(-1));
    switching=false;
    paint();
    window.scrollTo({
      top:0,behavior:"smooth"
    })
  }
  openTab=switchTab;
  // N-02 (Ronda 7): Más es un botón redondo del encabezado, no una pestaña de la barra; abre la misma pantalla de siempre.
  for(const b of [bar,document.getElementById("masBoton")])b.addEventListener("click",e=>{
    const t=e.target.closest("[data-section-tab]");
    if(t)switchTab(t.dataset.sectionTab)
  });
  const observer=new MutationObserver(records=>{
    if(!switching&&records.some(r=>r.target!==theme))paint()
  });
  observer.observe(document.querySelector("main"),{
    subtree:true,attributes:true,attributeFilter:["class"]
  });
  observer.observe(el.bottom,{
    attributes:true,attributeFilter:["class"]
  });
  if(typeof ResizeObserver!=="undefined"){
    const resize=new ResizeObserver(measure);
    resize.observe(bar);
    resize.observe(el.bottom)
  }
  window.addEventListener("resize",measure);
  document.addEventListener("click",e=>{
    if(e.target.closest("#homeTop")){
      e.preventDefault();
      e.stopImmediatePropagation();
      switchTab(activeTab)
    }
  },true);
  resetTabs=()=>{
    activeTab="hoy";
    Object.keys(memories).forEach(k=>delete memories[k]);
    paint()
  };
  paint()
})();
