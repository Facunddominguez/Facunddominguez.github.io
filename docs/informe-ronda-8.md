# Informe de la Ronda 8 (Etapas 65 a 79): armado en 3 minutos, recetario y uso diario

Versión final: **22.14.0**. Rama `rediseno-8` → `main`. Esta página es la descripción del PR y se genera desde `docs/ronda-8-lista.md`. **El PR queda sin mergear, listo para revisar.**

## Resultado

- **62 ítems**: **61 ✅** (cada uno con su prueba `R8-<ID>` en verde, que mira la pantalla o lo guardado, y su captura del después a 390 px en claro y en oscuro) y **1 ⚠️** (U-10, una de las siete tareas medidas en toques: no hecha, con el motivo y 2 opciones abajo y en `docs/ronda-8-lista.md`).
- **Meta del armado cumplida con margen**: con las respuestas marcadas, un usuario nuevo llega a "Tu semana está lista" en **16 pantallas, 14 toques** (la meta era 32 o menos) y sin escribir nada; lo comprueba `R8-FIN`. Con todo distinto (2 adultos y 2 chicos, solo almuerzo y cena, de lunes a viernes, sin horno, vegetariano, alergia al maní, "Comida de casa" y un presupuesto bajo) lo armado respeta cada respuesta.
- Cada etapa cerró con `node herramientas/validar-etapa.mjs N` en "OK" y la batería completa con la tipografía del entorno y con DejaVu (la del runner de GitHub). Última compuerta (Etapa 79): @@CONTROLES@@ controles; batería con DejaVu: @@DEJAVU@@.
- **Pruebas: @@DEJAVU@@ en verde** (1267 al empezar la ronda). Ninguna prueba se borró; las que miraban la interfaz vieja se adaptaron en el mismo commit y cada adaptación está nombrada en el Registro, con el ítem que la pidió. Las que protegen datos o lógica no se tocaron, salvo lo que dicen las reglas sobre el catálogo (las pruebas viejas corren con el recetario congelado de la v21.7.1, `pruebas/fixtures/ideas-v21.7.1.json`).
- **Datos**: dos claves nuevas, `miPlatoFacil_perfil_v1` y `miPlatoFacil_variantes_v1`, validadas al leer y opcionales en el respaldo. Ninguna clave existente cambió de formato ni se borró. Un respaldo viejo (`pruebas/fixtures/respaldo-v14.9.94.json`) se restaura igual y, sin perfil, la app da la misma semana, lista y costos que antes ($119.263, 33 productos).
- **Sin dependencias nuevas ni llamadas a internet en la app.** `index.html` pesa @@PESO@@ (tope 1,6 MB, subido por el recetario desde 1,2 MB) y @@GZIP@@ con gzip (tope 440 KB, desde 340 KB).
- No se hizo push ni merge a `main`. `main` ya está dentro de `rediseno-8` (al cerrar no tenía nada que traer).

## Qué cambió, por etapa

