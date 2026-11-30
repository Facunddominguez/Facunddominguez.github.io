# Informe de la Ronda 7 (Etapas 56 a 64): "Recetario de barrio"

Versión final: **21.7.0**. Rama `rediseno-7` → `main`. Esta página es la descripción del PR y se genera desde `docs/ronda-7-lista.md`. **El PR queda sin mergear, listo para revisar.**

## Resultado

- **37 ítems**: **36 ✅** (cada uno con su prueba `R7-<ID>` en verde, que mira la pantalla, y su captura del después a 390 px en claro y en oscuro) y **1 ⚠️** (L-03, filas de 56 px: no hecho, con el motivo y 2 opciones abajo y en `docs/ronda-7-lista.md`).
- Cada etapa cerró con `node herramientas/validar-etapa.mjs N` en "OK" (hasta 403 controles), la batería completa con la tipografía del entorno y también con DejaVu (la del runner de GitHub), y la revisión de `revisor-usuario` por ítem (HECHO / NO HECHO); `revisor-codigo` revisó las etapas 56, 57 y 60, que tocan la navegación, las rutas viejas y el cálculo de cantidades. Los hallazgos bloqueantes se corrigieron antes de cerrar (ver el Registro de cada etapa en `docs/plan-rediseno.md`).
- **Pruebas: 1267 en verde** (la línea base de `main` registra 1049). Ninguna prueba se borró; las que miraban la interfaz vieja se adaptaron en el mismo commit y cada adaptación está nombrada en el Registro, con el ítem que la pidió. Las que protegen datos o lógica no se tocaron.
- **Datos**: ninguna clave `miPlatoFacil_*` cambió de formato ni se borró, y **la ronda no agregó ninguna clave nueva** (el contador de porciones de la ficha vive en memoria y no se guarda). Un respaldo viejo se restaura igual (`pruebas/fixtures/respaldo-v14.9.94.json`, que no cambió, y la prueba `k01`).
- **Sin dependencias nuevas ni llamadas a internet en la app.** La tipografía Fraunces (licencia OFL, en `fuente/fuentes/`) va incrustada en `index.html` al construir, en woff2 latino: `index.html` pesa 1,06 MB (tope 1,2 MB) y 304 KB con gzip (tope 340 KB).
- No se hizo push ni merge a `main` (no cambió durante la ronda: no hizo falta traerlo a `rediseno-7`).

## Qué cambió, por etapa

| Etapa | Tema | Qué cambió |
|---|---|---|
| 56 | Sistema visual | Colores como variables únicas (claro y oscuro), Fraunces incrustada, íconos de trazo en lugar de emojis en botones, pestañas y títulos, un solo fondo papel, una sola acción principal (tomate) por pantalla, el platito de 4 grupos y la medida de todo eso en `d01_diseno.js`. |
| 57 | Navegación | 4 pestañas con ícono (Hoy, Semana, Lista, Recetas), Más como botón redondo arriba a la derecha, la marca "mi plato fácil" y las rutas viejas funcionando. |
| 58 | Hoy | Fecha como etiqueta y título según la rutina, tarjeta "Ahora" según la hora, "El resto del día" en filas, "Para mañana" como nota y "¿Otra idea para hoy?" con los atajos en una hoja. |
| 59 | Semana | Rango y título, barra de presupuesto con los objetivos en una línea, 7 filas con puntos de los grupos, "Afuera" y "Sobra", y los botones de abajo; lo demás en ⋯. |
| 60 | Lista | Etiqueta del día, píldora del período, filas con nombre, cantidad de compra en unidades enteras ("3 medianas", "1 cabeza") y precio, "En el carrito", barra fija con el total y Terminé, y el menú ⋯. |
| 61 | Recetas | Tarjetas en dos columnas, ficha nueva (título con platito, tres datos, ingredientes con − porciones +, pasos numerados, barra fija con Cocinar paso a paso y Lo comí, el resto en ⋯) y el modo cocina con los colores, la letra y los botones nuevos. |
| 62 | Bienvenida y vacíos | La bienvenida con la estética nueva y las pantallas vacías (Semana, Lista y Recetas) con una frase y una sola acción principal. |
| 63 | Oscuro y accesibilidad | Contraste de 4,5:1 medido en todas las pantallas y hojas, letra mínima de 13 px, `aria-label` en los íconos solos y orden de tabulación de arriba abajo. |
| 64 | Cierre | Recorrido final a 390, 360 y 320 px en claro y en oscuro, este informe y el PR. |

