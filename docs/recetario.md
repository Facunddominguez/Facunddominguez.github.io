# Recetario de Mi Plato Fácil (Ronda 8)

Especificación de `datos/ideas.json`, la fuente del recetario. La valida `herramientas/validar-recetario.mjs` al construir (`construir.mjs` falla con el nombre de la receta y el motivo) y la prueba `R8-B-01`. El plan está en la sección "Ronda 8" de `docs/plan-rediseno.md`.

## Reglas
- **El recetario es propio.** Cada receta se escribe con palabras de la app. Los recetarios argentinos públicos solo sirven para decidir qué platos son típicos y con qué ingredientes se hacen; no se copian textos, pasos, fotos ni autores. Cada receta nueva lleva `"fuente":"propia"`. Sin fotos.
- **Las 100 ideas de la v21.7.1 conservan su `text` y su orden**; las nuevas van después. Lo que se escribió en semanas y comidas guardadas no cambia.
- **Salud:** sin metas de calorías; la nutrición por porción dice "orientativo". "Clásico de casa" no se presenta como malo: es comida de todos los días.

**Formato:** `datos/ideas.json` mantiene `text`, `corto`, `tipo`, `minutos`, `cantidades` y `pasos`, y suma campos opcionales: `estilo` (`equilibrado` o `casero`), `porciones` (las de la receta), `prep` y `coccion` (minutos; `minutos` = la suma), `equipos` (`hornallas`, `horno`, `microondas`, `freidora`; vacío = sin cocción), `dificultad` (`facil` o `media`), `etiquetas` (vegetariano, sin TACC, para llevar, rinde para dos días, de olla…), `variantes` (`[{nombre, equipos, prep, coccion, pasos, cantidades}]`, con las cantidades que cambian) y `fuente`. Una idea sin los campos nuevos anda como hoy.

**Cómo es una buena receta:**
- Cantidades por porción de adulto, plausibles (proteína de 120 a 200 g, cereal o pasta seca de 70 a 100 g, verdura de 150 g o más en las equilibradas).
- De 4 a 12 pasos para platos y de 2 a 6 para desayunos y meriendas, en orden, de 220 caracteres como máximo cada uno.
- Cada paso dice qué hacer, con qué fuego o temperatura y cuánto tiempo o cómo darse cuenta de que está ("hasta que la cebolla esté transparente, unos 5 minutos"; "horno fuerte, 200 °C, 25 minutos, hasta que dore").
- Cada ingrediente de `cantidades` se nombra en algún paso y los pasos no usan ingredientes que no estén (salvo sal, pimienta, agua y aceite para cocinar, que van en `cantidades` si se usan más de 2 cucharadas).
- Cada ingrediente tiene precio y nutrición por `precios-mapa.json` y `nutricion-mapa.json` (o un alias nuevo en esos mapas).
- `estilo: equilibrado` solo si el platito da verduras, almidón y proteína, con verduras como el grupo más grande, y no lleva fritura en aceite abundante. Lo demás es `casero`.

**Qué tiene que haber, como mínimo, en el total:**
- 120 almuerzos o cenas equilibrados.
- 60 clásicos de casa argentinos: milanesas (de carne, pollo y berenjena, con puré, ensalada o papas), napolitana, empanadas (carne, pollo, jamón y queso, verdura, humita), pizza y fainá caseras, tartas (jamón y queso, pascualina, choclo), tortilla de papas, revuelto gramajo, guiso de lentejas, locro, carbonada, puchero, pastel de papa, polenta con estofado, ñoquis, ravioles y canelones con salsa, lasaña, arroz con pollo, pollo al horno con papas, bondiola, matambre a la pizza, choripán, hamburguesas caseras, chop suey, salpicón y otros.
- 40 desayunos y 40 meriendas, con horneados caseros (budín, scones, chipá, pan casero, bizcochuelo, alfajores de maicena, tortitas) y opciones equilibradas.
- 30 vegetarianas completas, 30 de 20 minutos o menos, 25 solo con hornallas, 15 de olla para 6 porciones o más (para cocinar una vez y comer dos días) y 20 para llevar.
- 40 recetas con `variantes` de forma de preparación (horno, sartén, freidora de aire, microondas), sobre todo milanesas, papas, pollo, empanadas, tartas, croquetas y verduras asadas.

## Detalles del formato (decisiones de la Etapa 74)
- `tipo` es `plato` (almuerzo o cena) o `desayuno` (desayuno y merienda). El momento del día va en `etiquetas`: `desayuno` y/o `merienda` en los de tipo `desayuno`; `almuerzo` o `cena` solo si la receta es de un único momento.
- `cantidades` son `[nombre, cantidad, unidad]` por porción de adulto, con unidad `g`, `kg`, `ml`, `l`, `unidad`, `taza`, `cucharada` o `cucharadita`. Los nombres son los del mapa de precios o de nutrición (`datos/precios-mapa.json`, `datos/nutricion-mapa.json`) o un básico de alacena (`datos/envases.json`). Las especias que se usan en un paso van en `cantidades` (los básicos de alacena no entran en la lista ni en el costo).
- `porciones` es lo que rinde la receta tal como está escrita (las `cantidades` siguen siendo por porción): 1 en lo individual, 6 o más en las de olla.
- `forma` (opcional) es el nombre de la forma principal ("Al horno"); si falta se deduce de `equipos`. Las `variantes` traen su `nombre`, `equipos`, `prep`, `coccion`, `pasos` y solo las `cantidades` que cambian (reemplazan a la fila del mismo ingrediente).
- Las recetas nuevas de tipo `plato` traen `ingredientes` (`verduras`, `almidones`, `proteinas`, `legCarb`, `legProt`, con los nombres del catálogo de la app) para el platito; las de tipo `desayuno` traen `desayuno` (`fruta`, `prot`, `cereal`).
- Un paso nombra a un ingrediente por su nombre entero o, si tiene varias palabras, por la primera (`Receta.ingredientesDelPaso`, sin importar tildes ni plural simple).
- Una variante nombra en sus pasos solo lo que ella misma cambia o suma en `cantidades` (los demás ingredientes los hereda de la receta principal y no hace falta repetirlos).
- Prender o precalentar el horno o la freidora cuenta como preparación: la Cocción empieza en el primer paso que cocina de verdad.