| Etapa | Tema | Qué cambió |
|---|---|---|
| 65 | Marco del armado | Una pregunta por pantalla con barra de progreso, "← Atrás", botón fijo y "Saltar por ahora"; nada se guarda hasta el final; `perfil_v1`; la explicación del plato pasa a Más → Cómo funciona. |
| 66 | Dónde y quiénes | Región y dónde comprás la verdura, súper (Coto, Carrefour, Día, Jumbo, Disco, Vea, ChangoMás, La Anónima, otro), contadores de adultos y chicos con las porciones en vivo. |
| 67 | Comidas y días | Qué comidas planificás, qué días cocinás ("Sin planificar" en gris, se puede llenar a mano), "Cociná una vez, comé dos días" y los días de entrenamiento. |
| 68 | Cocina y dieta | Equipos (lo que no se puede hacer se ve apagado con el motivo), "Cómo comés", alergias, "Algo que no te guste" y el aviso de qué limita cuando faltan opciones. |
| 69 | Despensa y presupuesto | Los 24 básicos que tenés en casa y el presupuesto con el costo de la semana en vivo (el mismo que después se arma). |
| 70 | Armando y listo | Los 5 renglones que se tildan con el cálculo real y "Tu semana está lista" con el costo, la lista y "Cambiar" en cada comida. |
| 71 | Mi perfil | Más → Mi perfil con ocho secciones editables, "Rehacer el armado" (completar huecos o rehacer, sin borrar sin preguntar) y el enlace desde Preferencias. |
| 72 | Precios por cadena | Mediana por cadena en la herramienta de precios (campo opcional `cadenas`), usada después de "Mi precio" y dicha en la Lista. |
| 73 | La receta | Ingredientes por paso con su cantidad, Preparación y Cocción, nutrición por porción (orientativa), nombre corto, tiempos y formas de preparación (`variantes_v1`). |
| 74 | Recetario: formato | Formato validado al construir, las 100 de hoy reescritas (pasos de verdad), "Clásico de casa" y el estilo de comida en Armame y Sugerime. |
| 75 | Recetario: platos nuevos | 202 recetas nuevas propias, 43 con variantes, y lo de estación en el recetario nuevo. |
| 76 | Explorar | Buscador, filas por categoría, filtros en una hoja y agregar a la semana en 3 toques. |
| 77 | Semana y Lista | Nombre de cada comida y platito, resumen en dos líneas con hoja de detalle, el día con sus acciones; Lista sin ⓘ, estimados claros, "+ Agregar algo" y la explicación de la diferencia con la Semana. |
| 78 | Recetas y tareas | Una fila con buscador y Filtrar, el orden en ⋯, tarjetas más chicas y las tareas medidas en toques. |
| 79 | Cierre | `R8-FIN` de punta a punta, pendientes de la Etapa 76, recorrido final a 390, 360 y 320 px, este informe y el PR. |

## El recetario

**302 recetas** en `datos/ideas.json` (100 de hoy, con su `text` y su orden, más 202 propias con `"fuente":"propia"`), contra el mínimo de 300 de la especificación. Ninguna copia textos, pasos, fotos ni autores de recetarios públicos.

| Por | Cantidad | Mínimo pedido |
|---|---|---|
| Tipo | 220 platos (almuerzo o cena) y 82 desayunos o meriendas | |
| Estilo | 209 equilibradas y 93 "Clásico de casa" (72 platos y 21 horneados y dulces) | |
| Almuerzos o cenas equilibrados | 148 | 120 |
| Clásicos de casa (platos) | 72 | 60 |
| Desayunos / meriendas | 74 / 65 | 40 / 40 |
| Vegetarianas | 155 | 30 |
| 20 minutos o menos | 75 | 30 |
| Solo con hornallas | 159 | 25 |
| De olla (6 porciones o más) | 15 | 15 |
| Para llevar | 104 | 20 |
| Con variantes de preparación | 43 | 40 |
| "Rinde para dos días" | 48 | |

Pasos: los platos tienen entre 6 y 8 (7,9 en promedio; antes 3,7) y los desayunos entre 4 y 6. Cobertura de precio y nutrición de los ingredientes: 97,8 % y 99,9 % (los que faltan están en el Registro de la Etapa 75). Cuarenta y cinco recetas al azar las leyó un subagente como alguien que cocina todos los días (Etapas 74 y 75); sus 16 hallazgos se corrigieron antes de cerrar.

## Lo que necesita tu decisión

### ⚠️ U-10 · cambiar la cena de mañana en 3 toques o menos
Seis de las siete tareas medidas en toques cumplen (marcar "Lo comí" 1, ver cuánto sale la semana 1, agregar "detergente" 3, encontrar y abrir una receta de milanesas 2, agregar una receta de Explorar al jueves 5, empezar a cocinar paso a paso 2). Cambiar la cena de mañana da **4 toques** (Semana, mañana, Cambiar y elegir la comida nueva; hasta abrir el selector son 3). El cuarto lo suma U-03 (tocar un día abre una hoja con sus comidas): los dos pedidos chocan.
- **Opción 1 (la que quedó).** Dejar U-03 como está: 4 toques, y la prueba lo mide.
- **Opción 2.** Que el nombre de cada comida dentro del renglón de la Semana abra el selector directo (3 toques). Obliga a convertir el renglón, hoy un solo botón, en varias zonas tocables de 44 px y a adaptar las pruebas de la Semana (`R7-S-03`, `R8-U-01`, `R8-U-03`).