## Lo que necesita tu decisión

### ⚠️ L-03 · filas de la lista de 56 px

**Motivo.** El pedido junta cinco cosas: casilla de 26 px, nombre en semibold, cantidad de compra debajo en gris, precio a la derecha y "de estación" en verde (las cuatro están hechas y las comprueba `R7-L-03`) y filas de 56 px (no hecha). Con filas de 56 px la Lista de ejemplo mide unos 3.900 px y el control `R4-26-alto` de la compuerta (la vista Compras en estado normal, 3.300 px o menos a 390 px) falla; los controles de rondas anteriores no se reescriben sin tu permiso. Las filas miden 48 px (lo que ya exigía `R4-26-casilla`) y la Lista queda en 3.294 px.

**Opción 1 (la que quedó).** Dejar las filas en 48 px: la Lista de ejemplo sigue en 3.300 px o menos y todo lo demás de L-03 se cumple.

**Opción 2.** Filas de 56 px y subir el umbral de `R4-26-alto` en `docs/validacion/criterios.json` a 4.000 px (la lista de 38 productos ocupa unos 600 px más). Es una línea en `criterios.json` y `min-height:56px` en `#comprasList .shop-item`; si la elegís, `R7-L-03` también se aprieta a 55,5 px.

### Para mirar con calma (no bloquean)

- **Pruebas adaptadas:** decenas de pruebas viejas (en unos 50 archivos de `pruebas/`) se adaptaron porque miraban la interfaz anterior (por ejemplo, "Lo comí" ahora está en la barra fija de la ficha y no en una fila de botones). Cada una figura con su ítem en el Registro de la Ronda 7.
- **Ficha de la comida:** el contador "− N porciones +" aparece solo si la comida tiene cantidades que escalar (una idea del catálogo o una receta con cantidades); un plato armado sin cantidades no lo muestra.
- **Pendientes de pulido** (sugerencias de los revisores, ninguna bloqueante): unificar "Armame la semana" (Semana) y "Armar mi semana" (Lista); acortar las etiquetas de "Presupuesto y gasto" del Registro, que se parten en dos líneas; el selector de archivo de Respaldo muestra el texto en inglés del navegador; las dos tarjetas de arriba de Preferencias no parecen interruptores; "Quinoa … sin precio · estimado ≈ $1.787" es confuso; y consolidar reglas CSS repetidas de `#comprasList` (Etapa 60).
- **A 320 px y en oscuro** (recorrido final): en "Otros productos" el tacho baja a una línea propia; la etiqueta del día de la Lista y los datos de las tarjetas de Recetas se parten en dos o tres líneas; en oscuro las casillas sin marcar de la Lista son cuadrados claros llenos y la barra del total y la píldora del período son de color crema (legibles, pero lo más brillante de la pantalla); el platito del paso 1 de la bienvenida es un pastel de 3 sectores y no el anillo de 4 grupos.

## Los ítems

