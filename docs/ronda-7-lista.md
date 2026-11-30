# Ronda 7: lista de control de los 37 pedidos

Estado: ⬜ pendiente · ✅ hecho (prueba en verde y captura del después que coincide con la especificación) · ⚠️ no hecho (con motivo y 2 opciones, abajo).
Cada ítem tiene un control `R7-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R7-<ID> `. Las capturas van en `docs/capturas-ronda-7/` (`<escena>-antes.png` y `<escena>-despues.png`, con `-oscuro` en las de modo oscuro; varios ítems pueden compartir la captura de su pantalla). La especificación es `docs/diseno-ronda-7.md`; el plan y las reglas, la sección "Ronda 7" de `docs/plan-rediseno.md`.

| ID | Pedido | Etapa | Prueba | Captura antes | Captura después | Estado |
|---|---|---|---|---|---|---|
| V-01 | Los colores de la especificación, en claro y en oscuro, como variables CSS únicas en `fuente/estilos.css`. Ningún color suelto fuera de ellas. | 56 | R7-V-01 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png, sistema-mas-antes.png, sistema-mas-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png | ✅ |
| V-02 | Fraunces incrustada (700, y 500 si entra) para los títulos y nombres de comida, con la letra del sistema como respaldo; el cuerpo, en la letra del sistema. | 56 | R7-V-02 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png, sistema-recetas-antes.png, sistema-recetas-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-recetas-despues.png, sistema-recetas-despues-oscuro.png | ✅ |
| V-03 | Ningún emoji en botones, pestañas ni títulos: íconos de trazo SVG propios (unos 20, de 1,8 px de trazo), con `aria-label` cuando van solos. | 56 | R7-V-03 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png, sistema-mas-antes.png, sistema-mas-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png | ✅ |
| V-04 | Un solo fondo papel en toda la app: sin los marcos de color de Hoy y Más ni tarjetas dentro de paneles de color. | 56 | R7-V-04 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png, sistema-mas-antes.png, sistema-mas-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png | ✅ |
| V-05 | Botones según la regla nueva: una sola acción principal llena por pantalla, secundarias con borde y terciarias como texto, todas de 44 px o más. | 56 | R7-V-05 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png, sistema-mas-antes.png, sistema-mas-antes-oscuro.png, sistema-recetas-antes.png, sistema-recetas-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-mas-despues.png, sistema-mas-despues-oscuro.png, sistema-recetas-despues.png, sistema-recetas-despues-oscuro.png | ✅ |
| V-06 | El platito: componente SVG de 4 segmentos calculado con los grupos de cada comida, con su texto para lectores de pantalla. | 56 | R7-V-06 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png, sistema-recetas-antes.png, sistema-recetas-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png, sistema-recetas-despues.png, sistema-recetas-despues-oscuro.png | ✅ |
| V-07 | `pruebas/d01_diseno.js` mide las reglas nuevas en todas las pantallas: contraste 4,5:1 en claro y en oscuro, 44 px y una principal por pantalla. | 56 | R7-V-07 | sistema-hoy-antes.png, sistema-hoy-antes-oscuro.png | sistema-hoy-despues.png, sistema-hoy-despues-oscuro.png | ✅ |
| N-01 | 4 pestañas: Hoy, Semana, Lista y Recetas, con ícono de trazo y texto. La activa va en tomate. | 57 | R7-N-01 | nav-hoy-antes.png, nav-hoy-antes-oscuro.png, nav-semana-antes.png, nav-lista-antes.png, nav-recetas-antes.png | nav-hoy-despues.png, nav-hoy-despues-oscuro.png, nav-semana-despues.png, nav-lista-despues.png, nav-recetas-despues.png | ✅ |
| N-02 | Más pasa a un botón redondo arriba a la derecha, en las 4 pestañas. Abre la misma pantalla Más, con el estilo nuevo. | 57 | R7-N-02 | nav-hoy-antes.png, nav-hoy-antes-oscuro.png, nav-semana-antes.png, nav-lista-antes.png, nav-recetas-antes.png, nav-mas-antes.png, nav-mas-antes-oscuro.png | nav-hoy-despues.png, nav-hoy-despues-oscuro.png, nav-semana-despues.png, nav-lista-despues.png, nav-recetas-despues.png, nav-mas-despues.png, nav-mas-despues-oscuro.png | ✅ |
| N-03 | Arriba a la izquierda va la marca chica "mi plato fácil", con "fácil" en cursiva tomate. | 57 | R7-N-03 | nav-hoy-antes.png, nav-hoy-antes-oscuro.png, nav-semana-antes.png, nav-lista-antes.png, nav-recetas-antes.png | nav-hoy-despues.png, nav-hoy-despues-oscuro.png, nav-semana-despues.png, nav-lista-despues.png, nav-recetas-despues.png | ✅ |
| N-04 | Las rutas viejas siguen andando: `openTab("compras")`, `openTab("miscomidas")`, `openTab("mas")` y los enlaces internos llevan a su lugar nuevo, y ninguna prueba de datos cambia. | 57 | R7-N-04 | nav-lista-antes.png, nav-recetas-antes.png, nav-mas-antes.png, nav-mas-antes-oscuro.png | nav-lista-despues.png, nav-recetas-despues.png, nav-mas-despues.png, nav-mas-despues-oscuro.png | ✅ |
| H-01 | La fecha como etiqueta, un título según la rutina ("Hoy entrenás." o "Día de descanso.") y debajo una línea chica con el costo del día y el plato completo. | 58 | R7-H-01 | hoy-almuerzo-antes.png, hoy-almuerzo-antes-oscuro.png | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png | ✅ |
| H-02 | La tarjeta "Ahora" muestra la próxima comida según la hora: desayuno hasta las 10:30, almuerzo hasta las 15, merienda hasta las 19 y después la cena. Si ya se comió, pasa a la siguiente. Lleva nombre en serif, minutos, porciones, costo, platito, chips de grupos, Cocinar (principal, si tiene pasos) y Lo comí. | 58 | R7-H-02 | hoy-almuerzo-antes.png, hoy-almuerzo-antes-oscuro.png, hoy-desayuno-antes.png, hoy-cena-antes.png, hoy-cena-antes-oscuro.png, hoy-comido-antes.png | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png, hoy-desayuno-despues.png, hoy-cena-despues.png, hoy-cena-despues-oscuro.png, hoy-comido-despues.png | ✅ |
| H-03 | "El resto del día": las otras comidas en filas con círculo (lleno y tachado si se comió). Tocar una abre la hoja de siempre. | 58 | R7-H-03 | hoy-almuerzo-antes.png, hoy-almuerzo-antes-oscuro.png, hoy-comido-antes.png, hoy-hoja-comida-antes.png | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png, hoy-comido-despues.png, hoy-hoja-comida-despues.png | ✅ |
| H-04 | "Para mañana" como nota cálida de una línea con Listo. | 58 | R7-H-04 | hoy-almuerzo-antes.png, hoy-almuerzo-antes-oscuro.png | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png | ✅ |
| H-05 | "Para comprar hoy" pasa a una línea, "Te falta comprar X, Y y N más →", que abre la Lista. | 58 | R7-H-05 | hoy-almuerzo-antes.png, hoy-almuerzo-antes-oscuro.png | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png | ✅ |
| H-06 | Los 6 botones de abajo (Ver tu registro de hoy, Mañana, Desayuno o merienda, Almuerzo o cena, Sugerime algo y Con lo que tengo) pasan a un botón de texto, "¿Otra idea para hoy?", que abre una hoja con las 6 opciones. | 58 | R7-H-06 | hoy-almuerzo-antes.png, hoy-almuerzo-antes-oscuro.png, hoy-otra-idea-antes.png, hoy-otra-idea-antes-oscuro.png | hoy-almuerzo-despues.png, hoy-almuerzo-despues-oscuro.png, hoy-otra-idea-despues.png, hoy-otra-idea-despues-oscuro.png | ✅ |
| H-07 | Sin comidas en el plan de hoy, la tarjeta "Ahora" ofrece Armame la semana y Sugerime algo. | 58 | R7-H-07 | hoy-sin-plan-antes.png, hoy-sin-plan-antes-oscuro.png | hoy-sin-plan-despues.png, hoy-sin-plan-despues-oscuro.png | ✅ |
| S-01 | La etiqueta del rango, el título "Tu semana" y los botones ‹ › redondos para la semana anterior y la que viene. | 59 | R7-S-01 | | | ⬜ |
| S-02 | La barra de presupuesto (≈ total de $X, con "Entra" o "Te pasás $Y") y los objetivos de la semana en una sola línea debajo. Completar precios queda en esa línea como enlace. | 59 | R7-S-02 | | | ⬜ |
| S-03 | Los 7 días a la vista en filas: almuerzo y cena con nombre, puntos de color de los grupos, hoy destacado, y "Afuera" y "Sobra" visibles. Tocar un día abre su detalle con las 4 comidas y la hoja de cada comida de siempre. | 59 | R7-S-03 | | | ⬜ |
| S-04 | Abajo, Armame la semana (secundario) y Ver la lista (principal). | 59 | R7-S-04 | | | ⬜ |
| S-05 | Rehacer semana, Mis planes, Repetir, Copiar un día, Compartir y Empezar de nuevo quedan en ⋯, en ese orden y con los mismos nombres. | 59 | R7-S-05 | | | ⬜ |
| S-06 | "¿Repetís el plan o empezás de cero?" aparece solo con la semana vacía, como estado vacío con sus 2 acciones. | 59 | R7-S-06 | | | ⬜ |
| L-01 | Encabezado: la etiqueta del día de compra, el título "La lista" y Compartir como botón redondo. El período es una píldora que abre las 3 opciones de siempre, y "Ya descontado lo que tenés" es el interruptor de Descontar en una línea. | 60 | R7-L-01 | | | ⬜ |
| L-02 | Cada fila dice lo que se compra, en unidades enteras o envases: "3 medianas", "1 cabeza", "1 paquete de 1 kg". Nunca "1,5 unidades" ni "50 g + 1,5 unidades": se redondea hacia arriba con `datos/envases.json` y el detalle exacto queda en ⓘ. El costo y el presupuesto no cambian. | 60 | R7-L-02 | | | ⬜ |
| L-03 | Filas de 56 px con casilla de 26 px, el nombre en semibold, la cantidad de compra debajo, el precio a la derecha y "de estación" en verde. | 60 | R7-L-03 | | | ⬜ |
| L-04 | Lo tachado baja a una sección "En el carrito (N)" al final de la lista, siempre a la vista y sin desplegable. | 60 | R7-L-04 | | | ⬜ |
| L-05 | Barra fija sobre las pestañas con el total, "N en el carrito · M por buscar · precios del dd/mm" y Terminé (principal). | 60 | R7-L-05 | | | ⬜ |
| L-06 | Presupuesto, Despensa y el menú ⋯ de Compras siguen a un toque, con el estilo nuevo. | 60 | R7-L-06 | | | ⬜ |
| R-01 | La pestaña Recetas (lo que hoy es Comidas) con tarjetas nuevas en dos columnas: nombre en serif, minutos, costo por porción y platito. Siguen el buscador, los filtros, las Ideas y Con lo que tengo. | 61 | R7-R-01 | | | ⬜ |
| R-02 | Ficha según la especificación: título con platito, 3 datos, ingredientes con − porciones +, pasos numerados y barra fija con Cocinar paso a paso y Lo comí. El resto queda en ⋯. | 61 | R7-R-02 | | | ⬜ |
| R-03 | El modo cocina con los colores, la letra y los botones nuevos. | 61 | R7-R-03 | | | ⬜ |
| O-01 | La bienvenida (las 3 tarjetas y los pasos) con la estética nueva. | 62 | R7-O-01 | | | ⬜ |
| O-02 | La semana, la lista y las recetas vacías tienen una frase corta y una sola acción principal. | 62 | R7-O-02 | | | ⬜ |
| D-01 | Todas las pantallas y hojas en oscuro con los colores de la especificación, contraste 4,5:1 medido. | 63 | R7-D-01 | | | ⬜ |
| D-02 | Ningún texto de menos de 13 px (salvo las etiquetas en mayúsculas de 12 px), todos los íconos solos con `aria-label` y el orden de tabulación de arriba abajo. | 63 | R7-D-02 | | | ⬜ |

## Etapa 64 · Cierre

Recorrido final con `revisor-usuario` a 390, 360 y 320 px, en claro y en oscuro, y una semana de punta a punta (armar, comprar con la lista, cocinar en modo cocina y Lo comí). Pendiente.

## Resumen (Etapa 64)

✅ 0 · ⚠️ 0 · ⬜ 37

## Ítems en ⚠️ (no hechos)

(ninguno todavía)