### Tope de `datos/precios.json` (Etapa 72)
Las reglas no nombran este tope: la Etapa 72 lo subió de 80.000 a 100.000 bytes para guardar los precios por cadena. **Opción 2:** dejarlo en 80.000 y guardar los precios por cadena en un archivo aparte (`datos/precios-cadenas.json`).

## Decisiones tomadas sin Facundo

Cada una está en el Registro de la Ronda 8, en la etapa que la tomó. Las que más cambian lo que ves:
- **El armado escribe al entrar en "Armando tu semana"**, no al tocar "Me sirve", porque "Cambiar" abre el selector de siempre, que escribe sobre la semana (Etapa 65). Si se vuelve atrás desde "Tu semana está lista", todo vuelve a como estaba.
- **Un usuario nuevo parte con 2 adultos** y con el tipo de comida "Equilibrada con gustos" marcado; sin configurar nada la app sigue con 1 persona y "equilibrada" (Etapas 65 y 71).
- **Los básicos de alacena** (comino, vinagre, pimentón, orégano, etc.) figuran en los pasos y las cantidades del recetario pero no entran en la Lista ni en el costo, salvo para quien los marcó como faltantes (Etapa 74).
- **"Sin planificar" no es "Afuera"**: un hueco fuera del perfil no se llena ni cuenta, pero se puede llenar a mano (Etapa 67).
- **Alergias**: lácteos y huevo van a los filtros de dieta y el resto a las palabras que se evitan; la app dice "La app no verifica alérgenos: revisá siempre las etiquetas." (Etapa 68).
- **Preferencias conserva sus controles** y suma el enlace "Esto ahora está en Mi perfil"; sacarlos queda como opción (Etapa 71).
- **"En el plan" sigue en la tarjeta de Recetas** junto a "Clásico de casa", porque no es una de las cosas que U-09 manda a la ficha (Etapa 78).
- **Pendientes de la Etapa 76 resueltos en la 79**: el buscador de Explorar coincide por comienzo de palabra (con el anterior, "sal" traía 53 recetas que solo tenían "ensalada"), la hoja de filtros mantiene el foco, volver a Explorar no apila pantallas y la hoja de una receta avisa que "Ver receta" la guarda en Mis comidas.

## Pendiente

- **Precios por cadena sin datos todavía**: `datos/precios.json` no trae el campo `cadenas` hasta la próxima corrida de la tarea de GitHub (precios), así que, con una cadena elegida, la Lista avisa "Todavía no hay precios de …: usamos el promedio de tu zona." La bandera de las sucursales de Precios Claros no se pudo comprobar sin red: si la API no la trae, solo habrá cadenas de SEPA.
- **Opciones anotadas por los revisores, sin cambio**: "Listo" y "Cerrar" juntos en las hojas (patrón de todas las hojas), el desajuste "Explorar" / pestaña "Recetas" (de la Ronda 7), el nombre largo recortado en la tarjeta de Mis comidas (el nombre entero está en la ficha) y el platito vacío en las comidas sin datos de nutrición.

## Los 62 ítems

