// Mi Plato Fácil · Catálogo de ideas, despensa, días, estado y elementos de la pantalla.
// Parte 2: los archivos se unen en orden según su número, que define el orden de arranque.
const data={
  "fruit":[["Budín","1 porción"],["En trozos","2 unidades grandes o 4 unidades pequeñas"],["Enteras con cáscara o peladas","2 unidades grandes o 4 unidades pequeñas"],["Licuado","1 vaso"],["Panqueque","1 porción"],["Porción de galletas","1 porción"],["Tarta","1 porción"],["Waffle","1 porción"]],"bfprot":[["Huevo | Clara de huevo","1 unidad | 2 unidades"],["Leche fluida o en polvo descremada","1 vaso | 2 cdas soperas"],["Queso Port Salut descremado","1 rebanada"],["Yogur natural descremado","1 pote"]],"bfcarb":[["Avena arrollada o instantánea","2 cdas soperas"],["Granola comprada o casera","3 cdas soperas"],["Pan de molde integral o blanco","1 rodaja"]],"bffat":[["Frutos secos: almendras / nueces / cajú","1/4 taza o 1 puñado"],["Palta","1/4 unidad"],["Semillas: sésamo / chía","1 cda sopera"]],"verduras":["Acelga","Ajo","Albahaca","Alcaucil","Apio","Berenjena","Brócoli","Cebolla","Cebolla de verdeo","Champiñones","Chauchas","Coliflor","Escarola","Espárragos","Espinaca","Hinojo","Kale","Lechuga","Morrón amarillo","Morrón rojo","Morrón verde","Nabo","Palta","Pepino","Puerro","Rabanito","Radicheta","Remolacha","Repollo blanco","Repollo colorado","Rúcula","Tomate","Zanahoria","Zapallito","Zapallo","Zucchini"],"almidones":["Amaranto","Arroz (integral, yamaní)","Avena","Batata","Cebada","Centeno","Choclo","Cuscús","Fécula de maíz (maicena)","Fécula de mandioca","Fideos y pastas (de trigo, maíz o arroz)","Harina de arroz","Harina de avena","Harina de maíz","Harina de trigo","Mandioca","Mijo","Pan","Pan rallado","Papa","Polenta","Quinoa","Sorgo","Tapioca","Tortillas de trigo o maíz","Trigo"],"legumbres":["Arvejas","Chauchas (judías verdes)","Garbanzos","Habas","Lentejas","Lupino","Maní","Porotos aduki","Porotos alubia (blanco)","Porotos colorados","Porotos manteca","Porotos mung","Porotos negros","Porotos pallar","Soja (poroto de soja)"],"proteinas":["Atún","Caballa","Carne de cerdo (carré)","Carne vacuna (nalga, cuadril, bola de lomo, lomo, roast beef)","Opción ocasional: asado, vacío, bondiola y pechito de cerdo","Opción ocasional: manteca, crema de leche","Opción ocasional: queso mozzarella, queso rallado, queso pategrás, queso reggianito, queso sardo, queso azul","Huevo entero de gallina","Jamón cocido","Leche (preferentemente descremada, parcialmente descremada)","Lenguado","Merluza","Pollo (pechuga, muslo, pata-muslo)","Queso cremoso","Queso fresco","Queso Port Salut","Queso untable descremado","Salmón","Sardina","Yogur (natural, bebible, griego)"],"snacks":[["Aceitunas","5 - 6 unidades"],["Barrita de cereal",""],["Fruta","ej: manzana, arándano, banana"],["Frutos secos","puñado"],["Hummus",""],["Licuados de frutas",""],["Panqueques de avena",""],["Porción de budín de frutas",""],["Yogur bebible",""]],"preIdeas":["Cuscús","Fécula de maíz / maicena","Fideos o pastas no integrales","Fruta","Licuado","Pan blanco","Papa","Polenta","Tapioca","Tortillas de trigo o maíz"],"preCombos":["Cuscús + fruta","Licuado + pan blanco","Pan blanco + fruta","Papa + fruta","Polenta + fruta","Tortilla + fruta"],"menuCatalog":[{
    "text":"Ensalada de fideos integrales + atún + tomates cherry + aderezo de oliva","tags":["fideos","pastas","atún","atun","pescado","tomate","tomates","ensalada","rápido","rapido","integral","integrales","tomates cherry","cherry","oliva","aderezo"]
  },{
    "text":"Fideos integrales con salsa de tomate + albóndigas de garbanzo","tags":["fideos","pastas","tomate","salsa","garbanzo","garbanzos","legumbres","integral","integrales","salsa de tomate","albóndigas","albondigas","albóndigas de garbanzo"]
  },{
    "text":"Filet de pescado con verduras salteadas","tags":["filet","pescado","verduras","salteado","rápido","rapido","verduras salteadas","salteadas","filet de pescado"]
  },{
    "text":"Milanesas de zapallito con ensalada de hojas verdes y zanahoria","tags":["zapallito","ensalada","hojas verdes","lechuga","rúcula","rucula","zanahoria","verduras","milanesa","milanesas","hojas"]
  },{
    "text":"Pizza integral con pollo + puerro y cebolla de verdeo","tags":["pizza","pollo","puerro","cebolla de verdeo","rápido","rapido","integral","pizza integral","verdeo"]
  },{
    "text":"Sándwich de pan integral + hummus de remolacha + rúcula y queso","tags":["sándwich","sandwich","pan","hummus","remolacha","rúcula","rucula","queso","legumbres","rápido","rapido","integral","pan integral","hummus de remolacha"]
  },{
    "text":"Tacos de maíz con garbanzos especiados + repollo morado + salsa de yogur","tags":["tacos","maíz","maiz","garbanzo","garbanzos","legumbres","repollo","yogur","rápido","rapido","tacos de maíz","tacos de maiz","especiados","repollo morado","salsa de yogur"]
  },{
    "text":"Tacos de porotos colorados con verduras salteadas","tags":["tacos","poroto","porotos","legumbres","verduras","salteado","rápido","rapido","porotos colorados","colorados","verduras salteadas","salteadas"]
  },{
    "text":"Tarta de jamón cocido, queso y huevo","tags":["tarta","jamón","jamon","queso","huevo","jamón cocido","jamon cocido","cocido"]
  },{
    "text":"Tortilla de maíz rellena de revuelto de huevo y arvejas + cebolla de verdeo","tags":["tortilla","maíz","maiz","huevo","arvejas","legumbres","cebolla de verdeo","rápido","rapido","tortilla de maíz","tortilla de maiz","revuelto","revuelto de huevo","verdeo"]
  },{
    "text":"Wrap integral de crema de lentejas + palta + verduras crudas","tags":["wrap","lenteja","lentejas","legumbres","palta","verduras crudas","lechuga","rápido","rapido","integral","wrap integral","crema de lentejas","crudas"]
  },{
    "text":"Bowl de quinoa + pollo grillado + brócoli y zanahoria","tags":["bowl","quinoa","pollo","brócoli","brocoli","zanahoria","verduras","rápido","rapido"]
  },{
    "text":"Salmón al horno con puré de calabaza y espinaca","tags":["salmón","salmon","pescado","calabaza","espinaca","verduras","horno"]
  },{
    "text":"Guiso de lentejas con calabaza, zanahoria y carne magra","tags":["guiso","lenteja","lentejas","legumbres","calabaza","zanahoria","carne","verduras"]
  },{
    "text":"Merluza al vapor con arroz integral y ensalada mixta","tags":["merluza","pescado","arroz","ensalada","verduras","rápido","rapido"]
  },{
    "text":"Ensalada tibia de garbanzos, espinaca y huevo","tags":["ensalada","garbanzo","garbanzos","legumbres","espinaca","huevo","verduras","rápido","rapido"]
  },{
    "text":"Pollo al curry con arroz basmati y arvejas","tags":["pollo","curry","arroz","arvejas","legumbres"]
  },{
    "text":"Hamburguesa casera de lentejas con ensalada y batata al horno","tags":["hamburguesa","lenteja","lentejas","legumbres","ensalada","batata","horno","rápido","rapido"]
  },{
    "text":"Cazuela de porotos negros con calabaza y choclo","tags":["cazuela","poroto","porotos","legumbres","calabaza","choclo","verduras"]
  },{
    "text":"Tarta de atún, cebolla y morrón","tags":["tarta","atún","atun","pescado","cebolla","morrón","morron"]
  },{
    "text":"Fideos integrales con pesto de albahaca y pollo","tags":["fideos","pastas","pesto","albahaca","pollo"]
  },{
    "text":"Sopa de verduras con ñoquis de papa y queso","tags":["sopa","verduras","ñoquis","noquis","papa","queso"]
  },{
    "text":"Milanesa de merluza al horno con puré y ensalada verde","tags":["milanesa","merluza","pescado","puré","pure","ensalada","verduras","horno","rápido","rapido"]
  },{
    "text":"Risotto de hongos con arvejas y queso","tags":["risotto","hongos","arvejas","legumbres","queso"]
  },{
    "text":"Ensalada completa: lechuga, tomate, huevo, atún y papa","tags":["ensalada","lechuga","tomate","huevo","atún","atun","pescado","papa","verduras","rápido","rapido"]
  },{
    "text":"Sándwich caliente de pollo, tomate y rúcula","tags":["sándwich","sandwich","pollo","tomate","rúcula","rucula","rápido","rapido"]
  },{
    "text":"Tacos de pescado con repollo y salsa de yogur","tags":["tacos","pescado","merluza","repollo","yogur","rápido","rapido"]
  },{
    "text":"Wrap de pollo, palta y vegetales","tags":["wrap","pollo","palta","vegetales","verduras","rápido","rapido"]
  },{
    "text":"Omelette de espinaca y queso con pan integral","tags":["omelette","huevo","espinaca","queso","pan","verduras","rápido","rapido"]
  }],"cookingMethods":["Hervido","Horno","Parrilla","Salteado"],"cookingTips":{
    "Hervido":"Útil para papa, arroz, pastas, huevos o verduras. Es práctico cuando querés preparar una base simple.","Horno":"Ideal para preparar varias porciones juntas y dejar comida lista.","Parrilla":"Buena opción para carnes, pollo, verduras o pescado.","Salteado":"Útil para verduras rápidas y combinaciones con pollo, huevo o legumbres."
  }
};
// Etapa 1 del rediseño (v15): frutas del desayuno y formas de comerlas, e ingredientes vinculados de cada idea
// del catálogo (con los nombres de las opciones del armado): así una idea se guarda como comida y entra a la lista.
// Las ideas marcadas "nueva" son platos comunes en Argentina sumados en la v15, para revisar.
data.frutas=[["Banana","1 unidad"],["Manzana","1 unidad"],["Naranja","1 unidad"],["Mandarina","2 unidades"],["Pera","1 unidad"],["Frutillas","1 taza"],["Kiwi","2 unidades"],["Durazno","1 unidad"],["Uvas","1 taza"],["Ananá","2 rodajas"],["Ciruela","2 unidades"],["Melón","1 tajada"],["Sandía","1 tajada"],["Arándanos","1 taza"],["Mango","1/2 unidad"],["Pomelo","1/2 unidad"]];
data.frutaFormas=["Entera","En trozos","Licuado"];
// Etapa 11 (v16): budín, tarta, waffle y panqueque son "en una preparación"; "Porción de galletas" ya no se ofrece (lo guardado se sigue mostrando).
data.frutaPreparaciones=["Budín","Tarta","Waffle","Panqueque"];
data.frutaMaxima=3;
{
  const vinculados={"Ensalada de fideos integrales + atún + tomates cherry + aderezo de oliva":{"verduras":["Tomate"],"almidones":["Fideos y pastas (de trigo, maíz o arroz)"],"proteinas":["Atún"]},"Fideos integrales con salsa de tomate + albóndigas de garbanzo":{"verduras":["Tomate"],"almidones":["Fideos y pastas (de trigo, maíz o arroz)"],"legProt":["Garbanzos"]},"Filet de pescado con verduras salteadas":{"verduras":["Zanahoria","Zapallito","Cebolla"],"almidones":["Papa"],"proteinas":["Merluza"]},"Milanesas de zapallito con ensalada de hojas verdes y zanahoria":{"verduras":["Zapallito","Lechuga","Zanahoria"],"almidones":["Pan rallado"],"proteinas":["Huevo entero de gallina"]},"Pizza integral con pollo + puerro y cebolla de verdeo":{"verduras":["Puerro","Cebolla de verdeo"],"almidones":["Harina de trigo"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"Sándwich de pan integral + hummus de remolacha + rúcula y queso":{"verduras":["Remolacha","Rúcula"],"almidones":["Pan"],"legProt":["Garbanzos"],"proteinas":["Queso fresco"]},"Tacos de maíz con garbanzos especiados + repollo morado + salsa de yogur":{"verduras":["Repollo colorado"],"almidones":["Tortillas de trigo o maíz"],"legProt":["Garbanzos"],"proteinas":["Yogur (natural, bebible, griego)"]},"Tacos de porotos colorados con verduras salteadas":{"verduras":["Morrón rojo","Cebolla","Zapallito"],"almidones":["Tortillas de trigo o maíz"],"legProt":["Porotos colorados"]},"Tarta de jamón cocido, queso y huevo":{"verduras":["Cebolla"],"almidones":["Harina de trigo"],"proteinas":["Jamón cocido","Huevo entero de gallina","Queso cremoso"]},"Tortilla de maíz rellena de revuelto de huevo y arvejas + cebolla de verdeo":{"verduras":["Cebolla de verdeo"],"almidones":["Tortillas de trigo o maíz"],"legCarb":["Arvejas"],"proteinas":["Huevo entero de gallina"]},"Wrap integral de crema de lentejas + palta + verduras crudas":{"verduras":["Lechuga","Tomate","Zanahoria","Palta"],"almidones":["Tortillas de trigo o maíz"],"legProt":["Lentejas"]},"Bowl de quinoa + pollo grillado + brócoli y zanahoria":{"verduras":["Brócoli","Zanahoria"],"almidones":["Quinoa"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"Salmón al horno con puré de calabaza y espinaca":{"verduras":["Zapallo","Espinaca"],"almidones":["Papa"],"proteinas":["Salmón"]},"Guiso de lentejas con calabaza, zanahoria y carne magra":{"verduras":["Zapallo","Zanahoria","Cebolla"],"legCarb":["Lentejas"],"proteinas":["Carne vacuna (nalga, cuadril, bola de lomo, lomo, roast beef)"]},"Merluza al vapor con arroz integral y ensalada mixta":{"verduras":["Lechuga","Tomate","Cebolla"],"almidones":["Arroz (integral, yamaní)"],"proteinas":["Merluza"]},"Ensalada tibia de garbanzos, espinaca y huevo":{"verduras":["Espinaca"],"legCarb":["Garbanzos"],"proteinas":["Huevo entero de gallina"]},"Pollo al curry con arroz basmati y arvejas":{"verduras":["Cebolla"],"almidones":["Arroz (integral, yamaní)"],"legCarb":["Arvejas"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"Hamburguesa casera de lentejas con ensalada y batata al horno":{"verduras":["Lechuga","Tomate"],"almidones":["Batata"],"legProt":["Lentejas"]},"Cazuela de porotos negros con calabaza y choclo":{"verduras":["Zapallo","Cebolla"],"almidones":["Choclo"],"legProt":["Porotos negros"]},"Tarta de atún, cebolla y morrón":{"verduras":["Cebolla","Morrón rojo"],"almidones":["Harina de trigo"],"proteinas":["Atún"]},"Fideos integrales con pesto de albahaca y pollo":{"verduras":["Albahaca"],"almidones":["Fideos y pastas (de trigo, maíz o arroz)"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"Sopa de verduras con ñoquis de papa y queso":{"verduras":["Zanahoria","Zapallo","Puerro","Apio"],"almidones":["Papa"],"proteinas":["Queso fresco"]},"Milanesa de merluza al horno con puré y ensalada verde":{"verduras":["Lechuga"],"almidones":["Papa","Pan rallado"],"proteinas":["Merluza"]},"Risotto de hongos con arvejas y queso":{"verduras":["Cebolla","Champiñones"],"almidones":["Arroz (integral, yamaní)"],"legCarb":["Arvejas"],"proteinas":["Queso cremoso"]},"Ensalada completa: lechuga, tomate, huevo, atún y papa":{"verduras":["Lechuga","Tomate"],"almidones":["Papa"],"proteinas":["Huevo entero de gallina","Atún"]},"Sándwich caliente de pollo, tomate y rúcula":{"verduras":["Tomate","Rúcula"],"almidones":["Pan"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"Tacos de pescado con repollo y salsa de yogur":{"verduras":["Repollo blanco"],"almidones":["Tortillas de trigo o maíz"],"proteinas":["Merluza","Yogur (natural, bebible, griego)"]},"Wrap de pollo, palta y vegetales":{"verduras":["Lechuga","Tomate","Palta"],"almidones":["Tortillas de trigo o maíz"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"Omelette de espinaca y queso con pan integral":{"verduras":["Espinaca"],"almidones":["Pan"],"proteinas":["Huevo entero de gallina","Queso fresco"]}};
  for(const idea of data.menuCatalog)if(vinculados[idea.text])idea.ingredientes=vinculados[idea.text]
}
data.menuCatalog.push(...[{"text":"Milanesa de pollo al horno con puré de calabaza y ensalada","tags":["milanesa","pollo","calabaza","zapallo","ensalada"],"ingredientes":{"verduras":["Zapallo","Lechuga","Tomate"],"almidones":["Pan rallado"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"nueva":true},{"text":"Bife a la plancha con ensalada mixta y papas al horno","tags":["carne","bife","ensalada","papa","papas"],"ingredientes":{"verduras":["Lechuga","Tomate","Cebolla"],"almidones":["Papa"],"proteinas":["Carne vacuna (nalga, cuadril, bola de lomo, lomo, roast beef)"]},"nueva":true},{"text":"Pastel de papa con ensalada verde","tags":["carne","papa","pastel","ensalada"],"ingredientes":{"verduras":["Cebolla","Lechuga"],"almidones":["Papa"],"proteinas":["Carne vacuna (nalga, cuadril, bola de lomo, lomo, roast beef)"]},"nueva":true},{"text":"Guiso de arroz con pollo y verduras","tags":["guiso","arroz","pollo","verduras"],"ingredientes":{"verduras":["Zanahoria","Morrón rojo","Cebolla"],"almidones":["Arroz (integral, yamaní)"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"nueva":true},{"text":"Tarta de acelga y huevo con ensalada de tomate","tags":["tarta","acelga","huevo","tomate","vegetariano"],"ingredientes":{"verduras":["Acelga","Cebolla","Tomate"],"almidones":["Harina de trigo"],"proteinas":["Huevo entero de gallina"]},"nueva":true},{"text":"Pollo al horno con papas, batatas y cebolla","tags":["pollo","horno","papa","batata"],"ingredientes":{"verduras":["Cebolla","Morrón rojo"],"almidones":["Papa","Batata"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"nueva":true},{"text":"Ñoquis de papa con salsa de tomate y queso","tags":["ñoquis","noquis","papa","tomate","queso","vegetariano"],"ingredientes":{"verduras":["Tomate","Cebolla"],"almidones":["Papa"],"proteinas":["Queso cremoso"]},"nueva":true},{"text":"Lentejas guisadas con arroz y verduras","tags":["lentejas","legumbres","arroz","guiso","vegetariano"],"ingredientes":{"verduras":["Zanahoria","Cebolla","Morrón rojo"],"almidones":["Arroz (integral, yamaní)"],"legProt":["Lentejas"]},"nueva":true},{"text":"Revuelto de zapallitos con huevo y arroz","tags":["zapallito","huevo","arroz","rápido","rapido","vegetariano"],"ingredientes":{"verduras":["Zapallito","Cebolla"],"almidones":["Arroz (integral, yamaní)"],"proteinas":["Huevo entero de gallina"]},"nueva":true},{"text":"Pescado a la plancha con ensalada de remolacha y papa","tags":["pescado","merluza","remolacha","papa"],"ingredientes":{"verduras":["Remolacha","Zanahoria"],"almidones":["Papa"],"proteinas":["Merluza"]},"nueva":true},{"text":"Polenta con salsa de tomate y pollo","tags":["polenta","tomate","pollo"],"ingredientes":{"verduras":["Tomate","Cebolla"],"almidones":["Polenta"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"nueva":true},{"text":"Fideos con brócoli y pollo","tags":["fideos","pastas","brócoli","brocoli","pollo","rápido","rapido"],"ingredientes":{"verduras":["Brócoli","Ajo"],"almidones":["Fideos y pastas (de trigo, maíz o arroz)"],"proteinas":["Pollo (pechuga, muslo, pata-muslo)"]},"nueva":true}]);
// Formas de fruta que guardaba el paso Frutas hasta la v14 (sin decir qué fruta), y qué se compra para las opciones
// del armado que no son un alimento (las usa comprables(), en 35-comida-real.js). Lo guardado no se reescribe.
data.frutaFormasViejas=["Budín","En trozos","Enteras con cáscara o peladas","Licuado","Panqueque","Porción de galletas","Tarta","Waffle","Entera"];
data.frutaGenerica="Fruta de estación";
// Etapa 11: opciones que ya no se ofrecen en el desayuno; los platos guardados con ellas se siguen leyendo y comprando.
data.opcionesRetiradas=[["Harina de trigo integral","3 cdas soperas"]];
data.comprables={
  "Huevo | Clara de huevo":["Huevos"],
  "Opción ocasional: asado, vacío, bondiola y pechito de cerdo":["Carne para asado"],
  "Opción ocasional: manteca, crema de leche":["Manteca o crema de leche"],
  "Opción ocasional: queso mozzarella, queso rallado, queso pategrás, queso reggianito, queso sardo, queso azul":["Queso para gratinar"],
  "Frutos secos: almendras / nueces / cajú":["Frutos secos"],
  "Semillas: sésamo / chía":["Semillas de chía o sésamo"],
  "Fruta":["Fruta de estación"],
  "Licuados de frutas":["Fruta de estación"],
  "Panqueques de avena":["Avena","Huevos"],
  "Porción de budín de frutas":["Budín de frutas"],
  "Almidones fáciles de digerir + fruta":["Pan blanco","Fruta de estación"]
};
// En Almidones, lo que no se come como base del plato va a "Más opciones" (plegado).
data.almidonesMas=["Fécula de maíz (maicena)","Fécula de mandioca","Harina de arroz","Harina de avena","Harina de maíz","Harina de trigo","Pan rallado"];
// Etapa 28 (Ronda 4): datos/ideas.json (incrustado al construir) le suma a cada idea del catálogo su nombre corto, sus cantidades por
// persona, sus pasos y su tiempo. Si falta o está roto, las ideas siguen funcionando como antes.
var IDEAS_DATOS=__DATOS_IDEAS__;
// Etapa 29: las ideas de tipo "plato" que no están en el catálogo se agregan al final; las de tipo "desayuno" van a data.desayunoCatalog.
data.desayunoCatalog=[];
try{
  // Ronda 8: campos opcionales del recetario (prep, coccion, porciones, equipos, dificultad, etiquetas, variantes, estilo, forma y fuente): una idea sin ellos anda como siempre.
  const OPCIONALES=["prep","coccion","porciones","equipos","dificultad","etiquetas","variantes","estilo","forma","fuente"];
  const conOpcionales=(destino,x)=>{for(const k of OPCIONALES)if(x[k]!==undefined)destino[k]=x[k];return destino};
  const porTexto=new Map(data.menuCatalog.map(x=>[x.text,x]));
  for(const x of (IDEAS_DATOS&&Array.isArray(IDEAS_DATOS.ideas)?IDEAS_DATOS.ideas:[])){
    if(!x||typeof x.text!=="string"||!Array.isArray(x.cantidades)||!Array.isArray(x.pasos))continue;
    const idea=porTexto.get(x.text);
    if(idea){
      idea.corto=typeof x.corto==="string"?x.corto:idea.text;
      idea.cantidades=x.cantidades;
      idea.pasos=x.pasos;
      idea.minutos=x.minutos;
      conOpcionales(idea,x)
    }else if(x.tipo==="plato"&&x.ingredientes&&typeof x.ingredientes==="object"){
      const nueva={text:x.text,tags:Array.isArray(x.tags)?x.tags:[],ingredientes:x.ingredientes,corto:typeof x.corto==="string"?x.corto:x.text,cantidades:x.cantidades,pasos:x.pasos,minutos:x.minutos};
      conOpcionales(nueva,x);
      data.menuCatalog.push(nueva);
      porTexto.set(nueva.text,nueva)
    }else if(x.tipo==="desayuno"&&x.desayuno&&typeof x.desayuno==="object"){
      data.desayunoCatalog.push(conOpcionales({text:x.text,tipo:"desayuno",tags:Array.isArray(x.tags)?x.tags:[],desayuno:x.desayuno,corto:typeof x.corto==="string"?x.corto:x.text,cantidades:x.cantidades,pasos:x.pasos,minutos:x.minutos},x))
    }
  }
}catch(e){
}
data.menuIdeas=data.menuCatalog.map(x=>x.text);
const PANTRY=[["pollo","Pollo",["pollo"]],["carne","Carne",["carne","hamburguesa"]],["pescado","Pescado / atún",["pescado","atun","merluza","salmon","filet","sardina","caballa"]],["huevo","Huevos",["huevo","tortilla","omelette","revuelto"]],["queso","Queso",["queso"]],["yogur","Yogur",["yogur"]],["lentejas","Lentejas",["lenteja","lentejas","legumbres"]],["garbanzos","Garbanzos",["garbanzo","garbanzos","legumbres","hummus"]],["porotos","Porotos",["poroto","porotos","legumbres"]],["arvejas","Arvejas",["arvejas","legumbres"]],["arroz","Arroz",["arroz","risotto"]],["fideos","Fideos / pasta",["fideos","pastas","noquis"]],["papa","Papa",["papa","pure"]],["batata","Batata",["batata"]],["pan","Pan",["pan","sandwich"]],["maiz","Maíz / tortilla",["maiz","tortilla","tacos","wrap"]],["quinoa","Quinoa",["quinoa","bowl"]],["tomate","Tomate",["tomate"]],["hojas","Hojas verdes",["lechuga","rucula","ensalada","espinaca"]],["zanahoria","Zanahoria",["zanahoria"]],["calabaza","Calabaza / zapallo",["calabaza","zapallo"]],["brocoli","Brócoli",["brocoli"]],["palta","Palta",["palta"]],["zapallito","Zapallito",["zapallito"]]];
const PANKEY="miPlatoFacil_pantry";
const state={
  type:"",day:"",fruta:null,bfprot:null,bfcarb:null,grasa:null,pre:null,snack:null,verduras:[],almidones:[],proteinas:[],legCarb:[],legProt:[],replaceCarb:false,replaceProt:false,customPortions:null,nombreSugerido:""
};
let stack=["home"],editReturn=false,portionEditReturn=false,pStart=null,pMoved=false,lastSuggestion={
  menu:-1,snack:-1,pre:-1
},currentMenuFilter="todos",currentSnackFilter="todos",lastRandomType=null,savedQuery="",savedSort="reciente",comprasDone={
},pantrySel=[],frutaForma="Entera",armadoFecha=null;
const expandedSaved=new Set();
const DAYS=[["lunes","Lunes"],["martes","Martes"],["miercoles","Miércoles"],["jueves","Jueves"],["viernes","Viernes"],["sabado","Sábado"],["domingo","Domingo"]];
const SLOTS=[["desayuno","Desayuno"],["merienda","Merienda"],["almuerzo","Almuerzo"],["cena","Cena"]];
function slotPool(slot){
  return (slot==="desayuno"||slot==="merienda")?"desayuno":"plato"
}
const el={
  bottom:document.getElementById("bottom"),bottomInner:document.getElementById("bottomInner"),nextBottom:document.getElementById("nextBottom"),homeTop:document.getElementById("homeTop"),summary:document.getElementById("summary"),plateTitle:document.getElementById("plateTitle"),plateViz:document.getElementById("plateViz"),vegHint:document.getElementById("vegHint"),carbHint:document.getElementById("carbHint"),protHint:document.getElementById("protHint"),carbNormal:document.getElementById("carbNormal"),carbLeg:document.getElementById("carbLeg"),protNormal:document.getElementById("protNormal"),protLeg:document.getElementById("protLeg"),boxa:document.getElementById("boxa"),boxLegCarb:document.getElementById("boxLegCarb"),boxp:document.getElementById("boxp"),boxLegProt:document.getElementById("boxLegProt"),preIdeas:document.getElementById("preIdeas"),preIdeaList:document.getElementById("preIdeaList"),preComboList:document.getElementById("preComboList"),menuIdeas:document.getElementById("menuIdeas"),cookingMethods:document.getElementById("cookingMethods"),adviceSnacks:document.getElementById("adviceSnacks"),advicePreIdeas:document.getElementById("advicePreIdeas"),advicePreCombos:document.getElementById("advicePreCombos"),portionEditor:document.getElementById("portionEditor"),portionError:document.getElementById("portionError"),portionVeg:document.getElementById("portionVeg"),portionCarb:document.getElementById("portionCarb"),portionProt:document.getElementById("portionProt")
};