| ID | Pedido | Etapa | Estado | Prueba | Capturas (después) |
|---|---|---|---|---|---|
| V-01 | Los colores de la especificación, en claro y en oscuro, como variables CSS únicas en `fuente/estilos.css`. Ningún color suelto fuera de ellas. | 56 | ✅ | R7-V-01 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png |
| V-02 | Fraunces incrustada (700, y 500 si entra) para los títulos y nombres de comida, con la letra del sistema como respaldo; el cuerpo, en la letra del… | 56 | ✅ | R7-V-02 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-recetas-despues.png, sistema-recetas-despues-oscuro.png |
| V-03 | Ningún emoji en botones, pestañas ni títulos: íconos de trazo SVG propios (unos 20, de 1,8 px de trazo), con `aria-label` cuando van solos. | 56 | ✅ | R7-V-03 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png |
| V-04 | Un solo fondo papel en toda la app: sin los marcos de color de Hoy y Más ni tarjetas dentro de paneles de color. | 56 | ✅ | R7-V-04 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png |
| V-05 | Botones según la regla nueva: una sola acción principal llena por pantalla, secundarias con borde y terciarias como texto, todas de 44 px o más. | 56 | ✅ | R7-V-05 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png, sistema-recetas-despues.png, sistema-recetas-despues-oscuro.png |
| V-06 | El platito: componente SVG de 4 segmentos calculado con los grupos de cada comida, con su texto para lectores de pantalla. | 56 | ✅ | R7-V-06 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-recetas-despues.png, sistema-recetas-despues-oscuro.png |
| V-07 | `pruebas/d01_diseno.js` mide las reglas nuevas en todas las pantallas: contraste 4,5:1 en claro y en oscuro, 44 px y una principal por pantalla. | 56 | ✅ | R7-V-07 | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png |
| N-01 | 4 pestañas: Hoy, Semana, Lista y Recetas, con ícono de trazo y texto. La activa va en tomate. | 57 | ✅ | R7-N-01 | nav-hoy-despues.png, nav-hoy-despues-oscuro.png, nav-semana-despues.png, nav-lista-despues.png, nav-recetas-despues.png |
| N-02 | Más pasa a un botón redondo arriba a la derecha, en las 4 pestañas. Abre la misma pantalla Más, con el estilo nuevo. | 57 | ✅ | R7-N-02 | nav-hoy-despues.png, nav-hoy-despues-oscuro.png, nav-semana-despues.png, nav-lista-despues.png, nav-recetas-despues.png, nav-mas-despues.png, nav-mas-despues-oscuro.png |
| N-03 | Arriba a la izquierda va la marca chica "mi plato fácil", con "fácil" en cursiva tomate. | 57 | ✅ | R7-N-03 | nav-hoy-despues.png, nav-hoy-despues-oscuro.png, nav-semana-despues.png, nav-lista-despues.png, nav-recetas-despues.png |
| N-04 | Las rutas viejas siguen andando: `openTab("compras")`, `openTab("miscomidas")`, `openTab("mas")` y los enlaces internos llevan a su lugar nuevo, y… | 57 | ✅ | R7-N-04 | nav-lista-despues.png, nav-recetas-despues.png, nav-mas-despues.png, nav-mas-despues-oscuro.png |
| H-01 | La fecha como etiqueta, un título según la rutina ("Hoy entrenás." o "Día de descanso.") y debajo una línea chica con el costo del día y el plato c… | 58 | ✅ | R7-H-01 | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png |
| H-02 | La tarjeta "Ahora" muestra la próxima comida según la hora: desayuno hasta las 10:30, almuerzo hasta las 15, merienda hasta las 19 y después la cen… | 58 | ✅ | R7-H-02 | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png, hoy-desayuno-despues.png, hoy-cena-despues.png, hoy-cena-despues-oscuro.png, hoy-comido-despues.png |
| H-03 | "El resto del día": las otras comidas en filas con círculo (lleno y tachado si se comió). Tocar una abre la hoja de siempre. | 58 | ✅ | R7-H-03 | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png, hoy-comido-despues.png, hoy-hoja-comida-despues.png |
| H-04 | "Para mañana" como nota cálida de una línea con Listo. | 58 | ✅ | R7-H-04 | hoy-para-manana-despues.png, hoy-para-manana-despues-oscuro.png |
| H-05 | "Para comprar hoy" pasa a una línea, "Te falta comprar X, Y y N más →", que abre la Lista. | 58 | ✅ | R7-H-05 | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png |
| H-06 | Los 6 botones de abajo (Ver tu registro de hoy, Mañana, Desayuno o merienda, Almuerzo o cena, Sugerime algo y Con lo que tengo) pasan a un botón de… | 58 | ✅ | R7-H-06 | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png, hoy-otra-idea-despues.png, hoy-otra-idea-despues-oscuro.png |
| H-07 | Sin comidas en el plan de hoy, la tarjeta "Ahora" ofrece Armame la semana y Sugerime algo. | 58 | ✅ | R7-H-07 | hoy-sin-plan-despues.png, hoy-sin-plan-despues-oscuro.png |
| S-01 | La etiqueta del rango, el título "Tu semana" y los botones ‹ › redondos para la semana anterior y la que viene. | 59 | ✅ | R7-S-01 | semana-rango-despues.png, semana-rango-despues-oscuro.png |
| S-02 | La barra de presupuesto (≈ total de $X, con "Entra" o "Te pasás $Y") y los objetivos de la semana en una sola línea debajo. Completar precios queda… | 59 | ✅ | R7-S-02 | semana-rango-despues.png, semana-rango-despues-oscuro.png, semana-presupuesto-despues.png, semana-presupuesto-despues-oscuro.png, semana-pasa-despues.png, semana-pasa-despues-oscuro.png |
| S-03 | Los 7 días a la vista en filas: almuerzo y cena con nombre, puntos de color de los grupos, hoy destacado, y "Afuera" y "Sobra" visibles. Tocar un d… | 59 | ✅ | R7-S-03 | semana-rango-despues.png, semana-rango-despues-oscuro.png, semana-afuera-sobra-despues.png, semana-afuera-sobra-despues-oscuro.png, semana-dia-despues.png, semana-dia-despues-oscuro.png |
| S-04 | Abajo, Armame la semana (secundario) y Ver la lista (principal). | 59 | ✅ | R7-S-04 | semana-rango-despues.png, semana-rango-despues-oscuro.png |
| S-05 | Rehacer semana, Mis planes, Repetir, Copiar un día, Compartir y Empezar de nuevo quedan en ⋯, en ese orden y con los mismos nombres. | 59 | ✅ | R7-S-05 | semana-menu-despues.png, semana-menu-despues-oscuro.png |
| S-06 | "¿Repetís el plan o empezás de cero?" aparece solo con la semana vacía, como estado vacío con sus 2 acciones. | 59 | ✅ | R7-S-06 | semana-pendiente-despues.png, semana-pendiente-despues-oscuro.png, semana-vacia-despues.png, semana-vacia-despues-oscuro.png |
| L-01 | Encabezado: la etiqueta del día de compra, el título "La lista" y Compartir como botón redondo. El período es una píldora que abre las 3 opciones d… | 60 | ✅ | R7-L-01 | lista-encabezado-despues.png, lista-encabezado-despues-oscuro.png, lista-periodo-despues.png, lista-periodo-despues-oscuro.png |
| L-02 | Cada fila dice lo que se compra, en unidades enteras o envases: "3 medianas", "1 cabeza", "1 paquete de 1 kg". Nunca "1,5 unidades" ni "50 g + 1,5… | 60 | ✅ | R7-L-02 | lista-cantidades-despues.png |
| L-03 | Filas de 56 px con casilla de 26 px, el nombre en semibold, la cantidad de compra debajo, el precio a la derecha y "de estación" en verde. | 60 | ⚠️ | R7-L-03 | lista-encabezado-despues.png, lista-encabezado-despues-oscuro.png |
| L-04 | Lo tachado baja a una sección "En el carrito (N)" al final de la lista, siempre a la vista y sin desplegable. | 60 | ✅ | R7-L-04 | lista-carrito-despues.png, lista-carrito-despues-oscuro.png, lista-vacia-despues.png, lista-vacia-despues-oscuro.png |
| L-05 | Barra fija sobre las pestañas con el total, "N en el carrito · M por buscar · precios del dd/mm" y Terminé (principal). | 60 | ✅ | R7-L-05 | lista-encabezado-despues.png, lista-encabezado-despues-oscuro.png, lista-carrito-despues.png, lista-carrito-despues-oscuro.png |
| L-06 | Presupuesto, Despensa y el menú ⋯ de Compras siguen a un toque, con el estilo nuevo. | 60 | ✅ | R7-L-06 | lista-menu-despues.png, lista-menu-despues-oscuro.png, lista-presupuesto-despues.png, lista-presupuesto-despues-oscuro.png |
| R-01 | La pestaña Recetas (lo que hoy es Comidas) con tarjetas nuevas en dos columnas: nombre en serif, minutos, costo por porción y platito. Siguen el bu… | 61 | ✅ | R7-R-01 | recetas-tarjetas-despues.png, recetas-tarjetas-despues-oscuro.png |
| R-02 | Ficha según la especificación: título con platito, 3 datos, ingredientes con − porciones +, pasos numerados y barra fija con Cocinar paso a paso y… | 61 | ✅ | R7-R-02 | receta-ficha-despues.png, receta-ficha-despues-oscuro.png, receta-ficha-menu-despues.png |
| R-03 | El modo cocina con los colores, la letra y los botones nuevos. | 61 | ✅ | R7-R-03 | cocina-ingredientes-despues.png, cocina-ingredientes-despues-oscuro.png, cocina-paso-despues.png, cocina-paso-despues-oscuro.png |
| O-01 | La bienvenida (las 3 tarjetas y los pasos) con la estética nueva. | 62 | ✅ | R7-O-01 | bienvenida-tarjetas-despues.png, bienvenida-tarjetas-despues-oscuro.png, bienvenida-pasos-despues.png |
| O-02 | La semana, la lista y las recetas vacías tienen una frase corta y una sola acción principal. | 62 | ✅ | R7-O-02 | semana-vacia-despues.png, semana-vacia-despues-oscuro.png, lista-vacia-despues.png, lista-vacia-despues-oscuro.png, recetas-vacias-despues.png, recetas-vacias-despues-oscuro.png |
| D-01 | Todas las pantallas y hojas en oscuro con los colores de la especificación, contraste 4,5:1 medido. | 63 | ✅ | R7-D-01 | oscuro-preferencias-despues.png, oscuro-preferencias-despues-oscuro.png, oscuro-registro-despues.png, oscuro-registro-despues-oscuro.png, oscuro-despensa-despues.png, oscuro-despensa-despues-oscuro.png, oscuro-respaldo-despues.png, oscuro-respaldo-despues-oscuro.png |
| D-02 | Ningún texto de menos de 13 px (salvo las etiquetas en mayúsculas de 12 px), todos los íconos solos con `aria-label` y el orden de tabulación de ar… | 63 | ✅ | R7-D-02 | oscuro-preferencias-despues.png, oscuro-preferencias-despues-oscuro.png, oscuro-respaldo-despues.png, oscuro-respaldo-despues-oscuro.png |

## Cómo revisarlo

1. `git switch rediseno-7` y `node herramientas/construir.mjs --verificar` (tiene que decir que `index.html` y `sw.js` están al día).
2. `node herramientas/probar.mjs` (Chrome sin ventana, unos 15 minutos) y, para ver lo mismo que el runner de GitHub, `FONTCONFIG_FILE=$PWD/herramientas/fuentes-dejavu.conf node herramientas/probar.mjs`.
3. `node herramientas/validar-etapa.mjs 64` tiene que terminar en "VALIDACIÓN ETAPA 64: OK".
4. Las capturas por ítem están en `docs/capturas-ronda-7/` (`<escena>-antes.png` y `<escena>-despues.png`, con la versión `-oscuro`). La especificación visual está en `docs/diseno-ronda-7.md`.