| ID | Pedido | Etapa | Prueba | Estado |
|---|---|---|---|---|
| M-01 | Para un usuario nuevo, el armado reemplaza la bienvenida actual: | 65 | `R8-M-01` | ✅ |
| M-02 | Nada se guarda hasta el final. | 65 | `R8-M-02` | ✅ |
| M-03 | Primera pantalla: | 65 | `R8-M-03` | ✅ |
| M-04 | Ninguna pantalla obligatoria pide escribir: | 65 | `R8-M-04` | ✅ |
| M-05 | La clave `miPlatoFacil_perfil_v1` con el formato de las reglas, validada al leer, opcional en el respaldo y restaurable. | 65 | `R8-M-05` | ✅ |
| M-06 | Los usuarios que ya usan la app no ven el armado. | 65 | `R8-M-06` | ✅ |
| D-01 | "¿Dónde comprás?": | 66 | `R8-D-01` | ✅ |
| D-02 | "¿En qué súper?" (opcional): | 66 | `R8-D-02` | ✅ |
| D-03 | "¿Quiénes comen?": | 66 | `R8-D-03` | ✅ |
| C-01 | "¿Qué comidas planificás?": | 67 | `R8-C-01` | ✅ |
| C-02 | Armame, la Semana, la Lista y el presupuesto respetan las comidas elegidas. | 67 | `R8-C-02` | ✅ |
| C-03 | "¿Qué días cocinás en casa?": | 67 | `R8-C-03` | ✅ |
| C-04 | Interruptor "Cociná una vez, comé dos días" (apagado de entrada). | 67 | `R8-C-04` | ✅ |
| C-05 | "¿Qué días entrenás?" (opcional): | 67 | `R8-C-05` | ✅ |
| K-01 | "¿Con qué cocinás?": | 68 | `R8-K-01` | ✅ |
| K-02 | Armame y Sugerime no proponen lo que no se puede hacer. | 68 | `R8-K-02` | ✅ |
| K-03 | "¿Cómo comés?": | 68 | `R8-K-03` | ✅ |
| K-04 | "¿Alergias o intolerancias?": | 68 | `R8-K-04` | ✅ |
| K-05 | "¿Algo que no te guste?" (opcional): | 68 | `R8-K-05` | ✅ |
| K-06 | Si los filtros dejan a Armame sin opciones para algún hueco, no repite ni falla en silencio: | 68 | `R8-K-06` | ✅ |
| P-01 | "¿Qué tenés en casa?" (opcional): | 69 | `R8-P-01` | ✅ |
| P-02 | "¿Cuánto querés gastar por semana?": | 69 | `R8-P-02` | ✅ |
| P-03 | Debajo, en vivo: | 69 | `R8-P-03` | ✅ |
| P-04 | Si los precios tienen más de 14 días, debajo: | 69 | `R8-P-04` | ✅ |
| L-01 | "Armando tu semana": | 70 | `R8-L-01` | ✅ |
| L-02 | "Tu semana está lista": | 70 | `R8-L-02` | ✅ |
| L-03 | "Me sirve" (principal) guarda todo y abre la Lista; "Ver la semana" (secundario) guarda todo y abre Semana. | 70 | `R8-L-03` | ✅ |
| L-04 | "Elegí de 3 a 5 ideas" sale de la bienvenida y elegir ideas queda en el selector de siempre. | 70 | `R8-L-04` | ✅ |
| Y-01 | Más → "Mi perfil": | 71 | `R8-Y-01` | ✅ |
| Y-02 | "Rehacer el armado", en Mi perfil y en Cómo funciona, recorre el armado con las respuestas actuales marcadas. | 71 | `R8-Y-02` | ✅ |
| Y-03 | Lo que ahora está en Mi perfil no queda repetido sin aviso en Preferencias: | 71 | `R8-Y-03` | ✅ |
| Q-01 | `herramientas/actualizar-precios.mjs` guarda, además del precio por región, la mediana por cadena (bandera de SEPA, del ZIP o… | 72 | `R8-Q-01` | ✅ |
| Q-02 | Con una cadena elegida y un precio de esa cadena, la lista y la ficha lo usan después de "Mi precio" y lo dicen ("precio en… | 72 | `R8-Q-02` | ✅ |
| Q-03 | `datos/cadenas.json` traduce las banderas de SEPA a los nombres visibles de D-02. | 72 | `R8-Q-03` | ✅ |
| R-01 | Cada paso muestra como chips los ingredientes de la receta que nombra, con su cantidad para el hogar. | 73 | `R8-R-01` | ✅ |
| R-02 | Los pasos se agrupan en "Preparación" y "Cocción" cuando la receta tiene `prep` y `coccion`, o cuando un paso usa horno,… | 73 | `R8-R-02` | ✅ |
| R-03 | "Por porción: | 73 | `R8-R-03` | ✅ |
| R-04 | El título de la ficha y de las tarjetas es el nombre `corto` ("Ensalada de fideos con atún"); el `text` largo va debajo, en… | 73 | `R8-R-04` | ✅ |
| R-05 | Si la receta tiene `variantes`, la ficha muestra chips con las formas de preparación ("Al horno", "En sartén", "En freidora de… | 73 | `R8-R-05` | ✅ |
| B-01 | El formato de la especificación del recetario, validado al construir: | 74 | `R8-B-01` | ✅ |
| B-02 | Las 100 ideas de hoy, con el mismo `text` y en el mismo orden, quedan con pasos reescritos como pide la especificación (los… | 74 | `R8-B-02` | ✅ |
| B-03 | `estilo` en todas las recetas: | 74 | `R8-B-03` | ✅ |
| B-04 | Pantalla del armado "¿Qué tipo de comida?", después de "¿Cómo comés?": | 74 | `R8-B-04` | ✅ |
| B-05 | Armame y Sugerime respetan el estilo: | 74 | `R8-B-05` | ✅ |
| N-01 | 200 recetas nuevas o más, escritas para la app con `"fuente":"propia"`, después de las 100 de hoy: | 75 | `R8-N-01` | ✅ |
| N-02 | Cada receta nueva cumple "Cómo es una buena receta". | 75 | `R8-N-02` | ✅ |
| N-03 | 40 recetas o más con `variantes`, como pide la especificación. | 75 | `R8-N-03` | ✅ |
| N-04 | Lo de estación se usa en el recetario nuevo: | 75 | `R8-N-04` | ✅ |
| E-01 | "Ideas" pasa a llamarse "Explorar". | 76 | `R8-E-01` | ✅ |
| E-02 | El buscador busca en nombre, ingredientes y etiquetas, sin importar tildes ni plurales ("milanesa" encuentra "Milanesas de… | 76 | `R8-E-02` | ✅ |
| E-03 | Filtros en una hoja (no desplegable), con un botón "Filtrar" que muestra cuántos hay activos ("Filtrar · 2"): | 76 | `R8-E-03` | ✅ |
| E-04 | Desde Explorar, una receta se agrega a un día y una comida de la semana en 3 toques o menos (tarjeta → "Agregar a la semana" →… | 76 | `R8-E-04` | ✅ |
| U-01 | Semana: | 77 | `R8-U-01` | ✅ |
| U-02 | Semana: | 77 | `R8-U-02` | ✅ |
| U-03 | Semana: | 77 | `R8-U-03` | ✅ |
| U-04 | Lista: | 77 | `R8-U-04` | ✅ |
| U-05 | Lista: | 77 | `R8-U-05` | ✅ |
| U-06 | Lista: | 77 | `R8-U-06` | ✅ |
| U-07 | Si el total de la Lista y el de la Semana no coinciden, cada pantalla lo explica en una línea con el motivo real (por ejemplo,… | 77 | `R8-U-07` | ✅ |
| U-08 | Recetas: | 78 | `R8-U-08` | ✅ |
| U-09 | Las tarjetas de Mis comidas muestran el nombre corto, "20 min · ≈ $1.929" y el platito; "comido N veces", "incluye estimados",… | 78 | `R8-U-09` | ✅ |
| U-10 | Tareas medidas en toques, cada una con su prueba que cuenta los toques desde Hoy (sin contar lo que se escribe): | 78 | `R8-U-10` | ⚠️ |

Capturas del antes y del después (claro y oscuro) en `docs/capturas-ronda-8/`.
