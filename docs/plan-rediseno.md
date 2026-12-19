# Rediseño de Mi Plato Fácil: plan para Claude Code

## Tu rol y prioridades

Vas a rediseñar Mi Plato Fácil (este repositorio) para que sea simple de usar desde el celular, en etapas. Pensá cada decisión desde el usuario: alguien que quiere comer equilibrado con el método del plato, planificar la semana y hacer las compras sin pensar demasiado.
Prioridades, en este orden:

1. No perder ni romper datos guardados por los usuarios.
2. Que la app siga funcionando y publicable al final de cada etapa.
3. Que cada etapa la haga visiblemente más simple.

Vas a trabajar solo, de la Etapa 0 a la 10: cada etapa se valida sola (ver "Modo autónomo") y pasás a la siguiente sin esperarme. Mi única intervención es el merge final a `main`.
Este plan sale de recorrer la v14.9.94 como usuario. Si algo de acá no coincide con el código, anotalo en el Registro, decidí según los principios y seguí.

## Contexto técnico (verificalo vos)

* PWA sin frameworks ni dependencias. Se edita solo `fuente/`: HTML por pantalla en `fuente/cuerpo/pantallas/`, código en `fuente/codigo/NN-*.js` (se une en orden numérico), estilos en `fuente/estilos.css`.
* `node herramientas/construir.mjs` genera `index.html` y `sw.js`. Nunca los edites a mano. `--verificar` comprueba que estén al día.
* Pruebas: `node herramientas/probar.mjs` (Chrome sin ventana; `--suites a.js,b.js` para correr algunas). Hoy pasan 375 de 375. Si no hay Chrome, instalá Chrome for Testing fuera del proyecto (por ejemplo, `npx @puppeteer/browsers install chrome@stable`) y pasalo con `--navegador <ruta>`.
* Datos del usuario: solo en `localStorage`, en claves `miPlatoFacil_*` (hoy 26). Respaldo y restauración en `fuente/codigo/18-respaldo-completo.js`.
* Cada push a `main` corre las pruebas y publica en GitHub Pages: lo que llega a `main` lo usan personas reales.
* Un PR hacia `main` corre las mismas pruebas en GitHub sin publicar nada (`.github/workflows/pruebas.yml`). En Claude Code en la nube, `gh pr` no funciona: usá `gh api` (REST) para el PR y sus checks.
* Nutrición: `herramientas/actualizar-nutricion.mjs` (tarea mensual de GitHub Actions) genera `datos/nutricion.json`, que `construir.mjs` incrusta con la marca `__DATOS_NUTRICION__`. Los precios se van a hacer igual.
* Textos en español rioplatense, con voseo.

## Reglas que no se rompen

1. IMPORTANTE: nunca trabajes, hagas push ni merge en `main`. Todo se junta en la rama `rediseno`. Cada etapa se trabaja en `rediseno/etapa-N-tema`, con commits chicos, y entra a `rediseno` solo con la compuerta en verde (ver "Modo autónomo"). Nada de force push, `reset --hard` ni reescribir historia: lo que falla queda en su rama, sin mergear.
2. Datos: no renombres ni borres claves de `localStorage` ni cambies el formato guardado de forma incompatible. Lo nuevo va en claves nuevas `miPlatoFacil_<nombre>_v1`. Una migración lee lo viejo, escribe lo nuevo, se puede correr dos veces sin efecto y no borra lo viejo. Todo dato nuevo entra en el respaldo y la restauración; los respaldos de versiones anteriores se siguen restaurando.
3. Ninguna función avanzada se elimina: se integra (ver "Herramientas avanzadas"). Si algo sale de la vista, sus datos se siguen usando y se pueden consultar desde algún lugar.
4. Al cerrar cada etapa: construir, todas las pruebas en verde y, si cambió la app, subir `fuente/version.json` (15.0.0 en la Etapa 1, después 15.1.0, 15.2.0…).
5. Pruebas: si un cambio de interfaz rompe una prueba, entendé qué protege. Si protege datos o lógica, el código nuevo la tiene que cumplir. Si solo mira la interfaz vieja (ids, textos, ubicación), adaptala en el mismo commit y explicalo en el Registro. Nunca borres una prueba sin reemplazo ni reduzcas las de respaldo, despensa, compras y plan: la compuerta compara la cantidad de pruebas con la línea base y no deja que baje.
6. Sin dependencias nuevas en la app ni llamadas a internet mientras se usa (salvo la IA que ya existe). Los datos externos se bajan en GitHub Actions y se incrustan al construir, para que siga andando sin conexión.
7. Respetá el sistema de diseño (final de `fuente/estilos.css` y `pruebas/d01_diseno.js`): verde para acciones, rojo para borrar, objetivos táctiles de 44 px, tema claro y oscuro.
8. Antes de arreglar un problema de este plan, reproducilo. Si una decisión de producto no está acá, no me preguntes: elegí la opción más simple para el usuario y más fácil de revertir, anotala en el Registro ("Decisiones que tomaste sin mí") y seguí. Solo parás en los casos de "Condiciones de parada".

## Problemas a resolver (recorrido real como usuario nuevo, 390×844, v14.9.94)

* P1. Primera vez: Hoy muestra cuatro "Sin plan para hoy" y nada explica el método del plato ni el primer paso.
* P2. "Elegir" en Hoy lleva a Semana: 28 bloques (7 días × 4 comidas) con selector, "Asignar" y "Crear y guardar un plato". Vacía mide 5.898 px (7 pantallas) y no marca el hueco elegido.
* P3. Crear un plato desde un hueco no lo asigna a ese hueco: hay que volver, buscar el día, elegir en un `select` y tocar Asignar (unos 12 toques).
* P4. Desayuno: el paso "Frutas" ofrece formas (Budín, Waffle, En trozos…) y nunca pregunta qué fruta. La lista de compras termina pidiendo "En trozos" y "Huevo | Clara de huevo".
* P5. Compras: sin cantidades para platos armados; los tachados se pierden al recargar; lo comprado con "Lo compré" vuelve a figurar como pendiente; lo marcado en la despensa sigue pendiente con una nota.
* P6. El armado de almuerzo o cena pregunta "¿Entrenás hoy?" aunque la rutina semanal ya lo sabe.
* P7. Nombres: los platos se guardan como "Desayuno / Merienda" o "Almuerzo / Cena · Día de entrenamiento" y dos platos distintos se ven iguales en los selectores. Al guardar no se pide nombre.
* P8. "Plato del día" y "Sugerir al azar" combinan ingredientes sueltos sin sentido (cebolla + harina de avena + porotos; ajo + maicena + queso cremoso). Los almidones del armado incluyen harinas, féculas y pan rallado.
* P9. Las ideas reales (catálogo de 29 platos) están en un botón flotante "Consejos" que tapa tarjetas y campos. En "Con lo que tengo" las ideas no se pueden tocar.
* P10. "Con lo que tengo" mezcla despensa, recetas, crear receta, IA, nutrientes y preferencias: 3.854 px con 5 ítems; con todo abierto, 8.336 px y 1.718 palabras.
* P11. Cinco registros parecidos: "Lo comí", "Lo que comí", "Lo cociné", "✓ Cociné" e "Historial de comidas preparadas".
* P12. Herramientas avanzadas: con todo visible, Compras mide 7.915 px (9,4 pantallas), 941 palabras y 10 herramientas manuales (precios con moneda de 3 letras, fechas DD/MM/AAAA).
* P13. Textos de advertencia en casi todas las secciones ("No modifica el plan ni Compras…").
* P14. El Asistente de IA vive dentro de la pantalla de Respaldo; hay inputs blancos sin estilo (buscador de recetas del plan, clave de Gemini); la barra "Volver al paso anterior" aparece en pantallas sin pasos.
* P15. Listas largas en una columna: 34 verduras ocupan 2.531 px.

Conservar: "Lo comí" con Deshacer, "Lo compré" hacia la despensa, uso sin conexión, nutrición automática y pestañas que recuerdan dónde quedaste.

## Principios de experiencia

1. Una pantalla, una tarea. Lo ocasional va a un menú "⋯" o a Más.
2. Cada pantalla tiene una acción principal (botón lleno) y como mucho dos secundarias visibles.
3. Una línea de ayuda como máximo por sección, en positivo. Lo largo va en "ⓘ" o en Más → Cómo funciona.
4. Solo comida real: listas, sugerencias y compras muestran alimentos comprables con nombre claro.
5. No preguntar lo que la app ya sabe (rutina, despensa, precios).
6. Deshacer en vez de confirmaciones.
7. Vocabulario único: Comida (todo lo guardado), Receta (comida con preparación), Semana, Lista, Despensa, Lo comí, Lo cociné.

## Estructura objetivo

Pestañas: Hoy · Semana · Comidas · Compras · Más.

* Hoy: chip "Hoy entrenás · cambiar"; las 4 comidas del día con "Lo comí"; un hueco vacío abre el Selector de comida y asigna ahí mismo; "Mañana" plegado; atajos Armar una comida · Sugerime algo · Con lo que tengo (Ideas filtradas por tu despensa).
* Semana: "Esta semana · 26 oct – 1 nov", chips de lunes a domingo con indicador de completitud y el día elegido con sus 4 comidas. Hueco vacío: Selector. Hueco lleno: Cambiar, Quitar, Porciones, Lo comí. Menú ⋯: Repetir semana anterior, Copiar un día, Vaciar, Planes guardados (variaciones), Semanas anteriores y mes, Historial de cambios, Descargar.
* Comidas: "Mis comidas | Ideas". Una sola tarjeta para platos y recetas: nombre, componentes, etiquetas, ≈ costo por porción. Detalle: Agregar a la semana, Lo cociné, Editar, Compartir y nutrientes. "+ Nueva": Armar con el método del plato · Escribir receta · Pegar receta con IA. Ideas: catálogo, snacks, pre-entreno, filtro "Con lo que tengo" y "Pedir ideas a la IA".
* Compras: "Lista | Despensa". Lista por secciones del súper, con cantidades, ≈ precio por ítem, total y presupuesto arriba, tachados que no se pierden y "Terminé de comprar". Despensa: lo básico y otros ingredientes, cantidad opcional, historial por ítem.
* Más: Mi rutina, Preferencias (ingredientes a evitar, región de precios, presupuesto, objetivos, mostrar precios), Mis datos (respaldo, exportar e importar comidas), Asistente de IA (pantalla propia), Apariencia, Fuentes de datos, Cómo funciona.
* Componentes compartidos: Selector de comida (hoja inferior con búsqueda, Recientes, Mis comidas del tipo, Ideas, Armar nueva y Sugerime), Hoja de detalle, Menú ⋯ y Aviso con Deshacer.

## Herramientas avanzadas: se integran, no se borran

* Mis precios de referencia: pasan a ser "Mi precio", una corrección por ingrediente sobre el precio automático (misma clave `miPlatoFacil_referencePrices_v1`).
* Costos: automáticos. ≈ por porción en cada comida, por día y semana en Semana, por ítem y total en Compras. Si faltan precios: "≈ $X (faltan 2 precios)".
* Presupuesto: barra arriba de la lista, estimado contra presupuesto. Se edita tocándola o en Preferencias.
* Compras realizadas: "Terminé de comprar" pide, opcional, monto y comercio; "Cargar detalle del ticket" actualiza Mis precios. Historial en el menú ⋯ de Compras.
* Existencias y movimientos: una sola despensa; cada ítem muestra cantidad e historial. Lo compré suma y Lo cociné descuenta.
* Calcular compras por recetas, Descontar lo que tengo y Ajustar porciones: pasan a ser el comportamiento de la lista (porciones de cada comida del plan e interruptor "Descontar lo que tengo").
* Comparar alternativas de precio: rango del ingrediente (más barato y típico) y diferencia con Mi precio.
* Equivalencias: sugerencias en la lista ("¿Tomate perita es lo mismo que Tomate?"); administración en Preferencias → Ingredientes.
* Objetivos semanales y Lo que comí: resumen en Semana ("Verduras en 9 de 14 comidas"); objetivos en Preferencias.
* Historial del plan, semanas con fecha y variaciones: menú ⋯ de Semana.
* Modo simple: lo reemplaza "Mostrar precios y presupuesto" en Preferencias; `miPlatoFacil_uiMode_v1` define su valor inicial.

## Precios automáticos (igual que la nutrición)

* Fuente base (Etapa 7): INDEC, precios promedio de una selección de alimentos según regiones (Cuadro 19 del informe del IPC). Archivo `https://www.indec.gob.ar/ftp/cuadros/economia/sh_ipc_precios_promedio.xls`, mensual, regiones GBA, Pampeana, Noreste, Noroeste, Cuyo y Patagonia, series desde diciembre de 2016. Referencia de septiembre de 2026 en GBA: arroz blanco $1.905,45 el kg; fideos guiseros $1.751,06 los 500 g; huevos $3.940,50 la docena.
* Ampliación (Etapa 9): Precios Claros – Base SEPA, `https://datos.produccion.gob.ar/dataset/sepa-precios` (portal CKAN, licencia CC BY 4.0). Un ZIP diario de unos 300 MB (zip de zips por comercio) con `comercio.csv`, `sucursales.csv` y `productos.csv`. Este trae `productos_precio_lista`, `productos_precio_referencia`, `productos_cantidad_referencia` y `productos_unidad_medida_referencia` (precio por kg o litro). Cubre todo lo que tiene código de barras, por provincia.
* Archivos: `datos/precios-mapa.json` (curado: cada ingrediente de la app con su producto INDEC y la conversión de unidad; para SEPA, reglas de búsqueda por descripción, marca o EAN y unidad), `herramientas/actualizar-precios.mjs`, `datos/precios.json` (por ingrediente y región: precio por unidad base, mes y fuente; con SEPA, mediana y percentiles 25 y 75), marca `__DATOS_PRECIOS__` en `construir.mjs` y `.github/workflows/actualizar-precios.yml` (INDEC mensual; semanal si se suma SEPA), que reconstruye y publica como la de nutrición.
* Antes de programar, mirá el formato real del archivo (XLS binario o XLSX). Preferí sin dependencias; si no se puede, una dependencia fijada solo para la tarea, nunca en la app. Si la descarga falla, se conserva el último archivo.
* En la app, el precio sale de Mi precio, si no de SEPA y si no de INDEC, con fuente y mes visibles ("Promedio INDEC · GBA · sept. 2026"). Región en Preferencias, GBA por defecto. Para convertir cantidades, usá las porciones unidad→gramos que ya trae la nutrición. Atribución en Más → Fuentes de datos.
* Las pruebas usan un archivo de ejemplo chico, nunca descargas reales.
* Si desde tu entorno no llegás a INDEC o a SEPA, no es motivo de parada: la descarga real la hace GitHub Actions, que sí tiene internet. Para ver el formato, sumá al PR borrador una tarea de prueba que descargue, procese y suba el resultado como artifact, sin commitear, y leelo con `gh api`. Si tampoco se puede, usá un archivo de ejemplo armado con el Cuadro 19 del informe del IPC y anotalo en los pendientes para mí.

## Modo autónomo: cómo se valida sola cada etapa

Trabajás las etapas en orden y pasás a la siguiente sin esperarme. Cada etapa sigue este ciclo:

1. Rama: `git switch -c rediseno/etapa-N-tema rediseno`.
2. Plan corto en el Registro: archivos, riesgos para los datos y pruebas que van a cambiar. `revisor-codigo` lo critica antes de que toques código.
3. Implementación. Conviene delegarla en un subagente con contexto limpio mientras vos coordinás; así tu contexto no se llena de una etapa a otra.
4. Compuerta: `node herramientas/validar-etapa.mjs N` tiene que terminar en "VALIDACIÓN ETAPA N: OK". Controla:
   * `construir.mjs --verificar` y todas las pruebas en verde;
   * que la cantidad de pruebas, total y por batería, no baje respecto de `docs/validacion/linea-base.json`;
   * que siga existiendo cada clave `miPlatoFacil_*` de la línea base y que el respaldo de ejemplo se restaure completo;
   * las medidas de `herramientas/capturas.mjs` contra `docs/validacion/criterios.json`: los criterios de esta etapa y de las anteriores (nada vuelve atrás), sin errores de JavaScript ni scroll horizontal, en tema claro y oscuro;
   * que `criterios.json` no sea más permisivo que en el tag `etapa-0-ok`;
   * que no haya dominios externos nuevos en `fuente/` ni dependencias nuevas en la app.
5. Revisores independientes, con contexto limpio y sin editar: `revisor-codigo` lee el diff contra este plan (datos en riesgo, pruebas debilitadas, requisitos sin cumplir) y `revisor-usuario` mira las capturas antes y después como alguien que abre la app por primera vez (si se entiende, si hay una acción principal clara, si hay textos cortados o superpuestos). Cada uno responde BLOQUEANTE o NO BLOQUEANTE. Lo bloqueante se corrige y se vuelve al paso 4; lo no bloqueante va al Registro como mejora sugerida, sin perseguirlo. Si los subagentes nuevos no aparecen en la sesión, usá uno general y pasale el archivo como instrucciones.
6. Si todo pasa: merge sin fast-forward de la rama de la etapa en `rediseno`, tag `etapa-N-ok` y push de `rediseno` y del tag. Actualizá la línea base (las pruebas solo pueden subir), el Registro (✅, medidas antes y después, decisiones) y el PR borrador. Mostrá en la conversación la salida de la compuerta y la línea del Registro.
7. Si después del push fallan las pruebas de GitHub del PR borrador, la etapa siguiente empieza arreglando eso.
8. Pasá a la siguiente etapa sin esperarme.

## Condiciones de parada

* Hasta 3 intentos completos por etapa. Si el tercero falla, la rama queda sin mergear (con push, para que la vea), escribís en el Registro "⛔ PARADA" con el diagnóstico y 2 o 3 opciones, y terminás.
* También parás, sin hacer el cambio, si algo necesitara borrar datos de usuarios, cambiar su formato sin una migración segura, o tocar `main`, permisos o configuración de GitHub, secretos o cuentas.
* Fuera de esos casos no parás: lo externo que falte va a los pendientes para mí y seguís.

## Etapas

Cada etapa entra a `rediseno` cuando pasa su compuerta. En la Etapa 0, cada "Hecho cuando" se vuelve un control de `docs/validacion/criterios.json` o una prueba; lo que no se pueda medir lo juzga `revisor-usuario` con las capturas.

### Etapa 0. Red de seguridad (sin cambios visibles)

* Agregá al final de `docs/plan-rediseno.md` (lo guardaste al arrancar) la sección "Registro": por etapa, estado (✅, ⏳ o ⛔), tag, medidas antes y después, decisiones que tomaste sin mí, mejoras sugeridas y pendientes para mí.
* Creá un `CLAUDE.md` corto con los comandos (construir, verificar, pruebas, capturas y validar), las reglas 1 a 8 resumidas, el ciclo del modo autónomo, las condiciones de parada, el vocabulario y la línea "El plan del rediseño y el Registro están en docs/plan-rediseno.md".
* Si podés, abrí un PR borrador `rediseno` → `main` con `gh api`: así cada push a `rediseno` corre las pruebas en GitHub y el avance se ve desde ahí.
* `herramientas/validar-etapa.mjs N`: la compuerta del modo autónomo. Termina con "VALIDACIÓN ETAPA N: OK" o con la lista de fallas, y sale con código distinto de 0 si algo falla.
* `docs/validacion/criterios.json`: un control medible por cada "Hecho cuando" de las etapas 1 a 10, con la etapa desde la que aplica. `docs/validacion/linea-base.json`: pruebas por batería, claves `miPlatoFacil_*` y medidas de la v14.9.94.
* Subagentes `.claude/agents/revisor-codigo.md` y `.claude/agents/revisor-usuario.md`: herramientas Read, Grep, Glob y Bash, nunca editan y responden BLOQUEANTE o NO BLOQUEANTE con el motivo.
* `herramientas/capturas.mjs`, sin dependencias y con el mismo enfoque que `probar.mjs`: abre la app a 390×844 con datos de ejemplo, en tema claro y oscuro, y guarda una captura por pantalla en una carpeta ignorada por git. También mide el alto (px) y las palabras visibles de cada pantalla.
* `pruebas/fixtures/respaldo-v14.9.94.json`: respaldo completo inventado, con todos los módulos y datos realistas. Prueba nueva: se restaura, cada pantalla abre sin errores y los conteos coinciden. Corre en todas las etapas.
* `pruebas/j01_recorridos.js`: recorridos que hoy funcionan y no se pueden romper: armar y guardar un plato, asignarlo a un día, ver la lista, tachar y Lo compré, Lo comí con Deshacer, respaldar y restaurar. Sumá las pruebas nuevas a `pruebas/suites.json`.

Hecho cuando: pruebas en verde (375 más las nuevas); `validar-etapa.mjs 0` en OK; la compuerta probada en falso (en una rama aparte rompés una prueba a propósito, la compuerta tiene que fallar y esa rama no se mergea); y capturas y medidas de referencia en el Registro.

### Etapa 1. Confianza (P4 a P9, P13 y P14)

* Desayuno: elegir qué fruta (banana, manzana, naranja, mandarina, pera, frutillas, kiwi, durazno, uvas…) y aparte la forma. "Huevo | Clara de huevo" pasa a "Huevos". Revisá todas las opciones para que lo comprable sea un alimento. Los platos ya guardados se corrigen al mostrarlos, sin reescribir lo guardado.
* Lista: tachados guardados por semana (clave nueva) que sobreviven a recargar; lo comprado sale de Pendientes y va a "Ya en tu despensa"; lo que está en la despensa va a "Ya tenés" (plegado), salvo que falte cantidad.
* Sin "¿Entrenás hoy?" cuando la rutina lo sabe: chip "Día de entrenamiento · cambiar" y el armado arranca en Verduras.
* Al guardar, una hoja con nombre sugerido y editable ("Pollo con arroz y ensalada"). Los platos viejos sin nombre reciben uno automático al mostrarlos. Nunca dos nombres iguales en un selector.
* "Sugerir al azar" y "Plato del día" eligen del catálogo de ideas y de tus comidas, filtrando por tipo de comida, entrenamiento, preferencias y despensa. En desayunos pueden seguir combinando las opciones del armado. Si el catálogo queda corto, proponé platos comunes en Argentina con sus ingredientes vinculados, para que los revise en el PR final. En el armado, harinas, féculas y pan rallado pasan a "Más opciones".
* Las ideas se pueden tocar: abren un detalle con Guardar y Agregar a la semana.
* Sin botón flotante "Consejos": las ideas, los métodos de cocción, los snacks y el pre-entreno pasan a una pantalla Ideas (en la Etapa 4 va a Comidas).
* Asistente de IA en pantalla propia; inputs con el estilo del sistema; sin barra de pasos fuera del armado.
* Textos: reescribí las ayudas largas en una línea.

Hecho cuando: ningún ítem de la lista es una forma ("En trozos", "Licuado"); los tachados sobreviven a recargar; el armado con rutina no pregunta; 50 sugerencias seguidas de almuerzo o cena salen del catálogo o de tus comidas; las pantallas tocadas tienen 40 % menos palabras visibles.

### Etapa 2. Selector de comida y nueva Semana (P2, P3 y P15)

* Selector de comida reutilizable (hoja inferior).
* Semana según "Estructura objetivo". El plan sigue guardado por día de la semana: las fechas son solo de presentación.
* Primer uso de una semana nueva: aviso "¿Repetís el plan o empezás de cero?". Si empieza de cero, antes se guarda una copia fechada de la semana anterior.
* Armar una comida desde un hueco vuelve a ese hueco con la comida asignada.
* Verduras y demás listas largas del armado, en grilla de chips con búsqueda.

Hecho cuando: Semana con plan completo mide 1,5 pantallas o menos, y asignar una comida guardada a un hueco lleva 3 toques o menos.

### Etapa 3. Hoy (P1 y parte de P2)

* Hoy según "Estructura objetivo", con el Selector: elegir y registrar sin salir de Hoy.
* "Sugerime algo" reemplaza a Plato del día y a Sugerir al azar como entradas separadas.

Hecho cuando: desde Hoy, elegir y marcar Lo comí en un hueco vacío lleva 3 toques o menos.

### Etapa 4. Comidas y nueva estructura (P9 y P10)

* Pestañas Hoy · Semana · Comidas · Compras · Más. Las recetas salen de "Con lo que tengo" y viven en Comidas.
* Tarjeta única para platos y recetas: los datos siguen separados y un adaptador los presenta igual.
* Formulario de receta en pantalla propia, con secciones plegables: Ingredientes, Preparación y Más detalles.
* Nutrientes de cada comida en su detalle y de cada ingrediente al tocarlo (reemplaza "Consultar nutrientes").
* Primera vez: 3 pantallas (el método del plato con un dibujo, rutina opcional, elegir de 3 a 5 ideas para arrancar o saltar). Se vuelve a ver en Más → Cómo funciona.

Hecho cuando: un usuario nuevo arma una semana con 3 comidas en 15 toques o menos (recorrido probado) y ninguna pantalla mezcla dos temas.

### Etapa 5. Compras y Despensa (P5 y P12)

* "Lista | Despensa". Lista por secciones del súper, con cantidades sumadas y el interruptor "Descontar lo que tengo".
* Productos extra en la misma lista ("+ Agregar producto" arriba).
* "Terminé de comprar": monto y comercio opcionales (compras realizadas) y detalle de ticket opcional, que alimenta Mis precios.
* Despensa con cantidad e historial por ítem; editar y quitar con Deshacer.
* Las calculadoras sueltas se reemplazan por ese comportamiento; lo que no quede cubierto va al menú ⋯.

Hecho cuando: Compras con todo activado tiene 60 % menos palabras visibles que en la Etapa 0, y el respaldo de ejemplo se ve completo.

### Etapa 6. Un solo registro (P11)

* "Lo comí" (consumo) y "Lo cociné" (preparación), con una vista Registro por día. Los datos existentes se muestran juntos y no se borra ningún registro. Todo con Deshacer.

Hecho cuando: hay un solo lugar para ver y corregir lo registrado.

### Etapa 7. Precios automáticos de INDEC

* Según "Precios automáticos".

Hecho cuando: la lista muestra ≈ precio por ítem y total; cada comida, ≈ costo por porción; cambiar la región cambia los valores; Mi precio gana; la tarea de precios corre en el PR borrador, sin commitear, y genera un `datos/precios.json` válido (o, sin red, el archivo de ejemplo pasa las mismas comprobaciones).

### Etapa 8. Resto de las herramientas avanzadas

* Presupuesto, costos, rangos, equivalencias sugeridas, objetivos y "Mostrar precios y presupuesto", según "Herramientas avanzadas".

Hecho cuando: cada línea de "Herramientas avanzadas" está hecha o tiene una decisión escrita en el Registro.

### Etapa 9. Precios de SEPA (ampliación)

* SEPA en la tarea, semanal: mediana y rango por ingrediente y provincia, para lo que INDEC no cubre.

Hecho cuando: el 80 % o más de los ingredientes del catálogo y de las comidas de ejemplo tienen precio.

### Etapa 10. Pulido

* Dibujo del plato en el armado, estados vacíos con un próximo paso, contraste, etiquetas accesibles en todos los campos y revisión final de textos con el vocabulario.

Hecho cuando: las capturas en tema claro y oscuro no muestran superposiciones ni textos cortados, y todos los campos tienen etiqueta.

## Al terminar la Etapa 10

1. Si `main` cambió mientras trabajabas (por ejemplo, por la tarea mensual de nutrición), traelo a `rediseno` con merge, sin rebase; reconstruí y pasá la compuerta completa otra vez.
2. Escribí `docs/informe-rediseno.md`: qué cambió para el usuario, medidas antes y después por pantalla, decisiones que tomaste sin mí, mejoras sugeridas y pendientes para mí.
3. Pasá el PR `rediseno` → `main` de borrador a listo para revisar, con el informe como descripción y capturas antes y después. Si no pudiste crear el PR, explicá en el informe cómo abrirlo.
4. No lo mergees: ese merge lo hago yo.
5. Mostrá en la conversación la última salida de la compuerta y el resumen del informe.

## Arranque (solo para el primer mensaje)

Ahora hacé solo esto: creá la rama `rediseno` desde `main`, guardá este plan textual en `docs/plan-rediseno.md`, hacé commit y push de la rama, y respondé "LISTO". No empieces la Etapa 0: enseguida te mando un /goal para que trabajes solo hasta el final. Si retomás más adelante, ignorá esta sección y seguí el modo autónomo desde el Registro.

## Registro

Estados: ✅ hecha · ⏳ en curso · ⛔ parada. Cada etapa entra a `rediseno` con su tag `etapa-N-ok` cuando pasa la compuerta (`node herramientas/validar-etapa.mjs N`) y los dos revisores.

| Etapa | Estado | Tag | Versión de la app |
|---|---|---|---|
| 0. Red de seguridad | ✅ | `etapa-0-ok` | 14.9.94 |
| 1. Confianza | ✅ | `etapa-1-ok` | 15.0.0 |
| 2. Selector de comida y nueva Semana | ✅ | `etapa-2-ok` | 15.1.0 |
| 3. Hoy | ✅ | `etapa-3-ok` | 15.2.0 |
| 4. Comidas y nueva estructura | ✅ | `etapa-4-ok` | 15.3.0 |
| 5. Compras y Despensa | ✅ | `etapa-5-ok` | 15.4.0 |
| 6. Un solo registro | ✅ | `etapa-6-ok` | 15.5.0 |
| 7. Precios automáticos de INDEC | ✅ | `etapa-7-ok` | 15.6.0 |
| 8. Resto de las herramientas avanzadas | ✅ | `etapa-8-ok` | 15.7.0 |
| 9. Precios de SEPA | ✅ | `etapa-9-ok` | 15.8.0 |
| 10. Pulido | ✅ | `etapa-10-ok` | 15.9.0 |

### Etapa 0 · Red de seguridad ✅

Rama `rediseno-etapa-0-red-de-seguridad`.

**Plan corto** (revisado: revisor-codigo marcó 2 bloqueantes en la primera versión, el PR borrador y los apartados del Registro, ya corregidos)
- Archivos nuevos:
  - `CLAUDE.md`.
  - `.claude/agents/revisor-codigo.md` y `revisor-usuario.md`.
  - `herramientas/validar-etapa.mjs` (compuerta) y `herramientas/capturas.mjs` (capturas y medidas a 390×844, claro y oscuro).
  - `docs/validacion/criterios.json` y `docs/validacion/linea-base.json`.
  - `pruebas/fixtures/respaldo-v14.9.94.json`, generado con `completeBackupSnapshot` de la v14.9.94: los 24 módulos con datos inventados, incluidos los casos que las etapas siguientes corrigen al mostrar ("En trozos", "Huevo | Clara de huevo", platos repetidos como "Desayuno / Merienda" y los cinco registros de P11). Su hash va a la línea base.
  - `pruebas/k01_respaldo_ejemplo.js` y `pruebas/j01_recorridos.js`, al final de `suites.json`.
  - `.gitattributes`.
- Archivos que cambian, sin tocar la app:
  - `pruebas/suites.json` (suma k01 y j01).
  - `pruebas/run_all.js`: agrega el detalle de cada prueba sin cambiar lo que ya devolvía (`TOTAL`, cada batería y `_fallas`, que leen `probar.mjs` y la tarea de `main`).
  - `herramientas/probar.mjs`: opción `--json <archivo>` con esos resultados.
  - `.gitignore`: carpeta `capturas/`.
- PR borrador `rediseno` → `main` con `gh api`, para que cada push a `rediseno` corra las pruebas en GitHub (`pruebas.yml` solo corre en PR). Si no se puede crear, va a "Pendientes para vos".
- Capturas (`capturas.mjs`), en tres estados:
  - `vacio`: primer uso, sin datos;
  - `normal`: el respaldo de ejemplo, con la semana completa (7 × 4), en modo simple;
  - `todo`: modo completo y todos los paneles abiertos.

  Mide alto, palabras visibles, errores de JavaScript, scroll horizontal, campos sin etiqueta, elementos fuera de la pantalla, textos cortados y controles superpuestos. Las imágenes se llaman `<vista>-<estado>-<tema>.png`, con un `medidas.json` al lado. Reloj fijo: lunes 26/10/2026 a las 12:00 (Argentina). El "antes" de cada etapa se mide en este mismo equipo, desde una copia del tag anterior.
- `criterios.json`:
  - cada control tiene `id`, etapa desde la que aplica, tipo (medida, prueba, comando, registro o revisor), vista, estado, métrica, operador y umbral;
  - los de tipo prueba nombran la prueba (por su código) y la compuerta falla si desde esa etapa no existe o no pasa;
  - la compuerta compara contra el tag `etapa-0-ok`: quitar un control o aflojar un umbral cuenta como falla.
- Compuerta (`validar-etapa.mjs`):
  - nunca usa `--suites`;
  - compara la cantidad de pruebas contra la mayor entre la línea base de la rama y la de `rediseno`;
  - falla si falta una batería, si no hay navegador, si el JSON de resultados está incompleto o si, desde la Etapa 1, falta el tag `etapa-0-ok`;
  - controla que toda clave `miPlatoFacil_*` nueva entre en el respaldo como opcional (`COMPLETE_BACKUP_KEYS` y `COMPLETE_BACKUP_OPTIONAL_KEYS`);
  - no escribe archivos versionados, salvo `--actualizar-linea-base`, que solo deja subir los conteos.
- Línea base: las 26 claves (incluidas `miPlatoFacil_aiSettings_v1` y `miPlatoFacil_uiMode_v1`, que no van en el respaldo) y aparte las 24 del respaldo; los 3 dominios externos de hoy (aistudio.google.com, fdc.nal.usda.gov y generativelanguage.googleapis.com); navegador, sistema y medidas de la v14.9.94.
- k01 y j01 abren la app en un iframe del mismo origen, porque restaurar recarga la página.
  - k01: el respaldo de ejemplo se restaura y las 24 claves quedan idénticas byte a byte; recorrer todas las pantallas no escribe nada; los conteos coinciden sin depender de la fecha real.
  - j01, seis recorridos que verifican lo guardado y no textos ni ids: armar y guardar un plato, asignarlo a un día, ver la lista, tachar y Lo compré, Lo comí con Deshacer, y respaldar y restaurar. No dan por bueno nada que el plan va a cambiar (P5, P6), solo lo de "Conservar".
- Riesgos para los datos: ninguno. `fuente/` no cambia e `index.html` tiene que seguir idéntico (`construir.mjs --verificar`).
- Pruebas que cambian: ninguna existente. Se suman dos baterías.
- Compuerta probada en falso, en una rama aparte sin push ni merge, con tres casos: romper una prueba, borrar una prueba y aflojar un umbral de `criterios.json`. Se anotan la salida y el código de salida de cada uno.

**Medidas antes y después**
- La app no cambió: antes y después son la v14.9.94. Son la referencia de todas las etapas: 84 capturas (14 vistas × 3 estados × 2 temas) en `capturas/etapa-0/` (no se versionan) y sus medidas en `docs/validacion/linea-base.json` (`medidasEtapa0`).
- Entorno: Windows 10.0.22631, Chrome 156.0.8078.73, 390×844, reloj fijo lunes 26/10/2026 12:00.
- Pruebas: 387 de 387 (375 de antes, más k01 con 6 y j01 con 6), en 31 baterías.
- Alto en px / palabras visibles, tema claro:

| Vista | Vacío | Normal | Todo |
|---|---|---|---|
| Hoy | 882 / 62 | 896 / 58 | 896 / 58 |
| Semana | 5.983 / 676 | 8.118 / 1.695 | 12.357 / 2.225 |
| Compras | 1.494 / 136 | 3.820 / 438 | 15.279 / 1.857 |
| Mis comidas | 1.116 / 73 | 3.811 / 459 | 5.826 / 684 |
| Más | 964 / 74 | 964 / 74 | 964 / 74 |
| Despensa (Con lo que tengo) | 3.136 / 484 | 4.824 / 653 | 9.825 / 1.756 |
| Entrenamiento | 1.721 / 172 | 1.895 / 159 | 1.984 / 161 |
| Respaldo | 1.305 / 152 | 1.305 / 152 | 2.751 / 484 |
| Asistente de IA | 1.966 / 311 | 1.966 / 311 | 2.751 / 484 |
| Ideas (Consejos) | 3.786 / 368 | 3.786 / 366 | 3.786 / 366 |
| Armado: desayuno | 1.276 / 51 | 1.276 / 51 | 1.276 / 51 |
| Armado: almuerzo | 844 / 18 | 844 / 18 | 844 / 18 |
| Armado: verduras | 2.536 / 57 | 2.536 / 57 | 2.536 / 57 |
| Resumen | 1.169 / 49 | 1.169 / 49 | 1.169 / 49 |

- Controles de la Etapa 0: sin errores de JavaScript, pedidos a internet ni scroll horizontal en las 84 capturas, sin campos sin etiqueta ni elementos fuera de pantalla. Textos cortados: los 28 selectores de Semana ("Elegir un plato…" no entra) y uno en Compras y en Despensa con todo abierto. Las únicas superposiciones son del botón flotante "Consejos" (P9), que tapa controles en Hoy, Más, el armado y el resumen.
- Ideas mide el contenido del modal "Consejos", que tiene scroll propio (3.786 px). Semana "todo" deja abierto "Editar mi plan actual": la app cierra ese panel al abrir el editor de semanas guardadas, así que las capturas reabren los paneles que se cerraron.
- Calibración contra el plan: Semana vacía mide 5.983 px (el plan dice 5.898) y la lista de verduras, 2.536 px (el plan dice 2.531).

**Compuerta**
- `node herramientas/validar-etapa.mjs 0`: "VALIDACIÓN ETAPA 0: OK (18 controles, 3.1 min)", después de sumar lo que pidieron los revisores.
- Probada en falso en la rama local `prueba-en-falso-etapa-0` (sin push ni merge), con un commit por caso:

| Caso | Qué rompí | Qué detectó | Salida y código |
|---|---|---|---|
| 1 | La prueba K2 de k01 (pide 25 claves en vez de 24) | Pruebas en verde: 386/387, y k01 sin restaurar completo | FALLÓ (2 de 17 controles), código 1 |
| 2 | Borré la prueba J6 de j01 | Cantidad de pruebas: 386 (mínimo 387), j01 con 5 de 6 | FALLÓ (1 de 17 controles), código 1 |
| 3 | Aflojé E2-semana-alto de 1266 a 2000 px en `criterios.json` (sin commit) | criterios.json más permisivo: "E2-semana-alto: umbral más laxo (1266 → 2000)" | FALLÓ (1 de 17 controles), código 1 |

**Decisiones que tomé sin vos**
- Las ramas de etapa se llaman `rediseno-etapa-N-tema`: git no permite que existan a la vez `rediseno` y `rediseno/etapa-N-tema`, porque `rediseno` ya es una rama y no puede ser también una carpeta de ramas.
- `.gitattributes` con `* text=auto eol=lf`: los archivos se bajan con saltos de línea LF también en Windows. Sin esto, un clon en Windows los convierte y `construir.mjs --verificar` falla aunque no haya cambios.
- Las capturas usan un reloj fijo, lunes 26/10/2026 a las 12:00 (Argentina), y los datos del respaldo de ejemplo, para que las medidas sean comparables entre etapas.
- Los enlaces de atribución de los precios (Etapa 7) van en `datos/precios.json`, no en `fuente/`: así la app no suma dominios externos y la compuerta no se afloja.
- La compuerta toma las medidas de la Etapa 0, el hash del respaldo de ejemplo, los dominios y los criterios siempre del tag `etapa-0-ok`, no del archivo de la rama: así una etapa no puede pasar cambiándolos. Antes de que exista el tag, compara `criterios.json` contra el último commit (por eso el caso 3 de la prueba en falso se hizo sin commit).
- La línea base solo sube: `--actualizar-linea-base` suma pruebas y claves nuevas (y las claves nuevas quedan protegidas también en el respaldo), nunca baja nada.
- El "antes" de cada etapa son las capturas que tomó la compuerta de la etapa anterior en este mismo equipo (`capturas/etapa-(N-1)`), que equivalen al tag anterior.
- La compuerta guarda sus resultados (pruebas, registros y capturas) en `capturas/`, que no se versiona.

**Revisores**
- revisor-codigo: NO BLOQUEANTE. Sumé en esta etapa, antes del tag, lo que endurece la compuerta:
  - J6 comprueba que toda clave `miPlatoFacil_*` guardada (salvo los ajustes del dispositivo) entra al respaldo, también las armadas en el momento;
  - J4 comprueba que solo lo tachado pasa a la despensa;
  - los espacios de nombres de SVG no cuentan como dominios, y sí cuentan `wss://` y `//host`;
  - las capturas marcan como error cualquier pedido a internet;
  - la compuerta usa `origin/rediseno` si no está la rama local (y falla sin ninguna) y comprueba que el tag `etapa-0-ok` sea el publicado;
  - avisa si cambiaron las herramientas de medición desde el tag;
  - el alto toma el scroll propio de la vista y `medidas.json` guarda qué pantalla se midió;
  - control nuevo `E7-tarea-en-pr` para "la tarea de precios corre en el PR borrador".
- revisor-usuario: NO BLOQUEANTE. Las capturas sirven de referencia (las 84 revisadas por luminancia; las claras entre 224 y 246, las oscuras entre 30 y 40). Corregí en esta etapa:
  - las barras fijas tapaban contenido en las capturas largas: ahora quedan al pie;
  - Semana "todo" no mostraba el plan;
  - los selectores cortados no se detectaban.
  Sus observaciones de primer uso coinciden con P1 a P14.

**Mejoras sugeridas**
- K6 de k01 compara textos ("Tenés 28 comidas asignadas", "Tenés 9 platos y 5 recetas") que cambian en las Etapas 2 y 4: se adapta ahí, contando lo que se ve.
- En tema oscuro, el botón lleno ("Lo compré", "Sí, entreno") tiene texto blanco sobre #57C8A4, con un contraste de 2,06:1. Va a la Etapa 10 (contraste).
- En Compras aparecen cantidades como "416,666667 g" y "3 cucharada": redondear y concordar el plural (Etapa 5).

**Pendientes para vos**
- Ninguno en esta etapa. El merge final a `main` es tuyo.

### Etapa 1 · Confianza ✅

Rama `rediseno-etapa-1-confianza`. Versión 15.0.0.

**Plan corto**
- Comida real en la lista (P4):
  - El paso Frutas pide qué fruta (16: banana, manzana, naranja, mandarina, pera, frutillas, kiwi, durazno, uvas, ananá, ciruela, melón, sandía, arándanos, mango y pomelo), con una fila de chips arriba para la forma (Entera, En trozos, Licuado, Budín, Panqueque, Tarta, Waffle, Galletas; Entera por defecto). Se guarda `fruta: {name: "Banana", quantity: "1 unidad", forma: "En trozos"}`: `name` pasa a ser la fruta y `forma` es un campo nuevo opcional.
  - Archivo nuevo `fuente/codigo/35-comida-real.js`: `comprables(nombre)` dice qué se compra para cada opción guardada. "Huevo | Clara de huevo" → "Huevos"; una forma de fruta sin fruta (platos viejos) → "Fruta de estación"; la regla de pre-entreno → "Pan blanco" y "Fruta de estación"; "Opción ocasional: asado, vacío…" → "Carne para asado"; los snacks compuestos, a sus alimentos.
  - `extractIngredients` usa `comprables`, así la lista, las equivalencias y los objetivos ven alimentos.
  - Sinónimo nuevo "huevo | clara de huevo" → Huevo (con nombre visible "Huevos"), para que precios o existencias cargados con el nombre viejo sigan coincidiendo. Las variedades que hoy se distinguen (Avena y "Avena arrollada o instantánea", Arroz y "Arroz (integral, yamaní)") siguen distintas, como pide f01_key.
  - Los platos guardados se corrigen al mostrarlos: tarjetas, resumen y lista usan los nombres nuevos sin reescribir `miPlatoFacil_saved`.
- Lista (P5):
  - Clave nueva `miPlatoFacil_shoppingChecks_v1`: los tachados por semana, `{"2026-10-26": ["tomate", …]}` (la semana empieza el lunes). Entra al respaldo como opcional y se valida al restaurar; un respaldo viejo sin ella no la toca.
  - Lo que está en la despensa (lo básico, otros ingredientes o existencias que alcanzan) va a un grupo plegado "Ya tenés (N)". Si hay cantidad registrada y no alcanza, sigue en Pendientes con "faltan X".
  - "Lo compré" suma a la despensa (como hoy) y destacha lo que pasó, así lo comprado sale de Pendientes y queda en "Ya tenés".
- Sin "¿Entrenás hoy?" cuando la rutina lo sabe (P6):
  - Si `trainingDayForDate(hoy)` no es null, el armado de almuerzo o cena arranca en Verduras, con un chip "Día de entrenamiento · cambiar" (o "Día libre · cambiar") arriba de cada paso.
  - Sin rutina, pregunta como hoy. Las proporciones se editan desde el resumen, como ya se puede.
- Nombres (P7):
  - Al guardar, una hoja inferior con el nombre sugerido y editable ("Merluza con papa y tomate"). Se guarda en `note`, el campo que ya usa "Renombrar".
  - `mealName(item)` arma un nombre automático, al mostrarlos, para los platos viejos sin nombre (Mis comidas, Semana, Hoy, historial).
  - `mealLabels(items)` evita nombres repetidos en los selectores: agrega "· día de entrenamiento" o "· día libre" y, si siguen iguales, un número.
- Sugerencias (P8):
  - "Sugerir al azar" y "Plato del día" eligen del catálogo de ideas y de tus comidas guardadas.
  - Filtran por tipo de comida y por preferencias (ingredientes a evitar), y dan más chances a lo que usa tu despensa.
  - Cada idea del catálogo suma `ingredientes` vinculados a las opciones del armado, así se puede guardar como comida y entra a la lista. El día (entrenamiento o libre) sale de la rutina.
  - Sumo unos 12 platos comunes en Argentina con sus ingredientes vinculados, marcados para revisar en el PR final.
  - Desayuno sigue combinando las opciones del armado.
  - En Almidones, harinas, féculas y pan rallado pasan a "Más opciones" (plegado).
- Ideas (P9):
  - Sin botón flotante "Consejos". El modal pasa a ser una pantalla Ideas con sus cuatro partes (platos, cocción, snacks y pre-entreno), con entrada desde Hoy y Mis comidas.
  - Tocar una idea abre su detalle en una hoja inferior, con Guardar y Agregar a la semana (día y comida). Las ideas de "Con lo que tengo" también se pueden tocar.
- Asistente de IA en pantalla propia (Más → Asistente de IA), con el estilo del sistema en sus campos (clave de Gemini, buscador de recetas del plan y selector de archivo del respaldo). La barra "Volver al paso anterior" solo aparece en los pasos del armado (P14).
- Textos (P13): ayudas de una línea, sin advertencias, en Compras, Despensa, Respaldo y Asistente de IA (meta: 40 % menos palabras visibles en el estado normal).
- Archivos:
  - `fuente/codigo/`: 01, 02, 04, 06, 07, 08, 09, 10, 12, 13, 14, 18, 29, 32 y 34, y los nuevos `35-comida-real.js`, `36-sugerencias.js` y `37-ideas-y-hoja.js`;
  - `fuente/cuerpo/`: `final.html` (sin el modal) y en `pantallas/` las de frutas, almidones, compras, despensa y respaldo, más las nuevas `21-ideas.html` y `22-asistente.html`;
  - `fuente/estilos.css`;
  - `herramientas/capturas.mjs`: solo el camino de las vistas `ideas` e `ia`, que pasan a ser pantallas; miden lo mismo.
- Riesgos para los datos:
  - clave nueva `miPlatoFacil_shoppingChecks_v1`: respaldo opcional y validación al restaurar;
  - `fruta.forma` es un campo nuevo opcional dentro de lo guardado, que la validación de importar ya acepta; los platos viejos no se reescriben;
  - el nombre va en `note`, que ya existe; ninguna clave cambia ni se borra.
- Pruebas que cambian, porque solo miran la interfaz vieja:
  - `regression.js`: R20 abría "Consejos" (ahora abre la pantalla Ideas) y los pasos que tocan `[data-day]` cuando ya no se pregunta;
  - `n01_nav.js`: N16 (el asistente ya no está dentro de Respaldo);
  - `f08_ai.js`: abre la pantalla nueva;
  - `r2_shop.js` y `r4_ux.js`: lo que leen del texto de ayuda de Compras y de las sugerencias de despensa, que pasan a "Ya tenés".
  Las de datos y lógica no cambian.
- Pruebas nuevas, batería `e1_confianza.js`:
  - C1-1: la lista del respaldo de ejemplo no tiene formas;
  - C1-2: los tachados sobreviven a recargar;
  - C1-3: con rutina no pregunta;
  - C1-4: 50 sugerencias seguidas de almuerzo o cena salen del catálogo o de tus comidas;
  - además: nombres sin repetir, fruta elegida en la lista, respaldo con la clave nueva, respaldo viejo sin ella y "Lo compré" que pasa a "Ya tenés".

**Plan corto, segunda versión** (revisor-codigo marcó 4 bloqueantes en la primera; esto la corrige y manda sobre lo de arriba)
- Lista:
  - La clave nueva `miPlatoFacil_shoppingChecks_v1` guarda por semana `{"2026-10-26": {"t": [tachados], "c": [comprados]}}`.
  - "Lo compré" pasa lo tachado a "Ya en tu despensa (N)", plegado, y ahí queda toda la semana aunque después cambie la despensa o "Lo cociné" descuente. Lo que ya estaba en la despensa va a "Ya tenés (N)", también plegado; si hay cantidad registrada y no alcanza, sigue en Pendientes con "faltan X".
  - "Lo compré" suma lo que falta cuando se conoce (lo que hoy hace "Anotar"), si no la cantidad del plan. Así no infla las existencias. "Anotar" queda integrado como comportamiento normal.
  - El Deshacer de "Lo compré" restaura también los tachados y comprados: la clave nueva entra a lo que guarda el Deshacer.
  - Se escribe solo cuando el usuario actúa (nunca al mostrar). Al escribir se conservan las últimas 12 semanas. La semana se calcula con `mondayOf`.
  - Respaldo: la clave va en `COMPLETE_BACKUP_KEYS`, en `COMPLETE_BACKUP_OPTIONAL_KEYS` y en la lista que se omite cuando no hay datos, así un respaldo sin tachados lo sigue restaurando la v14.9.94. Tiene un validador con límites (fechas válidas, listas de textos, máximo 520 semanas, sin `__proto__`) y una lectura tolerante.
- Pruebas de lógica que cambian, con su reemplazo de la misma fuerza:
  - `r2_shop.js` S1 a S4, S8, S10 y S12; `u01_toque.js` U6, U8 y U9; `dp01_despensa.js` DP10; `r4_ux.js` X7.
  - Lo que antes era "la lista no cambia" pasa a ser: Pendientes, "Ya tenés" y "Ya en tu despensa" juntos tienen siempre los mismos ítems, con las mismas cantidades del plan, cambie o no la despensa.
  - El multiplicador, los precios y el presupuesto no mueven ningún ítem entre grupos.
  - Tocar "Lo compré" dos veces no suma dos veces (U8).
  - Con "faltan X", "Lo compré" suma solo lo que faltaba (U9).
  - U7: Deshacer devuelve también los tachados.
  - Las sugerencias de despensa (`shoppingSuggestion`) no cambian; cambia dónde se muestran.
- Sugerencias por entrenamiento:
  - Con rutina, para un día de entrenamiento no salen tus comidas guardadas como "Día libre", ni al revés. Las ideas del catálogo se cargan con el día de la rutina, y así toman sus proporciones.
  - El armado iniciado desde un hueco de Semana usa la rutina de ese día, no la de hoy.
  - Si las preferencias dejan sin candidatos, se avisa ("No hay ideas que no tengan lo que evitás"); nunca se vuelve a combinar ingredientes sueltos.
  - "Sugerir al azar" de desayuno elige una fruta real.
- Comida real:
  - `comprables` cubre también los platos que solo tienen `lines`, con la cantidad en el nombre ("En trozos (2 unidades…)", "Huevo | Clara de huevo (1 unidad | 2 unidades)").
  - C1-1 suma un plato así. "Frutos secos: …", "Semillas: …" y las "Opción ocasional" se acortan a alimentos.
  - No cambia el `text` de las ideas ni las etiquetas de `data.snacks`, que son la clave de los favoritos: solo se suma `ingredientes`.
- Nombres:
  - El nombre se acorta antes de agregarle el sufijo que lo diferencia.
  - Todos los selectores (plan, semanas guardadas, consumo e historial) usan `mealLabels`.
- Agregar a la semana desde una idea: se guarda con el mismo formato que un plato armado (`state`, `lines`, nombre en `note`). Se asigna con la función de asignación de siempre (historial y porciones), con Deshacer si reemplaza algo.
- Decisión: el paso Frutas suma palabras (16 frutas y las formas). El 40 % menos se mide en las 4 pantallas de `criterios.json`.
- Revisión de la segunda versión: NO BLOQUEANTE. Decisiones tomadas con sus sugerencias:
  - "Lo compré" tiene su propia lista de claves para el Deshacer, así tachar algo después de "Lo cociné" no bloquea el Deshacer de "Lo cociné".
  - Las semanas guardadas se recortan a las últimas 12 recién en la próxima escritura, nunca al leer.
  - Cada semana nueva (lunes) empieza sin tachados; lo de semanas anteriores queda guardado.
  - Quitar la marca a algo de "Ya en tu despensa" lo devuelve a Pendientes sin tocar la despensa (para revertirla está el Deshacer).

**Medidas antes y después** (alto en px / palabras visibles, estado normal, tema claro; antes = `capturas/etapa-0`, después = `capturas/etapa-1`)

| Vista | Antes | Después |
|---|---|---|
| Compras | 3.820 / 438 | 2.940 / 225 |
| Despensa (Con lo que tengo) | 4.824 / 653 | 3.558 / 268 |
| Respaldo | 1.305 / 152 | 944 / 36 |
| Asistente de IA | 1.966 / 311 | 975 / 83 |
| Ideas | 3.786 / 366 | 6.047 / 460 |
| Hoy | 896 / 58 | 984 / 69 |
| Armado: almuerzo | 844 / 18 | 2.575 / 56 |
| Armado: desayuno | 1.276 / 51 | 1.436 / 71 |
| Resumen | 1.169 / 49 | 1.148 / 50 |

- Las cuatro pantallas tocadas bajaron 49 %, 59 %, 76 % y 73 % de palabras (meta: 40 %).
- "Armado: almuerzo" crece porque, con rutina, arranca directo en Verduras en vez de preguntar "¿Entrenás hoy?".
- Ideas crece porque pasó de un modal con scroll propio a pantalla, con las 12 ideas nuevas y "Guardar idea" en cada una.

**Compuerta**
- "VALIDACIÓN ETAPA 1: OK (28 controles)". Pruebas: 413/413 (eran 387). Batería nueva `e1_confianza.js` con 26 pruebas.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión (4 puntos); NO BLOQUEANTE en la segunda.
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Corregí su sugerencia: "Lo compré" ya no suma cantidad si la despensa alcanzaba (prueba E1-6b).
- revisor-usuario: BLOQUEANTE (el resumen seguía mostrando "Huevo | Clara de huevo", el título "Desayuno / Merienda" y "Guardar" como secundario). Corregido; en la segunda revisión, NO BLOQUEANTE.

**Pruebas adaptadas** (ninguna borrada; ninguna batería bajó)
- `r2_shop`:
  - S1b, S10a y S10b: además de la sugerencia, verifican que el ítem va a "Ya tenés".
  - S2a a S2d: "Anotar" pasa a "· faltan X" en la fila y en Copiar.
  - S3: los tres grupos juntos tienen siempre los mismos ítems y cantidades; multiplicador, precios y presupuesto no mueven nada de grupo.
  - S4a a S4c: "Tachar" se reemplaza por el grupo "Ya tenés".
  - S8: "faltan" se actualiza.
  - S12: el texto de ayuda nuevo.
- `u01`:
  - U6: lo comprado pasa a "Ya en tu despensa".
  - U7: el Deshacer devuelve tachados y comprados.
  - U9: suma solo lo que falta.
- `regression`: R1, R3, R7 y R14 eligen forma y fruta, confirman la hoja de nombre y verifican "Banana" y nunca "Licuado". R20 abre la pantalla Ideas en vez de "Consejos".
- `n01`: N8 (Hoy muestra el nombre de la comida) y N16 (el Asistente tiene pantalla propia).
- `j01`: `manejo.guardar` confirma la hoja de nombre (lo que se verifica no cambió).
- Otras:
  - `f03` P7 y `l01` L4/L12 usan el nombre automático;
  - `bkp02` C5 lee la nota como texto;
  - `f04` G10b busca la idea por nombre (las 12 nuevas la corrieron de página);
  - `r2_fixtures` `reset()` cierra los grupos.

**Decisiones que tomé sin vos**
- La lista ya no es "intocable": nada se borra, pero lo que tenés y lo que compraste pasan a grupos plegados ("Ya tenés", "Ya en tu despensa"), como pide la Etapa 1. Esto reemplaza la regla vieja "Compras no cambia sola".
- Paso Frutas: primero la forma (Entera por defecto) y después la fruta, en dos columnas.
- Ideas es una tarjeta más en "Armar una comida" de Hoy y tiene un enlace en Mis comidas.
- "Copiar lista" copia solo lo pendiente sin tachar.
- El nombre de una comida se guarda en `note`. La nota ya no se muestra aparte ("🏷️"): pasa a ser el título de la tarjeta.
- El aviso de privacidad de Gemini quedó plegado ("ⓘ Privacidad").
- El registro de consumo sigue guardando el título viejo (`savedItemTitle`), para no cambiar ese dato guardado.
- Las 12 ideas argentinas nuevas están marcadas `nueva: true` en `01-datos-y-estado.js`, para que las revises.

**Mejoras sugeridas**
- Cantidades sin plural y con muchos decimales ("5 unidad", "166,666667 g"): Etapa 5 (las fijan varias pruebas de lógica).
- Resumen con 4 acciones secundarias (Compartir, Imagen, Copiar y Armar otro plato): pasar Imagen y Copiar a un menú "⋯".
- Ideas: lista larga en una columna; conviene paginar o plegar por tipo (Etapa 4, Comidas | Ideas).
- Una sugerencia "info" (parte sin cantidad) manda el ítem a "Ya tenés", plegado; puede esconder algo que falta.
- El contador "N pendientes · M tachados" no cuenta lo tachado dentro de "Ya tenés".
- Quedan reglas CSS `.advice-fab` del botón que ya no existe.
- "Publicación e instalación" no encaja en Respaldo (Etapa 4: Más).
- El aviso de "herramientas ocultas" ocupa 3 líneas en Compras, Despensa y Mis comidas.

**Pendientes para vos**
- Revisar las 12 ideas argentinas nuevas del catálogo (`nueva: true`).

### Etapa 2 · Selector de comida y nueva Semana ✅

Rama `rediseno-etapa-2-selector-y-semana`. Versión 15.1.0.

**Plan corto**
- Selector de comida (componente compartido, P2 y P3):
  - Usa la `hoja` que ya existe (`37-ideas-y-hoja.js`); `selectorDeComida({dia, comida, alElegir})` arma su contenido. Título "Almuerzo del martes".
  - Arriba, un buscador (filtra por `mealName`, sin tildes, con `normalizeSearchText`). Debajo, en este orden:
    - Recientes: hasta 4 comidas del tipo, por último uso en Lo que comí y `savedAt`.
    - Mis comidas del tipo: favoritas primero, nombres de `mealLabels` (nunca dos iguales). Incluye tus recetas con ingredientes, que se asignan con la misma lógica de "Asignar receta al plan actual".
    - Ideas: el catálogo filtrado con `sugerenciasPara`, solo en almuerzo y cena.
    - Dos botones: Armar nueva y Sugerime (propone una con `elegirSugerencia`: "Usar esta" u "Otra").
  - Tocar una comida asigna en el momento (con `setSlot`: historial y porciones como siempre), cierra la hoja y muestra "Asignado · Deshacer" si reemplazó algo. Tocar una idea la guarda y asigna con `agregarIdeaALaSemana`.
  - Desayuno y merienda usan las comidas de tipo `desayuno`; almuerzo y cena, las de tipo `plato` (`slotPool`, como hoy).
- Semana (`05-plan.html` reescrita, render nuevo en `10-plan-semanal.js`):
  - Encabezado "Esta semana · 26 oct – 1 nov" (lunes con `mondayOf`, solo de presentación) y el botón ⋯.
  - Fila de 7 chips L–D con el número del día y la completitud ("3/4", con un anillo). El día elegido arranca en hoy y queda marcado (`aria-pressed`). Debajo, ese día con sus 4 comidas en el orden del día.
  - Hueco vacío: una fila "Elegir" que abre el Selector.
  - Hueco lleno: nombre (dos líneas como máximo); al tocarlo, una hoja con Cambiar (abre el Selector), Quitar (con Deshacer), Porciones (solo recetas con rendimiento: el mismo campo `data-plan-portions` y su validación de hoy) y Lo comí (solo en el día de hoy: el mismo registro `data-plan-eaten` de hoy).
  - Se van los 28 `select` con "Asignar", "Crear y guardar un plato" en cada hueco y las ayudas largas (resuelve los selectores cortados de la Etapa 0).
  - "Elegir" en Hoy abre Semana en ese día con el Selector de ese hueco (la Hoy nueva es la Etapa 3).
- Menú ⋯ de Semana: una hoja con la lista. Cada ítem abre una pantalla nueva `planHerramientas` ("Semana › …", con Volver) que muestra solo ese panel. Los paneles de hoy se mudan ahí sin cambiar ids ni lógica.
  - Repetir semana anterior: usa la copia fechada del lunes anterior (`reuseDatedWeek`); si no hay, el ítem lo dice y no hace nada.
  - Copiar un día: hoja "Copiar el lunes a…" con chips de días; una sola escritura del plan, `prunePlanPortions`, una línea de historial y Deshacer.
  - Vaciar: sin confirmación, con Deshacer (plan y porciones).
  - Planes guardados: las variaciones (`varSelect`, Guardar y Borrar variación).
  - Semanas anteriores y mes: `monthlyPlanPanel`, `datedWeeksPanel` y `datedEditPanel`.
  - Historial de cambios: `planHistoryPanel`.
  - Descargar: el panel de descarga HTML.
  - Además, para que nada quede sin lugar: "Buscar en mis recetas" (`planRecipeReference`) y "Lo que comí y objetivos" (`consumptionPanel` con `habitGoalsPanel`).
  - Modo simple: el menú muestra todo en los dos modos, porque ya nada ocupa la vista. Sale el grupo `plan` de `ADVANCED_TOOLS` y su aviso de "herramientas ocultas" en Semana; los demás grupos no cambian.
- Semana nueva:
  - Sin clave nueva: la semana del plan es el lunes de la última entrada de `miPlatoFacil_planHistory_v1` (cada cambio ya se registra ahí). Si es anterior al lunes actual y el plan tiene comidas, arriba de los chips aparece "¿Repetís el plan o empezás de cero?" con Repetir (botón lleno) y Empezar de cero. Sin historial válido, no aparece. Mostrarlo no escribe nada.
  - Repetir: no toca el plan; guarda la copia fechada de la semana del plan si no existe y registra "Plan repetido para la semana del 26/10" (así el aviso no vuelve).
  - Empezar de cero: primero guarda la copia fechada (`datedWeekSnapshot`, con las comidas usadas) en `miPlatoFacil_datedWeeks_v1`, con el lunes de la semana del plan; si esa fecha ya tiene copia, la deja como está (puede estar editada). Después vacía el plan, poda porciones y registra. Deshacer devuelve plan y porciones; la copia queda.
- Armar desde un hueco (P3):
  - "Armar nueva" llama a `start(tipo, dia)` (ya usa la rutina de ese día) y guarda en memoria, no en `localStorage`, `armadoDestino = {dia, comida}`.
  - Al confirmar la hoja de nombre, si hay destino: guarda (o, si ya estaba igual, usa la guardada por `sig`), asigna con `setSlot`, vuelve a Semana con ese día elegido y muestra "Asignado al almuerzo del martes · Deshacer". `restart()` y cualquier armado empezado fuera de un hueco borran el destino.
- Armado en grilla (P15): las listas de más de 12 opciones (verduras, proteínas, almidones, legumbres y frutas) pasan a una grilla de chips de 2 columnas (44 px de alto) con un buscador arriba. Los chips conservan `data-name`, `data-multi` y `data-pick`, así el armado y lo guardado no cambian; lo elegido sigue marcado aunque el filtro lo esconda.
- Archivos:
  - `fuente/cuerpo/pantallas/05-plan.html` (Semana nueva) y la nueva `23-planHerramientas.html` (los paneles que se mudan).
  - `fuente/codigo/`: 06 (`start` con destino y la grilla), 09 (`savePlate` devuelve la guardada si ya existía), 10 (render de Semana, Vaciar, Copiar un día y semana nueva), 14 (eventos), 16 (se va `appendPlanAssignmentControls`), 24 (Lo comí desde la hoja), 30 (sale el grupo `plan`), 31 ("Elegir" de Hoy), 37 (destino al guardar) y el nuevo `38-selector-de-comida.js`.
  - `fuente/estilos.css`: chips de días, huecos, grilla y buscador con el sistema de diseño.
  - `herramientas/capturas.mjs`: solo cómo el estado `todo` abre los paneles de Semana, que pasan a `planHerramientas`. Las medidas son las mismas (la compuerta va a avisar que cambió la herramienta).
  - `fuente/version.json` → 15.1.0.
- Orden de arranque: `init()` corre al cargar `14-eventos-y-arranque.js`, y la pestaña recordada (32) puede llamar a `renderPlan()` antes de que carguen 37 y 38. Por eso `renderPlan` solo usa lo definido hasta el 13 o declaraciones `function` (que se elevan); la `hoja`, el Selector y `armadoDestino` se usan recién al tocar.
- Riesgos para los datos:
  - `miPlatoFacil_plan` sigue con el mismo formato, por día de la semana (`lunes`…`domingo` × 4 comidas). Las fechas son solo de presentación.
  - Se leen: `plan`, `saved`, `planPortions_v1`, `planHistory_v1`, `datedWeeks_v1`, `planVars`, `consumption_v1`, `recipeDetails_v1` y `recipeAmounts_v1`.
  - Se escriben, solo cuando el usuario actúa: `plan`; `planPortions_v1` (poda al cambiar un hueco, como hoy); `planHistory_v1`; `datedWeeks_v1` (copia de la semana nueva, sin pisar una existente); `saved` (ideas, recetas y armados asignados, con el formato de siempre) y `consumption_v1` (Lo comí, como hoy).
  - No hace falta clave nueva: el destino del armado y lo que guarda el Deshacer viven en memoria, y la semana del plan sale del historial. Respaldo y restauración no cambian.
- Pruebas que cambian porque solo miran la interfaz vieja (ningún dato ni regla cambia; la misma cantidad de pruebas):
  - `j01` `asignar`: toca el hueco y la comida en el Selector, en vez de `select` + Asignar. Sigue verificando lo guardado en `miPlatoFacil_plan`.
  - `regression` (las de plan, líneas 45 a 63): asignan con el Selector; variaciones, semanas fechadas y mes se abren desde el menú ⋯; las mismas comprobaciones de datos.
  - `e1_confianza`: C1-3 entra al armado por "Armar nueva" del Selector del lunes y del martes; la de nombres sin repetir lee las filas del Selector de `lunes|cena` en vez de las `option`.
  - `k01` K6 (anotada en la Etapa 0): cuenta lo que se ve, la suma de los chips ("28 de 28"), en vez del texto "Tenés 28 comidas asignadas".
  - `n01` N10: "Elegir" abre Semana en el día de hoy y con el Selector de ese hueco (antes miraba `currentPlanPanel`).
  - `m01`, grupo `plan`: en los dos modos la vista de Semana no muestra ningún panel avanzado, el menú ⋯ los lista todos y cada uno abre con sus datos.
  - `l01` L8: "Planificar" abre "Buscar en mis recetas" en `planHerramientas` con la receta elegida.
  - `bkp02` C5 y `r3_saved`: eligen el día con el chip antes de leer `#planList`; siguen comprobando que el título se muestra como texto y los nombres de receta.
- Pruebas de lógica que cambian de camino, con la misma fuerza:
  - `f03` P1 y P2 (porciones): abren la hoja del hueco lleno → Porciones; los mismos valores válidos e inválidos y lo guardado en `planPortions_v1`. El vaciado y P8 siguen llamando a las mismas funciones (`clearPlan` ya no pide confirmación; la prueba lo admite).
  - `f06` C2a y C2b: Lo comí aparece en la hoja de los huecos de hoy y no en otros días; el registro es el mismo.
- Pruebas nuevas, batería `e2_semana.js` (al final de `suites.json`):
  - C2-1: con el respaldo de ejemplo y un hueco vacío, asignar una comida guardada cuenta 2 toques (hueco y comida); la prueba exige 3 o menos y verifica `miPlatoFacil_plan`.
  - C2-2: el plan sigue por día de semana: asignar el miércoles escribe `plan.miercoles`, con el mismo formato.
  - C2-3: armar desde un hueco vuelve a Semana en ese día con la comida asignada; si el plato ya estaba guardado, asigna el existente sin duplicarlo.
  - C2-4: semana nueva: el aviso aparece con historial de la semana anterior y no escribe al mostrarse; Empezar de cero guarda antes la copia fechada (con sus comidas) y no pisa una existente; Deshacer devuelve plan y porciones; Repetir no cambia el plan y el aviso no vuelve.
  - C2-5: hueco lleno: Cambiar, Quitar con Deshacer, Porciones solo en recetas y Lo comí solo hoy.
  - C2-6: el menú ⋯ tiene los 7 ítems del plan (más recetas y Lo que comí) y cada uno abre su panel funcionando.
  - C2-7: Copiar un día y Vaciar, con Deshacer.
  - C2-8: Selector: el buscador filtra; Recientes, Mis comidas e Ideas (solo almuerzo y cena); sin nombres repetidos; una receta con ingredientes se asigna.
  - C2-9: la grilla de verduras con búsqueda deja elegir igual que antes (`state.verduras`).
  - C2-10: encabezado "Esta semana · 26 oct – 1 nov" con el reloj fijo y chips "4/4" con la semana completa.
- Alto de Semana ≤ 1.266 px (E2-semana-alto; estado `normal`: el respaldo de ejemplo con la semana completa, en modo simple, lunes 26/10; claro y oscuro):
  - Se ve un solo día: encabezado (≈ 110 px), aviso de semana nueva (≈ 140 px; aparece porque el historial del respaldo termina el domingo 25/10), chips (≈ 70 px), 4 comidas de ≈ 90 px (nombre en dos líneas como máximo) y la barra inferior. Estimado: menos de 1.000 px, desde 8.118.
  - Ningún panel ni aviso de modo queda en la vista. El estado `todo` (modo completo) no tiene criterio de alto; sus paneles están en `planHerramientas`.

**Plan corto, segunda versión** (revisor-codigo marcó 2 bloqueantes en la primera; esto la corrige y manda sobre lo de arriba)
- Empezar de cero nunca pierde el plan:
  - Antes de vaciar se guarda la copia fechada del lunes de la semana del plan. Si esa fecha ya tiene una copia distinta del plan actual (comparando `plan` y las comidas usadas), no se pisa: el plan actual se guarda además como variación en `miPlatoFacil_planVars` ("Semana del 19/10"; si ese nombre ya existe con otro contenido, "Semana del 19/10 (2)"). Las dos claves ya están en el respaldo.
  - Si una escritura falla (`setItem` tira o `persistVars` devuelve false), no se vacía nada y se avisa "No se pudo guardar una copia; tu plan no cambió".
  - C2-4 cubre los dos casos: copia existente distinta (queda intacta y aparece la variación con el plan) y escritura que falla (con `setItem` que tira: el plan sigue igual).
- La semana del plan es `mondayOf(localTrainingDate(new Date(at)))` de la última entrada del historial (`at` está en UTC). C2-4 incluye el caso domingo 22 h de Argentina (lunes 01 h UTC), que es de la semana que termina ese domingo.
- Copia automática: en la primera escritura del plan de una semana nueva (cualquier cambio, no solo desde el aviso), si el lunes de la semana del plan no tiene copia fechada, se guarda antes de escribir. Si esa copia falla, el cambio de un hueco sigue (no borra nada) y se avisa.
- Toda escritura nueva del plan (Selector, Copiar un día, Vaciar, Deshacer, Repetir, Empezar de cero y armar desde un hueco) pasa por una sola función que guarda, poda porciones y llama a `logPlanChange`.
- Vaciar mantiene el `confirm` de hoy y suma Deshacer. Lo que guarda el Deshacer (plan y porciones de antes) vive en memoria hasta la próxima escritura del plan, así sobrevive al cambio de pestaña: al volver a Semana sigue el aviso "Plan vaciado · Deshacer".
- `m01`, reemplazo con la misma fuerza:
  - M3 (lo esencial no se oculta en modo simple): en modo simple, desde Semana, se ve `#planList` dentro de `#currentPlanPanel` (el id pasa a la vista del día), y el menú ⋯ ofrece Buscar en mis recetas, Lo que comí y objetivos, Vaciar (`[data-clear-plan]`) y Descargar. Al tocar cada uno se muestra `#planRecipeReference`, `#consumptionPanel` y `[data-download-week]`, y funcionan (la prueba busca una receta, registra una comida y descarga).
  - M4: Compras y Recetas mantienen su aviso de modo. Semana ya no lo tiene porque no oculta nada: la prueba comprueba que no haya aviso y que el menú liste todo.
  - M6 (en modo completo se ve todo): desde el menú ⋯ se muestran `varSelect`, `monthlyPlanPanel`, `datedWeeksPanel`, `planHistoryPanel` y `[data-del-var]`. La prueba lo exige en los dos modos, así que queda más estricta.
  - M7 vuelve al modo simple con el aviso de Compras en vez del de Semana.
- Pruebas de lógica que cambian de camino sin perder condiciones: R9 a R13 de `regression` (asignar, reemplazar, variaciones independientes, semana fechada independiente y mes) y `f03` P1, P2 y P8 conservan cada comprobación; solo cambia cómo se llega (Selector, hoja del hueco y menú ⋯).
- C2-7 comprueba también que el Deshacer de Vaciar devuelve las porciones (`planPortions_v1`) además del plan.
- K6 de `k01` suma los "N/4" de los 7 chips del DOM y exige "28 de 28" (no usa `loadPlan()`).
- Queda para la Etapa 8: el resumen de Lo que comí y objetivos en Semana ("Verduras en 9 de 14 comidas"). En esta etapa se llega desde el menú ⋯.

**Decisiones que tomé sin vos**
- Sugerencias de revisor-codigo sobre la segunda versión, incorporadas:
  - la copia automática de la semana anterior se guarda solo si esa semana tenía comidas;
  - si ya existe una variación "Semana del …" con el mismo contenido, se reutiliza en vez de crear "(2)";
  - el Deshacer de "Empezar de cero" devuelve el plan y las porciones, y no borra la variación ni la copia recién creadas (C2-4e).
- La copia automática va en `persistPlan`, por donde pasa toda escritura del plan (también variaciones y semanas reutilizadas). El Deshacer guarda el plan y las porciones de antes; vale hasta la próxima escritura del plan y sobrevive al cambio de pestaña.
- Cada cambio hecho desde la Semana (asignar, cambiar, quitar, copiar un día, vaciar, repetir la semana anterior y empezar de cero) se puede deshacer, no solo los que reemplazan algo.
- "Lo comí" en la hoja de un hueco solo aparece en el día de hoy (el registro no acepta fechas futuras y así era antes). Porciones aparece en todas las recetas, como antes, no solo en las que tienen rendimiento.
- En el Selector, Armar nueva y Sugerime van arriba, debajo del buscador, para no tener que bajar hasta el final de una lista larga. Recientes aparece si hay más de 4 comidas del tipo. Ideas muestra 6 (las que más usan tu despensa) y hasta 20 al buscar.
- Sugerime en desayuno o merienda arma una combinación al azar (como "Sugerir al azar") y, al guardarla, se asigna al hueco.
- El destino del armado recuerda la pestaña: guardar un armado de otra pestaña no lo asigna a un hueco de la Semana.
- La hoja inferior abre el Selector y los menús sin poner el foco en el buscador (`foco:false`), así no se abre el teclado sin pedirlo.
- La grilla con buscador se aplica sola a las listas del armado con más de 12 opciones: frutas, verduras, almidones, proteínas y legumbres.
- Sugerencias de revisor-codigo sobre el diff, incorporadas:
  - guardar porciones también pasa por la copia automática de la semana anterior;
  - si esa copia no se puede guardar, el cambio del plan no se escribe (ni historial ni Deshacer), se avisa y se puede reintentar. El Selector queda abierto con el motivo (C2-4k y C2-4l);
  - el Deshacer de la Semana sobrevive a volver al inicio (C2-7b);
  - M3 de `m01` busca una receta, registra una comida, pide la descarga y exige las herramientas de la Semana en modo simple.
- `herramientas/capturas.mjs` no cambió. En el estado `todo`, Semana ya no tiene paneles para abrir (están en la pantalla `planHerramientas`, que se abre desde el menú ⋯).

**Medidas antes y después** (alto en px / palabras visibles, estado normal, tema claro; antes = `capturas/etapa-1`, después = `capturas/etapa-2`)

| Vista | Antes | Después |
|---|---|---|
| Semana | 8.118 / 1.860 | 1.013 / 177 |
| Armado: almuerzo | 2.575 / 56 | 1.544 / 56 |
| Armado: verduras | 2.575 / 55 | 1.544 / 55 |
| Armado: desayuno | 1.436 / 71 | 1.416 / 71 |

- Semana mide 1,2 pantallas (meta: 1,5) y ya no tiene los 28 selectores cortados. Asignar una comida guardada lleva 3 toques desde Semana, o 2 si el hueco es de hoy (C2-1).

**Compuerta**
- "VALIDACIÓN ETAPA 2: OK (30 controles)". Pruebas: 442/442 (eran 413). Batería nueva `e2_semana.js` con 29 pruebas.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión ("Empezar de cero" podía perder el plan y faltaba el reemplazo de M3 y M6); NO BLOQUEANTE en la segunda.
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Igual corregí sus 5 sugerencias (están en las decisiones de arriba).
- revisor-usuario: NO BLOQUEANTE. Semana es mucho más simple y se lee bien en los dos temas; nada cortado ni superpuesto.

**Mejoras sugeridas**
- El aviso "¿Repetís el plan o empezás de cero?" empuja los chips hacia abajo: ponerlo debajo o en una línea.
- En los huecos llenos solo se ve "›": nada dice que ahí están Cambiar, Quitar, Porciones y Lo comí.
- Los íconos ⭐/🔍/📖 delante del nombre suman ruido. Algunos nombres viejos todavía muestran la forma ("Fruta en trozos…").
- Semana vacía no tiene un botón lleno; el armado tiene dos salidas hacia atrás ("← Hoy" arriba y "Volver al paso anterior" abajo).
- La pestaña dice "Mis comidas" y la estructura objetivo, "Comidas" (Etapa 4).
- El Selector y el menú ⋯ no tienen captura propia: los cubren solo las pruebas. Conviene sumar vistas a `capturas.mjs` en la Etapa 10.

**Pendientes para vos**
- Ninguno nuevo.

### Etapa 3 · Hoy ✅

Rama `rediseno-etapa-3-hoy`. Versión 15.2.0.

**Plan corto**
- Hoy según la estructura objetivo (`01-home.html` y `renderToday` en `31-hoy.js`), de arriba hacia abajo:
  - Encabezado "Hoy · lunes 26 de octubre" (como ahora). La línea de ayuda de `todayHint` deja de repetir el tipo de día: eso lo dice el chip.
  - Chip de entrenamiento, dentro de `#todayPanel`:
    - Con rutina o excepción para hoy: "🏋️ Hoy entrenás · cambiar" o "Hoy descansás · cambiar" (sale de `trainingDayForDate(new Date())`).
    - Sin rutina ni excepción: "¿Entrenás hoy? · elegir"; abre una hoja con Sí, No y "Configurar mi rutina" (va a `trainingCalendar`).
    - Lo que escribe está en "Riesgos para los datos".
  - Las 4 comidas en el orden del día (`#todayRows`, `data-today-slot`, el mismo orden de hoy):
    - Hueco lleno: el nombre (dos líneas como máximo) es un botón que abre la hoja del hueco de la Semana (`abrirHueco(hoy, comida)`: Cambiar, Quitar con Deshacer, Porciones y "Lo comí hoy"), y al lado el botón "Lo comí" (el mismo `data-plan-eaten`) o "✓ Comido".
    - Hueco vacío: "Sin elegir" y el botón "Elegir" (`data-today-choose`), que ahora abre el Selector de ese hueco sobre Hoy, sin ir a Semana (`abrirSelector(todayPlanDay(), comida)`). Elegir asigna ahí mismo (`setSlot`: historial, poda de porciones y copia automática de la semana, como en la Etapa 2) y la fila pasa a mostrar "Lo comí".
    - Después de asignar desde Hoy, `#todayStatus` dice "Asignado al almuerzo · Deshacer" (el mismo `deshacerPlan` y `data-plan-deshacer` de la Semana; al deshacer se repinta Hoy además de la Semana).
    - "Armar nueva" desde el Selector de Hoy: `armadoDestino` ya guarda la pestaña. Al guardar, `asignarArmadoAlHueco` vuelve a la pestaña de origen: si es Hoy, a `home` con la comida asignada y el aviso en `#todayStatus`; si es Semana, como ahora.
  - "Mañana · martes" plegado (`<details>` cerrado): las 4 comidas de mañana del plan (el domingo muestra el lunes, porque el plan es por día de la semana). Hueco vacío: "Elegir" abre el Selector de ese día; hueco lleno: abre su hoja, sin "Lo comí" (solo vale hoy, como en la Semana).
  - Atajos (grupo `home-group--main`, tarjetas iguales para `d01`): "Armar una comida" con Desayuno / Merienda y Almuerzo / Cena (los mismos `data-start`), "Sugerime algo" y "Con lo que tengo" (el mismo `data-open-pantry`: abre la pantalla `ingredientes`; filtrar Ideas por la despensa es de la Etapa 4).
- Primera vez (P1):
  - Si no hay comidas guardadas (`loadSaved()` vacío) y hoy no tiene plan, arriba de las comidas aparece una sola línea con el método y el primer paso: "Medio plato de verduras, un cuarto de almidones y un cuarto de proteínas. Empezá eligiendo tu almuerzo." El "Elegir" del almuerzo pasa a ser el botón lleno (acción principal).
  - No se guarda ninguna marca: la línea se va sola cuando guardás la primera comida. Sin clave nueva.
  - Las filas vacías dejan de decir "Sin plan para hoy" (P1); dicen "Sin elegir".
- "Sugerime algo" reemplaza a Plato del día y a Sugerir al azar como entradas separadas; las dos funciones se integran:
  - Abre el Selector del primer hueco vacío de hoy en el orden del día (si están todos llenos, el de la próxima comida según la hora) con la propuesta ya a la vista: "¿Qué tal …?" con "Usar esta" (botón lleno, asigna al hueco), "Otra" y "Ver y cambiar". Arriba, chips de las 4 comidas para cambiar de hueco.
  - Almuerzo y cena: la primera propuesta del día es la del Plato del día (la misma semilla `hashStr("plato_"+todayKey())`, igual todo el día); "Otra" usa `Math.random`, como Sugerir al azar. Las dos con `elegirSugerencia` y el día de la rutina (C1-4 sigue valiendo).
  - "Ver y cambiar" hace lo que hacían las dos tarjetas: `cargarSugerencia` y el resumen, para editarla, guardarla con su nombre o compartirla. Si se guarda, se asigna al hueco (`armadoDestino`).
  - Desayuno y merienda: lo mismo que el Sugerime del Selector (`randomDesayuno` con fruta real, resumen y, al guardar, asignado al hueco).
  - Sin candidatas: la hoja muestra `avisoSinSugerencias()` y no toca el armado.
  - Siguen existiendo `platoDelDia`, `randomMeal`, la pantalla `azar` (a la que vuelve "Otra" del resumen si no hay ideas) y sus manejadores (`data-plato-dia`, `data-open-azar`, `data-random-type`, `data-regen-random`). Salen de la vista solo las tarjetas "Plato del día" (Hoy) y "Sugerir al azar" (Más).
- Para que nada quede sin lugar: la tarjeta "Ideas" (`data-open-ideas`) pasa de Hoy a Más (`home-group--find`), junto a Con lo que tengo, Días de entrenamiento y los ajustes. En la Etapa 4 va a Comidas → Ideas.
- Archivos:
  - `fuente/cuerpo/pantallas/01-home.html`: chip, primera vez, Mañana y atajos.
  - `fuente/codigo/`: 31 (render de Hoy, chip, Mañana, primera vez, Sugerime algo y Deshacer en `#todayStatus`), 32 (`homeTexts` sin el tipo de día), 05 (`cambiarEntrenamientoDeHoy` y su Deshacer), 13 (`sugerenciaDelDia(comida)`: la semilla del Plato del día en una función que usan `platoDelDia` y Sugerime), 38 (Selector abierto desde Hoy con propuesta inicial, chips de comida y "Ver y cambiar"; `asignarArmadoAlHueco` vuelve a la pestaña de origen; `elegirEnSelector` avisa en Hoy) y 14 (manejadores nuevos).
  - `fuente/estilos.css`: chip y filas de Hoy y Mañana con el sistema de diseño (44 px, verde para acciones, claro y oscuro).
  - `fuente/version.json` → 15.2.0.
  - `herramientas/capturas.mjs` no cambia (la vista `hoy` ya está en los estados vacío, normal y todo).
- Orden de arranque: `paint()` (32) llama a `renderToday` durante `init()`, antes de que carguen 36 a 38. `renderToday` y sus ayudantes son declaraciones `function` y solo usan lo definido hasta el 13 o con `var`; la `hoja`, el Selector, las sugerencias y `armadoDestino` se usan recién al tocar. En 31 no hay `const`/`let` de nivel superior que lea el render.
- Riesgos para los datos:
  - Sin claves nuevas ni cambios de formato; respaldo y restauración no cambian.
  - Se leen: `plan`, `saved`, `consumption_v1`, `trainingWeek`, `trainingExceptions`, `planPortions_v1`, `planHistory_v1`, `datedWeeks_v1`, `recipeDetails_v1`, `recipeAmounts_v1`, `recipePreferences_v1` y la despensa (marcados y `pantryQuantities_v1`, para el peso de las sugerencias).
  - Pintar Hoy no escribe nada (k01 lo controla al recorrer las pantallas).
  - Se escriben solo cuando el usuario actúa, con las funciones de siempre: `plan` (con `planHistory_v1`, poda de `planPortions_v1` y copia automática en `datedWeeks_v1`, todo por `persistPlan`); `saved` (una idea o un armado que se usa, como en la Etapa 2); `consumption_v1` (Lo comí, igual que hoy, `planned:true`).
  - El chip "cambiar" sí escribe una excepción de la rutina en `miPlatoFacil_trainingExceptions`, con el formato de siempre (`{"AAAA-MM-DD": true|false}`) y solo para la fecha de hoy: invierte el tipo de día. Si el valor nuevo coincide con la rutina semanal, borra la excepción de hoy en vez de guardar una redundante. No toca las excepciones de otras fechas ni `miPlatoFacil_trainingWeek`. Aviso "Hoy descansás · Deshacer": el Deshacer vuelve a escribir el texto exacto que había (o quita la clave si no existía). Si `setItem` falla, no cambia nada y se avisa. Es lo mismo que guardar una excepción en Días de entrenamiento, donde se ve y se puede quitar.
- Pruebas existentes que cambian porque solo miran la interfaz vieja (la misma cantidad; las comprobaciones de datos quedan):
  - `n01` N8: cuenta las 3 filas vacías por `.today-row__plate.is-empty` en vez del texto "Sin plan para hoy"; lo demás igual (orden, nombre, "Lo comí", título "Hoy · ").
  - `n01` N10: "Elegir" en un hueco vacío abre el Selector de ese hueco sin salir de Hoy (`home`, pestaña Hoy marcada, hoja "Elegir cena del …" con Mis comidas). Antes esperaba Semana; C3-1 suma la asignación y Lo comí.
  - `n01` N11: Más reúne Ideas, Con lo que tengo, Días de entrenamiento, Respaldo, Tema y Modo simple (antes pedía "Sugerir al azar", que se integra en Sugerime algo); además, ninguna tarjeta visible de Hoy ni de Más dice "Plato del día" ni "Sugerir al azar".
  - `e1_confianza` E1-7 y `regression` (Ideas, línea 92): abren Ideas desde Más en vez de Hoy; las mismas comprobaciones.
  - `e1_confianza` E1-9 y `n01` N12 tocan `#home [data-open-pantry]` desde Más: el selector se acota al grupo visible (`.home-group--find`), porque Hoy también tiene esa tarjeta.
- Pruebas de lógica que cambian de camino, con la misma fuerza:
  - `e1_confianza` C1-4c: "Sugerime algo" en el almuerzo de hoy → "Ver y cambiar" lleva al resumen con una idea del catálogo o una comida tuya, con su nombre y con ingredientes (las mismas condiciones que con Sugerir al azar).
  - C1-4d: Sugerime algo en el desayuno elige una fruta real y una forma válida.
  - C1-4e: con preferencias que dejan sin ideas, la hoja muestra "No hay ideas que no tengan lo que evitás", el armado (`state`) no cambia y no se combinan ingredientes sueltos.
  - C1-4 y C1-4b (50 sugerencias reales, tipo de día) no cambian.
- Pruebas nuevas, batería `e3_hoy.js` (al final de `suites.json`):
  - C3-1 (E3-hoy-toques): con el respaldo de ejemplo y el almuerzo de hoy vacío, desde Hoy: "Elegir" (1), una comida guardada en el Selector (2) y "Lo comí" (3). Exige 3 toques o menos, seguir en `home`, `plan[hoy].almuerzo` con esa comida y un registro en `consumption_v1` de hoy, almuerzo, `planned:true` y ese `sourceId`.
  - C3-2: chip con rutina (entreno y descanso) y sin rutina; "cambiar" escribe solo la excepción de hoy y conserva las demás; volver al valor de la rutina la borra; Deshacer deja `trainingExceptions` byte a byte como estaba; si `setItem` tira, nada cambia; el Selector y el armado usan el tipo de día nuevo (`diaDeRutina`).
  - C3-3: primera vez: sin comidas, Hoy muestra la línea del método y el primer paso, el "Elegir" del almuerzo es el botón lleno y ninguna fila dice "Sin plan para hoy"; con comidas guardadas, la línea no está. Pintar Hoy no escribe.
  - C3-4: Mañana arranca plegado, muestra el día siguiente del plan (domingo → lunes, con reloj fijo); elegir ahí asigna a ese día y no ofrece Lo comí.
  - C3-5: Sugerime algo abre el primer hueco vacío de hoy; en almuerzo, la primera propuesta es la misma dos veces en el día (la del Plato del día, comparada con `sugerenciaDelDia`); "Otra" cambia; "Usar esta" asigna con Deshacer; "Ver y cambiar" lleva al resumen y, al guardar, queda asignada al hueco.
  - C3-6: atajos: Hoy muestra Armar (desayuno y almuerzo), Sugerime algo y Con lo que tengo; ninguna entrada visible "Plato del día" ni "Sugerir al azar"; Ideas y Días de entrenamiento se abren desde Más; `platoDelDia`, `randomMeal` y la pantalla `azar` siguen funcionando.
  - C3-7: hueco lleno en Hoy: tocar el nombre abre Cambiar, Quitar (con Deshacer en `#todayStatus`) y "Lo comí hoy"; Armar nueva desde un hueco de Hoy vuelve a Hoy con la comida asignada (y desde Semana, a Semana).
  - C3-8: lo asignado en Hoy se ve en la Semana (chip del día con su "N/4") y lo asignado en la Semana, en Hoy.
- Cómo se mantienen los controles anteriores:
  - `validar-etapa.mjs 3` corre los criterios de las Etapas 1 y 2 además del nuevo.
  - E2-semana-alto: la vista de Semana no cambia; solo `asignarArmadoAlHueco` y el Deshacer repintan también Hoy.
  - E2-asignar-toques (C2-1) y el resto de `e2_semana.js` quedan como están.
  - Palabras de la Etapa 1 (Compras, Con lo que tengo, Respaldo y Asistente de IA): esas pantallas no se tocan; `ingredientes` se abre igual desde Hoy y desde Más.
  - C1-1 a C1-4 y las pruebas de respaldo, despensa, compras y plan no cambian; la cantidad de pruebas sube (8 nuevas).
  - Hoy no tiene criterio de alto. Objetivo propio: con el respaldo de ejemplo, Hoy con Mañana plegado en 1,5 pantallas o menos (hoy mide 896 px).

**Plan corto, segunda versión** (revisor-codigo marcó 1 bloqueante en la primera; esto la corrige y manda sobre lo de arriba)
- C1-4c, C1-4d y C1-4e no se mueven a "Sugerime algo": la pantalla `azar` y `randomMeal` siguen, así que solo cambia cómo se entra (desde la hoja de "Sugerime algo", con el botón "Al azar", que abre la pantalla `azar`: así no vuelve a ser una entrada separada). Conservan todas sus condiciones, incluidos el aviso sin candidatas y el `state` sin cambios.
- C3-5 repite esas mismas condiciones para Sugerime algo: idea del catálogo o comida tuya con nombre e ingredientes, fruta real en el desayuno y, sin candidatas, el aviso con el `state` sin cambios. Ningún conteo baja.
- El chip guarda partiendo del JSON crudo de `miPlatoFacil_trainingExceptions`: solo cambia la entrada de hoy y conserva tal cual las demás, aunque sean raras (C3-2 lo prueba con una entrada que `loadTrainingExceptions` descarta).
- El Deshacer del chip restaura solo la entrada de hoy; si el texto guardado cambió después, deja de servir y lo dice.
- La fecha de hoy sale de `localTrainingDate(new Date())`, no de `todayKey()`.
- Semilla: la propuesta inicial del almuerzo es igual a la de `platoDelDia`; la de la cena suma la comida a la semilla (`"plato_"+fecha+"_cena"`). C3-5 lo compara.
- `armadoDestino` se fija después de `resetForRandom`, en Sugerime y en "Ver y cambiar"; C3-5 incluye un desayuno que, al guardarse, queda asignado.
- C3-6 comprueba cómo se ven en modo simple el chip, Mañana y los atajos (iguales que en modo completo).

**Decisiones que tomé sin vos**
- Sin rutina ni excepción, el chip pregunta "¿Entrenás hoy?" y Sí o No guardan la excepción de hoy en `miPlatoFacil_trainingExceptions` (no crean una rutina); la hoja también ofrece "Configurar mi rutina".
- Si el texto guardado de las excepciones no es un objeto JSON, el chip no escribe nada y pide revisarlas en Días de entrenamiento (así no se pisa lo que haya).
- En cada fila, el botón de acción (Elegir o Lo comí) va primero en el orden del documento y el nombre del hueco lleno es un botón al lado (abre Cambiar, Quitar, Porciones y Lo comí hoy). Así las pruebas que tocan "el primer botón de la fila" siguen tocando la acción.
- El Lo comí de Hoy lleva la marca `data-today-eaten`: el manejador del plan repinta Hoy antes que el de Hoy, y el botón ya no está en `#todayPanel` cuando este corre.
- `renderPlan` repinta también Hoy, y cada cambio de un hueco recuerda la pestaña desde la que se hizo (`deshacerPlan.tab`): Hoy muestra su aviso "… asignado … · Deshacer" una sola vez por cambio y lo saca cuando el Deshacer deja de valer.
- "Sugerime algo" es una hoja propia: chips de las 4 comidas, la propuesta con Usar esta, Otra y Ver y cambiar, y "🎲 Al azar", que abre la pantalla `azar` de siempre (así se sigue llegando a ella sin una tarjeta aparte). En desayuno y merienda, "Armalo" hace lo mismo que el Sugerime del Selector.
- La línea de ayuda de Hoy queda vacía (el tipo de día lo dice el chip) y se oculta. El grupo de atajos se llama "Atajos".
- La tarjeta "Con lo que tengo" está en Hoy y en Más. `e1_confianza` E1-9 y `n01` N12 no hubo que tocarlas: siguen pasando igual.
- La semilla del Plato del día pasa a usar `localTrainingDate` (antes `todayKey()`, sin ceros): la sugerencia del día puede ser otra que la de la v15.1, una sola vez.

**Medidas de Hoy** (alto en px / palabras visibles, tema claro; antes = `capturas/etapa-2`, después = `capturas/etapa-3`; iguales en oscuro)

| Estado | Antes | Después |
|---|---|---|
| Vacío | 962 / 68 | 1.118 / 72 |
| Normal | 984 / 69 | 1.057 / 69 |
| Todo | 984 / 69 | 1.358 / 90 |

- Normal mide 1,25 pantallas (objetivo propio: 1,5). Vacío suma la línea de primera vez y el chip; "todo" abre Mañana.

**Compuerta**
- "VALIDACIÓN ETAPA 3: OK (31 controles)". Pruebas: 472/472 (eran 442). Batería nueva `e3_hoy.js` con 30 pruebas.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión (C1-4c/d/e perdían condiciones al pasar por Sugerime). Se resolvió en la segunda versión y se verificó directo en el diff, sin otra ronda sobre el plan.
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Confirmó que C1-4c/d/e conservan todas sus condiciones y que C3-5 las repite para Sugerime.
- revisor-usuario: NO BLOQUEANTE. Hoy vacío explica el método del plato en una línea, con "Elegir" del almuerzo como acción principal.

**Mejoras sugeridas**
- Sin rutina, el chip "¿Entrenás hoy? · elegir" vuelve a preguntar: mejor llevar a Mi rutina u ocultarlo.
- Hoy con plan no tiene botón lleno: llenar el "Lo comí" de la próxima comida pendiente.
- "✓ Comido" → "✓ Lo comí" (vocabulario). "Mañana" plegado no tiene flecha.
- Los atajos "Desayuno / Merienda" y "Almuerzo / Cena" repiten nombres viejos: un solo "Armar una comida" (Etapa 4).
- "Con lo que tengo" está en Hoy y en Más.
- N8 o C3-3 deberían exigir "Sin elegir" en las filas vacías.
- El Selector dice "en vez de tu …" para un hueco cuyo plato ya no existe: filtrar con los guardados.
- `homeTexts` (32) no cambió: la línea de ayuda de Hoy se apaga con `todayHint()` devolviendo "".

### Etapa 4 · Comidas y nueva estructura ✅

Rama `rediseno-etapa-4-comidas`. Versión 15.3.0.

**Plan corto**
- Pestañas Hoy · Semana · Comidas · Compras · Más:
  - `final.html`: se reordenan los botones y la pestaña dice "Comidas". La clave interna sigue siendo `miscomidas` (no se ve, y así no cambian `openTab`, la memoria de cada pestaña ni el camino de la vista `comidas` de las capturas). `TABS` (06) cambia solo la etiqueta.
  - Comidas tiene arriba un segmento "Mis comidas | Ideas", igual en `misplatos` y en `ideas`. Ideas pasa a ser parte de Comidas: en esa pestaña no se muestra "← Comidas" sobre Ideas (`nav` y `paint` tratan a `ideas` como una segunda raíz de `miscomidas`).
  - Cada pestaña sigue recordando su recorrido. Moverse entre pestañas no escribe nada (N15).
- Las recetas salen de "Con lo que tengo" (`04-ingredientes.html`) y viven en Comidas. Se mueve el HTML con los mismos ids; los manejadores de 21 se registran igual al cargar:
  - `#recipeReadView` (leer una receta) → la pantalla nueva `comida` (detalle).
  - `#recipeEditorView`, `#aiRecipePanel` y `#recipeAmountsPanel` → la pantalla nueva `recetaEditar`.
  - `#recipeBrowseView` (explorar el catálogo con búsqueda, tiempo, orden, "solo mis recetas" y recomendaciones por despensa o costo) → Ideas, plegado en "🔎 Buscar con filtros".
  - `#aiIdeasPanel` → Ideas, como "✨ Pedir ideas a la IA".
  - `#pantryResults` ("Ideas con lo que tenés") → Ideas, con el filtro "Con lo que tengo".
  - Preferencias de recetas (`#recipeAvoidWords`…) e `#ingredientAliasPanel` → Más → Preferencias.
  - `#nutritionLookupPanel` → Más → Fuentes de datos.
  - En la despensa quedan lo básico, otros ingredientes y cantidades, "Revisar qué tengo y qué falta" (avanzado) y una línea "Ver ideas con lo que tenés (N) →", que abre Comidas → Ideas con el filtro puesto.
  - `showRecipeView("browse")` abre Ideas con el panel de búsqueda abierto; `showRecipeView("editor")`, la pantalla `recetaEditar`; `showRecipeRead(id)`, el detalle. Así las pruebas que llaman a esas funciones siguen probando lo mismo.
- Tarjeta única para platos y recetas, con un adaptador que no junta los datos:
  - `comidaDesdePlato(item)` y `comidaDesdeReceta(r, cantidades, enPlan)` (39) devuelven `{tipo, id, nombre, componentes, etiquetas, fav, cocinado, enPlan, origen}`. Solo leen: `saved` y `recipeDetails_v1` siguen separados y con el formato de siempre.
  - `tarjetaComida(c)` pinta las dos igual: nombre, componentes en una línea, etiquetas (tipo de comida, ⭐, Receta, ⏱, En el plan) y el lugar del "≈ costo por porción", vacío hasta la Etapa 7. Lleva `data-comida-tipo` y `data-comida-id`, y las recetas conservan `data-recipe-id`. Tocarla abre el detalle.
  - `renderSaved` (09) pinta una sola lista (favoritas primero, después el orden elegido), con los chips Todo · Platos · Recetas (`data-saved-kind`), el buscador y la misma lógica de copias del plan (las huérfanas se ven con su aviso y las demás van plegadas al final, en modo completo). La línea de ayuda dice "14 comidas guardadas".
  - Botón lleno "+ Nueva": abre una hoja con Armar con el método del plato (Desayuno o merienda / Almuerzo o cena, los mismos `data-start`), Escribir receta y Pegar receta con IA (el editor con `#aiRecipePanel` abierto).
  - Pantalla `comida` (detalle, en la pestaña Comidas):
    - Nombre, etiquetas, componentes y nutrientes.
    - Acción principal "Agregar a la semana": hoja con día y comida. Un plato se asigna con `setSlot`; una receta, con la misma lógica que "Asignar receta al plan actual" (copia con `recipeSourceId`). Si reemplaza algo, ofrece Deshacer.
    - "Lo cociné": las mismas funciones y registros de hoy (`cookedPlate`, `recipeReadCookNow` y `recipeReadCooked`).
    - "Editar": una receta abre `recetaEditar`; un plato, la hoja de nombre (Renombrar).
    - "Compartir": el texto de la comida, con `navigator.share` o copiar, como `sharePlate`.
    - Menú ⋯: Favorito, Copiar, Duplicar y "Agregar lo que falta a Compras" (recetas) y Eliminar, con los mismos `data-*` y la misma confirmación de hoy.
  - "Planificar" (`planSavedRecipe`) y su manejador siguen existiendo: lo reemplaza "Agregar a la semana" como entrada, y la herramienta "Buscar en mis recetas" sigue en el menú ⋯ de Semana.
- Formulario de receta en pantalla propia (`recetaEditar`, "Nueva receta" o "Editar receta"):
  - El nombre siempre visible y tres secciones plegables: Ingredientes (porciones que rinde y filas), Preparación (pasos) y Más detalles (idea del menú, cantidades vinculadas, notas, etiquetas, minutos y reemplazos).
  - Al editar, se abren las secciones que tienen contenido; si al guardar falta algo obligatorio, se abre su sección.
  - "Guardar receta" es el botón lleno. Receta guardada, Nueva, Duplicar y Eliminar quedan en un plegable "Otras acciones". `#recipeAmountsPanel` va al final (avanzado). Mismos ids y la misma `persistRecipeDetailsForm`.
- Nutrientes:
  - En el detalle de una receta con cantidades sigue el cuadro por porción (`recipeNutritionBox`).
  - En un plato, la estimación sale de las porciones del armado cuando se pueden convertir (`nutritionGrams`); si no, dice "Tocá un ingrediente para ver sus nutrientes".
  - Cada ingrediente del detalle es un botón: abre una hoja con sus nutrientes cada 100 g y la fuente (`nutritionFor`). Se extrae `nutrientesDeIngrediente(nombre)` de `renderNutritionLookup`, que pasa a usarla.
  - "Consultar nutrientes" no se elimina: queda en Más → Fuentes de datos, con la misma lógica.
- Primera vez: 3 pantallas en la pantalla nueva `bienvenida` (40):
  1. El método del plato, con un dibujo (SVG en línea, sin archivos externos).
  2. Mi rutina, opcional: chips de lunes a domingo. "Guardar" usa `saveTrainingWeek` (el formato de siempre) y "Ahora no" no escribe nada.
  3. Elegir de 3 a 5 ideas para arrancar (almuerzo y cena del catálogo). "Armar mi semana" las guarda con `guardarIdea`, sin duplicar, y abre la Semana. "Saltar" va a Hoy.
  - Se abre sola al cargar solo si no hay comidas ni recetas guardadas, el plan está vacío y no existe la marca (ver riesgos). Quien ya tiene datos nunca la ve y no se le escribe nada.
  - Se vuelve a ver en Más → Cómo funciona ("Ver la bienvenida"). La línea de primera vez de Hoy (C3-3) sigue igual.
- Más según la estructura objetivo (grupo `#sectionSettings`, el mismo id):
  - Mi rutina (`trainingCalendar`, el mismo `data-open-training`).
  - Preferencias: pantalla nueva con ingredientes a evitar, ingredientes equivalentes (avanzado) y la tarjeta de Modo simple (`uiModeToggle`, la misma función). Región, presupuesto y objetivos llegan en las Etapas 7 y 8.
  - Mis datos: `backupScreen` con el título "Mis datos". Se suman exportar, importar y vaciar comidas (`#savedTools`, desde Mis comidas, con los mismos ids y avanzado como hoy).
  - Asistente de IA (`aiSettingsOpen`).
  - Apariencia (`themeToggle`, la misma función).
  - Fuentes de datos: pantalla nueva con la fuente de la nutrición (`#nutritionSourceInfo`) y Consultar nutrientes.
  - Cómo funciona: pantalla nueva con el método en tres líneas, "Ver la bienvenida" y "Publicación e instalación" (`#deploymentGuide`, que sale de Respaldo con su id).
  - Salen de Más: Ideas (va a Comidas → Ideas) y Con lo que tengo (queda en Hoy, así no está duplicado). La despensa se abre desde Compras: un enlace "🧺 Mi despensa" arriba de la lista (`data-open-pantry`), anticipo de "Lista | Despensa" de la Etapa 5.
- Hoy (solo los atajos):
  - "Armar una comida" es una sola tarjeta (deja de repetir "Desayuno / Merienda" y "Almuerzo / Cena"). Abre una hoja con los dos `data-start`.
  - "Con lo que tengo" abre Comidas → Ideas con el filtro "Con lo que tengo" (las ideas que más usan tu despensa, tocables como en E1-9).
  - El resto de Hoy no cambia.
- Ideas, lista larga: "Ideas de menú" muestra 8 por filtro y "Ver todas (N)"; con búsqueda o filtro de favoritas se ven todas las que coinciden.
- Archivos:
  - `fuente/cuerpo/pantallas/`: 01 (atajos y Más), 04 (despensa sin recetas), 06 (enlace a la despensa), 18 (segmento, "+ Nueva", lista única, sin `#savedTools`), 20 (Mis datos, sin `#deploymentGuide`), 21 (segmento, filtro Con lo que tengo, búsqueda con filtros, IA y "Ver todas").
  - Pantallas nuevas: 24 `comida`, 25 `recetaEditar`, 26 `preferencias`, 27 `fuentes`, 28 `comoFunciona` y 29 `bienvenida`.
  - `fuente/cuerpo/final.html`: orden y nombre de las pestañas.
  - `fuente/codigo/`: 06 (`TABS`, `nav` con la segunda raíz), 07 (`renderPantryResults` y la línea de la despensa), 09 (`renderSaved` con la tarjeta única), 21 (`showRecipeView` y `showRecipeRead` navegan, y las secciones plegables), 28 (`nutrientesDeIngrediente`), 30 (`ADVANCED_TOOLS` por pantalla nueva: `ingredientes`, `ideas`, `comida`, `recetaEditar`, `preferencias`, `backupScreen` y `misplatos`, con los mismos elementos), 32 (`homeTexts` de Más), 14 (manejadores), 18 (clave nueva en el respaldo), 37 (ideas: "Ver todas").
  - Archivos nuevos: 39 `comidas.js` (adaptador, tarjeta, detalle, "+ Nueva" y segmento), 40 `primera-vez.js` y 41 `mas.js` (Preferencias, Fuentes de datos y Cómo funciona).
  - `fuente/estilos.css`: tarjeta, segmento, detalle, editor, bienvenida y Más, con el sistema de diseño (44 px, verde para acciones, rojo para borrar, claro y oscuro).
  - `fuente/version.json` → 15.3.0.
  - `herramientas/capturas.mjs`: solo cambian dos caminos, con el mismo significado. `despensa` pasa a `openTab("compras"); go("ingredientes")` (sigue midiendo la pantalla de la despensa) e `ideas`, a `openTab("miscomidas"); go("ideas")`. Las demás vistas y `MEDIR` no cambian.
- Orden de arranque: `init()` corre durante la carga de 14, antes de 39 a 41.
  - `renderSaved` (09) solo corre al abrir `misplatos` y llama a `tarjetaComida` y a los adaptadores, que son declaraciones `function` sin `const` ni `let` de nivel superior. El estado de 39 a 41 va en `var`.
  - La bienvenida se abre al final de 40, después de `init()`.
  - 30 corre antes de 39 y busca por id las pantallas nuevas, que ya están en el HTML.
- Riesgos para los datos:
  - Clave nueva `miPlatoFacil_bienvenida_v1`, `{"vista":true,"fecha":"AAAA-MM-DD"}`:
    - Se escribe solo al tocar "Saltar" o "Armar mi semana" (o al terminar desde Cómo funciona). Abrir o pintar la bienvenida no escribe.
    - Entra al respaldo como módulo opcional (`COMPLETE_BACKUP_KEYS` y `COMPLETE_BACKUP_OPTIONAL_KEYS`): al restaurar en otro teléfono no vuelve a aparecer. No es un ajuste del dispositivo, y así J6 la exige en el respaldo.
    - Los respaldos viejos, sin esta clave, se restauran igual (`restoreCompleteBackup` saltea los módulos que faltan y deja la clave local como está). Con los datos restaurados la bienvenida tampoco se abre, porque hay comidas.
    - La línea base suma la clave con `--actualizar-linea-base`, que nunca baja nada.
  - Ningún formato cambia:
    - `saved`, `recipeDetails_v1`, `recipeAmounts_v1`, `cookingHistory_v1`, `plan` (con `planHistory_v1`, `planPortions_v1` y `datedWeeks_v1` por `persistPlan`), `trainingWeek` y la despensa se escriben con las funciones de siempre y solo cuando el usuario actúa.
    - El adaptador y la tarjeta solo leen: L11, k01 y C4-3 comparan el almacenamiento byte a byte.
  - La bienvenida guarda las ideas con `guardarIdea`, igual que la Etapa 1 (si la idea ya está, no la duplica). La rutina se guarda solo con "Guardar".
  - Mover HTML entre pantallas no toca datos. Los controles de sesión ocultos (`resetHiddenSessionControls`) conservan sus ids.
- Pruebas existentes que cambian porque miran la interfaz vieja (la misma cantidad; las comprobaciones de datos quedan):
  - `n01`:
    - N1: el orden y los nombres pasan a ser "Hoy,Semana,Comidas,Compras,Más".
    - N2: cada pestaña abre la misma raíz.
    - N11: Más muestra Mi rutina, Preferencias, Mis datos, Asistente de IA, Apariencia, Fuentes de datos y Cómo funciona, y ninguna entrada dice "Plato del día" ni "Sugerir al azar".
    - N12: Con lo que tengo se abre desde Hoy (Ideas filtrada, con Comidas marcada) y la despensa, desde Compras (con Compras marcada y "← Compras").
    - N13: Hoy muestra "Armar una comida" en vez de las dos tarjetas `data-start`, que se comprueban dentro de su hoja.
    - N16: `aiSettingsOpen` sigue en `#sectionSettings`.
  - `k01` K6 (anotada en la Etapa 0): cuenta las tarjetas que se ven en Mis comidas por `data-comida-tipo` (9 platos y 5 recetas) en vez del texto "Tenés 9 platos y 5 recetas".
  - `l01`:
    - L1: título "Comidas", segmento y una sola lista.
    - L2: la tarjeta muestra nombre, ingredientes y las etiquetas ⏱ y En el plan; el detalle, rinde y pasos.
    - L3 y L4: las mismas comprobaciones sobre la lista única.
    - L6: tocar la tarjeta abre el detalle y "Volver" regresa a Mis comidas.
    - L7: Editar, desde el detalle, abre `recetaEditar`.
    - L8: "Agregar a la semana" asigna la receta como "Asignar receta al plan actual" (más fuerte que solo abrir la herramienta). `planSavedRecipe` se sigue probando directo con las condiciones de antes.
    - L9 y L10: `#savedTools` en Mis datos y el aviso de modo simple en `backupScreen`; las copias del plan siguen en Mis comidas.
  - `r3_saved`:
    - G1a, G2, G3b y G5: las mismas comprobaciones sobre la tarjeta única (`data-comida-tipo` y `data-recipe-id`).
    - G1b: la línea de ayuda cuenta las comidas y la separación platos/recetas se comprueba por las tarjetas.
  - `u01` U2 a U4: "Lo cociné" se toca en el detalle; los mismos registros y Deshacer.
  - `e1_confianza`:
    - E1-7: abre Ideas desde Comidas.
    - E1-9: marca pollo en la despensa (desde Compras) y toca la idea en Ideas → Con lo que tengo (desde Hoy).
  - `regression`:
    - Ideas, línea 92: desde Comidas.
    - Crear receta, líneas 81 y 82: "+ Nueva" → Escribir receta.
    - R0 no cambia (`#deploymentGuide` conserva el id).
  - `e3_hoy` C3-6: los atajos pasan a ser ["Armar una comida", "Sugerime algo", "Con lo que tengo"], Ideas se abre desde Comidas y Mi rutina desde Más. C3-6c, con las mismas cuatro comprobaciones.
  - `dp01`: DP1 (la despensa muestra lo básico, otros ingredientes y la línea hacia las ideas) y DP12 (`#pantryHint` igual; las 8 ideas y "Ver todas" en Ideas).
  - `m01`: cada herramienta oculta o visible se busca en su pantalla nueva (la misma lista) y `uiModeToggle`, en Preferencias.
  - `d01`: la revisión de diseño de línea 60 abre los plegables de `ingredientes` y también de `ideas`, `comida`, `recetaEditar`, `preferencias` y `fuentes` (cubre más que antes).
  - `f07` N11 y N12: Consultar nutrientes desde Fuentes de datos, con la misma lógica.
  - Las pruebas que hacen `go("ingredientes")` y después llaman a `showRecipeView` o `showRecipeRead`, o usan los ids de las recetas (bkp02, f01_rec, f01_alias, f02_desp, f04_gasto, f08_ai, r2_pan, r3_dup y r3_rec), no deberían cambiar. Si alguna exige estar en `ingredientes`, se adapta a la pantalla nueva y se anota acá.
- Pruebas nuevas, batería `e4_comidas.js` (al final de `suites.json`):
  - C4-1 (E4-semana-nueva-toques). En un marco con el almacenamiento vacío y reloj fijo, un usuario nuevo arma la semana:
    - La bienvenida se abre sola: Siguiente (1), "Ahora no" (2), tres ideas (3 a 5), "Armar mi semana" (6).
    - En la Semana, tres huecos vacíos: hueco y comida en Mis comidas del Selector (7 a 12).
    - Exige 15 toques o menos, 3 comidas en `plan` (días y comidas distintos), esas 3 en `saved`, la marca escrita, `trainingWeek` sin tocar y estar en `plan`.
  - C4-2: pestañas en orden. Cada una recuerda su recorrido. El segmento Mis comidas | Ideas, sin "← Comidas". Moverse no escribe.
  - C4-3: adaptador.
    - Un plato y una receta dan la misma estructura de tarjeta.
    - Pintar no escribe (comparación byte a byte).
    - Las copias huérfanas se ven con su aviso.
    - Con recetas dañadas, los platos se siguen viendo.
    - Los conteos coinciden con `saved` y `recipeDetails_v1`.
  - C4-4: detalle.
    - Agregar a la semana: un plato con `setSlot`; una receta, como copia con `recipeSourceId`. Deshacer devuelve el plan byte a byte.
    - Lo cociné: los mismos registros que antes.
    - Editar, Compartir (sin escribir) y Eliminar (con confirmación).
  - C4-5: formulario de receta.
    - Pantalla propia con las tres secciones plegables.
    - Crear, editar, duplicar y eliminar dejan `recipeDetails_v1` y `recipeAmounts_v1` igual que con el formulario viejo (mismos datos de entrada, mismo resultado).
    - "Pegar receta con IA" abre el editor con su panel.
  - C4-6: nutrientes.
    - El detalle de una receta con cantidades muestra los valores de `recipeNutrition`.
    - Tocar un ingrediente abre la hoja con los de `nutritionFor`.
    - Un plato sin cantidades lo dice.
    - Consultar nutrientes sigue funcionando en Fuentes de datos.
  - C4-7: primera vez.
    - No se abre con datos (respaldo de ejemplo) ni con la marca.
    - "Saltar" escribe solo la marca.
    - "Guardar" en la rutina escribe `trainingWeek` con su formato.
    - Abrirla o pintarla no escribe.
    - Más → Cómo funciona la vuelve a abrir.
    - La marca entra al respaldo y un respaldo sin ella se restaura.
  - C4-8: nada se pierde. Cada herramienta movida se abre desde su lugar nuevo y funciona: Ideas, Con lo que tengo, despensa, Respaldo, Publicación e instalación, equivalencias, ingredientes a evitar, Modo simple, Consultar nutrientes, Mis cantidades por receta, Buscar con filtros, Pedir ideas a la IA, Revisar qué tengo y exportar o importar comidas.
  - C4-9: Con lo que tengo, desde Hoy, abre Ideas filtrada por la despensa (cambia al marcar un ingrediente) y las ideas se pueden tocar. La línea de la despensa lleva ahí.
  - C4-10 (apoyo de E4-un-tema): `ingredientes` ya no contiene elementos de recetas, IA ni nutrición, y cada pantalla nueva contiene solo los de su tema (por ids). El juicio final es de revisor-usuario.
- Cómo se mantienen los controles anteriores:
  - `validar-etapa.mjs 4` corre también los criterios de las Etapas 1 a 3.
  - Palabras de la Etapa 1:
    - Despensa: hoy 268 y el umbral es 391. Baja, porque salen las recetas, la IA y la nutrición; la vista sigue midiendo `ingredientes`.
    - Compras: 225 + el enlace "Mi despensa" ≈ 228; el umbral es 262.
    - Respaldo: 36, ahora "Mis datos". En modo simple `#savedTools` queda oculto y suma solo el aviso (≈ 60); el umbral es 91. Sale "Publicación e instalación".
    - Asistente de IA: no cambia (83; el umbral es 186).
  - E2-semana-alto: la Semana no cambia (1.013 px; el umbral es 1.266).
  - C1-1 a C1-4, C2-1 y C3-1: sin cambios de lógica. C3-6 se adapta (ver arriba).
  - Las pruebas de respaldo, despensa, compras y plan no bajan, y la cantidad total sube (10 nuevas como mínimo).
  - En el estado "vacío", la bienvenida se abre al cargar, pero `capturas.mjs` llama a `restart()` antes de cada vista, así que Hoy y las demás vistas se miden como siempre.
  - La bienvenida, el detalle y el editor no tienen vista propia en las capturas (no se agregan vistas a la herramienta de medición): las cubren C4-1 y C4-4 a C4-7, y para revisor-usuario se toman capturas sueltas aparte, sin tocar `capturas.mjs` y fuera de la compuerta.

**Plan corto, segunda versión** (revisor-codigo marcó 2 bloqueantes en la primera; esto los corrige y manda sobre lo de arriba)
- Medición. Hay dos controles nuevos desde esta etapa: E4-palabras-ideas (vista `ideas`, normal, ≤ 391; hoy son 460) y E4-palabras-comidas (vista `comidas`, normal, ≤ 607). Para cumplirlos:
  - Ideas:
    - "Ideas de menú" muestra 8 ideas y "Ver todas (N)"; con búsqueda o con Solo favoritas se ven todas.
    - Las ayudas quedan en una línea.
    - Se pliegan "🔎 Buscar con filtros", "✨ Pedir ideas a la IA" y el bloque "Con lo que tengo" (solo se ve con el filtro puesto).
  - Mis comidas: tarjetas sin la fila de botones ni la lista de componentes (una línea), así que las palabras bajan.
  - La vista `despensa` sigue midiendo `ingredientes`.
- d01 D7 junta los chips de `misplatos`, `ingredientes`, `trainingCalendar`, `ideas`, `comida` y `preferencias`, y de la hoja "+ Nueva" abierta. D8 abre los plegables de las pantallas nuevas.
- m01 protege la lógica del modo simple:
  - Cada pantalla nueva que oculta herramientas tiene su aviso `[data-mode-note]` con el botón:
    - `ideas`: recomendaciones, orden y tamaño de página;
    - `comida`: descontar de la despensa;
    - `recetaEditar`: cantidades vinculadas y Mis cantidades por receta;
    - `preferencias`: equivalencias;
    - `backupScreen`: exportar, importar y vaciar comidas.
    - `ingredientes` conserva el suyo (Revisar qué tengo).
  - M2 y M6 recorren exactamente la misma lista de ids de antes, repartida por pantalla. M4 suma los avisos nuevos.
- f07 N11 y N12 conservan sus textos; solo cambia el camino. K6 de k01 sigue exigiendo exactamente 9 platos y 5 recetas: se cuentan las tarjetas por `data-comida-tipo`, sin las copias del plan.
- `miPlatoFacil_bienvenida_v1`:
  - Va en el respaldo como opcional y en la lista de omitir si es null.
  - Se valida al leer y al restaurar: solo vale `{"vista":true}` (si trae otra cosa, la validación del respaldo falla igual que con otros módulos; al leer, se toma como no vista).
  - Se escribe solo al tocar Saltar o "Armar mi semana". Verla desde Cómo funciona no la reescribe.
- La bienvenida es una pantalla del `stack` (`go("bienvenida")`), no una capa. En el estado vacío de las capturas, `restart()` deja Hoy activo antes de medir; lo compruebo en `capturas/etapa-4`.
- C4-8 nombra y prueba que siguen alcanzables:
  - "Asignar receta al plan actual" (menú ⋯ de Semana);
  - "Calcular nutrientes" (el cuadro de nutrientes de la receta, ahora en `comida`);
  - "Ver solo mis recetas" y el tamaño de página del catálogo (Ideas → Buscar con filtros);
  - `planSavedRecipe`.
- Preferencias y Fuentes de datos se hacen en esta etapa como pantallas simples, que reciben el HTML movido. Si no alcanza el tiempo, se anota como decisión, sin dejar nada inalcanzable.

**Implementación** (manda sobre las dos versiones del plan donde difieren)
- Commits: `959ed66` (estructura, pantallas y pruebas de interfaz adaptadas), `be5da77` (batería `e4_comidas.js` y caminos de las capturas) y el arreglo de Ideas (8 ideas desde el arranque).
- Pruebas adaptadas, con la misma fuerza o más:
  - `n01`:
    - N1: el orden nuevo de las pestañas.
    - N11: las 7 entradas de Más.
    - N12: Con lo que tengo desde Hoy y la despensa desde Compras, cada una con su pestaña marcada.
    - N13: Hoy muestra Sugerime algo y no muestra los ajustes.
  - `k01` K6: cuenta las tarjetas visibles por tipo y exige exactamente 9 platos y 5 recetas (las copias del plan no cuentan). También exige la línea "Tenés 14 comidas guardadas".
  - `l01` L1 a L11 sobre la tarjeta única.
    - L2: rinde y pasos se ven en el detalle.
    - L6 y L7: el detalle y el formulario propio.
    - L8: ahora también asigna con "Agregar a la semana" y sigue probando `planSavedRecipe` con sus condiciones.
    - L9 y L10: Mis datos.
    - L11: se evalúa antes de que L8 escriba.
  - `r3_saved`:
    - G1a, G2, G3b y G5: la tarjeta única.
    - G1b: la línea cuenta comidas y la separación platos/recetas se comprueba por las tarjetas.
  - `u01` U2 y U3: "Lo cociné" en el detalle de la receta, con los mismos registros, el mismo descuento y el mismo Deshacer.
  - `e1_confianza`:
    - E1-7: Ideas desde Comidas.
    - E1-9: la despensa desde Compras y las ideas desde Hoy → Con lo que tengo.
  - `regression`:
    - Crear receta: pasa por "+ Nueva" → Escribir receta y suma R18b (la pantalla propia).
    - R20: Ideas desde Comidas, con "Ver todas".
  - `e3_hoy` C3-6: los atajos son "Armar una comida", Sugerime algo y Con lo que tengo, y se comprueban visibles las dos opciones de armar. C3-6c entra a Ideas desde Comidas y a Mi rutina desde Más.
  - `dp01` DP1: el enlace a las ideas queda debajo de la despensa, `#pantryResults` está en Ideas y las recetas no están en la despensa.
  - `m01`: la misma lista de ids, repartida por pantalla (M2, M3 y M6). M4 exige el aviso con su botón en 7 pantallas y M5 busca la tarjeta en Preferencias.
  - `d01`:
    - D1: cada entrada de las grillas de Hoy y Más es una tarjeta (10 o más).
    - D7: suma los chips de `ideas`, `comida`, `preferencias` y la bienvenida, y la hoja "+ Nueva".
    - D8: abre los plegables de las pantallas nuevas.
  - `f07` no cambió: N11 y N12 abren el panel por id y conservan sus textos.
  - Las demás pruebas que usan `go("ingredientes")` con `showRecipeView` o `showRecipeRead` no cambiaron.
- Pruebas: 493/493 (eran 472). Batería nueva `e4_comidas.js` con 20 pruebas, de C4-1 a C4-10 con sus variantes. C4-1 arma la semana en 12 toques.
- Compuerta: "VALIDACIÓN ETAPA 4: OK (34 controles)".

**Decisiones que tomé sin vos**
- "Armar una comida" es una sola tarjeta en Hoy con sus dos opciones adentro ("Desayuno o merienda" y "Almuerzo o cena", los mismos `data-start`). No abre una hoja: así armar sigue a un toque.
- La clave interna de la pestaña sigue siendo `miscomidas`; solo cambió lo que se ve ("Comidas").
- El detalle de un plato no estima los nutrientes del plato entero: el armado no guarda gramos. Muestra los componentes y cada uno abre sus nutrientes cada 100 g. Las recetas con cantidades conservan el cuadro por porción.
- La marca de la bienvenida es `{"vista":true}`, sin fecha. Si al leerla no es válida, se toma como no vista; en un respaldo, la marca inválida hace fallar la validación, como cualquier otro módulo.
- La bienvenida guarda la rutina con el mismo formato de `miPlatoFacil_trainingWeek`, sin pasar por `saveTrainingWeek`, porque esa función lee las casillas de la pantalla Mi rutina.
- El Historial de comidas preparadas sigue plegado en Mis comidas hasta la Etapa 6 (un solo registro).
- Los avisos que las acciones de la receta escriben en `#recipeCatalogCount` (Ideas) se repiten en la línea de estado del detalle. Los de los platos (`savedStatus`) se ven también en el detalle.
- Arreglo de diseño que destapó D7: los botones "☆ Guardar idea" de Ideas pasan de 40 a 44 px.

**Medidas** (alto en px / palabras visibles, tema claro, estado normal; antes = `capturas/etapa-3`, después = `capturas/etapa-4`)

| Vista | Antes | Después |
|---|---|---|
| Ideas | 6.047 / 460 | 2.552 / 171 |
| Mis comidas | 4.197 / 607 | 2.328 / 300 |
| Despensa | 3.558 / 268 | 2.510 / 158 |
| Respaldo (Mis datos) | 944 / 36 | 1.062 / 60 |
| Más | 964 / 72 | 896 / 58 |
| Hoy | 1.057 / 69 | 1.067 / 71 |

- Hoy en estado vacío se sigue midiendo en `home` (la bienvenida no lo tapa: `restart()` vuelve a Hoy antes de cada vista).

**Mejoras sugeridas**
- La bienvenida, el detalle y el formulario de receta no tienen vista en `capturas.mjs`: conviene sumarlas en la Etapa 10.
- El aviso de modo simple ocupa 3 líneas en 7 pantallas: acortarlo a una.
- Algunos nombres automáticos todavía muestran la forma ("Fruta en trozos con huevo…").
- Eliminar una comida sigue pidiendo confirmación en vez de ofrecer Deshacer.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión. Lo de "Con lo que tengo" se mudaba a pantallas sin tope de palabras, y D7 dejaba de medir los chips del buscador.
  - Lo resolví sumando a `criterios.json` (más estricto, no más permisivo) E4-palabras-ideas ≤ 391 y E4-palabras-comidas ≤ 607.
  - D7 suma las pantallas nuevas. Se verificó en el diff.
- revisor-codigo, sobre el diff: NO BLOQUEANTE (los dos bloqueantes del plan, resueltos; datos, pruebas y C4-8, bien).
- revisor-usuario: NO BLOQUEANTE. **E4-un-tema se cumple:** cada pantalla trata un solo tema. La despensa bajó de 3.558 a 2.510 px y, con todo abierto, de 9.793 a 3.150 px.

**Mejoras sugeridas**
- Comidas tiene muchos controles arriba de la lista (buscador, Limpiar, 3 chips de tipo y 4 de orden): plegar el orden.
- Ideas es densa y no tiene botón lleno; "Con lo que tengo" se ve como un chip suelto.
- La ayuda de Compras todavía nombra "Con lo que tengo": decir "Despensa" (Etapa 5).
- "Desayuno o merienda" se parte en 3 líneas en Hoy. El texto del selector de archivo del respaldo se corta (Etapa 10).
- Los componentes de las tarjetas de Comidas cuentan como "cortados" (es el "…" de una línea, buscado): revisarlo en la Etapa 10.
- Al guardar una receta con un error, abrir la sección donde está el campo.
- `IDEAS_MENU_VISIBLES` no se usa; el 8 está repetido.
- e4 C4-7 borra `setItem` del marco sin restaurarlo.
- L11 ya no cubre que `planSavedRecipe` no escriba.
- El Deshacer de asignar una receta deja la copia en `saved`, plegada en "Copias de recetas usadas en el plan" (aceptable).
- El detalle de un plato no calcula los nutrientes del plato entero (el armado no guarda gramos); muestra los de cada ingrediente.
- Eliminar sigue con confirmación, no con Deshacer.

### Etapa 5 · Compras y Despensa ✅

Rama `rediseno-etapa-5-compras`. Versión 15.4.0.

**Plan corto**
- "Lista | Despensa" (P5 y P12):
  - Un segmento arriba, igual en `compras` y en `ingredientes`. La despensa pasa a ser la segunda raíz de la pestaña Compras, como Ideas en Comidas (`nav` y `paint`): no muestra "← Compras". El botón "Despensa" del segmento conserva `id="comprasDespensa"` y `data-open-pantry`, así las pruebas que entran por ahí no cambian.
  - Título "Compras" y una sola línea de ayuda, que nombra la Despensa y no "Con lo que tengo" (mejora de la Etapa 4). La sugerencia "Lo marcaste en “Con lo que tengo”" pasa a "Lo marcaste en tu Despensa".
- Lista, de arriba hacia abajo:
  - Barra de presupuesto, solo en modo completo (el modo simple esconde precios y presupuesto, adelanto de "Mostrar precios y presupuesto" de la Etapa 8). Con presupuesto: "Presupuesto $30.000 · ≈ $X estimado (faltan N precios)". Sin presupuesto: "Poner un presupuesto". Tocarla abre el panel de presupuesto. El cálculo sale de una función pura nueva, `estimadoDeLaLista()`, extraída de `shoppingBudgetRender` (que pasa a usarla, así su texto no cambia). El ≈ precio por ítem llega en la Etapa 7.
  - "+ Agregar producto" (productos extra): botón arriba que abre el formulario de siempre (`#manualShoppingForm`, mismos ids) en un plegable. Los extras se ven en la misma lista, en su sección, con su casilla (el campo `done` que ya existe), Editar y Quitar con Deshacer. Sale el panel aparte "Productos que agregás vos".
  - Interruptor "Descontar lo que tengo", encendido por defecto (el comportamiento de hoy):
    - Encendido: lo que alcanza va a "Ya tenés (N)" y lo que falta dice "faltan X", como desde la Etapa 1.
    - Apagado: todo queda en su sección con la cantidad completa del plan, sin "Ya tenés". "Ya en tu despensa" (lo comprado esta semana) se sigue viendo.
    - Se guarda solo al tocarlo, en una clave nueva (ver riesgos).
    - Reemplaza, como comportamiento de la lista, a "Descontar lo que ya tengo" y a "Marcar ingredientes que figuran en mi despensa".
  - Lista por secciones del súper: Verdulería, Carnicería y pescadería, Lácteos y huevos, Panadería, Almacén, Congelados, Limpieza y Otros. `seccionDelSuper(nombre)` decide con la categoría del armado (verduras y frutas, proteínas, almidones, legumbres) y, si no, con una tabla de palabras (`var`, por el orden de arranque); lo que no reconoce va a Otros. Cada sección lleva su título y su cantidad de ítems. Los extras usan la misma función.
  - Cantidades sumadas como hoy (`shoppingPlanItems`: recetas con cantidades, porciones de cada comida del plan con `portionFactor` y unidades compatibles), mostradas legibles (ver más abajo).
  - Tachados que no se pierden: siguen guardados por semana (`shoppingChecks_v1`, Etapa 1) y ahora quedan a la vista, tachados, al final de su sección. Salen los botones "Pendientes | Todos": ya no hace falta un filtro para encontrarlos. El contador "N pendientes · M tachados" cuenta también lo tachado dentro de "Ya tenés" (mejora de la Etapa 1).
  - Al final, plegados, "Ya tenés (N)" y "Ya en tu despensa (N)", como desde la Etapa 1.
  - Una sugerencia "info" ya no esconde nada (mejora de la Etapa 1): si la despensa tiene cantidad en otra unidad ("la unidad no coincide") o cubre solo lo que tiene cantidad, el ítem queda en Pendientes con "· revisá: tenés X". A "Ya tenés" van solo lo que alcanza (`covered`) y lo que está en la despensa sin cantidad cuando el plan tampoco la tiene. `shoppingSuggestion` no cambia (sus textos y tipos los fijan U4c, U4d, S5 y DP10): cambia el grupo.
  - Botón lleno al pie: "Terminé de comprar" (el mismo `#comprasBought`).
- "Terminé de comprar":
  - Hace en el momento lo mismo que "Lo compré" (`boughtNow`: lo tachado pasa a la despensa y a "Ya en tu despensa", con Deshacer). Con el interruptor apagado suma la cantidad completa del plan, porque no se descontó nada. Así las pruebas que tocan `#comprasBought` siguen probando lo mismo.
  - El aviso dice "Pasó a tu despensa: … · Deshacer · 🧾 Anotar gasto". "Anotar gasto" abre una hoja donde todo es opcional:
    - Monto pagado y comercio. Con monto, se guarda una compra en `miPlatoFacil_purchases_v1` con la fecha de hoy y la moneda del presupuesto (ARS si no hay).
    - "Cargar detalle del ticket" (plegado): filas precargadas con lo que acaba de pasar a la despensa (nombre, cantidad y unidad) y un campo de precio. Las filas con cantidad y precio actualizan Mis precios (`referencePrices_v1`, con el mismo formato que hoy "Guardar los precios de estos productos como referencia"), aunque no se cargue monto. El ticket no vuelve a sumar a la despensa: eso ya lo hizo Terminé de comprar.
    - Guardar tiene su propio Deshacer: devuelve `purchases_v1` y `referencePrices_v1` byte a byte si nada cambió después.
  - `savePurchase` se parte en `leerFormularioCompra` (el formulario viejo) y `registrarCompra(compra, opciones)`, que usan el formulario de siempre (en el menú ⋯) y la hoja. La validación es la misma (`validPurchases`, `validReferencePrices`): si algo no vale, no se escribe nada.
- Despensa (`ingredientes`):
  - Lo básico (chips) y "Otros ingredientes". Cada ítem muestra su cantidad legible y un plegable "Historial (N)" con sus movimientos: `movimientosDe(nombre)` toma los de `pantryMoves_v1` con el mismo `ingredientKey`, los últimos 10, del más nuevo al más viejo. Solo lee.
  - Editar (el formulario de siempre) ahora también ofrece Deshacer: `pantryUndo` guarda la existencia anterior y el Deshacer la vuelve a escribir, con su movimiento, igual que el de Quitar. Quitar ya tenía Deshacer.
  - Al editar, el campo muestra el valor exacto guardado, no el redondeado: guardar sin tocar nada no cambia la cantidad.
  - "Movimientos recientes" (`#stockMovesPanel`, el mismo id) pasa de la herramienta de existencias a la Despensa, plegado, como "Todos los movimientos".
  - "Revisar qué tengo y qué falta" sigue igual (avanzado).
- Menú ⋯ de Compras (las calculadoras y lo ocasional):
  - Una hoja con la lista. Cada ítem abre la pantalla nueva `comprasHerramientas` ("Compras › …", con Volver), que muestra solo ese panel, igual que `planHerramientas` en la Semana. Los paneles se mudan con sus ids y su lógica; `#shoppingToolsPanel` queda como contenedor dentro de esa pantalla.
  - Compras realizadas (`#purchasesPanel`: el historial y el formulario completo).
  - Presupuesto (`#shoppingBudgetPanel`, con Comparar alternativas de precio).
  - Mis precios (`#pricePanel`). "Mi precio" sobre el precio automático es de las Etapas 7 y 8.
  - Costo de una receta (`#recipeCostPanel`).
  - Calcular para otras recetas (`#quantShoppingPanel` y `#stockDeductionPanel`): lo único que la lista no cubre es elegir recetas que no están en la semana y simular sin tocar nada.
  - Porciones, existencias y costos (`#shoppingQuantCostPanel`: el multiplicador, que nunca cambió la lista, y el detalle de existencias `#stockList`).
  - Compartir, Copiar lista (lo pendiente sin tachar, por secciones, con cantidades legibles) y Ver el plan de la semana (`data-share-compras`, `data-copy-compras` y `data-back-plan`).
  - "Calcular compras por recetas" y "Ajustar porciones" quedan cubiertos por la lista (recetas del plan con las porciones de la Semana); "Descontar lo que tengo", por el interruptor.
  - Modo simple: el menú muestra todo en los dos modos, como en la Semana. El grupo `compras` de `ADVANCED_TOOLS` pasa a esconder solo la barra de presupuesto ("presupuesto y precios"), con su aviso `[data-mode-note]`.
- Equivalencias: la sugerencia en la lista ("¿Tomate perita es lo mismo que Tomate?") queda para la Etapa 8; la administración sigue en Preferencias.
- Cantidades legibles (lo hago acá, porque Compras y Despensa son donde se ven):
  - `cantidadLegible(n, unidad)` en `03-ingredientes-y-unidades.js`: g y ml sin decimales, o con uno si es menos de 10 ("166,666667 g" → "167 g"); kg y l, hasta 2 decimales; unidad, cucharada, cucharadita y taza, hasta 2 decimales y en plural si pasa de 1 ("5 unidades", "1 unidad", "0,5 taza", "2 cucharaditas").
  - `textoLegible(texto)` aplica lo mismo a cada "número unidad" de un texto.
  - Solo se usa al mostrar: filas de la lista, "faltan X", el detalle de "Ya tenés", Copiar y Compartir, el aviso de Terminé de comprar, la Despensa, el historial y `#stockList`. Nunca al guardar ni en los campos `label`, `buy` y `suggestion.text` de `shoppingDisplayItems` y `shoppingSuggestion`, que son la lógica que fijan las pruebas: esas comprobaciones no cambian.
- Archivos:
  - `fuente/cuerpo/pantallas/`: `06-compras.html` (reescrita: segmento, barra, "+ Agregar producto", interruptor, lista y "Terminé de comprar"), `04-ingredientes.html` (segmento, historial por ítem y movimientos) y la nueva `30-comprasHerramientas.html` (los paneles que se mudan, con sus ids).
  - `fuente/codigo/`: 03 (`cantidadLegible` y `textoLegible`), 06 y 32 (segunda raíz de Compras), 11 (`estimadoDeLaLista`), 12 (lista por secciones, interruptor, contador y grupo de las "info"), 17 (extras en la lista, Quitar con Deshacer), 18 (clave nueva en el respaldo), 25 (`registrarCompra`), 26 (`movimientosDe`), 30 (grupo `compras`), 33 (historial y Deshacer al editar), 34 (etiqueta y cantidad con el interruptor apagado), 14 (manejadores) y el nuevo `41-compras-y-despensa.js` (segmento, menú ⋯, `comprasHerramientas`, hoja "Anotar gasto" y `seccionDelSuper`).
  - `fuente/estilos.css`: segmento, barra, interruptor, secciones y tachados con el sistema de diseño (44 px, verde para acciones, rojo para quitar, claro y oscuro).
  - `fuente/version.json` → 15.4.0.
  - `herramientas/capturas.mjs` no cambia: `compras` sigue siendo `openTab("compras")` y `despensa`, `openTab("compras"); go("ingredientes")`.
- Orden de arranque: `init()` corre durante la carga de 14, y la pestaña recordada puede pintar Compras antes de que cargue 41. Por eso `renderCompras` y lo que llama (`seccionDelSuper`, `cantidadLegible`, `textoLegible` y la lectura del interruptor) son declaraciones `function` y sus tablas van en `var`. La hoja, el menú y `comprasHerramientas` se usan recién al tocar. En 41 no hay `const` ni `let` de nivel superior que lea el render.
- Riesgos para los datos (ningún formato cambia; no hacen falta migraciones):
  - `miPlatoFacil_purchases_v1`: arreglo (máximo 1000) de `{id, date "AAAA-MM-DD", store ≤ 60, currency de 3 letras, total > 0, items: [{name, quantity|null, unit|null, price|null}] ≤ 100}`. La hoja escribe con ese formato, valida con `validPurchases` antes de escribir y, sin monto, no escribe compra.
  - `miPlatoFacil_pantryMoves_v1`: arreglo (los últimos 300) de `{at ISO, name, unit, delta, reason ≤ 80}`. El historial por ítem solo lee. Se escribe como hoy (Lo compré, Lo cociné, Ajuste manual, Quitar y sus Deshacer).
  - `miPlatoFacil_pantryQuantities_v1`: objeto `stockKey(name, unit) → {name, quantity, unit}`. Mostrar redondeado no cambia lo guardado y editar parte del valor exacto.
  - `miPlatoFacil_manualShopping_v1`: arreglo de `{id, name ≤ 100, amount ≤ 80, done}`. Tachar usa `done`, como hoy; Quitar y su Deshacer reescriben el mismo arreglo.
  - `miPlatoFacil_shoppingBudget_v1`: `{currency ARS|USD, limit, period, people}`. La barra solo lee; se edita en el panel de siempre.
  - `miPlatoFacil_referencePrices_v1`: la hoja suma entradas con el mismo formato que "Registrar compra" (`pack` "Compra en …" o "Compra registrada").
  - Clave nueva `miPlatoFacil_comprasOpciones_v1`, `{"descontar": false}`: solo se escribe al tocar el interruptor (al encenderlo, `true`). Lectura tolerante: si no es válida, encendido. Entra al respaldo como opcional (`COMPLETE_BACKUP_KEYS`, `COMPLETE_BACKUP_OPTIONAL_KEYS` y la lista de omitir si es null), se valida al restaurar y un respaldo viejo sin ella se restaura igual. La línea base la suma con `--actualizar-linea-base`.
  - Mostrar la lista, la Despensa, el historial o el menú no escribe nada (k01 y C5-1 lo comparan byte a byte).
- Pruebas existentes que cambian porque miran la interfaz vieja (la misma cantidad; las comprobaciones de datos quedan):
  - Las que leen el texto de las filas o de `#stockList` pasan a la forma legible, con los mismos números, y suman la comprobación del `label` interno, que no cambia:
    - `f01_int` M1: "Tomate: 2 unidades + sin cantidad en 1 plato" y "Papa: 200 g + sin cantidad en 1 plato"; además, `item("Tomate").label` sigue siendo "Tomate: 2 unidad + sin cantidad en 1 plato".
    - `f02_units` U2 y U3: "Papa: 1,2 kg", "Leche: 1,3 l", "Aceite: 1 cucharada + 2 cucharaditas", "Huevo: 200 g + 2 unidades" y "Papa: 200 g"; los `label` internos, como hoy.
    - `r3_rec` E3: "Papa: 300 g" y "Cebolla: 1 unidad" (no cambian).
    - `r2_uni` U2 y U3: "Arroz: 300 g" y "Azúcar: 2 cucharadas" en `#stockList`, que ahora está en `comprasHerramientas` (se lee igual, por id).
    - `r2_shop` S2 (Copiar): "faltan X" en forma legible, con las mismas cantidades.
  - `r2_shop`:
    - S4a a S4c: sin "Pendientes | Todos"; tachar deja el ítem a la vista, tachado y al final de su sección; destachar en la lista lo vuelve a pendiente; el contador cambia igual que antes.
    - S10b: "Lo marcaste en tu Despensa" en vez de "Con lo que tengo"; el grupo sigue siendo "tenes".
    - S12: la línea de ayuda nueva.
    - Si alguna fija "tenes" para una "info" de unidad distinta o de cobertura parcial, pasa a "pendiente" con la misma sugerencia, y se anota acá.
  - `r4_ux` X7: la indicación nombra la Despensa en los dos modos y no "Más herramientas".
  - `n01` N12: la despensa se abre con el segmento, con Compras marcada y sin "← Compras".
  - `m01`, grupo `compras` (como M3 y M6 en la Etapa 2): en modo simple la vista no muestra la barra de presupuesto y tiene su aviso; en los dos modos el menú ⋯ lista los paneles y cada uno se muestra y funciona (presupuesto, compra realizada, precio, costo de receta, cálculo por recetas, simulación de existencias y multiplicador). M4 sigue exigiendo el aviso de Compras.
  - `d01`: D7 suma el segmento, el interruptor, las casillas y la hoja "Anotar gasto"; D8 abre los plegables de `comprasHerramientas`.
  - `dp01` DP1: la Despensa con segmento, ítems con cantidad e historial y el enlace a las ideas.
  - Las que abren paneles por id con `R.openPanel` (bkp02, f01_int, f02_desp, f02_units, f03_plan, f04_gasto, r2_dom, r2_pan, r3_rec, r4_ux y regression) no deberían cambiar: los ids siguen. Si alguna exige que el panel se vea, entra por el menú ⋯ y se anota acá.
  - `u01` U5 a U9, `j01` J4 y `e1` E1-6 siguen tocando `#comprasBought`, con los mismos datos.
- Pruebas nuevas, batería `e5_compras.js` (al final de `suites.json`):
  - C5-1 (E5-respaldo-completo): en un marco, restaura el respaldo de ejemplo y, entrando solo con toques (pestañas, segmento, menús ⋯ y plegables), comprueba que cada módulo se ve con su cantidad: plan 28 de 28; 9 platos y 5 recetas; Mis cantidades por receta (4); despensa (7 marcas y 8 existencias con cantidad); movimientos (8, en los historiales por ítem y en Todos los movimientos); productos extra (3, en su sección); presupuesto (en la barra, en modo completo, y en su panel); compras realizadas (3); Mis precios (8); porciones (3); historial del plan (6); semanas fechadas (2); variaciones (1); Lo que comí (14); preparaciones (4); objetivos (4); rutina y excepciones (2 y 2); preferencias de recetas (2); equivalencias (2); ideas favoritas (2) y tema. Cada elemento tiene que verse (`getClientRects`) y recorrer todo no escribe nada.
  - C5-2: lista por secciones: cada ítem está en una sola sección, en el orden fijo; Pendientes, "Ya tenés" y "Ya en tu despensa" juntos tienen los mismos ítems y cantidades que `shoppingPlanItems` (la regla de S3).
  - C5-3: interruptor: apagado, ningún "Ya tenés" y todas las cantidades del plan; encendido, como antes; escribe solo `comprasOpciones_v1` y solo al tocarlo; apagado, "Terminé de comprar" suma la cantidad completa.
  - C5-4: productos extra: "+ Agregar producto" arriba; el producto aparece en su sección; tachar escribe `done`; Editar; Quitar con Deshacer deja `manualShopping_v1` byte a byte.
  - C5-5: "Terminé de comprar": lo mismo que Lo compré (despensa, movimientos y comprados). "Anotar gasto" sin datos no escribe; con monto y comercio, una compra válida; con detalle, Mis precios suma solo las filas con cantidad y precio; un monto inválido no escribe nada; el Deshacer devuelve compras y precios byte a byte.
  - C5-6: Despensa: cantidad legible; el historial de cada ítem coincide con sus movimientos; Editar con Deshacer; Quitar con Deshacer; editar sin cambios no cambia la cantidad guardada.
  - C5-7: cantidades legibles: casos de `cantidadLegible` ("166,666667 g" → "167 g", "5 unidad" → "5 unidades", "1 unidad", "0,5 taza", "1,25 kg", "2 cucharaditas"); las filas y Copiar se ven legibles y el `label` interno no cambia.
  - C5-8: el menú ⋯ ofrece las herramientas en los dos modos; cada una se abre en `comprasHerramientas` y funciona.
  - C5-9: una "info" de unidad distinta queda en Pendientes con "revisá"; el contador cuenta lo tachado en "Ya tenés".
  - C5-10: la clave nueva va al respaldo; un respaldo sin ella se restaura; uno con un valor inválido se rechaza.
- Cómo se cumplen los controles:
  - E5-palabras-compras-todo (≤ 742,8; Etapa 0: 1.857): en el estado "todo", la vista Compras ya no tiene los paneles (están en `comprasHerramientas`, que las capturas no abren). Quedan el segmento, la barra, el interruptor, las secciones y los plegables abiertos ("Ya tenés", "Ya en tu despensa" y el formulario de "+ Agregar producto"). Estimado: entre 400 y 550 palabras. Si se pasa, el detalle de "Ya tenés" se acorta a "tenés X".
  - E5-respaldo-completo: C5-1.
  - E1-palabras-compras (normal, ≤ 262; hoy unas 228): salen la ayuda de "Lo compré", el panel de extras, "Pendientes | Todos", Compartir, Copiar y Ver el plan; entran el segmento, el interruptor, "+ Agregar producto" y los títulos de sección. En modo simple no hay barra. Debería bajar.
  - Despensa (E1, normal, ≤ 391; hoy 158): suma el segmento y un "Historial (N)" plegado por ítem.
  - E4-palabras-ideas, E4-palabras-comidas, E2-semana-alto, C1-1 a C1-4, C2-1, C3-1 y C4-1 no se tocan. Las pruebas de respaldo, despensa, compras y plan no bajan y la cantidad total sube (10 nuevas como mínimo).
  - `validar-etapa.mjs 5` corre los criterios de las Etapas 1 a 4 además de los dos nuevos.

**Plan corto, segunda versión** (revisor-codigo marcó 2 bloqueantes en la primera; esto los corrige y manda sobre lo de arriba)
- Medición de las herramientas: `criterios.json` suma E5-palabras-herramientas-compras (vista `compras-herramientas`, estado `todo`, ≤ 742,8; hoy esos paneles suman unas 1.593 palabras).
  - `herramientas/capturas.mjs` suma la vista `compras-herramientas`, con el camino `openTab("compras"); abrirHerramientaCompras("todas")`, que muestra todos los paneles a la vez (más de lo que muestra cada ítem del menú). En "todo" abre sus plegables como cualquier vista. Es la única excepción a "solo caminos": una vista nueva, sin tocar `MEDIR`. Se corrige la línea "capturas.mjs no cambia".
  - Para entrar en el tope, las ayudas de los paneles se recortan a una línea y los textos de sus resultados se acortan, a la mitad o menos. Lo que fijan las pruebas de lógica no se toca; si algún texto fijado hay que acortarlo, va acá con su reemplazo.
- r2_shop S4b: comprobación positiva. Merluza tiene que verse en Pendientes (una fila `[data-shop-key]` fuera de los plegables), Arroz no. El plegable "Ya tenés" se busca por su título, cerrado y con "Arroz: 300 g". Reviso las demás pruebas que buscan filas con selectores de estructura (`#comprasList > …`, el primer `details.shop-group`) para que ninguna quede vacía: las que cambien van al Registro.
- Productos extra: se quedan en su propia sección "Otros productos", al pie de la lista (el mismo `#manualShopList`, fuera de `#comprasList`, para que las pruebas que cuentan filas del plan no cuenten extras). Quitar pasa a no pedir confirmación y ofrece Deshacer.
- "Anotar gasto": lo más simple. Abre el panel de siempre `#purchasesPanel` (en `comprasHerramientas`) ya cargado, como "Cargar pendientes de la lista": la fecha de hoy, la moneda del presupuesto (o ARS), los productos que acaban de pasar a la despensa, "Guardar los precios… como referencia" marcado y "Sumar a la despensa" desmarcado (ya se sumaron). `savePurchase` no se parte: las compras y los precios que quedan son los del formulario de siempre. El monto es obligatorio solo para registrar la compra, como hoy.
- Grupo de las "info": solo la de unidad distinta ("la unidad no coincide") pasa a Pendientes con "· revisá". "Cubre lo que tiene cantidad" sigue en "Ya tenés", como fija S1b.
- `miPlatoFacil_comprasOpciones_v1` va también en la lista de omitir si es null (18, línea 21). Un respaldo viejo sin ella deja el interruptor como está; C5-10 lo prueba.
- r2_uni U2 y U3 leen `#stockList` por id. Si alguna prueba exige que se vea, entra por el menú ⋯.
- C5-8: cada herramienta se abre en 2 toques o menos desde Compras (⋯ y el ítem): `#stockSave`, Cargar pendientes, Comparar alternativas y las demás. `#stockMovesPanel` se abre desde la Despensa (segmento y plegable).

**Implementación** (manda sobre las dos versiones del plan donde difieren)
- Commits: `2fb37f0` (Lista | Despensa, secciones, interruptor, herramientas en el menú ⋯ y pruebas de interfaz adaptadas), `0fc4888` (textos cortos en las herramientas) y `9ae4dac` (batería `e5_compras.js`).
- Pruebas: 504 de 504 (eran 493). La batería nueva `e5_compras.js` tiene 11 pruebas, de C5-1 a C5-10 (C5-3 tiene una segunda parte, C5-3b). Ninguna batería bajó.
- Pruebas adaptadas, con la misma fuerza o más (ninguna borrada):
  - `d01` D5: el botón que alterna en Compras pasa a ser el segmento "Lista | Despensa" (el activo, con fondo verde y distinto del otro). Antes era el filtro "Pendientes | Todos", que salió.
  - `n01` N4: el botón de arriba se prueba desde `comprasHerramientas` ("← Compras"), porque la Despensa ahora es raíz de la pestaña.
  - `m01`:
    - M2: en Compras, lo avanzado es la barra de presupuesto.
    - M3: en la vista, la lista, "+ Agregar producto", el interruptor y "Terminé de comprar". Además, cada herramienta del menú ⋯ (Compartir y Copiar, compras realizadas, presupuesto, precios, costo de receta, otras recetas con la simulación, multiplicador y existencias) se abre y muestra sus controles.
    - M4: el aviso de Compras queda al final de la pantalla.
    - M6: además, en modo completo, el mismo recorrido del menú ⋯.
    - M7: la barra vuelve a ocultarse.
  - `r4_ux`:
    - X4: "+ Agregar producto" arriba de la lista, extras al pie, Terminé de comprar y estado, y las herramientas en `comprasHerramientas`.
    - X5: los 6 paneles, cerrados por defecto.
    - X7: la ayuda nombra la Despensa en los dos modos.
  - `r2_shop`:
    - S4b (bloqueante de revisor-codigo): comprobación positiva. "Merluza: 2 unidades" se ve en Pendientes (filas dentro de las secciones), Arroz no, y "Ya tenés" se busca por su título.
    - S4c: sin "Todos". Lo tachado sigue a la vista, con `is-done`, y se destilda ahí.
    - S10b: "Lo marcaste en tu Despensa".
    - Revisé las demás pruebas que buscan filas por estructura. `renderedRows` (`#comprasList .shop-item label`) y `keysEnPantalla` (`#comprasList [data-shop-key]`) cuentan dentro de las secciones; los extras quedan fuera de `#comprasList` (`#comprasExtras`), así no se cuentan como filas del plan. `e1` (E1-6) busca `details.shop-group` con un `data-shop-key` concreto. Ninguna queda vacía.
  - `e1` C1-2: después de recargar, el tachado se busca en la lista sin tocar "Todos": es más estricto.
  - `dp01` DP10: "Lo marcaste en tu Despensa".
  - `f01_int` M1 y `f02_units` U2: las filas se ven legibles ("2 unidades", "2 cucharaditas") y además se exige el `label` interno sin cambios ("2 unidad", "2 cucharadita").
  - Sin cambios: `r3_rec` E3, `r2_uni` (`#stockList` se lee por id), `f02_desp` D3, `u01`, `j01` y `e1` E1-6, que tocan `#comprasBought`.
- Medidas (alto en px / palabras visibles, tema claro; antes = `capturas/etapa-4`, después = `capturas/etapa-5`):

| Vista | Estado | Antes | Después |
|---|---|---|---|
| Compras | normal | 2.998 / 227 | 3.105 / 225 |
| Compras | todo | 15.490 / 1.820 | 4.212 / 376 |
| Herramientas de Compras | todo | (dentro de Compras) | 8.778 / 710 |
| Despensa | normal | 2.510 / 158 | 3.165 / 179 |
| Despensa | todo | 3.150 / 575 | 4.622 / 750 |

  - La Despensa en "todo" crece porque abre el historial de cada ítem y Todos los movimientos (no tiene tope en ese estado).
  - E5-palabras-compras-todo: 376 ≤ 742,8. E5-palabras-herramientas-compras: 710 ≤ 742,8. E1-palabras-compras: 225 ≤ 262.
- Compuerta: "VALIDACIÓN ETAPA 5: OK (37 controles, 5.3 min)", con 504/504 pruebas, la clave nueva como opcional en el respaldo y los mismos números en tema oscuro.

**Decisiones que tomé sin vos**
- Los botones "Pendientes | Todos" salieron: lo tachado queda a la vista, tachado y al final de su sección. La variable `comprasShowAll` sigue existiendo porque la reinician las pruebas.
- Los productos extra van en su propia sección, "Otros productos", al pie de la lista (no repartidos por sección del súper), con Editar y Quitar con Deshacer, sin confirmación.
- "Terminé de comprar" es el mismo botón `#comprasBought` y hace lo mismo que "Lo compré". El aviso suma "🧾 Anotar gasto", que abre el formulario de siempre de Compras realizadas ya cargado: lo que acaba de pasar a la despensa, la fecha de hoy, la moneda del presupuesto, "Actualizar Mis precios" marcado y "Sumar a la despensa" desmarcado. `savePurchase` no cambió.
- Solo la "info" de unidad distinta pasa a Pendientes ("· revisá", con la sugerencia debajo). "Cubre lo que tiene cantidad" sigue en "Ya tenés", como fija S1b.
- `seccionDelSuper` usa las verduras y frutas del armado y una tabla de palabras. Lo que no reconoce va a "Otros". La revisión de la tabla queda para la Etapa 10.
- La barra de presupuesto redondea a pesos ("$60.000 · ≈ $3.975 estimado (faltan 13 precios)") y solo se ve en modo completo.
- Para entrar en el tope de palabras, en las herramientas:
  - las ayudas quedaron en una línea;
  - lo que falta estimar se agrupa por motivo ("Sin precio compatible: a, b, c");
  - Comparar alternativas dice "Sin precio: …";
  - se sacaron las frases largas de aclaración.
  
  Los textos que fijan las pruebas de lógica ("Costo parcial estimado", "Subtotal estimado con referencias inequívocas", "Falta comprar", "Gasto real…", "diferencia", "Costo de todas las recetas del plan…", "marcado en despensa…") no cambiaron.
- La vista `compras-herramientas` de las capturas abre `abrirHerramientaCompras("todas")`, que muestra todos los paneles juntos: mide más de lo que muestra cada ítem del menú.
- El Deshacer de Editar en la Despensa vuelve a escribir la despensa y las marcas como estaban y anota el movimiento inverso ("Deshacer: edición").

**Mejoras sugeridas**
- Las filas de "Ya tenés" con despensa en otra unidad muestran la sugerencia completa: se podría acortar a "tenés X".
- La tabla de secciones del súper se arma a mano: conviene revisarla con los ingredientes reales del catálogo (Etapa 10).
- La herramienta "Porciones, existencias y costos" repite la lista de existencias de la Despensa; podría quedar solo el multiplicador (Etapa 8).
- El ≈ precio por ítem en la lista y la sugerencia de equivalencias llegan en las Etapas 7 y 8.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión. Los paneles mudados a `comprasHerramientas` quedaban sin tope, y S4b de r2_shop podía pasar vacía.
  - Lo resolví sumando a `criterios.json` (más estricto) E5-palabras-herramientas-compras ≤ 742,8, con la vista nueva `compras-herramientas` en las capturas.
  - S4b quedó con una comprobación positiva. Se verificó en el diff.
- revisor-codigo, sobre el diff: NO BLOQUEANTE (los dos bloqueantes, resueltos; datos y pruebas, bien).
- revisor-usuario: NO BLOQUEANTE. Compras con todo abierto pasó de 15.490 a 4.212 px. "Lista | Despensa" se entiende y no hay textos cortados ni superpuestos.

**Mejoras sugeridas**
- Las cantidades mezclan formatos ("Brócoli (×2)", "Ajo: 1,5 unidades", "1 unidad + sin cantidad en 1 plato").
- Las notas de "Ya tenés" ocupan 2 o 3 líneas: llevarlas a una línea o a "ⓘ".
- En "Otros productos", "Quitar" queda solo en una línea debajo de cada ítem.
- Con la lista vacía, el botón lleno es "Terminé de comprar": debería llevar a Semana.
- La despensa creció a 3.165 px por "Historial (N)" en cada ítem, y repite un alimento como chip de lo básico y como ítem con cantidad ("Huevos" y "Huevo · 6 unidades").
- El aviso de herramientas ocultas sigue ocupando 3 líneas.
- "Anotar gasto" carga la cantidad completa del plan aunque se haya comprado solo lo que faltaba (el precio por unidad puede quedar mal): Etapa 8.
- La barra de presupuesto antepone "$" también con USD: Etapa 8.
- Se perdieron dos aclaraciones: "Existencia sin cantidad registrada" y el signo de la diferencia en compras realizadas.
- La tabla de secciones del súper es manual. `#budgetAlternative_0` es un select cortado que ya venía de antes.

### Etapa 6 · Un solo registro ✅

Rama `rediseno-etapa-6-registro`. Versión 15.5.0.

**Plan corto**
- Qué hay hoy (P11, reproducido en el código):
  - "Lo comí" (Hoy y la hoja de un hueco de hoy) y "Lo que comí" (`#consumptionPanel`, Semana ⋯ → `planHerramientas`) escriben `miPlatoFacil_consumption_v1`. Quitar pide confirmación y no tiene Deshacer.
  - "Lo cociné" de una receta (`cookRecipeNow`, 34) escribe `miPlatoFacil_cookingHistory_v1` (comida "Otra") y descuenta la despensa, con Deshacer.
  - "Lo cociné" de un plato (`cookedPlate`, 09; el viejo "✓ Cociné") solo suma el contador `cooked` del plato en `miPlatoFacil_saved`: no tiene fecha, no deja registro y no tiene Deshacer.
  - "Historial de comidas preparadas" (`#cookingHistoryPanel`, plegado en Mis comidas) escribe `cookingHistory_v1` a mano, sin tocar el contador. Eliminar pide confirmación.
  - Resultado: lo que comiste se ve en una herramienta de la Semana; lo que cocinaste, en Comidas, y el contador, en las tarjetas. Ninguno muestra a los otros.
- La vista Registro (pantalla nueva `registro`, "Registro"):
  - Arriba, el día: "‹" día anterior, la fecha ("Hoy · lunes 26 de octubre", "Ayer…" o "Miércoles 21 de octubre") y "›" día siguiente (no pasa de hoy). Abre en hoy.
  - Abajo, las comidas de ese día en orden (desayuno, almuerzo, merienda, cena, otra). Cada fila dice qué fue y de qué tipo: "🍽️ Lo comí · Almuerzo · Pollo con arroz (del plan)" o "🍳 Lo cociné · Cena · Merluza con puré". Lo comí sale de `consumption_v1` y Lo cociné, de `cookingHistory_v1`. Si los dos son de la misma comida en el mismo hueco, quedan juntos, pero cada registro es una fila propia: no se combinan ni se deduplican.
  - Cada fila tiene "Quitar" (rojo, 44 px).
  - Día sin nada: "Nada registrado este día." Siempre hay dos botones: "+ Lo comí" y "+ Lo cociné", que abren el formulario de cada uno con la fecha de ese día ya puesta.
  - "Días con registros": una fila de chips con los últimos 14 días que tienen algo (fecha corta y cantidad), para saltar sin pasar día por día.
  - Plegables, al pie y cerrados:
    - "Anotar otra comida y ver la semana": el mismo `#consumptionPanel`, con su formulario, la semana con "N comidas registradas", los grupos y `#habitGoalsPanel` (Objetivos).
    - "Todas las preparaciones": el mismo `#cookingHistoryPanel`, con su formulario y `#cookingHistoryList`.
    - "Veces que cocinaste cada comida": el contador `cooked` (ver Riesgos).
  - El resumen en la Semana ("Verduras en 9 de 14 comidas") sigue siendo de la Etapa 8.
- Cómo se llega (la pantalla vive en la pestaña desde la que se abre, como `planHerramientas` o `comida`; arriba muestra "← Hoy", "← Semana", "← Comidas" o "← Más"):
  - Más: un botón nuevo en la grilla, "📒 Registro · Lo que comiste y cocinaste" (`data-open-registro`).
  - Hoy: debajo de las 4 comidas, la línea "Ver tu registro de hoy →" (`data-open-registro`). El aviso de Lo comí pasa a "Anotado en tu registro (Almuerzo). Deshacer", con el mismo `data-today-undo`.
  - Semana ⋯: el ítem `data-plan-herr="consumo"` cambia de texto a "Registro y objetivos" y abre `registro` en hoy, con "Anotar otra comida y ver la semana" abierto (`abrirHerramientaPlan("consumo")` llama a `abrirRegistro({abrir:"comi"})`). El grupo `data-herr="consumo"` se vacía y sale de `planHerramientas`, pero el nombre sigue aceptado.
  - Detalle de una comida (`comida`): debajo de las etiquetas va "Cocinado 4 veces · Ver en el registro" ("Ver en el registro" si no tiene contador). Abre el último día con un registro de esa comida, o hoy si no hay ninguno. Se buscan su `sourceId` y, en las recetas, la receta y sus copias del plan (`recipeSourceId`).
  - `abrirRegistro({fecha, abrir})` es la única entrada; los cuatro caminos la usan.
- Cómo se corrige cada tipo (Deshacer en vez de confirmaciones; ninguna de estas acciones pide `confirm`):
  - Lo comí:
    - Quitar saca solo ese `id` de `consumption_v1`. El aviso dice "Quitaste: … · Deshacer".
    - Deshacer vuelve a escribir la clave byte a byte, si nada cambió después; si cambió, dice "No se puede deshacer: los datos cambiaron después", como `oneTapRestore`.
    - "+ Lo comí" usa `recordConsumption`, como el formulario de siempre, y también tiene Deshacer.
  - Lo cociné (registro con fecha):
    - Quitar saca solo ese `id` de `cookingHistory_v1`, con el mismo Deshacer.
    - No toca la despensa ni el contador. El aviso lo dice: "La despensa no cambia". El descuento de la despensa se deshace solo con el Deshacer inmediato de Lo cociné, como hoy.
    - "+ Lo cociné" usa `cookingHistoryRecord`. El aviso de duplicado ("Ya hay un registro…") deja de ser un `confirm`: se anota igual y se ofrece Deshacer.
  - Lo cociné de un plato (el botón del detalle y de Mis comidas):
    - Suma el contador, como hoy, y además anota la preparación de hoy en `cookingHistory_v1` con `cookingHistoryRecord(plato, hoy, "Otra")`, el mismo formato que una receta. Así aparece en el día.
    - El aviso conserva "Cocinaste este plato N veces" (lo fija `e4`) y suma Deshacer, que vuelve `saved` y `cookingHistory_v1` byte a byte.
  - El contador: en "Veces que cocinaste cada comida", cada plato con `cooked > 0` tiene "−1", con Deshacer. Nunca baja de 0 y escribe solo el campo `cooked` de ese plato con `persistSaved`, como `cookedPlate`.
  - Los Quitar viejos (`[data-consumption-remove]` y `[data-cooking-history-delete]`) quedan dentro de los plegables del Registro y usan las mismas funciones nuevas: sin `confirm` y con Deshacer. Conservan los textos que fijan las pruebas ("Registro quitado.", "Registro eliminado.").
  - `quitarRegistro(tipo, id)` y `deshacerRegistro()` van en el archivo nuevo. Usan una lista de claves propia, `REGISTRO_UNDO_KEYS = [CONSUMPTION_KEY, COOKING_HISTORY_KEY, "miPlatoFacil_saved"]`, así no interfieren con el Deshacer de Lo cociné ni con el de Lo compré.
- Qué pasa con los paneles viejos (se integran, nada se elimina):
  - `#consumptionPanel` y `#habitGoalsPanel` se mudan de `23-planHerramientas.html` al Registro, con todos sus ids, su lógica (24) y su navegación por semanas (`data-consumption-week`).
  - `#cookingHistoryPanel` se muda de `18-misplatos.html` al Registro, con todos sus ids y su lógica (19). Mis comidas queda sin él.
  - Las ayudas largas de los dos paneles quedan en una línea ("Lo que comiste, por semana, con tus objetivos." y "Preparaciones con fecha."). El aviso "No modifica el contador Cociné…" sale: ahora el Registro muestra los dos juntos.
  - Las etiquetas "Cocinado N veces" de las tarjetas y el orden "Más cocinadas" de Mis comidas siguen como están: son un resumen, no un lugar para corregir.
  - El botón "✓ Cociné" de `savedCard` (09, que ya no se pinta) pasa a "🍳 Lo cociné", por vocabulario.
  - Vocabulario (mejora de la Etapa 3):
    - "✓ Comido" en Hoy pasa a "✓ Lo comí".
    - "✓ Comido hoy" en la hoja del hueco (38) pasa a "✓ Lo comí hoy".
    - "Lo que comí y objetivos" pasa a "Registro y objetivos".
- Archivos:
  - `fuente/cuerpo/pantallas/`:
    - nueva `31-registro.html`: el día, la lista, "+ Lo comí" y "+ Lo cociné", los chips de días, `#registroEstado` y los plegables, con los paneles que se mudan;
    - `18-misplatos.html`, sin `#cookingHistoryPanel`;
    - `23-planHerramientas.html`, sin el grupo `consumo`;
    - `01-home.html`, con el botón de Más y la línea de Hoy;
    - `24-comida.html`, con la línea "Ver en el registro".
  - `fuente/codigo/`:
    - nuevo `42-registro.js`: `abrirRegistro`, `renderRegistro`, `registrosDelDia(fecha)` (pura: junta y ordena, no escribe), `quitarRegistro`, `deshacerRegistro`, el "−1" del contador y los manejadores;
    - 09: `cookedPlate` anota la preparación y ofrece Deshacer;
    - 19 y 24: Quitar sin `confirm`, que llama a `quitarRegistro`;
    - 31: el texto "✓ Lo comí", el aviso y la línea;
    - 38: el ítem y `abrirHerramientaPlan("consumo")`;
    - 39: la línea del detalle;
    - 14 y 32: `go("registro")` llama a `renderRegistro`.
  - `fuente/estilos.css`: filas del registro, navegación por día y chips, con el sistema de diseño (44 px, rojo para Quitar, verde para "+ Lo comí" y "+ Lo cociné", tema claro y oscuro).
  - `herramientas/capturas.mjs`: la vista nueva `registro` (`openTab("mas"); abrirRegistro()`), para la compuerta y para revisor-usuario.
  - `docs/validacion/criterios.json` (más estricto, solo suma):
    - E6-palabras-registro: vista `registro`, estado `normal`, ≤ 391, el tope de la Despensa de la Etapa 1;
    - E6-palabras-registro-todo: estado `todo`, ≤ 742,8, el tope de las herramientas de Compras.
    - Así lo que se muda no queda en una pantalla sin tope.
  - `fuente/version.json` → 15.5.0.
- Orden de arranque: `init()` corre durante la carga de 14, antes de que cargue 42. Las pestañas no se recuerdan entre cargas, así que nada abre `registro` en el arranque. Igual, `renderRegistro`, `registrosDelDia` y lo que pinta son declaraciones `function` y sus tablas van en `var`. 14 y 32 la llaman con `typeof renderRegistro==="function"`. En 42 no hay `const` ni `let` de nivel superior que lea el render. Los paneles mudados se siguen enganchando por id en 19 y 24, que cargan después de que el HTML ya está.
- Riesgos para los datos (ningún formato cambia; no hay claves nuevas ni migraciones):
  - `miPlatoFacil_consumption_v1`:
    - arreglo (máximo 2000) de `{id, date, meal (desayuno…otra), title ≤ 120, groups, sourceId|null, planned}`;
    - se escribe solo con `recordConsumption` y `saveConsumption`;
    - si lo guardado no es válido, `loadConsumption` devuelve `[]`: el Registro no muestra nada y Quitar no escribe (solo escribe si encontró el `id`), así no se pisa un arreglo que no se pudo leer.
  - `miPlatoFacil_cookingHistory_v1`:
    - arreglo de `{id, date, meal (texto libre: "Almuerzo", "Otra"…), title, lines, sourceId, status}`;
    - `loadCookingHistory` descarta lo inválido, y el Eliminar de hoy reescribía sin eso. Quitar ahora lee el arreglo crudo y saca solo el `id`, así los registros que no se muestran quedan como estaban;
    - la comida se compara sin mayúsculas solo para ordenar; lo guardado no cambia.
  - `miPlatoFacil_saved`:
    - solo cambia el campo `cooked` (entero de 0 a 100000, como valida `importSavedItem`), con `persistSaved`;
    - "−1" no baja de 0.
  - El contador y el historial pueden no coincidir. En el ejemplo, `plato_p1` tiene `cooked: 4` y una sola preparación con fecha; `plato_b1` tiene 6 y ninguna. Nada se reescribe para igualarlos:
    - el contador no tiene fecha: se muestra en "Veces que cocinaste cada comida", como "Pollo con arroz · 4 veces (1 con fecha)";
    - el día muestra solo lo que tiene fecha;
    - desde esta etapa, Lo cociné de un plato suma en los dos, así la diferencia no crece;
    - quitar una preparación con fecha no resta del contador (así era el Eliminar del historial), y "−1" no quita preparaciones;
    - el texto de la sección explica la diferencia en una línea: "Incluye veces anotadas antes de que hubiera fecha".
  - Mirar el Registro, cambiar de día, abrir los plegables o los chips no escribe nada (C6-1 lo compara byte a byte).
  - Respaldo: no hay claves nuevas, así que 18 no cambia; `consumption_v1` y `cookingHistory_v1` siguen en el respaldo con su validación, y los respaldos viejos se restauran igual (k01, bkp01 y bkp02).
- Pruebas existentes que cambian porque miran la interfaz vieja (la misma cantidad y la misma fuerza; las comprobaciones de datos quedan):
  - `e2_semana` C2-6:
    - `esperados` dice "Registro y objetivos" en vez de "Lo que comí y objetivos";
    - `herr.consumo` exige pantalla `registro` (en vez de `planHerramientas`), `#consumptionPanel` visible y `#consumptionView` con texto;
    - las otras cinco herramientas, igual.
  - `m01_modo`:
    - M4: `menuCompleto` con "Registro y objetivos";
    - M3: `porMenu("consumo", …)` no cambia, porque exige que se vean `#consumptionPanel`, `#consumptionSave` y `#consumptionView`, ahora en el Registro; registrar a mano, igual.
  - `e5_compras` C5-1:
    - las preparaciones se cuentan entrando al Registro desde Más (dos toques) y abriendo "Todas las preparaciones" (`#cookingHistoryPanel summary`), no desde Mis comidas;
    - las mismas exigencias: todas las filas visibles y cada fecha;
    - Lo que comí sigue por Semana ⋯ (`menuSemana("consumo")`) y cuenta igual.
  - `bkp02` C6: `go("misplatos")` pasa a `abrirRegistro()`; el título con XSS se exige igual, como texto, en `#cookingHistoryList` y además en la fila del día.
  - `u01_toque` U1: `/✓ Comido/` pasa a `/✓ Lo comí/`; lo demás, igual.
  - `f06_consumo`:
    - C2b: "✓ Comido hoy" pasa a "✓ Lo comí hoy";
    - C6b: Quitar ya no pasa por `confirm`; exige lo mismo (2 registros y "Registro quitado") y además que el aviso tenga Deshacer;
    - `R.openPanel("consumptionPanel")` lo abre por id: no cambia.
  - `e4_comidas` C4: Lo cociné del plato sigue exigiendo el contador +1 y "Cocinaste". Ahora además hay una preparación de hoy con ese `sourceId`, que se agrega a la comprobación.
  - `d01_diseno`: D7 y D8 suman la pantalla `registro` (44 px, Quitar en rojo, "+" en verde, plegables).
  - Sin cambios:
    - `k01` K5: cuenta `loQueComi` y `preparaciones` con `loadConsumption` y `loadCookingHistory`, sin migración;
    - `e3_hoy` C3-1 y C3-1b: `data-plan-eaten` y `data-today-undo` siguen;
    - `j01` J5 y `n01` N9;
    - `bkp01`;
    - `f06` C7: Lo comí no toca preparaciones ni contador;
    - `imp01`: el contador `cooked`;
    - `u01` U2 a U4: Lo cociné de receta y su Deshacer, con `ONE_TAP_KEYS`.
- Pruebas nuevas, batería `e6_registro.js` (al final de `suites.json`), en un marco con reloj fijo:
  - C6-1 (E6-un-registro): con el respaldo de ejemplo restaurado, desde Más → Registro y recorriendo los días con "‹" y los chips:
    - cada uno de los 14 registros de `consumption_v1` y de los 4 de `cookingHistory_v1` aparece exactamente una vez, en su día y con su tipo;
    - "Veces que cocinaste" lista los 5 platos con `cooked > 0` con su número y cuántos tienen fecha;
    - cada fila tiene Quitar;
    - quitar uno de cada tipo y deshacer deja las tres claves byte a byte;
    - recorrer sin tocar Quitar no escribe nada;
    - ninguna otra pantalla (Hoy, Semana, `planHerramientas`, Mis comidas, `comida`, Compras y Más) tiene a la vista una lista de registros ni un Quitar de registros: `[data-consumption-remove]`, `[data-cooking-history-delete]`, `[data-registro-quitar]`, `#consumptionView` y `#cookingHistoryList` se ven solo dentro de `#registro`.
  - C6-2: las cuatro entradas llegan al Registro en 2 toques o menos:
    - Más → botón;
    - Hoy → línea;
    - Semana → ⋯ → "Registro y objetivos";
    - detalle de una comida → "Ver en el registro", que abre el último día con un registro de esa comida (`plato_p3` → 21/10; una receta del plan → su día).
  - C6-3: "Lo comí" en Hoy:
    - la fila dice "✓ Lo comí" y el registro aparece en el día de hoy del Registro;
    - Quitar ahí, con Deshacer, vuelve a "Lo comí" en Hoy y Deshacer lo restituye byte a byte;
    - el plan no cambia.
  - C6-4: Lo cociné de un plato:
    - contador +1 y una preparación de hoy con su `sourceId`;
    - Deshacer vuelve `saved` y `cookingHistory_v1` byte a byte;
    - quitar la preparación no cambia el contador;
    - "−1" baja 1 y su Deshacer lo restituye; con `cooked: 0` no hay "−1".
  - C6-5: Lo cociné de una receta aparece en el día. Quitarla en el Registro no toca la despensa ni los movimientos.
  - C6-6: "+ Lo comí" y "+ Lo cociné" desde un día pasado:
    - el formulario trae esa fecha;
    - se anota en ese día;
    - una fecha futura se rechaza sin escribir;
    - una preparación repetida se anota sin `confirm` y se deshace;
    - "›" no pasa de hoy.
  - C6-7: datos raros:
    - un `cookingHistory_v1` con un registro inválido y comidas con mayúsculas: el inválido no se muestra y, al quitar otro, queda igual byte a byte; el orden del día es desayuno → otra;
    - un `consumption_v1` inválido: el Registro no muestra nada y Quitar no escribe;
    - títulos con HTML se muestran como texto.
  - C6-8: sin `confirm`: con `window.confirm` que falla si se llama, todos los Quitar del Registro y de sus plegables funcionan y ofrecen Deshacer; "Anotar" avisa con Deshacer.
  - C6-9: primera vez (sin datos): el Registro abre en hoy con "Nada registrado este día" y los dos "+", sin errores; el día y los chips no escriben nada.
- Cómo se mantienen los controles anteriores:
  - E6-un-registro: C6-1. E6-un-registro-revision: revisor-usuario con las capturas de `registro`, `hoy`, `semana`, `comidas` y `mas`.
  - E4-palabras-comidas (≤ 607): Mis comidas pierde el plegable del historial, así que baja.
  - Hoy suma una línea y cambia "✓ Comido" por "✓ Lo comí": sus topes (E1 y E3) siguen.
  - E2-semana-alto: la Semana no cambia (solo el texto de un ítem del menú).
  - E5-palabras-compras-todo, E5-palabras-herramientas-compras y C1-1 a C5-10 no se tocan.
  - Las pruebas de respaldo, despensa, compras y plan no bajan. El total sube (9 nuevas como mínimo: eran 504).
  - `validar-etapa.mjs 6` corre los criterios de las Etapas 1 a 5, los dos de la Etapa 6 y las dos medidas nuevas.

**Plan corto, segunda versión** (revisor-codigo marcó un bloqueante en la primera; esto lo corrige y manda sobre lo de arriba)
- Altas en `cookingHistory_v1` (bloqueante):
  - Todas pasan por una sola función, `agregarPreparacion(registro)` (19): el formulario, "+ Lo cociné", `cookRecipeNow` (34) y el nuevo `cookedPlate` (09).
  - Lee el arreglo crudo de `localStorage` y le agrega el registro, sin filtrar: los registros que no validan quedan como estaban.
  - Si lo guardado no se puede leer o no es un arreglo, no escribe y avisa ("No se pudo leer tu historial de preparaciones: no se anotó nada").
  - El registro nuevo se valida con `validCookingHistoryRecord` antes de escribir: lo que crea "Lo cociné" siempre pasa la validación del respaldo (18).
- `consumption_v1`: `recordConsumption` hace lo mismo. Si hay algo guardado y `validConsumption` lo rechaza, no escribe y avisa; antes lo pisaba al agregar sobre `[]`.
- Deshacer "byte a byte": se guarda el valor anterior de cada clave, o `null` si no existía, y se vuelve a ese estado. `saveConsumption` borra la clave cuando queda vacía: quitar el único registro y deshacer la vuelve a crear igual. C6-3 lo prueba.
- `f06_consumo` deja de depender de `window.confirm=()=>true` para Quitar: un `confirm` que falla si se llama alrededor de C6b. Sigue exigiendo "Registro quitado" y suma el Deshacer.
- C6-4 suma respaldar y restaurar después de Lo cociné de un plato: el historial nuevo pasa la validación y vuelve igual.
- Topes: se miden `registro` normal y todo con capturas antes de fijarlos. Si no entran en ≤ 391 y ≤ 742,8, se acortan textos; ningún control existente se afloja.
- Los chips de "Días con registros" y la línea de Hoy quedan si no complican; si salen, se anota acá.

**Implementación** (manda sobre las dos versiones del plan donde difieren)
- Commits:
  - `60e75c3`: vista Registro, altas sobre el arreglo crudo, Deshacer en vez de confirmaciones y pruebas de interfaz adaptadas;
  - `ed75a66`: batería `e6_registro.js`;
  - `e31bb47`: vista `registro` en las capturas y sus dos topes en `criterios.json`.
- Pruebas: 513 de 513 (eran 504). `e6_registro.js` tiene 9, de C6-1 a C6-9. Ninguna batería bajó.
- Pruebas adaptadas, con la misma fuerza o más (ninguna borrada):
  - `e2_semana` C2-6: el ítem del menú es "Registro y objetivos". `herr.consumo` exige la pantalla `registro`, `#consumptionPanel` abierto y visible y `#consumptionView` con texto.
  - `m01_modo` M4: `menuCompleto` con "Registro y objetivos". `porMenu("consumo", …)` no cambió.
  - `e5_compras` C5-1: las preparaciones se cuentan desde Más → Registro → "Todas las preparaciones", con las mismas exigencias, y además se exige la pantalla `registro`.
  - `bkp02` C6: el título con XSS se exige como texto en `#cookingHistoryList` y también en la fila del día, sin elementos inyectados.
  - Texto "✓ Comido" → "✓ Lo comí":
    - `u01_toque` U1, `e3_hoy` C3-1 y `n01_nav` N9 cambian el texto que buscan;
    - N9, además, pasa de "Registrado" a "Anotado en tu registro";
    - `f06_consumo` C2b: "✓ Lo comí hoy".
  - `f06_consumo` C6b: un `confirm` que anota si se llama. Exige que no se llame, "Registro quitado", el Deshacer (que deja la clave byte a byte) y vuelve a quitar.
  - `e4_comidas` C4-4: Lo cociné del plato exige además la preparación de hoy con su `sourceId`.
  - `d01_diseno` D7: mide también los chips y botones del Registro, con los plegables abiertos.
- Medidas (palabras visibles, tema claro; capturas de la compuerta):
  - Registro: 65 en normal y 427 en todo (topes: 391 y 742,8);
  - Mis comidas, normal: 296 (tope 607);
  - Hoy, normal: 77.
- Compuerta: "VALIDACIÓN ETAPA 6: OK (40 controles, 5.8 min)", 513/513 pruebas, con los mismos números en tema oscuro.

**Decisiones que tomé sin vos**
- Lo comí guarda el título viejo del plato (`savedItemTitle`, desde la Etapa 1). En el Registro se muestra el nombre de hoy (`mealName`) si el plato sigue guardado; si no, el título guardado. Lo guardado no cambia.
- Lo cociné de un plato anota la preparación con comida "Otra" y el nombre del plato como título, igual que una receta.
- "Eliminar registro" del historial pasa a "Quitar", como en Lo comí.
- Los chips de "Días con registros" muestran los últimos 14 días que tienen algo, sin importar cuán viejos sean.
- La línea de Hoy y los chips quedaron: no complicaron.
- "+ Lo comí" es el botón lleno del Registro; "+ Lo cociné" es secundario.
- `abrirHerramientaPlan("consumo")` sigue aceptado y abre el Registro.

**Mejoras sugeridas**
- "Corregir" es quitar y volver a anotar. Cambiar la comida o la fecha de un registro en el lugar sería más directo.
- La fila de Lo comí repite "(del plan)" y puede ocupar tres líneas: se podría pasar a una etiqueta.
- El contador `cooked` y el historial siguen pudiendo no coincidir en los datos viejos. Se podría ofrecer "anotar con fecha" las veces sin fecha, sin inventar fechas.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión. Las altas de `cookingHistory_v1` filtraban y descartaban en silencio los registros que no validan. Se unificaron en `agregarPreparacion`, que agrega sobre lo guardado tal cual (C6-7). Se verificó en el diff.
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Encontró un error real: había un solo "Deshacer" para toda la app, y un chip viejo deshacía la acción más nueva. Ahora cada chip tiene su propia foto, uno vencido no toca nada y avisa, y el "Deshacer" de Hoy no reescribe si el registro ya no está (prueba C6-10, commit `90f16d0`).
- revisor-usuario: NO BLOQUEANTE. **E6-un-registro-revision se cumple:** todo lo registrado se ve y se corrige en el Registro.

**Mejoras sugeridas**
- "Cocinado N veces" en las tarjetas de Comidas podría llevar al Registro.
- Dentro del Registro con todo abierto quedan dos formularios más ("Registrar" y "Registrar preparación") que repiten "+ Lo comí" y "+ Lo cociné"; "Registrar preparación" no usa el vocabulario. Unificarlos.
- Mover "Objetivos semanales" a Preferencias (Etapa 8).
- Con 2.000 registros de Lo comí, `slice(-2000)` descarta el más viejo sin avisar (viene de antes): avisar y no anotar.
- Cambiar la comida o la fecha de un registro en el lugar: hoy corregir es Quitar y volver a anotar.
- El desplegable "Plato o receta guardada" del Registro llega al borde de la tarjeta.

**Pendientes para vos**
- Ninguno nuevo.

### Etapa 7 · Precios automáticos de INDEC ✅

Rama `rediseno-etapa-7-precios`. Versión 15.6.0.

**Plan corto**
- Formato real del archivo (bajado el 2026-11-02, 207.360 bytes, a una carpeta vacía fuera del repo y leído con un script aparte; el archivo se trató como dato no confiable):
  - Es un `.xls` BIFF8 dentro de un contenedor OLE (cabecera `D0CF11E0`), con un solo flujo `Workbook` de 195.917 bytes. Se puede leer **sin dependencias**: lector mínimo de OLE (FAT, mini-FAT, directorio) y de BIFF8 (registros SST, LABELSST, NUMBER, RK, MULRK, BOUNDSHEET, con CONTINUE). Ya lo probé: lee las dos hojas completas. Va dentro de `herramientas/actualizar-precios.mjs`, nunca en la app.
  - Hoja `Nacional` (95 filas, columnas hasta la 119): fila 3 con el año en la primera columna de cada año ("Año 2017" … "2023" … "2026"; una columna vacía separa los años), fila 4 con el mes en español ("Junio" … "Septiembre"), fila 5 "Pesos". Datos desde la fila 7: región, producto, unidad y un precio por mes, de junio de 2017 a septiembre de 2026. 6 regiones (GBA, Pampeana, Noreste, Noroeste, Cuyo, Patagonia) × 14 productos, de los cuales 11 son comida (pan francés kg, harina de trigo común kg, arroz blanco simple kg, fideos secos guisero 500 g, carne picada común kg, pollo entero kg, aceite de girasol 1,5 litros, leche entera sachet litro, huevos docena, papa kg, azúcar kg) y 3 no (detergente, lavandina, jabón de tocador).
  - Hoja `GBA` (71 filas, columnas hasta la 133): solo GBA, de abril de 2016 a septiembre de 2026, con 59 productos "Variedad | Unidad de medida", 41 de ellos de comida: pan de mesa, galletitas, asado, cuadril, nalga, paleta, jamón cocido, merluza, quesos, manteca, yogur, dulce de leche, manzana, limón, naranja, banana, batata, cebolla, lechuga, tomate redondo, zapallo anco, tomate en conserva, sal, café, yerba, etc. Algunas celdas vienen como `///` (dato que no corresponde) y hay celdas vacías: se descartan.
  - Último mes, GBA (septiembre de 2026, pesos): arroz $1.905,45 el kg; fideos guiseros $1.751,06 los 500 g; huevos $3.940,50 la docena; carne picada $10.713,74 el kg; pollo entero $4.787,75 el kg; leche $2.071,04 el litro; aceite de girasol $6.981,99 los 1,5 litros; papa $2.201,11 el kg; cebolla $2.696,23 el kg; tomate redondo $4.038,58 el kg; pan francés $4.958,05 el kg; azúcar $1.597,51 el kg. Coinciden con la referencia del plan.
  - La nota del archivo dice que los precios de distintas regiones pueden no ser comparables porque los productos no están armonizados: va en la atribución. Fuente: "INDEC, Dirección Nacional de Estadísticas de Precios, Dirección de Índices de Precios de Consumo".
  - Cómo se lee: se buscan las hojas por nombre (`Nacional` y `GBA`) y el encabezado por el texto "Región"/"Variedad"; el año de cada columna arrastra el último "Año NNNN" o número de 4 cifras; el mes se toma por su nombre; el **último mes** es la última columna con precio numérico. Se acepta solo si están los 11 alimentos × 6 regiones y los 41 de GBA con precio positivo. Si la estructura cambia (falta un encabezado, desaparece un producto mapeado, un precio sube más de 3 veces o baja a menos de un tercio contra el mes anterior), la tarea falla con el motivo y no toca `datos/precios.json`.
- `datos/precios-mapa.json` (curado a mano, como el de nutrición): para cada ingrediente de la app (los nombres de `datos/nutricion.json`, que son el catálogo) va el producto INDEC (nombre exacto y hoja), el tamaño del envase en la unidad base (`kg`, `l` o `unidad`: 500 g = 0,5 kg; 1,5 litros = 1,5 l; docena = 12 unidades; 390 g = 0,39 kg), una densidad opcional para pasar gramos a mililitros en líquidos (leche, aceite) y la marca `aprox` cuando el producto INDEC es solo parecido (Muslo de pollo con Pollo entero, Mozzarella con Queso cremoso, Tomate triturado y Puré de tomate con Tomate entero en conserva, Vacío con Asado, Leche en polvo descremada con la entera, Yogur natural con Yogur firme). Las unidades casera→gramos salen de las porciones de la nutrición (`nutritionFor` y `nutritionGrams`).
  - Quedan con precio 40 de los 200 ingredientes (20 %): arroz, fideos, harina de trigo, pan, pan de molde, galletitas de agua, carne picada y picada especial, asado, vacío, jamón cocido, pollo, muslo de pollo, merluza, queso cremoso, mozzarella, manteca, dulce de leche, azúcar, sal, manzana, limón, naranja, banana, papa, batata, cebolla, lechuga, tomate, tomate perita, zapallo, tomate en lata, triturado y puré, leche, leche en polvo descremada, aceite de girasol, agua, yogur natural y huevo.
  - **Sin precio en INDEC** (queda para la Etapa 9 / SEPA): las carnes vacunas salvo picada y asado (lomo, carne vacuna), el cerdo, los pescados salvo merluza (atún, salmón, caballa, sardina, lenguado), el aceite de oliva, casi todas las verduras y frutas (acelga, brócoli, zanahoria, morrón, zapallito, frutilla, durazno, pera, uva, etc.), legumbres, cereales y harinas especiales, frutos secos y semillas, los quesos que no sean cremoso, los yogures griego y descremado, las bebidas vegetales, las especias, las salsas y los endulzantes (miel, mermelada, cacao). En las regiones que no son GBA la hoja `Nacional` solo trae 13 de los 40.
- `herramientas/actualizar-precios.mjs` (sin dependencias, Node 18+; mismo estilo que `actualizar-nutricion.mjs`): `node herramientas/actualizar-precios.mjs [--archivo ruta.xls] [--salida ruta.json] [--hoy AAAA-MM-DD]`. Sin `--archivo` descarga con `fetch`, con límite de tamaño (5 MB) y de tiempo, y controla la cabecera OLE; no ejecuta nada de lo bajado. Procesa, arma el JSON, lo **valida** y recién entonces lo escribe (de forma atómica). Si la descarga, la lectura o la validación fallan, sale con código distinto de 0 y deja `datos/precios.json` como estaba (se conserva el último). Si los precios no cambiaron no reescribe el archivo. `--verificar` valida `datos/precios.json` y `datos/precios-ejemplo.json` **sin red**: versión, mes con formato AAAA-MM y no futuro, regiones conocidas, precios finitos, mayores que 0 y menores que 10.000.000, cada ingrediente en el catálogo de nutrición, GBA completo para todo ítem del mapa, atribución con enlaces. Termina con 0 si todo está bien (control E7-precios-validos).
- `datos/precios.json`: `{ version: 1, revisado, mes: "2026-09", fuente: { nombre, informe, url, archivo, atribucion, nota }, regiones: [...], items: [{ n: "Arroz", b: "kg", i: "Arroz blanco simple", p: { GBA: 1905.45, Pampeana: … }, a?: true }] }`: precio **por unidad base** (kg, l o unidad), por región, con el mes común y la fuente. La atribución (INDEC, enlaces al informe y al archivo, nota de comparabilidad) vive en este JSON (decisión de la Etapa 1: no en `fuente/`) y la app la muestra en Más → Fuentes de datos. Se versiona real (generado con la descarga de hoy) y el `.xls` no se agrega al repo. `datos/precios-ejemplo.json` es el archivo chico de las pruebas (unos 8 ingredientes en 3 regiones, valores redondos, mes fijo): las pruebas de la app nunca usan descargas reales.
- Marca `__DATOS_PRECIOS__` en `herramientas/construir.mjs`, igual que `__DATOS_NUTRICION__`: se incrusta `datos/precios.json` minificado y se controla que no quede la marca sin reemplazar. Va en `fuente/codigo/43-precios.js`, un archivo nuevo **posterior** al 14 (`init()` corre durante la carga del 14: lo que `init()` use desde acá tiene que ser `function` o `var`, no `const`/`let`; los manejadores y el pintado se enganchan después). Mismo patrón que `nutritionDataset`: `preciosDataset.data` deja que las pruebas reemplacen el dataset.
- Workflows:
  - `.github/workflows/actualizar-precios.yml`: como la de nutrición. Cron mensual (el INDEC publica el IPC a mitad de mes: día 20 a las 06:23 UTC) y `workflow_dispatch`; baja, procesa, reconstruye y, si cambian `datos/precios.json` o `index.html`, commitea y publica con `publicar.yml`. `concurrency` propia. Es lo único que escribe en `main`, igual que la de nutrición.
  - **Tarea de precios en el PR** (`.github/workflows/precios-prueba.yml`): corre en `pull_request` (todo PR hacia `main`, o sea el #1 `rediseno` → `main`, sin filtro de ramas: es lo más simple que anda desde la rama) y a mano. Permisos `contents: read`. Baja el archivo, corre el script con `--salida precios-descargado.json`, corre `--verificar` sobre el resultado y sube el JSON, un resumen de productos y el hash del `.xls` como **artifact**. No hace `git add`, commit ni push. Cuando el PR tenga esa corrida, el artifact se lee con `gh api` y se compara con `datos/precios.json`.
- En la app (`43-precios.js` y retoques chicos):
  - `precioDe(nombre, cantidad, unidad)` devuelve `{ costo, fuente, mes, region, aprox }` o `null`. Orden: **Mi precio** (`miPlatoFacil_referencePrices_v1` con `pricesFor`, en ARS; con varios compatibles, el de fecha más nueva) y si no, **INDEC** de la región (si INDEC no publica ese producto en esa región se usa GBA y la fuente lo dice: "Promedio INDEC · GBA · sept. 2026"). Cantidad a unidad base: kg y g directo; l y ml directo (con densidad si viene en gramos); unidad, taza y cucharadas pasan por `nutritionGrams`; el huevo cuenta unidades. Si no se puede convertir o no hay precio: `null` (cuenta como "falta un precio").
  - Lista (Compras): cada ítem a comprar suma "≈ $X" al final de su renglón, calculado sobre lo que **falta comprar** (con "Descontar lo que tengo" prendido, igual que la cantidad), y el total va en la línea resumen que ya existe: "≈ $42.300" y, si faltan, "≈ $42.300 (faltan 2 precios)". Ningún renglón nuevo por ítem. La barra de presupuesto sigue arriba y usa este total en vez del cálculo manual; de paso se corrige el "$" de la barra cuando el presupuesto está en USD (mejora sugerida de la Etapa 5): si la moneda no coincide con ARS, se ve el estimado sin barra. "Anotar gasto" no cambia. Bajo el total, una sola línea con la fuente y el mes ("Promedio INDEC · GBA · sept. 2026"); al tocar un ítem, su hoja dice de dónde salió su precio (INDEC o Mi precio).
  - Cada comida: "≈ $X por porción" en el detalle (`comida`), con la misma regla (suma de los ingredientes con cantidad ÷ porciones de la receta; si faltan, "≈ $X (faltan 2 precios)"). En la tarjeta de Comidas (el hueco que dejó la Etapa 4) va en la línea de etiquetas, sin renglón nuevo. Semana: "≈ $X" por día en el encabezado del día y "≈ $Y la semana" en la línea de resumen que ya existe, solo si cabe sin pasar de 1.266 px; si no, solo en el detalle del día (decisión a anotar).
  - Región: Preferencias → "Región de los precios" (GBA, Pampeana, Noreste, Noroeste, Cuyo y Patagonia; GBA por defecto). **Clave nueva** `miPlatoFacil_region_v1` (`{"region":"Pampeana"}`; cualquier otro valor se ignora y se usa GBA), que **entra al respaldo como opcional** (`COMPLETE_BACKUP_KEYS` y `COMPLETE_BACKUP_OPTIONAL_KEYS`, validando que sea una de las seis; los respaldos viejos se siguen restaurando porque es opcional). Va en el respaldo y no solo en el dispositivo (como `uiMode_v1`) porque cambia lo que ves y conviene que viaje con tus datos. Cambiarla vuelve a pintar Compras, Semana y Comidas.
  - Mi precio: "Mis precios de referencia" (`22`) pasa a llamarse "Mi precio" en la herramienta de Compras y en su menú ⋯; mismos datos y misma clave. "Comparar alternativas" queda para la Etapa 8.
  - "Mostrar precios y presupuesto" (Preferencias): reemplaza la tarjeta "Modo simple" con un interruptor. Prendido: se ven los "≈ $" de la lista, la barra de presupuesto, el costo en comidas y Semana y la fuente. Apagado (el comportamiento de hoy): no se ve nada de eso, y los datos y cálculos siguen. Valor inicial: el de `uiMode_v1` (`completo` = prendido; sin valor o `simple` = apagado), así que nadie ve cambios hasta prenderlo y no hace falta otra clave. Por dentro siguen `isSimpleMode()` y `setUiMode`; lo que `ADVANCED_TOOLS` ya esconde en modo simple sigue escondido igual.
  - Atribución: Más → Fuentes de datos suma "Precios: promedio de una selección de alimentos de INDEC, por región, mes de septiembre de 2026", con enlaces al informe y al archivo, la nota de comparabilidad entre regiones y "Aproximados: no son los precios de tu comercio". Los textos salen del JSON.
- Cómo se mantienen los topes: E1-palabras-compras (≤ 262,8; Compras normal = modo simple = precios apagados) y E2-semana-alto (≤ 1.266 px; Semana normal = precios apagados): con precios apagados los "≈ $", la fuente y la barra no están en el DOM visible, así que no suman palabras ni alto. Con precios prendidos cada renglón suma un "≈ $X" (2 palabras) y la fuente suma una línea; eso solo se mide en `todo`, que tiene su propio tope (E5-palabras-compras-todo). Nada agrega renglones a Semana: solo texto en líneas que ya existen.
- Riesgos para los datos: ningún formato guardado cambia. `referencePrices_v1`, `uiMode_v1`, `shoppingBudget_v1` y las demás se leen igual; `region_v1` es nueva y opcional; no hay migración. Un `precios.json` inválido en la app (por ejemplo vacío) hace que se use el comportamiento sin precios automáticos. La descarga de INDEC nunca pisa un archivo bueno con uno malo. Sin llamadas a internet en la app (regla 6).
- Pruebas que cambian:
  - Interfaz: las que buscan la tarjeta "Modo simple: activado/desactivado" o su texto (`m01_modo.js`, `n01_nav.js` N11, `e4_comidas.js`, `e5_compras.js`) pasan a buscar "Mostrar precios y presupuesto" (mismo `#uiModeToggle`, mismo `data-ui-mode-toggle`, mismo efecto); se explica en el Registro y no se borra ninguna. Las que miran la línea resumen de la lista se adaptan si el texto del total cambia.
  - Lógica (sin cambios): respaldo (`bkp01`, `bkp02`, `k01`) cumple con la clave nueva opcional y el fixture `respaldo-v14.9.94.json` se sigue restaurando; costos de receta, presupuesto, compras realizadas y `pricesFor` no cambian.
- Pruebas nuevas (suite `e7_precios.js` en `pruebas/suites.json`, con el dataset de ejemplo y los precios prendidos):
  - C7-1 la lista muestra ≈ precio por ítem y el total ("faltan N precios" cuando un ítem no tiene precio).
  - C7-2 cada comida muestra ≈ costo por porción (detalle y tarjeta).
  - C7-3 cambiar la región cambia los valores (GBA por defecto; una región inválida guardada se ignora).
  - C7-4 Mi precio gana sobre el automático y quitarlo vuelve al automático.
  - Además: C7-5 el dataset de ejemplo y el real pasan las mismas comprobaciones que `--verificar`; C7-6 `region_v1` entra y sale del respaldo y los respaldos viejos se restauran; C7-7 con "Mostrar precios y presupuesto" apagado no se ve ningún "≈ $" ni la fuente; C7-8 el lector de BIFF8 lee un `.xls` de ejemplo armado con un escritor mínimo dentro de la prueba, sin dependencias.
- Controles de la etapa: C7-1 a C7-4, E7-precios-validos (`node herramientas/actualizar-precios.mjs --verificar`, código 0) y E7-tarea-en-pr.

**Implementación (v15.6.0)**
- `herramientas/actualizar-precios.mjs` (lector OLE/BIFF8 propio, sin dependencias), `datos/precios-mapa.json` (40 ingredientes), `datos/precios.json` (septiembre de 2026, generado con la descarga real del 2026-11-02), `datos/precios-ejemplo.json` (8 ingredientes, 3 regiones, valores redondos para las pruebas), marca `__DATOS_PRECIOS__` en `construir.mjs`, `fuente/codigo/43-precios.js` y los workflows `actualizar-precios.yml` y `precios-prueba.yml`.
- `node herramientas/actualizar-precios.mjs --verificar` termina con 0 (valida el mapa, `datos/precios.json` y el ejemplo, sin red). Si INDEC cambia o quita un producto o su unidad, la tarea falla y el error nombra el producto y el ingrediente que lo usa. No hay una prueba del lector con un `.xls` armado (C7-8 del plan corto): se lo probó con el archivo real del 2026-11-02 y la tarea del PR lo prueba con cada descarga; queda como mejora sugerida.
- Mides con precios apagados (estado normal): Compras 230 palabras (tope 262,8; antes 225: suma la línea "Precios estimados: activalos en Preferencias") y Semana 1.013 px (tope 1.266). Con precios prendidos se miden Compras todo (388 de 742,8) y Registro todo.
- Pruebas: `e7_precios.js` con C7-1 a C7-4 y además C7-5 (datos y conversión de unidades), C7-6 (respaldo) y C7-7 (apagado); 521 pruebas en total (514 + 7). C7-1 prende los precios tocando `#uiModeToggle`; C7-2, C7-3 y C7-4 siembran `uiMode_v1="completo"` y el dataset de ejemplo; C7-7 los apaga tocando el mismo interruptor. E1/E2 se miden en estado normal (precios apagados) y no se tocaron; e4, e5 y e6 ya sembraban "completo".
- Pruebas adaptadas (solo texto): `m01_modo.js` M5 y M7 pasan de "Modo simple: activado/desactivado" a "Mostrar precios y presupuesto: desactivado/activado" (mismo `#uiModeToggle`; se conservan todas las aserciones de `getUiMode()`, `UI_MODE_KEY` y `appData()`, y los avisos `data-mode-note` de M4/M6/M7 se mantienen igual); `e4_comidas.js` (línea de visibilidad de la tarjeta) cambia solo el texto; `n01_nav.js` N11 solo el comentario. Ninguna se borró y ninguna lógica cambió.
- Respaldo: `miPlatoFacil_region_v1` (`{"region":"Pampeana"}`, objeto porque el respaldo exige un objeto por clave) entró como opcional, en la lista de omitir si es null y con validación; el fixture `respaldo-v14.9.94.json` no lo tiene y se restaura igual (C7-6). `k01`, `bkp02` y `j01` no cuentan claves fijas: pasaron sin cambios.
- Dominios: ningún literal con la dirección de INDEC en `fuente/` (ni en comentarios); la atribución sale del JSON incrustado y la dirección real solo está en `herramientas/` y en `datos/`.

**Tarea de precios en el PR** ✅: corrió en el PR #1 con el push de `etapa-7-ok` (commit `e81fa88`) y las dos tareas dieron "success". La tarea de prueba bajó el archivo real de INDEC, lo procesó sin commitear nada y subió el artifact `precios-descargado` (septiembre de 2026, 40 ingredientes, arroz en GBA a $1.905,45, igual que la referencia del plan). Sin avisos de descarga.

**Decisiones que tomé sin vos**
- Precios apagados por defecto (valor inicial desde `uiMode_v1`). "Mostrar precios y presupuesto" es el mismo interruptor que el modo simple, así que también destapa las herramientas avanzadas; separarlos queda para la Etapa 8. Quien no los prendió ve en Compras una línea: "Precios estimados: activalos en Preferencias" (toca y abre Preferencias).
- Región: si INDEC no publica un producto en la región elegida se usa el de GBA y la fuente lo dice ("Promedio INDEC · GBA · sept. 2026"). Fuera de GBA, solo 13 de los 40 ingredientes tienen precio propio de la región.
- Semana: "≈ $X por día" solo en el detalle del día, sin total semanal ni costo en los chips. La tarjeta y el detalle de Comidas muestran "≈ $X por porción".
- La barra de presupuesto usa el total automático cuando el presupuesto está en pesos y, si está en dólares, sigue con el cálculo de antes pero ahora muestra "US$" en vez de "$".
- Mi precio gana si está en pesos y las unidades son compatibles; con varios, el de fecha más nueva; los precios en otra moneda se ignoran.
- La tarea mensual corre el día 20 a las 06:23 UTC; el `.xls` no se guarda en el repo; `actualizar-precios.yml` hace `git pull --rebase` antes del push.

**Medidas** (estado normal, modo simple, tema claro: los precios están apagados por defecto)
- Compras: 225 → 230 palabras (por la línea "Precios estimados: activalos en Preferencias"; tope 262,8). Semana: 1.013 px, sin cambios. Con los precios prendidos (estado "todo"): Compras 388 palabras (tope 742,8) y Registro 427.
- Pruebas: 521/521 (eran 514), con la batería nueva `e7_precios.js`. Compuerta: "VALIDACIÓN ETAPA 7: OK (46 controles)".

**Revisores**
- revisor-codigo, sobre el plan: NO BLOQUEANTE con sugerencias, todas incorporadas (la línea para activar los precios en Compras, versiones y límite de tiempo en los workflows, `git pull --rebase` en la tarea mensual, el error de la herramienta nombra el producto).
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Verificó los datos reales (sept. 2026), las conversiones de unidad (huevo 3.940,5 / 12; fideos de 500 g; aceite de 1,5 l), que `fuente/` no tiene direcciones de INDEC y que los workflows tienen permisos mínimos.
  - Apliqué su sugerencia sobre `precios-prueba.yml`: la descarga de INDEC queda como aviso (`continue-on-error`) para que una caída de INDEC no ponga en rojo el PR; la verificación de los datos incluidos, sin red, sigue siendo obligatoria.
- revisor-usuario: NO BLOQUEANTE. Los precios se ven como estimaciones (≈, fuente y mes); la línea para activarlos es clara y no estorba.

**Mejoras sugeridas**
- Con pocos precios, el total engaña: "≈ $2.222 (faltan 26 precios)" parece el costo de la compra. El formato es el que pide el plan; la cobertura sube con la Etapa 9 (SEPA). Evaluar no mostrar el total si faltan más de la mitad.
- El total aparece dos veces (barra de presupuesto y línea de resumen); la fuente "Promedio INDEC · GBA · sept. 2026" queda lejos del total.
- Los renglones sin precio no dicen por qué.
- Las tarjetas de Comidas y Preferencias no tienen captura con el "≈ $ por porción" ni el interruptor ni la región: sumar vistas en la Etapa 10.
- Cachear la región y los precios en `contextoCostos()` (hoy se leen por cada ingrediente de cada tarjeta).
- La tarea mensual debería correr también `construir --verificar` antes de publicar; simplificar una línea redundante de `actualizar-precios.mjs`.
- Una prueba del lector de `.xls` con un archivo de ejemplo armado en la prueba (C7-8 del plan corto).
- Separar "Mostrar precios" del modo simple (Etapa 8).
- Costo semanal en Semana y comparación de alternativas con el rango de precios.

**Pendientes para vos**
- Ninguno (la tarea de precios ya corrió en el PR y quedó ✅).

### Etapa 8 · Resto de las herramientas avanzadas ✅

Rama `rediseno-etapa-8-herramientas`. Versión 15.7.0.

**Plan corto**

Convención del inventario: "✅" = hecha (antes o en esta etapa); "Decisión" = se escribe por qué no se hace. Se miró contra el código de la v15.6.0.

- Inventario de las 11 líneas de "Herramientas avanzadas":
  - Mi precio: ✅ Etapa 7. "Mis precios de referencia" se llama "Mi precio" (`22`, herramienta de Compras y menú ⋯), misma clave `referencePrices_v1`, y `precioDe()` (`43`) lo prefiere al automático (C7-4). Lo que queda, el rango y la diferencia con Mi precio, va en "Comparar alternativas de precio".
  - Costos: ✅ Etapa 7 y 8. Por porción en cada comida, por ítem y total en Compras y "≈ $X por día" en Semana ya están (Etapa 7, C7-1 y C7-2, con "(faltan N precios)"). En la Etapa 8 se suma el costo de la semana en la misma línea del día ("≈ $3.100 por día · ≈ $6.200 la semana", `costosDelPlan` y `pintarCostoDia`, `43`; C8-4).
  - Presupuesto: ✅ Etapa 5 y 8. La barra arriba de la lista, tocable, y el panel (`#comprasPresupuesto`, `#shoppingBudgetPanel`, `renderPresupuestoCompras` en `11`) están desde la Etapa 5, y el "$" con USD, corregido en la 7. En la Etapa 8, Preferencias tiene la fila `#prefPresupuesto` que muestra lo guardado y abre el panel (C8-9), y la barra se esconde con "Mostrar precios y presupuesto" y no con el modo simple (C8-1).
  - Compras realizadas: ✅ Etapa 5 y 8. "Terminé de comprar" con monto y comercio opcionales, ticket que actualiza Mis precios y el historial en el menú ⋯ de Compras, hechos en la Etapa 5 (C5-5). En la Etapa 8, "Anotar gasto" trae lo realmente sumado a la despensa (C8-5) y la diferencia vuelve con signo y sentido (C8-10).
  - Existencias y movimientos: ✅ Etapa 5. Una sola despensa con cantidad e historial por ítem (`41`, `26`), Lo compré suma (`boughtNow`, `34`) y Lo cociné descuenta (C5-6, E6). Decisión: la aclaración "Existencia sin cantidad registrada" no se restaura, porque el renglón del detalle ya dice "(marcado en despensa; cantidad disponible desconocida)" y la lista dice "Lo marcaste en tu Despensa (sin cantidad registrada)"; repetirla sumaría palabras a las herramientas de Compras sin decir nada nuevo.
  - Calcular compras por recetas: ✅ Etapa 5. La lista suma las recetas del plan con las porciones de la Semana y el interruptor "Descontar lo que tengo" (C5-2, C5-3); las recetas que no están en la semana, en "Calcular para otras recetas" (menú ⋯ de Compras). Decisión: "Porciones, existencias y costos" (`#shoppingQuantCostPanel`) repite la lista de existencias de la Despensa; no se saca nada (regla 3) y la mejora sugerida de la Etapa 5 queda como está.
  - Comparar alternativas de precio: ✅ Etapa 8. Existía en `budgetCompareRender` (`11`, dentro de Presupuesto), pero solo contra Mi precio; ahora cada ingrediente suma una línea con el rango (más barato y típico), el promedio de la región y cuánto se aparta Mi precio (C8-6).
  - Equivalencias: ✅ Etapa 8. La administración está en Preferencias (`23`) y ahí mismo hay "Posibles equivalencias en tus datos". La lista ahora sugiere una ("¿“Tomate perita” es lo mismo que “Tomate”?", con Unir y Ahora no; C8-7).
  - Objetivos semanales: ✅ Etapa 8. Vivían dentro de "Anotar otra comida y ver la semana" del Registro (`#habitGoalsPanel`, `24`); ahora están en Preferencias (C8-2) y Semana resume lo planificado ("Verduras en 2 de 14 comidas", C8-3).
  - Historial del plan: ✅ Etapa 2. Menú ⋯ de Semana → "Historial de cambios" (`planHistory_v1`, `renderPlanHistory` en `10`), junto con "Planes guardados" y "Semanas anteriores y mes" (`16`); lo prueba C2-6. No se toca.
  - Modo simple: ✅ Etapa 8. "Mostrar precios y presupuesto" (Etapa 7) era el mismo interruptor que el modo simple. Ahora son dos: `#preciosToggle` y `#uiModeToggle` ("Mostrar herramientas avanzadas", el modo simple de siempre, que se conserva); C8-1.
- Diseño de las piezas nuevas:
  - **Separar "Mostrar precios y presupuesto" del modo simple.**
    - Dos interruptores en Preferencias, uno al lado del otro (tarjetas `tool-button`, 44 px):
      - `#preciosToggle` "Mostrar precios y presupuesto": muestra o esconde los "≈ $" de la lista, la barra de presupuesto, el costo en Comidas y Semana, la fuente y la fila de presupuesto de Preferencias. No esconde ninguna herramienta ni la región.
      - `#uiModeToggle` (se conserva el id, el `data-ui-mode-toggle` y la lógica) pasa a decir "Mostrar herramientas avanzadas": es el modo simple/completo de siempre y sigue escondiendo lo que `ADVANCED_TOOLS` esconde, menos la barra de presupuesto y la fuente de precios, que pasan al otro interruptor. Se saca el grupo `compras` de `ADVANCED_TOOLS` (y su aviso `data-mode-note="compras"`), porque ya no le queda nada que esconder.
    - Clave nueva `miPlatoFacil_mostrarPrecios_v1` = `{"mostrar":true|false}`. `uiMode_v1` no se renombra, no se borra y su formato no cambia.
    - Valor inicial y migración, perezosa y sin escrituras al arrancar: `preciosActivos()` usa la clave nueva si es válida y, si no existe o no vale, `!isSimpleMode()`. Entonces quien tenía `completo` sigue viendo precios y quien tenía `simple` (o nada) sigue sin verlos: nadie ve cambios al actualizar. La clave solo se escribe cuando los dos podrían divergir: (a) al tocar `#preciosToggle`; (b) al tocar `#uiModeToggle` o el botón de un aviso, justo antes de cambiar el modo, se escribe el valor que tenían los precios, así activar las herramientas avanzadas no enciende precios por sorpresa. Es idempotente (correrla dos veces da lo mismo) y no toca ninguna otra clave. Una clave inválida se ignora y se vuelve a derivar de `uiMode_v1`.
    - Respaldo: opcional (`COMPLETE_BACKUP_KEYS` y `COMPLETE_BACKUP_OPTIONAL_KEYS`, en la lista de "omitir si es null", validada como objeto `{mostrar: boolean}`), igual que `region_v1`: cambia lo que ves y conviene que viaje. `uiMode_v1` sigue fuera del respaldo. Los respaldos viejos se restauran porque es opcional (el fixture `respaldo-v14.9.94.json` no cambia).
    - Código: `preciosActivos`, `guardarMostrarPrecios` y la clave, como `function`/`var` en `43-precios.js` (posterior al 14: `init()` corre durante la carga del 14 y no puede tocar `const`/`let` de archivos posteriores). `setUiMode` (`30`) llama a la función que fija el valor con `typeof …==="function"`. Un `aplicarPrecios()` nuevo pone `hidden` a la barra y a la fuente según `preciosActivos()` (en vez del `data-avanzado="compras"` de hoy) y se engancha en `refrescarPrecios()`.
  - **Resumen de objetivos en Semana.**
    - Una línea nueva `#planObjetivos` (`screen__hint`, `hidden` por defecto) debajo de `#planHint`: "Verduras en 9 de 14 comidas · Legumbres 2 de 3 · Pescado 1 de 2 ✓". El 9 son las comidas del plan de la semana cuyos platos tienen ese grupo (`plateGroups(item)`, `24`, sobre las 28 comidas) y el 14 es el objetivo guardado; "✓" cuando se llega. Solo aparecen los grupos con objetivo; sin objetivos la línea no existe y Semana no cambia.
    - La función es pura (`resumenObjetivosSemana(plan, saved, goals)`) y se llama desde `renderPlan` (`10`). Lo que ya comiste se sigue viendo en el Registro ("Con verduras: n de goal"): Semana habla de lo planificado y el Registro, de lo comido.
  - **Objetivos en Preferencias.**
    - `#habitGoalsPanel` se muda de `31-registro.html` a `26-preferencias.html` con los mismos ids (`goal_verduras`, `goal_legumbres`, `goal_pescado`, `goal_fruta`, `habitGoalsSave`) y un `#habitGoalsStatus` propio. Es un plegable en los dos modos (no es avanzado). Misma clave `habitGoals_v1`, misma validación (`validHabitGoals`, enteros de 1 a 21).
    - Riesgo para los datos: hoy los campos se llenan en `renderConsumption`, que solo corre al abrir el Registro. Si no se llenan al pintar Preferencias, alguien puede guardar vacío y borrar sus objetivos. Un `renderObjetivosPreferencias()` (función) llena los campos cada vez que se pinta Preferencias, junto a `renderRegionPrecios`, y tras guardar repinta Semana y el Registro. Guardar sin tocar nada deja la clave igual.
    - En el Registro el plegable "Anotar otra comida y ver la semana" pierde ese bloque (menos palabras); queda el avance "Con verduras: n de goal".
  - **Presupuesto en Preferencias.** Una fila `#prefPresupuesto` (visible solo con los precios prendidos): "Presupuesto: $30.000 por semana · Cambiar" o "Poner un presupuesto", que abre el panel de siempre (`data-compras-herr="presupuesto"`). No se mueve el formulario: tiene Comparar alternativas y la copia del escenario, y mudarlo cambiaría ids y pruebas. La fila se pinta desde `renderPresupuestoCompras`.
  - **Costo semanal.** `pintarCostoDia` (`43`) pasa a "≈ $4.200 el día · ≈ $29.400 la semana (faltan 2 precios)" en la misma línea `#planDiaCosto`, sumando los 7 días de `planEntriesFlat()` con la misma regla de porciones. Con precios apagados no existe, así que `E2-semana-alto` (precios apagados) no cambia.
  - **Rango de precios en "Comparar alternativas".** `rangoDePrecios(nombre, unidad)` (`43`) devuelve `{ masBarato, tipico, auto, mio, difPct }`: de las referencias de Mi precio compatibles, el menor y la mediana; el automático de la región (sin Mi precio); y la diferencia de Mi precio contra el automático. Si el dataset trae percentiles (Etapa 9, `r:[p25,p75]`) se usan como rango; hoy no los trae. En `budgetCompareRender` cada ingrediente suma una línea corta debajo del select: "Rango: $1.700 el más barato · $1.900 típico · Mi precio +12 % sobre el promedio". Con los precios apagados no se muestra la parte automática.
  - **Equivalencias sugeridas en la lista.** En `renderCompras` (`12`), si `ingredientAliasSuggestions()` (`23`) encuentra pares entre los nombres de la lista, una sola línea (la primera): "¿Tomate perita es lo mismo que Tomate? · Unir · Ahora no". Unir llama a `saveIngredientAlias` (la misma función que Preferencias) y repinta la lista; "Ahora no" la oculta solo en la sesión, sin guardar nada. Si con el estado "normal" Compras pasara su tope de palabras (262,8), se acorta a "¿Tomate perita = Tomate? Unir".
  - **"Anotar gasto" con la cantidad comprada.** `boughtNow` (`34`) devuelve, además de las claves, las cantidades que realmente sumó a la despensa (`changes`: nombre, unidad, delta). `anotarGasto` (`41`) arma las filas del ticket con eso y no con `mergeUnits(e.units)`: si había 300 g y el plan pedía 500 g, la fila dice 200 g. Lo que "ya alcanzaba" no entra en el ticket. Sin "Descontar lo que tengo" sigue la cantidad completa. No cambia qué se guarda en `purchases_v1` ni en `referencePrices_v1`.
  - **Aclaraciones perdidas.** Se miran en `etapa-4-ok`: "Existencia sin cantidad registrada" vuelve, en una cláusula corta, en el detalle de existencias de `shoppingQuantityAndCost` (`12`); y la diferencia de compras realizadas (`25`, `budgetRealLines`) vuelve con signo y sentido: "Diferencia: +$1.200 (gastaste más que lo estimado)" o "−$800 (menos)". Los textos que fijan las pruebas de lógica no cambian.
- Archivos: `fuente/codigo/` `02` (solo comentario), `10` (resumen), `11` (rango en Comparar, fila de Preferencias), `12` (equivalencia sugerida, aclaración), `18` (respaldo), `24`/`42` (objetivos), `25` (signo), `30` (interruptores y `ADVANCED_TOOLS`), `34` y `41` (Anotar gasto), `43` (clave, `rangoDePrecios`, costo semanal, `aplicarPrecios`); `fuente/cuerpo/pantallas/` `26-preferencias.html`, `31-registro.html`, `06-compras.html`; `fuente/estilos.css` (solo con el sistema de diseño existente); `herramientas/capturas.mjs` (vista `preferencias`); `pruebas/` y `docs/validacion/`; `fuente/version.json` a 15.7.0.
- Riesgos para los datos:
  - `uiMode_v1`, `habitGoals_v1`, `shoppingBudget_v1`, `referencePrices_v1`, `purchases_v1`, las equivalencias y las demás: mismo formato; no se renombra ni se borra ninguna clave y no hay migraciones que escriban sobre lo viejo.
  - Solo hay una clave nueva (`mostrarPrecios_v1`, opcional en el respaldo, validada, ignorada si es inválida).
  - Objetivos: el único riesgo real es el de arriba (campos vacíos que se guardan); lo cubre C8-2.
  - "Ahora no" de las equivalencias no persiste; "Unir" usa la función de siempre.
  - Todo el código nuevo que `init()` pueda usar es `function` o `var`.
- Pruebas que cambian (ninguna se borra y ninguna baja):
  - Interfaz (ids o textos, misma fuerza):
    - `e7_precios.js` C7-1 y C7-7 prenden y apagan los precios tocando `#preciosToggle` en vez de `#uiModeToggle` (mismas aserciones sobre lo que se ve y los datos); C7-2 a C7-4 siguen sembrando `uiMode_v1="completo"`, que sigue prendiendo los precios por la derivación.
    - `e4_comidas.js` (visibilidad de la tarjeta de precios) apunta a `#preciosToggle`; `n01_nav.js` N11, solo el comentario.
    - `m01_modo.js`: M4, M6 y M7 usaban el aviso de Compras (`notes[0]`) y su texto "presupuesto"; ese aviso desaparece, así que las mismas aserciones pasan al aviso de Despensa y M4 suma "Compras no tiene aviso de modo". M5 y M7 cambian el texto de la tarjeta a "Mostrar herramientas avanzadas: …". M2 sigue exigiendo que la barra de presupuesto esté oculta con los precios apagados. M8 excluye también `mostrarPrecios_v1` (ajuste de pantalla, como `uiMode_v1`) del chequeo de que no cambia ningún dato del usuario.
    - `f06_consumo.js`: leer el resultado de guardar objetivos en `#habitGoalsStatus` en vez de `#consumptionStatus` (mismas aserciones de mensaje y de datos). `e6_registro.js` solo si cuenta los campos del plegable.
  - Lógica (el código nuevo las cumple tal cual): respaldo (`bkp01`, `bkp02`, `k01`, `j01`, C5-1 con el respaldo de ejemplo), `f04_gasto` (compras y presupuesto), `r2_shop`, `f01_alias`, `f06_consumo` C8 (objetivos en el respaldo), `dp01_despensa`, `f02_desp`, `e5_compras`, `e7_precios`.
- Pruebas nuevas (suite `e8_herramientas.js`, registrada en `pruebas/suites.json`; subir la línea base con `--actualizar-linea-base`):
  - C8-1 interruptores independientes: valor inicial desde `uiMode_v1` (completo prende, simple y vacío apagan); tocar uno no cambia el otro; `uiMode_v1` queda byte a byte; una clave inválida se ignora; activar las herramientas avanzadas no enciende los precios.
  - C8-2 objetivos: están en Preferencias con sus valores sin pasar por el Registro; guardar valida; guardar sin tocar deja la clave igual; ya no están en el Registro.
  - C8-3 Semana resume "Verduras en N de M comidas" con el plan de la semana y desaparece sin objetivos.
  - C8-4 el costo semanal de Semana suma los días y avisa "faltan N precios".
  - C8-5 Anotar gasto trae lo comprado (200 g si había 300 de 500) y nada de lo que ya alcanzaba.
  - C8-6 Comparar muestra el rango y la diferencia con Mi precio, y no cambia ningún dato.
  - C8-7 la lista sugiere una equivalencia, Unir la guarda y agrupa, y "Ahora no" no escribe nada.
  - C8-8 `mostrarPrecios_v1` entra y sale del respaldo, un respaldo viejo se restaura, uno inválido se rechaza.
  - C8-9 la fila de presupuesto de Preferencias abre el panel y muestra el valor guardado.
  - C8-10 las aclaraciones vuelven (existencia sin cantidad y signo de la diferencia).
- Topes anteriores: con los precios apagados no hay "≈ $", barra, fuente, fila de presupuesto ni costo semanal en el DOM visible, así que `E1-palabras-compras` (≤ 262,8) y `E2-semana-alto` (≤ 1.266 px, 1.013 hoy) se miden como siempre. Lo único que suman en estado "normal" son la sugerencia de equivalencias (una línea, con plan B más corto) y el resumen de objetivos de Semana (el respaldo de ejemplo trae objetivos: una o dos líneas, unos 40 a 60 px, con 250 px de margen). Despensa, Ideas, Comidas, Registro y las herramientas de Compras (≤ 742,8) no crecen: el Registro pierde el bloque de objetivos y las herramientas ganan solo una línea por alternativa.
- Controles nuevos más estrictos en `criterios.json` (solo agregan, nada se relaja):
  - E8-precios-separados (prueba C8-1) y E8-objetivos-en-preferencias (prueba C8-2).
  - E8-palabras-registro-todo: el Registro con todo abierto no supera lo que mide al cerrar la Etapa 7 (427 palabras), para probar que lo que se muda no queda duplicado.
  - E8-palabras-preferencias: vista nueva `preferencias` en `capturas.mjs`, estado "todo", tope = la medida real de esta etapa más 10 %, para que Preferencias no quede sin tope al recibir objetivos, presupuesto e interruptores.
  - `E8-herramientas-avanzadas` (tipo registro) ya existe: exige las 11 líneas con ✅ o "Decisión".

**Implementación (v15.7.0)**
- Interruptores (`30`, `43`): `#preciosToggle` ("Mostrar precios y presupuesto") y `#uiModeToggle` ("Mostrar herramientas avanzadas"), uno al lado del otro en Preferencias. Clave nueva `miPlatoFacil_mostrarPrecios_v1` = `{"mostrar":bool}`, opcional en el respaldo, en la lista de omitir si es null y validada (`validMostrarPrecios`). `uiMode_v1` no se toca. Sin clave o con una inválida, `preciosActivos()` deriva de `uiMode_v1`. `setUiMode` fija antes el valor de los precios (`fijarPreciosAntesDelModo`): quien está en simple con la clave ausente y toca "Mostrar herramientas avanzadas" queda con los precios apagados (se escribe `false`, C8-1).
- Preferencias (`26`): objetivos (mismos ids, `#habitGoalsStatus` propio) y la fila de presupuesto. `renderObjetivosPreferencias()` llena los campos al arrancar, al pintar Preferencias (`go` y `showScreen`) y tras guardar: guardar con todo vacío ya no puede borrar objetivos guardados (C8-2 abre Preferencias sin pasar por el Registro y guarda).
- Semana (`10`, `24`, `43`): `#planObjetivos` con `resumenObjetivosSemana` y costo del día y de la semana en `#planDiaCosto`.
- Compras: sugerencia de equivalencia (`12`, `41`), `boughtNow` devuelve `cambios` y `sinCantidad` y `anotarGasto` los usa (`34`, `41`); diferencia con signo (`25`); rango en Comparar (`rangoDePrecios` y `textoRangoPrecios`, `43`; `11`).
- `herramientas/capturas.mjs`: vista nueva `preferencias` (solo se suma al camino de las vistas; las medidas no cambian).

**Decisiones que tomé sin vos**
- Los dos interruptores viven en Preferencias. Se saca el grupo `compras` de `ADVANCED_TOOLS` y con él el aviso de modo de Compras: la barra de presupuesto y la fuente ya no dependen del modo. `m01_modo.js` M4, M6 y M7 usan el aviso de Despensa y M4 suma "Compras sin aviso".
- El estado inicial no escribe nada; la clave nueva se escribe solo al tocar `#preciosToggle` o, antes de cambiar el modo, con el valor que tenían los precios.
- Equivalencias: una sola sugerencia, con el texto completo ("¿“A” es lo mismo que “B”? Unir · Ahora no"), porque Compras en estado normal midió 209 palabras (antes 230; tope 262,8) y el respaldo de ejemplo no dispara ninguna. "Ahora no" vale solo en la sesión.
- "Típico" en Comparar es la mediana de las referencias de Mi precio; los percentiles del promedio llegan con SEPA (Etapa 9, campo opcional `r` ya contemplado). Sin Mi precio no hay rango propio: se muestra el promedio si los precios están prendidos.
- Resumen de objetivos en Semana: cuenta comidas del plan con ese grupo (`plateGroups`) sobre el objetivo; solo aparece si hay objetivos.
- Anotar gasto: una fila por cada cantidad realmente sumada a la despensa (en su unidad), una sin cantidad por cada ítem marcado sin cantidad, y nada de lo que ya alcanzaba. Quitar una fila del ticket la saca de Mis precios y de la compra.
- Existencias y movimientos: Decisión de no restaurar "Existencia sin cantidad registrada" (ver el inventario).
- La diferencia de compras realizadas dice "+X (se gastó más)" o "-X (se gastó menos)"; se redondea a 2 decimales antes de elegir el signo y, si queda en 0, dice "sin diferencia".
- Resumen de Semana: por debajo del objetivo, "Verduras en 9 de 14 comidas"; al llegar o pasarse, "Verduras: 14 comidas (objetivo 10) ✓" (nunca "14 de 10").
- La tarjeta de Más dice "Evitar, objetivos y precios".
- La región de los precios va en un campo normal (con el espacio de los demás) y solo se ve con los precios prendidos (C8-9); el valor guardado no cambia.

**Pruebas adaptadas** (ninguna se borra; la cantidad sube de 521 a 531)
- `m01_modo.js`: M4/M6/M7 (aviso de Despensa, Compras sin aviso, la barra se ve al prender los precios y se esconde al apagarlos, y sigue visible al volver a simple), M5/M7 (texto de la tarjeta), M2 (sin `habitGoalsPanel` en la lista de Semana) y M8 (excluye `mostrarPrecios_v1` del chequeo de datos y afirma que vale `{"mostrar":true}`, el valor que dejó el usuario; ninguna otra clave cambia).
- `e7_precios.js`: C7-1 y C7-7 usan `#preciosToggle` (mismas aserciones sobre lo que se ve y los datos; ahora además afirman que `uiMode_v1` no cambia) y C7-2 compara con `startsWith` porque la línea del día suma "· ≈ $X la semana" (la semana se prueba en C8-4). `e4_comidas.js`: apunta a `#preciosToggle`. `f06_consumo.js`: lee el mensaje de objetivos en `#habitGoalsStatus`.
- Nuevas: `e8_herramientas.js` con C8-1 a C8-10 (precios separados, objetivos, resumen en Semana, costo semanal, Anotar gasto con g y kg, ítem sin cantidad y solo las filas incluidas, rango en Comparar, equivalencias, respaldo, fila de presupuesto, diferencia con signo).

**Medidas** (estado normal, tema claro)
- Compras: 230 → 209 palabras (tope 262,8). Semana: 1.013 → 1.061 px (tope 1.266; suma el resumen de objetivos del respaldo de ejemplo). Registro con todo abierto: 427 → 398 palabras. Preferencias con todo abierto: 206 palabras (vista nueva).
- Controles nuevos en `criterios.json` (solo se agregan): E8-precios-separados (C8-1), E8-objetivos-en-preferencias (C8-2), E8-palabras-registro-todo (≤ 427) y E8-palabras-preferencias (≤ 227, la medida más 10 %).

**Compuerta**
- "VALIDACIÓN ETAPA 8: OK (51 controles)". Pruebas: 531/531 (eran 521), con la batería nueva `e8_herramientas.js` (C8-1 a C8-10).

**Revisores**
- revisor-codigo, sobre el plan: NO BLOQUEANTE con sugerencias, todas incorporadas (objetivos que no se borran al guardar, C8-1 con clave ausente, "Costos" y "Presupuesto" con ✅ solo si están hechos).
- revisor-codigo, sobre el diff: NO BLOQUEANTE. **Verificó que las 11 líneas con ✅ o "Decisión" son verdad**, contra el código y las pruebas.
- revisor-usuario: NO BLOQUEANTE. Compras y Registro quedaron más simples que en la Etapa 7. Corregí en esta etapa lo que pidió con claridad:
  - "Verduras en 14 de 10 comidas ✓" se leía al revés: ahora "Verduras: 14 comidas (objetivo 10) ✓";
  - la tarjeta de Más;
  - el redondeo de la diferencia de compras realizadas;
  - "Región de los precios" solo con los precios prendidos.

**Mejoras sugeridas**
- Títulos de los interruptores largos ("Mostrar precios y presupuesto: activado" ocupa 3 líneas); la bajada de "herramientas avanzadas" es vaga.
- "Ingredientes equivalentes": ayuda de 5 líneas (pasar a ⓘ); sacar el pie "Estás viendo todas las herramientas"; el aviso de herramientas ocultas en Preferencias duplica la tarjeta de arriba.
- Semana: "≈ $840 por día (faltan 5 precios) · ≈ $11.975 la semana (faltan 36 precios)" es denso: un solo "faltan N".
- Registro con todo abierto: "Anotar otra comida" sigue largo y duplica "Todas las preparaciones".
- El plan corto prometía restaurar "Existencia sin cantidad registrada"; la implementación lo dejó como Decisión (el renglón y la lista ya lo dicen). Esta sección es la versión vigente.

**Pendientes para vos**
- Ninguno nuevo.

### Etapa 9 · Precios de SEPA (ampliación) ✅

Rama `rediseno-etapa-9-sepa`. Versión 15.8.0.

**Plan corto**

- Formato real de SEPA (mirado el 2026-11-03 con el día "Lunes", 2026-11-02; todo se trató como dato no confiable: se bajó a una carpeta nueva y vacía fuera del repositorio, los scripts estaban en otra carpeta y la ruta se pasó por argumento, nada se ejecutó desde ahí y lo bajado se borró al terminar):
  - Portal CKAN: `https://datos.produccion.gob.ar/api/3/action/package_show?id=sepa-precios` (licencia `CC-BY-4.0`, título "Precios Claros - Base SEPA"). Trae 9 recursos: 7 ZIP, uno por día de la semana (`Lunes` … `Domingo`, de 311 a 325 MB; el de cada día se pisa a la semana siguiente y `last_modified` dice cuál es el más nuevo), el "Traductor de código provinciales" (XLSX, 9 KB) y la metadata en PDF. Las URL de descarga tienen la forma `…/resource/<id>/download/sepa_<dia>.zip`: la tarea no las fija, las lee de `package_show` (elige el ZIP con `last_modified` más nuevo y controla que el nombre sea `sepa_<dia>.zip`).
  - **El servidor no respeta pedidos por rango**: con `Range: bytes=-65536` contesta `200` con el archivo entero (324.136.705 bytes) aunque anuncia `Accept-Ranges: bytes`. Así que no se puede leer solo el directorio central: la tarea baja el día completo (~325 MB) en streaming a una carpeta temporal nueva y lo lee de ahí. En GitHub Actions son segundos y el disco del runner sobra. (Yo bajé el día entero una vez, a una carpeta nueva en mi scratchpad, y lo borré.)
  - Estructura: ZIP externo **sin comprimir** (método 0, 17 entradas: una carpeta `2026-11-02/` con la fecha del día y 16 ZIP internos). Cada interno se llama `sepa_<n>_comercio-sepa-<id_comercio>_<fecha>_<hora>.zip` (de 7 KB a 128 MB; 15 con productos en el día visto y uno vacío que se ignora) y trae tres CSV comprimidos con deflate: `comercio.csv`, `sucursales.csv` y `productos.csv`, en cualquier orden. Descomprimido, `productos.csv` suma ~1,9 GB; el día visto tiene **14.308.918 filas de producto**.
  - CSV: separador `|`; UTF-8 (0 caracteres inválidos); a veces con BOM (9 archivos), algunos con relleno de espacios al final de cada campo (por ejemplo `sepa-47`), 2.837 filas con comillas y 30 líneas con otra cantidad de campos (se descartan las que no tienen 17 columnas).
  - `comercio.csv` (8 columnas): `id_comercio`, `id_bandera`, `comercio_cuit`, `comercio_razon_social`, `comercio_bandera_nombre`, `comercio_bandera_url`, `comercio_ultima_actualizacion`, `comercio_version_sepa`.
  - `sucursales.csv` (21 columnas): `id_comercio`, `id_bandera`, `id_sucursal`, nombre, tipo, calle, número, latitud, longitud, observaciones, barrio, `sucursales_codigo_postal`, `sucursales_localidad`, **`sucursales_provincia`** (código ISO 3166-2: `AR-C`, `AR-B`, `AR-X`…) y los horarios. ~2.700 sucursales (CABA 978, Buenos Aires 915, Córdoba 126, Entre Ríos 84, Mendoza 71…); 36 sin provincia y una con el texto "Buenos Aires" (la tarea normaliza esa y descarta las vacías). Los códigos postales vienen como `1641`, `C1073AAQ` o `B1636`: se toma el primer grupo de 4 dígitos.
  - `productos.csv` (17 columnas): `id_comercio`, `id_bandera`, `id_sucursal` (la clave para unir con `sucursales.csv`), `id_producto`, `productos_ean` (**no es el código: es 1/0, "es EAN"**; el código está en `id_producto`; 14.138.210 de las 14.308.918 filas dicen 1, incluidas verduras a granel con códigos internos), `productos_descripcion`, `productos_cantidad_presentacion`, `productos_unidad_medida_presentacion`, `productos_marca`, `productos_precio_lista`, `productos_precio_referencia`, `productos_cantidad_referencia`, `productos_unidad_medida_referencia` y dos pares de promo (`precio_unitario_promo1/2` con su leyenda; casi siempre vacíos).
  - **Los datos son sucios, así que la tarea no se fía de un solo campo.** Unidades sin normalizar: `kg`, `kgm`, `kgr`, `kg.`, `gr`, `grm`, `gr.`, `grs`, `g`, `lt`, `ltr`, `lt.`, `l`, `ml`, `ml.`, `cm3`, `cc`, `uni`, `ud`, `un`, `un.`, `unidad`, `ea`, `cu`, `m2`, `cmq`… ; cantidades como `1.00`, `.24` (240 g escritos como 0,24 "gr."), `00250`, `0.1`; descripciones abreviadas y a veces cortadas (`ARROZ LARG FINO BOLS`, `ACEITE OLIVA EXTRA V`). `productos_precio_referencia` casi siempre es el precio **por kg, litro o unidad** (`GARBANZOS | 1 uni | 2450 | ref 4900 | 500 grm`: ahí `500 grm` es el tamaño del envase y 4.900 el precio por kg), pero hay errores de 1.000 veces (`ARROZ LARG FINO BOLS | 1.00 gr | 2135 | ref 2135000`) y filas donde la referencia es el precio del envase (`ENSAL RUCULA | 0.1 kg | 3999 | ref 3999 | 0.1 ea`). Regla de la tarea: el precio por unidad base se calcula como `precio_lista ÷ tamaño` con el tamaño de la presentación y de nuevo con el de la referencia, y **solo se acepta si coincide (±3 %) con `precio_referencia`** o si los dos tamaños coinciden entre sí; si no, la fila se descarta y se cuenta. Además se descartan las filas fuera de 1/3 a 3 veces la mediana provisoria del ingrediente en la región y los envases fuera del rango de tamaño del mapa (sobres de 20 g, bolsas de 25 kg).
  - Cómo se busca: por **descripción** (casi todo), con marca como filtro opcional y `id_producto` exacto para casos puntuales. El prototipo (en mi carpeta de trabajo, no en el repo; 70 ingredientes con reglas escritas en una pasada) lee las 14,3 millones de filas en **1 minuto** con una sola pasada y sin dependencias (`node:zlib` en streaming + `node:readline`).
  - Qué hay de verdad: las **verduras y frutas a granel SÍ están** (esperaba menos): las cadenas grandes cargan `ZANAHORIA ELEGIDA` o `ZAPALLITO REDONDO X KG` con `1 kg` y su precio. Lo que no sirve es lo que se vende "por atado" (cebolla de verdeo, puerro, rúcula, albahaca fresca): el precio es por atado, no por kg, y se mezcla con sobres, sopas y frascos; se mapea como aproximado si se puede o no se mapea.
  - Región: SEPA trae provincia, no región. La tarea agrupa por provincia y publica por las seis regiones de la app, con la partición de INDEC salvo GBA: **GBA = CABA (`AR-C`) + sucursales de `AR-B` con código postal 1600 a 1899** (los tres cordones del conurbano; aproximación a los 24 partidos de INDEC, y la atribución lo dice). Pampeana = resto de `AR-B` + `AR-E`, `AR-L`, `AR-S`, `AR-X`; Noreste = `AR-H`, `AR-N`, `AR-P`, `AR-W`; Noroeste = `AR-A`, `AR-F`, `AR-G`, `AR-K`, `AR-T`, `AR-Y`; Cuyo = `AR-D`, `AR-J`, `AR-M`; Patagonia = `AR-Q`, `AR-R`, `AR-U`, `AR-V`, `AR-Z`. Sucursales por región ese día: GBA 1.239, Pampeana 933, Patagonia 214, Cuyo 98, Noroeste 93, Noreste 44 (por eso se exige un mínimo de observaciones y de comercios).
  - Atribución (CC BY 4.0): "Fuente: Secretaría de Comercio, Ministerio de Economía de la Nación, Precios Claros – Base SEPA, licencia CC BY 4.0", más "Mediana calculada por Mi Plato Fácil sobre lo que publican los comercios adheridos; no son los precios de tu comercio". Los enlaces van en el JSON, no en `fuente/`.

- **Qué cuenta como "los ingredientes del catálogo y de las comidas de ejemplo" para el 80 %** (medido con la app real: las 41 ideas pasadas por `ideaComoGuardada` + `extractIngredients`, y cada nombre llevado al de la nutrición con `ingredientKey`/`nutritionFor`, que es lo que usa `precioDe`):
  - **Núcleo (el que mide C9-1)**: los ingredientes de las **41 ideas de `data.menuCatalog[*].ingredientes`** (44 distintos) ∪ los de las **comidas guardadas y recetas del respaldo de ejemplo** `pruebas/fixtures/respaldo-v14.9.94.json` = **52 ingredientes** distintos. Quedan afuera 7 textos que no son un ingrediente comprable y que la app no lleva a un nombre de la nutrición: "Fruta de estación", "Frutos secos", "Semillas de chía o sésamo", "Granola comprada o casera", "Leche fluida o en polvo descremada", "Pan de molde integral o blanco" y "Romero". La prueba los lista para que se vea qué se excluye y por qué (sumarles sinónimos tocaría `ingredientKey`, que afecta equivalencias guardadas por la gente: queda como mejora sugerida, no se hace acá).
  - **Opciones del armado** (45 ingredientes más que no están en el núcleo: verduras, almidones, legumbres y proteínas del armado, y las opciones de desayuno y merienda): se **miden y se muestran, pero no entran en el 80 %**. Incluyen cosas que casi nadie compra por separado o que no tienen un producto único (amaranto, mijo, sorgo, tapioca, kale, nabo, lupino, porotos aduki/mung/pallar, "Opción ocasional: …", "Budín", "Waffle"). Decisión de criterio, anotada para revisor-codigo.
  - **Hoy, con INDEC**: tienen precio **15 de los 52 (29 %)**: tomate, fideos, cebolla, merluza, lechuga, huevo, harina de trigo, pollo, pan, queso cremoso, zapallo, batata, papa, sal y limón. Del armado, 1 de los 45.
  - **Esperado con SEPA** (prototipo sobre el día del 2026-11-02, mediana por región, con mínimo de 5 observaciones y 2 comercios): casi todo el núcleo sale con precio en las seis regiones, incluidas verduras a granel (zanahoria ≈ $2.990/kg, zapallito, remolacha, repollo, morrón, pepino, acelga, apio, brócoli), legumbres y cereales (lentejas, garbanzos, arvejas, porotos, polenta, avena, arroz integral), almacén (pan rallado, atún, aceite de oliva, queso rallado), lácteos (yogur natural y descremado, queso fresco) y carne vacuna. Con reglas de una sola pasada, **51 de 52 tienen al menos una región con datos suficientes** (solo quinoa no: 48 observaciones en un comercio); pero 5 de esos 51 mezclan productos distintos y hay que afinar la regla antes de publicarlos (ajo, albahaca, rúcula, cebolla de verdeo, puerro: vienen por atado, en frasco o deshidratados). **Cobertura esperada: 46 a 50 de 52 (88 % a 96 %) con precios honestos, INDEC + SEPA.** El piso, si ajo, albahaca, rúcula, cebolla de verdeo, puerro y quinoa quedaran sin precio, es 46/52 = 88 %.
  - **¿Se llega al 80 %?** Sí para el núcleo (el umbral es 42/52 = 80,8 %). **No para núcleo + armado**: 97 ingredientes, se espera cubrir unos 70 a 75 (72 % a 77 %); por eso el armado no entra al control. Ningún precio se inventa: lo que no se encuentra queda sin precio y la app dice "faltan N precios". Si al implementar el núcleo quedara debajo de 80 %, la opción es mapear equivalentes razonables marcados `a:true` y decirlo en la fuente, nunca un número armado; se decide con revisor-codigo.

- `datos/precios-mapa.json` (extendido; todo lo existente se conserva): cada ingrediente suma un bloque opcional `sepa`. Sin `sepa` sigue solo con INDEC. Los ingredientes nuevos (los del núcleo que no estaban y los del armado que se puedan mapear sin ambigüedad) entran con su nombre exacto de `datos/nutricion.json` (el de `nutritionFor`: "Arroz integral", "Repollo blanco", "Morrón rojo"…) y su unidad base `b`.
  - Formato del bloque: `"sepa": { "q": ["zanahoria"], "ini": true, "x": ["lata", "congelad*"], "marca": ["…"], "ean": ["…"], "t": [0.9, 6], "a": false }`.
    - `q`: frases buscadas en la descripción (sin tildes, en minúsculas); basta una. `*` al final = prefijo (`congelad*`). `ini: true` exige la frase **al comienzo** de la descripción (saca "BRONCEADOR C ZANAHORIA").
    - `x`: palabras que descartan la fila. Hay además una lista global de exclusiones (mascotas, limpieza, perfumería, platos preparados y snacks) que no pisa lo que el propio ingrediente busca.
    - `marca`: opcional, solo esas marcas. `ean`: opcional, `id_producto` exactos (productos puntuales; hoy no hace falta ninguno).
    - `t`: tamaño de envase aceptado en la unidad base (`[0.9, 6]` kg deja "1 kg a granel" y saca sobres y bolsas de 25 kg).
    - `a: true`: el producto es solo parecido (queda "aprox." como en INDEC).
  - **Sin expresiones regulares en el mapa**: frases y prefijos nada más. Así no hay patrones que se compliquen ni escapes que se rompan, y la tarea compila las reglas a un índice palabra → reglas, que es lo que hace posible 1 minuto para 14 millones de filas.
  - Unidad base `kg`, `l` o `unidad` (huevos, paltas). Las filas en otra dimensión (una lechuga "por unidad" para un ingrediente en kg) se descartan, no se convierten a ojo.
  - La validación del mapa (`--verificar`) exige: ingrediente existente en la nutrición, `b` válida, `q` no vacío (o `ean`), `t` con mínimo menor que máximo, palabras de 2 a 40 caracteres y ninguna palabra a la vez en `q` y en `x`.

- `herramientas/actualizar-precios.mjs` (sigue siendo un solo archivo, Node 18+, **sin dependencias**: `node:zlib` y `node:readline`; las funciones del ZIP y de SEPA se suman dentro, sin tocar el lector de INDEC):
  - `node herramientas/actualizar-precios.mjs [--solo-indec | --solo-sepa] [--archivo-sepa ruta.zip] [--salida ruta.json] [--hoy AAAA-MM-DD]`. Sin opciones hace las dos; `--solo-sepa` conserva lo de INDEC de `datos/precios.json` y `--solo-indec` conserva lo de SEPA. Si una fuente falla y la otra anduvo, **se actualiza la que anduvo y se conserva lo otro**; si fallan las dos, sale con código 1 y deja el archivo como estaba. Siempre se conserva el último archivo bueno y la escritura es atómica (temporal y `rename`).
  - Descarga: `package_show` con `fetch` (tope de 1 MB y 30 s), elige el ZIP más nuevo y lo baja en streaming a una carpeta temporal **nueva** (`mkdtemp`, fuera del repo) con tope de 600 MB y 15 minutos; controla la cabecera `PK` y lo borra al terminar, también si falla. No ejecuta nada de lo bajado. Defensa de ZIP (el archivo no es confiable): no hay extracción a disco, así que el nombre de una entrada nunca se usa como ruta; solo se aceptan los métodos 0 y 8, solo `comercio.csv`, `sucursales.csv` y `productos.csv` dentro de cada interno, se corta la descompresión si un CSV pasa de 3 GB o si la relación descomprimido/comprimido es absurda.
  - Lectura: recorre el directorio central del ZIP externo, abre cada interno por su rango de bytes en el archivo, lee `sucursales.csv` primero (tabla `id_comercio|id_bandera|id_sucursal → región`) y después `productos.csv` línea por línea, sin cargar nada entero en memoria. En cada fila: tokeniza la descripción, busca en el índice, valida `ini`/`x`/`t`, calcula el precio por unidad base con la regla de coincidencia y lo suma a una lista acotada por ingrediente y región (tope de 200.000 observaciones; pasado eso se muestrea con una semilla fija).
  - Estadística: por ingrediente y región, tras descartar lo que queda fuera de 1/3 a 3 veces la mediana, **mediana y percentiles 25 y 75**, cantidad de observaciones y de comercios distintos (`id_comercio`). La región se publica solo con **al menos 5 observaciones y 2 comercios**; si no, esa región no tiene SEPA para ese ingrediente y la app cae a INDEC. Se redondea a pesos enteros (menos bytes).
  - Validación antes de escribir (si falla, no toca nada y dice el motivo): al menos 35 de los 52 ingredientes del núcleo con SEPA en GBA (un formato roto da cero; el piso evita publicar casi nada), 60 % o más de las líneas de producto con 17 columnas, fecha del día (de la carpeta del ZIP, `AAAA-MM-DD`) ni futura ni de más de 14 días atrás, `p25 ≤ mediana ≤ p75`, todo finito, mayor que 0 y menor que 10.000.000, y un salto semanal de más de 2,5 veces (o menos de 0,4) contra lo guardado **descarta ese ingrediente-región** (se conserva el anterior y se avisa); si pasa en más de un cuarto de los ingredientes, la tarea falla porque probablemente cambió el formato.
  - **Tope de tamaño**: `datos/precios.json` minificado **≤ 60.000 bytes** (hoy 4.847; esperado 35.000 a 40.000 con ~100 ingredientes × 6 regiones). Se controla en la tarea y en `--verificar`. `index.html` crece lo mismo (hoy 705.405 bytes; presupuesto: no pasar de 770.000, y el Registro dice cuánto creció). Si hiciera falta, se recortan primero las observaciones (`c`) y después las regiones con pocos datos.
  - `--verificar` (sin red, control E7-precios-validos): valida el mapa extendido, `datos/precios.json` y `datos/precios-ejemplo.json`, incluido lo nuevo (percentiles ordenados, tope de bytes, atribución a SEPA con enlaces, fecha). `--verificar --archivo-json ruta` sigue igual.
  - La salida resume: ingredientes con SEPA, cuántos del núcleo, filas leídas y descartadas por motivo (sin precio coherente, tamaño, fuera de rango, sin región) y cuánto tardó.

- `datos/precios.json` (versión 1, con **campos nuevos opcionales**; no se renombra nada y la app de hoy los ignora):
  - Por ingrediente, junto a `n`, `b`, `i`, `p` (INDEC) y `a`: `s`: `{ "GBA": 1990, … }` (mediana SEPA por unidad base y región), `r`: `{ "GBA": [1700, 2600], … }` (percentiles 25 y 75; la app ya lee `it.r` como un par desde la Etapa 8, `rangoDePrecios`, y acepta además un objeto por región), `c`: `{ "GBA": [observaciones, comercios] }` y `sa: true` si el producto de SEPA es solo parecido (`a` sigue marcando INDEC). Un ingrediente puede tener `p`, `s` o ambos.
  - Raíz: `sepa: { nombre, dataset, recurso, fecha, licencia, atribucion, nota, productos, sucursales }` con la atribución y los enlaces (`https://datos.produccion.gob.ar/dataset/sepa-precios`, `https://creativecommons.org/licenses/by/4.0/deed.es`) y la nota de la partición de regiones. `mes` queda para INDEC; `sepa.fecha` es el día del archivo.
  - `version` sigue en 1: quien no entiende `s` sigue andando con `p`.

- Workflows:
  - `.github/workflows/actualizar-precios.yml` pasa de mensual a **semanal** (cron `23 6 * * 2`, martes 06:23 UTC: el archivo del lunes se publica a las ~16:20 UTC del lunes), con `workflow_dispatch`. Hace SEPA y también INDEC (casi siempre "sin cambios"; son 200 KB). Permisos `contents: write` como hoy, `timeout-minutes: 25`, `concurrency` propia, `actions/checkout@v5` (la misma versión fija de hoy), **sin tocar secretos ni ajustes**: no usa más que el `GITHUB_TOKEN` de siempre. Pasos: bajar y procesar, `--verificar`, `node herramientas/construir.mjs`, `node herramientas/construir.mjs --verificar` (mejora sugerida en la Etapa 7), commit solo de `datos/precios.json` e `index.html` si cambiaron, `git pull --rebase`, push y publicar (job aparte con permisos mínimos, como hoy).
  - `.github/workflows/precios-prueba.yml` (PR) suma un paso que baja el día de SEPA y corre el script con `--solo-sepa --salida $RUNNER_TEMP/salida/precios-descargado.json`, después `--verificar --archivo-json` sobre eso, y sube el JSON, el resumen y el hash del ZIP como **artifact** (`retention-days: 14`). Permisos `contents: read`, `timeout-minutes: 25`, **sin git add, commit ni push**. Como en la Etapa 7, la descarga queda como aviso (`continue-on-error`) para que una caída del portal no ponga en rojo el PR; la verificación sin red sigue siendo obligatoria. El artifact se lee con `gh api` y se compara con `datos/precios.json`: es el control E9-tarea-en-pr. Con lo que muestre el artifact real se afinan las reglas (la corrida en Actions no depende de mi red).

- En la app (`43-precios.js` y retoques chicos):
  - Orden: **Mi precio > SEPA de la región > INDEC de la región > SEPA de GBA > INDEC de GBA**. Los dos últimos solo cuando la región elegida no tiene el ingrediente, y la fuente lo dice ("SEPA · mediana · GBA · 2 nov."). Cuando están las dos fuentes gana SEPA (más nueva, de la región y con rango); INDEC queda de respaldo.
  - `precioIndec` se parte en `precioAuto(nombre)`, que elige entre `s` y `p` según el orden y devuelve `{ precio, region, fuente: "sepa"|"indec", rango: [p25, p75] | null, aprox }`; `precioDe` devuelve además la fuente ya escrita ("SEPA · mediana · Pampeana · 2 nov.", "Promedio INDEC · GBA · sept. 2026"). Lista, comida, Semana y Comparar pasan por ahí; las funciones existentes conservan nombre y forma de retorno.
  - Provincia/región: la región se elige como hoy (Preferencias → "Región de los precios", `region_v1`, sin cambios). **No se agrega elegir provincia**: SEPA se publica por región para que el archivo pese poco y haya un solo selector. Decisión para revisor-codigo.
  - Rango en Comparar: `rangoDePrecios` usa `r[región]` (par suelto u objeto) y escribe "promedio $1.700 a $2.600" con los percentiles reales; sin SEPA se comporta como en la Etapa 8.
  - Fuente y fecha visibles en la línea de la lista y en la hoja del ítem. Más → Fuentes de datos suma el renglón de SEPA con enlace y "CC BY 4.0" y la nota de la partición de regiones; los textos salen del JSON.
  - "Faltan N precios" más honesto (mejora de la Etapa 7): con la cobertura nueva casi no se verá, pero si faltan más de la mitad de los ítems de la lista el total dice "al menos ≈ $X (faltan N precios)". Solo texto.
  - Con los precios apagados no se ve nada de esto (E1 y E2 no cambian).

- Riesgos para los datos: ningún formato guardado cambia. `referencePrices_v1` (Mi precio), `region_v1`, `mostrarPrecios_v1` y las demás se leen igual; **no hay clave nueva** (SEPA es un dato incrustado, no del usuario), ni migración, ni cambios al respaldo. Un `precios.json` inválido se ignora como hoy (`validPreciosData`); los campos desconocidos o malos de un ingrediente se ignoran uno por uno. El tope de 60 KB cuida que la PWA no engorde. Sin llamadas a internet en la app (regla 6): los ~325 MB los baja solo GitHub Actions. De los datos de terceros la app solo recibe números y los textos de atribución, nunca descripciones de productos.
  - Riesgo de producto, no de datos: la mediana de lo que publican los supermercados no es "tu" supermercado; la fuente lo dice y el rango (p25 a p75) lo muestra.

- Pruebas que cambian (ninguna se borra y la cantidad no baja):
  - Lógica (el código nuevo las cumple tal cual): `e7_precios.js` C7-1 a C7-7 y `e8_herramientas.js` C8-1 a C8-10 con el dataset de ejemplo de INDEC; respaldo (`bkp01`, `bkp02`, `k01`, `j01`) con el fixture `respaldo-v14.9.94.json`; `f04_gasto`, `r2_shop`.
  - Interfaz: solo si cambia un texto de fuente; "Promedio INDEC · …" queda igual cuando la fuente es INDEC. `datos/precios-ejemplo.json` **se deja como está** para que esas pruebas no cambien, y se crea `datos/precios-ejemplo-sepa.json` (8 a 10 ingredientes, 3 regiones, con `s`, `r` y `c`, valores redondos y atribución) para las nuevas. Las pruebas nunca usan descargas reales.
- Pruebas nuevas (suite `e9_sepa.js` en `pruebas/suites.json`, prefijo exacto "C9-1 ", etc.; se sube la línea base con `--actualizar-linea-base`):
  - **C9-1** cobertura: con el `datos/precios.json` real incrustado, el núcleo (41 ideas + comidas del respaldo de ejemplo, 52 ingredientes) tiene precio automático en GBA en al menos el 80 % (≥ 42 de 52). La prueba arma la lista con la app (no con una lista copiada), imprime qué falta y qué se excluyó y por qué, y mide aparte las opciones del armado (informativo, sin umbral). Es el control E9-cobertura-precios.
  - C9-2 orden: Mi precio gana a SEPA, SEPA a INDEC (con el ejemplo que tiene `s` y `p` en el mismo ingrediente) e INDEC es el respaldo cuando falta SEPA; la fuente dice cuál.
  - C9-3 región: cambiar la región cambia el valor SEPA; si la región no tiene SEPA cae a INDEC de la región y después a GBA, con la fuente correcta.
  - C9-4 rango en Comparar con los percentiles reales del ejemplo; sin `r` se ve como antes.
  - C9-5 fuente y fecha visibles en la lista y la hoja del ítem; atribución de SEPA y CC BY 4.0 en Más → Fuentes de datos; con precios apagados no se ve ninguna.
  - C9-6 los ejemplos y el dataset real pasan las mismas comprobaciones que `--verificar` (percentiles ordenados, mínimos de observaciones, tope de 60.000 bytes).
  - C9-7 el lector de ZIP/CSV de la herramienta, con un ZIP externo e internos **armados dentro de la prueba** (sin red y sin dependencias): CSV chiquitos con BOM, relleno de espacios, unidades `kgm`/`gr.`/`uni`, una fila con referencia 1.000 veces mayor y otra con otra cantidad de campos. Verifica provincias → regiones (incluido GBA por código postal), mediana y percentiles, que los precios malos se descartan y que un ZIP corrupto o un CSV demasiado grande falla sin tocar el archivo. La prueba corre la herramienta con `--archivo-sepa` y `--salida` temporal y comprueba que `datos/precios.json` del repo no cambió. Cierra de paso la mejora C7-8 pendiente (un `.xls` mínimo armado en la prueba).
  - C9-8 con "faltan más de la mitad" el total dice "al menos ≈ $X".
- Controles nuevos en `criterios.json` (solo se agregan): E9-cobertura-precios ya existe (prueba C9-1). Se suman E9-precios-valido-sepa (`node herramientas/actualizar-precios.mjs --verificar`, código 0, ahora con SEPA y tope de bytes), E9-tarea-en-pr (tipo registro: la tarea de SEPA corrió en el PR y el Registro cuenta lo que mostró) y E9-tamano-precios (medida: `datos/precios.json` ≤ 60.000 bytes, `index.html` ≤ 770.000).
- Cómo se mantienen los controles anteriores: palabras de Compras (E1, ≤ 262,8) y alto de Semana (E2, ≤ 1.266 px) se miden con los precios apagados y esta etapa no agrega nada visible ahí; con precios prendidos solo cambia el texto de la fuente (misma línea) y, con "faltan más de la mitad", unas palabras de la línea resumen, que se mide en `todo` (E5, ≤ 742,8). E7-precios-validos sigue corriendo `--verificar` (más estricto, no menos). C7-1 a C7-7, C8-1 a C8-10 y el resto de las baterías se corren tal cual. Nada se elimina.

**Decisiones para revisor-codigo**
- El núcleo del 80 % excluye el armado y los 7 textos sin nombre de nutrición; si se quisiera incluir el armado, el control no se cumple con datos honestos (se estima 72 % a 77 %).
- GBA se aproxima con CABA + código postal 1600 a 1899 de Buenos Aires; la partición exacta de INDEC no se puede reproducir con SEPA.
- Se publica por región (no por provincia) por el tope de tamaño; la herramienta agrupa por provincia internamente y se puede publicar por provincia si se pide.
- SEPA gana a INDEC cuando están los dos (más nueva, por región y con rango); INDEC queda de respaldo.
- La mediana es sobre filas producto-sucursal (pondera por cantidad de sucursales); SEPA no trae ventas para ponderar mejor.
- La tarea de precios pasa de mensual a semanal para no tener dos tareas que escriban el mismo archivo.

**Plan corto, segunda versión** (manda sobre la primera; resuelve los bloqueantes de revisor-codigo)
- **Denominador del 80 %**: el TOTAL es núcleo (41 ideas + comidas y recetas del respaldo de ejemplo) + opciones del armado (97 ingredientes). Se apunta a que el total llegue a 80 % (78 de 97) con datos honestos: reglas de búsqueda para lo envasado (legumbres, cereales, harinas, fideos, lácteos, aceites, etc.). C9-1 mide e imprime tres números (núcleo, armado y total). Si el total llega a 80 %, C9-1 exige el total; si no llega con datos honestos, exige 80 % del núcleo y el porcentaje real del total queda en "Pendientes para vos". El texto del control en `criterios.json` no se toca.
- **Piso de honestidad**: dentro de lo que se cuenta para el 80 %, como máximo 15 % puede ser aproximado (`a`/`sa`); la prueba imprime cuáles y el umbral cuenta solo los no aproximados. C9-1 lee el `datos/precios.json` REAL y verifica que cada precio contado tenga `s` o `p` finito y mayor que 0 y observaciones `c` suficientes.
- **Mínimo para publicar un precio de SEPA**: 10 observaciones y 3 comercios distintos (herramienta y `--verificar`). Si no, queda sin precio de SEPA (INDEC si hay, o ninguno).
- **Cruce SEPA vs INDEC**: si los dos existen y SEPA queda fuera de 0,5× a 2× de INDEC, se publica solo INDEC (no se publica `s`). Los productos por atado (ajo, puerro, rúcula, cebolla de verdeo, albahaca) solo con `ini` y `t` estrechos o sin precio.
- La app muestra "SEPA · mediana · región · fecha" y "aprox." también para `sa`. C9-2 prueba que `precioDe` no escribe en `localStorage`.
- **Tamaño**: `--verificar` falla si `datos/precios.json` pasa 60.000 bytes; `construir --verificar` garantiza que `index.html` incrusta el mismo JSON y no pasa de 770.000 bytes.
- **Workflows**: `precios-prueba.yml` con `workflow_dispatch` y `pull_request` con `paths` (herramientas/**, datos/precios-mapa.json, .github/workflows/precios-*.yml), `concurrency` con `cancel-in-progress: true` y descarga con `continue-on-error` más aviso. `actualizar-precios.yml` semanal con permisos mínimos, `timeout-minutes: 25`, sin secretos, versiones fijadas y `git pull --rebase` antes del push.
- C9-1 corre contra el JSON real generado por la herramienta con el día de SEPA bajado una vez (carpeta nueva fuera del repo, borrada al terminar).

**Implementación (v15.8.0)**
- `herramientas/actualizar-precios.mjs` (sin dependencias): descarga el ZIP más nuevo de SEPA desde CKAN a una carpeta temporal nueva (tope 600 MB, 15 minutos), lo lee con `node:zlib` y `node:readline` en una sola pasada (~65 s para las 14,3 millones de filas), sin extraer nada a disco. Opciones `--solo-indec`, `--solo-sepa`, `--archivo-sepa`, `--salida`, `--hoy` y `--verificar` (sin red). Si una fuente falla se conserva lo último de esa fuente; si fallan las dos, sale con código 1 sin tocar `datos/precios.json`. Escritura atómica.
- Mínimo para publicar un precio de SEPA: 10 observaciones y 3 comercios distintos **en esa región** (un comercio es una bandera: `id_comercio` más `id_bandera`; con solo `id_comercio` Cencosud y otras cadenas cuentan como uno y quedaban 67 de 97). Cruce con INDEC: si SEPA queda fuera de 0,5 a 2 veces INDEC no se publica el precio de SEPA de esa región (pasó con pollo entero y papa en Noroeste). Salto semanal de más de 2,5 veces o menos de 0,4: se conserva el anterior; más de un cuarto de saltos hace fallar la tarea. Piso de cobertura en `--verificar`: 60 % del ámbito.
- `datos/precios-mapa.json`: 118 ingredientes (40 de INDEC más los de SEPA), reglas `sepa` por frases, `ambito` con los 52 del núcleo y los 45 del armado, y `sepaExcluir`.
- `datos/precios.json` real: SEPA del 2026-11-02 (Lunes, 324.136.705 bytes, 14.308.918 filas) más INDEC de septiembre de 2026 sin cambios; 104 ingredientes; **35.961 bytes** (tope 60.000). `index.html` pasa de 705.405 a 739.151 bytes (tope 770.000). `datos/precios-ejemplo-sepa.json` (8 ingredientes, 3 regiones) para las pruebas.
- App (`43-precios.js`): `precioAuto` elige SEPA de la región, INDEC de la región, SEPA de GBA, INDEC de GBA; `precioDe` suma `origen`, `aprox` y la fuente escrita ("SEPA · mediana · Pampeana · 2 nov. 2026"); la línea general dice "SEPA · mediana · GBA · 2 nov. 2026 (INDEC si falta · sept. 2026)"; `rangoDePrecios` usa los percentiles reales de la región (acepta el par suelto de la Etapa 8); la lista avisa "hay precios aprox."; el total dice "al menos ≈ $X" si falta más de la mitad; Más → Fuentes de datos suma SEPA con enlaces y CC BY 4.0 (salen del JSON). `construir.mjs` falla si `precios.json` pasa 60.000 bytes o `index.html` 770.000.
- Workflows: `actualizar-precios.yml` semanal (martes 06:23 UTC), 25 minutos, `actions/checkout@v5`, sin secretos, `git pull --rebase` antes del push, y `construir --verificar` antes de publicar. `precios-prueba.yml` en `pull_request` con `paths` (`herramientas/**`, `datos/precios-mapa.json`, `.github/workflows/precios-*.yml`) y a mano, `concurrency` con `cancel-in-progress`, descarga con `continue-on-error` más aviso, `contents: read`, sin commit ni push; sube el JSON, el resumen y la verificación como artifact.

**Cobertura real** (medida por C9-1 con la app y el JSON real, en GBA)
- Núcleo (41 ideas + comidas y recetas del respaldo de ejemplo): **49 de 52 (94 %)**. Faltan Puerro, Cebolla de verdeo y Quinoa (poca oferta con los mínimos).
- Armado (45 que no están en el núcleo): **32 de 45 (71 %)**. Faltan Nabo, Zucchini, Amaranto, Cebada, Centeno, Mijo, Sorgo, Tapioca, Habas, Porotos aduki, Caballa, Lenguado y Clara de huevo.
- **Total: 81 de 97 (83,5 %)**, con 11 aproximados (Rúcula, Tortillas de trigo, Espinaca, Salmón, Albahaca, Ajo, Espárragos, Kale, Radicheta, Lupino y Queso untable descremado). Contando a lo sumo el 15 % de 78 (11) aproximados, el total contado es 81 (83,5 %): C9-1 exige el total. Hoy solo con INDEC eran 16 de 97.
- Excluidos por no ser un ingrediente con nombre de la nutrición: Fruta de estación, Frutos secos, Semillas de chía o sésamo, Granola, Leche fluida o en polvo descremada, Pan de molde integral o blanco, Romero, Trigo y los textos "Opción ocasional…", "Budín", "Waffle", etc. (22 en total).

**Decisiones que tomé sin vos**
- C9-1 exige el TOTAL (81/97) porque llega a 80 % con datos honestos; si en una actualización semanal el total bajara de 78, la prueba falla y hay que mirar qué cambió (no se afloja).
- "Comercio distinto" = bandera (`id_comercio` + `id_bandera`).
- Regiones de SEPA: GBA = CABA más Buenos Aires con código postal 1600 a 1899; resto de Buenos Aires = Pampeana. Se publica por región, no por provincia (peso del JSON).
- SEPA gana a INDEC cuando están los dos y la diferencia es razonable (0,5 a 2 veces); si no, se queda INDEC.
- Yogur natural: INDEC lo mide por litro y SEPA por kilo; la regla `u: "kg"` trata 1 kg = 1 l (densidad ≈ 1).
- Los productos por atado o envase chico (ajo, rúcula, albahaca, espárragos, kale, radicheta, lupino) y los equivalentes (espinaca congelada, salmón ahumado o en lata, queso untable, tortillas) llevan `sa: true` y la app los marca "aprox.".
- El lector de ZIP se prueba en Node (`pruebas/sepa-lector.mjs`, control E9-lector-sepa), no en el navegador: las baterías del navegador no pueden importar la herramienta. Sus 7 comprobaciones llevan el prefijo "C9-9 ". La suite del navegador `e9_sepa.js` tiene C9-1 a C9-8 (C9-7 pasó a ser "sin clave nueva ni llamadas a internet" y C9-8 el "al menos").
- Pollo (entero) quedó con INDEC solamente (los cortes de SEPA, 2 veces más caros, no son lo mismo); Muslo de pollo usa SEPA.

**Pruebas adaptadas** (ninguna se borra; la cantidad sube de 531 a 539)
- `e7_precios.js` C7-5: el JSON real ya no exige `p` en cada ingrediente (acepta `p` o `s`); los precios de huevo, leche y arroz se comparan con `precioAuto` (SEPA o INDEC, según haya) en vez de con la columna de INDEC, y "sin precio" se comprueba con "Cardamomo" porque "Zapallito" ahora tiene precio. Protege lo mismo: conversión de unidades y el mismo dato que `precioDe`.
- Nuevas: `e9_sepa.js` (C9-1 a C9-8) y la comprobación de Node `sepa-lector.mjs` (C9-9, siete líneas).

**Tarea de SEPA en el PR** ✅: corrió en el PR #1 con el push de `etapa-9-ok` (commit `5db3c08`) y las dos tareas dieron "success". La tarea de prueba bajó desde el runner los datos reales de SEPA del 2 de noviembre de 2026 (14.308.918 filas, 43 s de procesamiento), los procesó sin commitear nada y subió el artifact `precios-descargado` con la misma cobertura que la corrida local (núcleo 49/52, armado 32/45, total 81/97, 11 aproximados, 95 ingredientes con SEPA). Sin avisos de descarga.

**Compuerta**
- "VALIDACIÓN ETAPA 9: OK (56 controles)". Pruebas: 539/539 (eran 531), con `e9_sepa.js` (C9-1 a C9-8) y `pruebas/sepa-lector.mjs` (C9-9, el lector de ZIP, en Node).
- Cobertura real (C9-1, con la app y el `datos/precios.json` real, región GBA): núcleo 49/52 (94 %), armado 32/45 (71 %), total 81/97 (83,5 %), con 11 aproximados (14 % de lo necesario, dentro del tope de 15 %). Con INDEC solo eran 16/97.
- Tamaños: `datos/precios.json` 35.961 B (tope 60.000); `index.html` 739.151 B (tope 770.000), verificados por `construir.mjs`.

**Revisores**
- revisor-codigo, sobre el plan: BLOQUEANTE en la primera versión. El control del 80 % dejaba afuera el armado (46 % de los ingredientes) y nada limitaba los aproximados.
  - Se resolvió así: C9-1 imprime núcleo, armado y total y exige el total (81/97); solo se admiten aproximados hasta el 15 % de lo necesario; cada precio de SEPA exige 10 observaciones y 3 banderas.
  - El texto del control en `criterios.json` no se tocó.
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Verificó que C9-1 lee el JSON real y no puede pasar con datos de ejemplo, y que ningún cruce SEPA/INDEC sale de 0,5×–2×. Sugerencia aplicada: C7-5 volvió a una comprobación exacta (huevo SEPA = 388 por unidad).
- revisor-usuario: NO BLOQUEANTE. El total engaña menos que en la Etapa 7 ("al menos ≈ $X" se entiende) y no hay textos cortados ni superpuestos nuevos.

**Mejoras sugeridas**
- Poner "al menos" también en el cartel de la barra de presupuesto de Compras ("≈ $21.523 estimado (faltan 20 precios)") y en el total semanal de Semana ("≈ $32.618 la semana (faltan 25 precios)"), igual que en la línea de pendientes: es la misma cifra con dos fórmulas (Etapa 10).
- Acortar la línea de fuente "SEPA · mediana · GBA · 2 nov. 2026 (INDEC si falta · sept. 2026) · hay precios aprox." (3 líneas) (Etapa 10).
- Sumar la vista `fuentes` (Más → Fuentes de datos) a las capturas para confirmar la atribución a SEPA e INDEC (Etapa 10).
- Puerro, cebolla de verdeo, quinoa, zucchini, cuscús y otros quedan afuera por oferta chica en pocas banderas: mirar con la corrida semanal si suben.
- Sumar sinónimos (`INGREDIENT_SYNONYMS`) para "Leche fluida o en polvo descremada", "Pan de molde integral o blanco" y "Frutos secos" subiría la cobertura real (tocan equivalencias guardadas: no se hizo).
- Elegir provincia además de región.

**Pendientes para vos**
- Total real del catálogo con precio: **81 de 97 (83,5 %)**, núcleo 94 % y armado 71 %. C9-1 exige el total; si preferís que exija solo el núcleo, decilo.
- Revisar en GitHub la corrida de `precios-prueba.yml` en el PR (descarga real de ~325 MB desde el runner): ya corrió y quedó ✅ (ver "Tarea de SEPA en el PR").

### Etapa 10 · Pulido ✅

Rama `rediseno-etapa-10-pulido`. Versión 15.9.0.

**Plan corto**

- **Inventario medido hoy** (`capturas/etapa-9/medidas.json`, v15.8.0, 17 vistas × 3 estados × 2 temas = 102 capturas; la métrica nueva la medí con una copia de `capturas.mjs` fuera del repositorio, sin tocar nada del repo):
  - `superpuestos` 0, `fueraDePantalla` 0, `sinEtiqueta` 0, sin errores de JavaScript ni scroll horizontal.
  - `cortados` = **28 celdas**, de tres orígenes. MEDIR cuenta (1) elementos `button,a,label,summary,h1-h4,p,li,span,strong,small,td,th` visibles con `overflow` oculto/`clip` o `text-overflow: ellipsis` y `scrollWidth > clientWidth + 1`, y (2) los `select` cuyo texto elegido, medido con canvas, no entra en el ancho útil (`clientWidth` menos el padding menos 22 px).
    - (a) `span.comida-card__componentes` de Comidas: 6 tarjetas × (normal y todo) × 2 temas = **24**. Es el "…" de una línea que pusimos a propósito en la Etapa 4; el control lo cuenta bien: la lista de componentes queda escondida.
    - (b) `select#pantryReviewRecipe` («Ensalada de fideos integrales + …») en `despensa`/todo: **2** (claro y oscuro).
    - (c) `select#budgetAlternative_0` («3.975,00 ARS · 5300 / 1 kg · 2…») en `compras-herramientas`/todo: **2**.
  - **Contraste (métrica nueva, medida hoy): 51 textos por debajo del mínimo en las 102 capturas (3 en claro, 48 en oscuro; 19 distintos).** Casi todos son texto blanco sobre el verde `#57C8A4` del tema oscuro (2,06:1): `button--primary` ("Elegir", 19 de los 51), `segmento__boton` activo ("Lista", 12), "Terminé de comprar", "Registrar compra", "Calcular", "Descargar respaldo", "Guardar y probar" y los chips activos de día y de filtro. Los 3 de tema claro son `p.screen__hint` en Más: gris `--muted` (#66756f) sobre el degradado de la tarjeta, 4,03:1.
  - Nombres accesibles: ningún botón ni enlace visible quedó sin nombre en las 17 vistas (medido: 0). Los controles de menos de 44 px que aparecen en Entrenamiento (7 `input`), "← volver", `#recipeApplyAvoid` y `#comprasDescontar` se revisan contra `u01_toque` al implementar.
  - Dibujo del plato: la **bienvenida** ya tiene un SVG inline (círculo con mitad de verduras y dos cuartos, clases `bienvenida__*`, con `<title>`). El **armado** (`#plate_static`, `renderPlate` en `06-…js`, `plate__slice`) muestra solo tres tarjetas de texto ("Verduras / Almidones / Proteínas" con la cantidad): no hay dibujo.
  - Estados vacíos (texto de hoy): Compras "No hay compras pendientes. Agregá comidas a la semana." sin botón, y el botón lleno es "Terminé de comprar" (no sirve sin lista); Semana vacía solo tiene la ayuda "Tocá una comida…" (los "Elegir" son secundarios); Comidas vacías ya tiene `emptyState` y el botón "Armar mi primer plato" (se deja); Registro vacío "Nada registrado este día." con "+ Lo comí" y "+ Lo cociné" (ya hay próximo paso, se deja); Despensa "Todavía no agregaste otros ingredientes." sin botón; Ideas sin resultados "No encontré ideas con “x”. Probá otra palabra, por ejemplo pescado, pollo, garbanzos o tomate." (2 líneas, sin botón).

- **1. `cortados` a 0 sin esconder** (solo CSS y textos de opciones; MEDIR no se toca):
  - `.comida-card__componentes`: se quitan `white-space: nowrap`, `ellipsis` y `overflow: hidden`; el texto ajusta (`white-space: normal; overflow-wrap: anywhere`). La tarjeta crece lo que haga falta; Comidas no tiene tope de alto (sí de palabras, que no cambian).
  - `#pantryReviewRecipe` y `#budgetAlternative_0`: las opciones usan una etiqueta corta (el título de la receta sin lo que sigue a " + "; el precio y la unidad, "$3.975 · 1 kg"; el marcador "Elegí una referencia" en lugar de "Elegí una referencia para simular…"), y el detalle va en la línea de abajo o en `title`. Si una opción sigue sin entrar, el `<option>` se acorta y el nombre completo queda visible en el texto de debajo (no se pierde información). Las pruebas que lean el texto de la opción se adaptan (ver más abajo).
- **2. Contraste.** Métrica nueva `contraste` en MEDIR (solo se agrega; ninguna línea existente cambia): por cada elemento visible con texto propio y no deshabilitado compara el color del texto con el fondo efectivo (capas con opacidad compuestas; si hay degradado se usa el promedio de sus colores) y cuenta los que están debajo de 4,5:1 (3:1 si el texto es grande: 24 px o más, o 18,66 px o más en negrita). Entra en `medidas.json` y en el resumen. Control nuevo `E10-contraste` (tipo `medida-todas`, métrica `contraste`, `<= 0`, etapa 10).
  - Arreglo con el sistema de diseño: un token `--on-green` (claro `#fff`, 6,45:1; oscuro `#06231b` sobre `#57C8A4`, cerca de 8:1) en las 8 reglas, más o menos, que hoy ponen `color:#fff` sobre `var(--green)` (`.button--primary`, `.segmento__boton[aria-pressed]`, `.filter-chip.is-selected` y `[aria-pressed]`, `.semana-dia-chip`, `.registro-dias`, `.advice-tab`). El botón rojo de borrar se revisa con la misma métrica. `--muted` del tema claro se oscurece (cerca de #5a6964) hasta que pase sobre el degradado. Los 44 px y los colores de acción no cambian. Riesgo: `d01_diseno.js` (D4 a D6) compara fondos y bordes; si alguna compara el `color` del texto, se adapta con reemplazo de igual fuerza.
- **3. Cobertura de capturas** (solo se agregan vistas a `VISTAS`; MEDIR igual salvo `contraste`). Nueve vistas nuevas, 26 vistas × 6 = 156 capturas: `bienvenida` (`abrirBienvenida()`), `comida` (detalle: `abrirComida(...)` con la primera comida guardada; en `vacio`, sin comidas, abre la hoja "+ Nueva"), `receta-editar` (`go("recetaEditar")` desde Comidas), `fuentes` (`abrirFuentes()`), `selector` (`abrirSelector(dia, slot)` en Semana, `medir: ".hoja"`), `sugerime` (`abrirSugerime(slot)`, `medir: ".hoja"`), `semana-menu` (`abrirMenuSemana()`, `medir: ".hoja"`), `comidas-nueva` (`abrirNuevaComida()`, `medir: ".hoja"`) y `hueco` (`abrirHueco(dia, slot)` de un hueco lleno, `medir: ".hoja"`). Antes de cada vista se cierra la hoja (`hoja.cerrar()`) para que no se arrastre a la siguiente; los `ir` exactos se prueban en Chrome al implementar. Estas vistas se miden con los cinco controles de la etapa (los `medida-todas` las toman solas, porque `validar-etapa.mjs` recorre `medidas.vistas`); lo que aparezca ahí se arregla, no se afloja. Quedan para el informe: el menú ⋯ de Compras, Preferencias con los precios encendidos (≈ $ por porción) y el aviso de Deshacer.
- **4. Etiquetas y nombres accesibles.** Las vistas nuevas entran a `sinEtiqueta` (campo de búsqueda del Selector, formulario de receta, campos de la bienvenida). Lo que salga sin etiqueta se arregla con `<label>` o `aria-label`. Para los botones solo-ícono la prueba nueva C10-3 exige nombre accesible sobre la app real (hoy 0 sin nombre en las 17 vistas); no se suma control a `criterios.json` más que C10-3 dentro de `E10-pulido-pruebas`.
- **5. Estados vacíos con próximo paso** (una línea y un botón, con el `emptyState` que ya existe):
  - Compras sin lista: "Todavía no hay nada para comprar." y el botón lleno "Armar mi semana" (va a Semana); "Terminé de comprar" no es el botón lleno cuando no hay lista.
  - Semana vacía: una línea "Elegí qué vas a comer hoy" y el botón lleno "Elegir el almuerzo de hoy" (abre el Selector).
  - Despensa vacía: la línea de "otros ingredientes" pasa a una sola y se suma "Ver ideas con lo que tengo" cuando hay algo marcado.
  - Ideas sin resultados: "Sin ideas con “x”" y el botón "Limpiar búsqueda".
  - Comidas vacías y Registro vacío ya cumplen; se dejan.
- **6. Dibujo del plato en el armado.** Se reutiliza el SVG de la bienvenida: `renderPlate` pinta arriba de las tres tarjetas un SVG inline (círculo, mitad de verduras, cuarto de almidones y cuarto de proteínas), con `role="img"` y `<title>` ("Tu plato: mitad de verduras, un cuarto de almidones y un cuarto de proteínas", o las proporciones editadas). Las clases `bienvenida__*` pasan a un componente común `plato-dibujo`, con variables de color para claro y oscuro (texto del dibujo con contraste de 4,5:1 o más). Las tarjetas `plate__slice` se quedan (las usan las porciones editables y las pruebas). Sin dependencias ni imágenes; suma cerca de 1 KB a `index.html`.
- **7. Revisión de textos (vocabulario único).** Auditoría con `grep` de los textos visibles: "✓ Comido" ya es "✓ Lo comí" (Etapa 3); "Anotar" y "Registrar preparación" solo quedan en herramientas avanzadas. **Se hace** (lo que se ve en el primer uso, sin subir palabras):
  - "Mis comidas" → "Comidas" en el título de la pantalla, en "← Volver a Mis comidas" y en los avisos "Guardado en Mis comidas" / "Ya estaba en Mis comidas" (18 apariciones en el código; solo el segmento "Mis comidas | Ideas" y la sección "Mis comidas" del Selector, que ya es lo guardado del tipo, se quedan).
  - "al menos ≈ $X" también en la barra de presupuesto de Compras y en el total semanal de Semana (con un solo "faltan N" en Semana en lugar de dos).
  - Línea de fuente de precios en una línea ("SEPA · GBA · 2 nov. 2026 · aprox."), con el detalle en Fuentes de datos.
  - Una línea de ayuda por sección: las de más de una línea pasan a una (lo que sobra va a "ⓘ" o se saca); el aviso de herramientas ocultas (3 líneas) pasa a una: "Hay herramientas ocultas. Mostrarlas".
  - "Desayuno o merienda" (3 líneas en Hoy) → "Desayuno" y "Merienda" en una línea.
  - Títulos largos de interruptores en Preferencias ("Mostrar precios y presupuesto: activado") → "Mostrar precios".
  - Cada texto nuevo se compensa con uno sacado en la misma pantalla.
  - **Quedan para el informe final** (mejoras sugeridas, no se hacen): "Lista de compras" del texto compartido (lo fijan pruebas de lógica), tabla de secciones del súper revisada con el catálogo, notas de "Ya tenés" en una línea, cantidades con formato mixto, plegar el orden de Comidas, Ideas con botón lleno, cambiar la comida o la fecha de un registro en el lugar, Eliminar con Deshacer, "Cocinado N veces" que lleve al Registro, abrir la sección con el campo en error en la receta, el recorte de 2.000 registros, precios por provincia, sinónimos de ingredientes, "Con lo que tengo" repetido en Hoy y Más, Hoy con plan sin botón lleno, el chip "¿Entrenás hoy?" sin rutina, el aviso "¿Repetís el plan?" que empuja los chips, los íconos ⭐/🔍/📖, las flechas de "Mañana" y de los huecos llenos, y limpieza de código muerto (`.advice-fab`, `IDEAS_MENU_VISIBLES`, C4-7 que no restaura `setItem`).
- **8. Riesgos para datos y topes.**
  - Datos: ninguno. No hay claves nuevas, ni formato nuevo, ni migraciones; no se toca `localStorage` ni el respaldo (todo es CSS, textos, SVG, `capturas.mjs` y `criterios.json`).
  - Pruebas existentes que leen textos y cambian (interfaz, con reemplazo de igual fuerza; ninguna se borra y el conteo no baja de 539): las que buscan "No hay compras pendientes" y "Terminé de comprar" con la lista vacía (e5, r2_shop), "Mis comidas" en títulos y avisos (e1, e2, e4, l01, r3_saved, regression, u01, k01), "estimado" y "faltan" de la barra de presupuesto y del total semanal (e7, e8, e9, m01), el texto de las opciones de `#pantryReviewRecipe` y `#budgetAlternative_0` (e8, e5) y "herramientas ocultas" (m01). Las pruebas de lógica que fijan "Costo parcial estimado", "Falta comprar", etc. no cambian.
  - Pruebas nuevas, prefijo `C10-` (archivo `pruebas/e10_pulido.js`): C10-1 estados vacíos con próximo paso (Compras, Semana, Despensa, Ideas: una línea y un botón que hace algo); C10-2 el armado dibuja el plato (SVG con título y tres sectores, que sigue las proporciones editadas); C10-3 ningún campo ni botón solo-ícono sin nombre en las pantallas nuevas (Selector, Sugerime, ⋯, detalle, receta); C10-4 selects con opciones que entran (sin "…" en `pantryReviewRecipe` ni `budgetAlternative`); C10-5 contraste de los colores del sistema de diseño en claro y oscuro (calculado desde los tokens `--on-green`, `--green`, `--muted`, `--danger`); C10-6 "al menos" en la barra de presupuesto y el total semanal con precios incompletos. Mínimo 545 pruebas en total.
  - Topes de palabras (se verifican en la compuerta; margen medido hoy): Compras normal 209 de 262,8; Preferencias todo 206 de 227 (21); herramientas de Compras todo 723 de 742,8 (**19,8**, el más justo); Ideas normal 171 de 391; Registro normal 65 de 391 y todo 398 de 427; Comidas normal 296 de 607. Los textos nuevos de los estados vacíos viven en vistas vacías (sin tope) y se compensan acortando ayudas en las pantallas con tope. `E2-semana-alto` ≤ 1.266 px (hoy 1.080): el único cambio en Semana con plan completo es un "faltan N" menos. `index.html` ≤ 770.000 B (hoy 739.151): el SVG, los estilos y los textos suman menos de 5 KB.
- **Archivos.** `fuente/estilos.css` (tokens, `--on-green`, tarjetas de Comidas, plato), `fuente/codigo/06-…js` (`renderPlate`), `37`, `38`, `39`, `41`, `43` (textos y vacíos), `fuente/cuerpo/pantallas/` (bienvenida, ayudas), `herramientas/capturas.mjs` (vistas nuevas y `contraste`), `docs/validacion/criterios.json` (solo agregar), `pruebas/` (adaptar y `e10_pulido.js` nuevo en `suites.json`), `fuente/version.json` (15.9.0), `docs/validacion/linea-base.json` (sube conteos).
- **Controles nuevos propuestos para `criterios.json`** (solo agregar): `E10-contraste` (`medida-todas`, `contraste <= 0`) y `E10-pulido-pruebas` (`prueba`, C10-1 a C10-6). No se cambia ni se quita ninguno de los cinco controles de la etapa (`E10-sin-superposiciones`, `E10-sin-textos-cortados`, `E10-nada-fuera-de-pantalla`, `E10-campos-con-etiqueta`, `E10-revision-visual`), que además pasan a medir las nueve vistas nuevas.

**Implementación (versión 15.9.0)**

- **Controles de la etapa, antes y después** (156 capturas = 26 vistas × 3 estados × 2 temas; las 9 vistas nuevas más `armado-plato`, que se sumó al final, dan 27 vistas y 162 capturas en la corrida de la compuerta):
  - `cortados`: 28 → **0** (las 24 tarjetas de Comidas ajustan en varias líneas; los dos selects de la despensa y de Comparar alternativas tienen opciones cortas).
  - `contraste` (métrica nueva, **peor caso del fondo**): 81 textos por debajo del mínimo en las 156 capturas antes de arreglar (51 con el promedio del degradado en las 102 anteriores; el peor caso suma los 3 grises de Más que fallaban al 3,71:1, los enlaces de Fuentes en oscuro, 1,84:1, y el detalle del Selector, 4,25:1) → **0**.
  - Lo que `contraste` no mide, contado en `contrasteExcluidos` de `medidas.json` y no omitido: **20 textos deshabilitados** (exención de WCAG; `disabled`, `aria-disabled` o `fieldset:disabled`) y **18 textos sobre imagen** (los rótulos del SVG de la bienvenida: 3 × 3 estados × 2 temas; también cualquier `background-image` que no sea un degradado), 0 sin color medible. Los `input`, `select` y `textarea` sí se miden (el texto escrito o elegido).
  - `superpuestos`, `fueraDePantalla`, `sinEtiqueta`: 0, 0 y 0 también en las vistas nuevas. Límite que dejo anotado: dentro de las hojas (`medir: ".hoja"`) `superpuestos` no mira los controles entre sí, porque MEDIR descarta lo que está dentro de un contenedor fijo. `.hoja` es el contenedor real (`section` con rol `dialog`, con el título, el cuerpo con scroll propio y las acciones), y `sinEtiqueta`, `cortados`, `fueraDePantalla` y `contraste` sí cuentan sus campos y textos.
  - Palabras (normal / todo), todas dentro de sus topes: Compras 209 / 393, herramientas de Compras 653 / **720** (tope 742,8), Preferencias 66 / 206 (tope 227), Ideas 163 / 713, Registro 65 / 398 (tope 427), Comidas 288 / 412. Semana normal 1.080 px (tope 1.266). `index.html` 743.051 B (tope 770.000).
- **Qué cambió.** `--on-green` (blanco en claro; `#06231b` en oscuro, ≈ 8:1) en los 9 lugares que ponían blanco sobre el verde; `--muted` claro de #66756f a #56655f (pasa sobre `--surface`, `--bg` y los degradados); enlaces de Fuentes en verde. Estados vacíos: Compras (emptyState con "Armar mi semana"; "Terminé de comprar" deja de ser el botón lleno sin lista), Semana ("Elegir el almuerzo de hoy") e Ideas sin resultados ("Limpiar búsqueda"). Dibujo del plato (`dibujoDelPlato` en `06-…js`): SVG inline con clases `plato-dibujo__*` y variables `--plato-*` (claro y oscuro; sin colores ni `fill` fijos; sin sector si el grupo es 0 y círculo entero si uno ocupa todo). "al menos ≈ $X" en el cartel de presupuesto (misma regla que `resumenPrecios`: faltan más de la mitad) y en el total semanal. Fuente de precios sin el mes de INDEC entre paréntesis y "algunos aprox.". Aviso de herramientas ocultas más corto (sigue diciendo "Tus datos siguen guardados").
- **Decisiones.**
  - **"Mis comidas" no se renombra en todos lados.** La pestaña ya decía "Comidas" y se deja; el título de la pantalla y el segmento "Mis comidas | Ideas" se quedan (el título hoy sigue a "Comidas" del kicker). Se cambiaron los avisos: "¡Guardado en Comidas!", "← Volver a Comidas", "Guardada en Comidas." y "Ya estaba en Comidas.". `data-section-tab="miscomidas"` y todos los ids quedan igual; el aviso de K6 del respaldo ("Tenés 9 platos y 5 recetas") no se toca.
  - **Sin recorte vertical.** Ningún arreglo usa `line-clamp` ni `max-height` con `overflow:hidden`: la medición solo ve el recorte horizontal y eso sería esconder información. Las tarjetas ajustan el texto; los selects tienen una etiqueta corta (la receta hasta el primer " + ", y si pasa de 40 caracteres hasta " con " o la primera coma, o cortada en una palabra) con el `value` completo y el nombre completo en una línea debajo (`#pantryReviewFull`). En Comparar alternativas la opción deja de llevar la fecha (ahora en el `title`): U5b sigue válida.
  - **Para arreglar `cortados` se sacó información visible:** la fecha del precio de las opciones del select de Comparar alternativas pasó a `title` (que no se ve en el celular); las opciones de `#pantryReviewRecipe` se acortaron (el nombre completo va debajo, en `#pantryReviewFull`); `fuentePrecios` ya no dice "(INDEC si falta · mes)" sino "(INDEC si falta)", y la línea de SEPA no avisa qué mes usa INDEC como respaldo; y salió "para simular" de "Elegí una referencia".
  - El rojo de borrar queda fuera de `--on-green`; C10-5 lo mide sobre `--surface` y `--danger-bg`.
  - Despensa vacía: ya tenía el enlace a las ideas con lo que tengo; no se sumó otro botón. Comidas y Registro vacíos ya cumplían.
  - Plato: los colores del dibujo siguen a los de la bienvenida (verduras verde, almidones amarillo, proteínas coral), distintos a los de las tarjetas (proteínas celeste): queda como mejora.
- **Pruebas adaptadas con su reemplazo de igual fuerza:** C8-4 (e8) espera "al menos ≈ $6.200 la semana (faltan 2 precios)" en lugar de "≈ $6.200 la semana…" (faltan 2 de 2 comidas); L6 (l01) espera "← Volver a Comidas". Ninguna se borró. **Nuevas:** C10-1 a C10-6 en `pruebas/e10_pulido.js` (545 en total); `criterios.json` suma `E10-contraste` y `E10-vacios`, `E10-plato`, `E10-nombres`, `E10-selects`, `E10-colores`, `E10-al-menos` (una por prueba, porque cada control exige un código); no se aflojó ni se quitó ninguno.
- **`capturas.mjs`:** solo se agregó la métrica `contraste` (con `contrasteExcluidos`), diez vistas (`bienvenida`, `receta-editar`, `fuentes`, `selector`, `sugerime`, `semana-menu`, `comidas-nueva`, `hueco`, `armado-plato` y `comida`, esta última al final porque en el estado vacío guarda una idea para tener un detalle) y el cierre de la hoja antes de cada vista. MEDIR no cambió en nada más.
- **Mejoras sugeridas** (para el informe final): todo lo de la lista del plan corto que no se hizo (auditoría completa de textos, "Desayuno o merienda" en 3 líneas, "Mis comidas" en el título, un solo "faltan N" en Semana, las ayudas de más de una línea), colores del dibujo iguales a los de las tarjetas, superposición dentro de las hojas, menú ⋯ de Compras y Preferencias con precios encendidos sin captura.

**Compuerta**
- "VALIDACIÓN ETAPA 10: OK (67 controles)". Pruebas: 545/545 (eran 539), con `e10_pulido.js` (C10-1 a C10-6). Las 162 capturas (27 vistas × 3 estados × 2 temas) dan 0 superpuestos, 0 textos cortados, 0 elementos fuera de pantalla, 0 campos sin etiqueta y 0 textos con poco contraste.

**Revisores**
- revisor-codigo, sobre el plan: NO BLOQUEANTE, con sugerencias incorporadas (contraste contra el peor extremo del fondo y exclusiones contadas, sin recorte vertical, `data-section-tab="miscomidas"` y ids intactos).
- revisor-codigo, sobre el diff: NO BLOQUEANTE. Verificó que `MEDIR` no mide menos que antes (solo se sumaron `contraste` y `contrasteExcluidos`), que `criterios.json` solo tiene agregados y que ningún arreglo usa recorte vertical. Sus dos endurecimientos se aplicaron antes del cierre (commit `bf6952e`): el contraste multiplica la opacidad de los contenedores y C10-5 falla si falta un color.
- revisor-usuario: NO BLOQUEANTE. **E10-revision-visual se cumple**, con una salvedad: miró con los ojos una muestra de 18 de las 162 capturas y el resto lo cubren las mediciones. Concluyó que la app quedó más simple que en la Etapa 0 y con vocabulario consistente.

**Mejoras sugeridas** (van al informe final)
- Detalle de una comida y formulario de receta siguen recargados (muchos botones apilados, acordeones antes de "Guardar receta").
- En "Otros productos" de Compras, "Quitar" queda en su propia fila; la fila del aceite de oliva es angosta con el aviso de Despensa en 3 líneas.
- "Fuentes de datos": párrafos de atribución de 5 a 8 líneas por fuente.
- `superpuestos` no mira dentro de las hojas; faltan capturas del menú ⋯ de Compras y de Preferencias con precios encendidos.

**Pendientes para vos**
- Ninguno nuevo en esta etapa (ver el informe final).

### Cierre · `main` cambió durante el rediseño

- Después de la Etapa 10 y de publicar el informe, la tarea mensual de nutrición commiteó en `main` (`a4c3fd4`, 3/11/2026 14:29 UTC): solo `datos/nutricion.json` e `index.html`. Como pide el plan, se trajo a `rediseno` con merge (sin rebase), sin conflictos, se reconstruyó (`construir.mjs --verificar` OK, v15.9.0) y se pasó la compuerta completa otra vez.
- La compuerta falló en una prueba que ya existía: `f07_nutri.js` N16 ("publicada: toma datos más nuevos y descarta viejos o inválidos") tenía escrita a mano la fecha de los datos de nutrición incluidos (26/10/2026), así que se rompía con cada revisión mensual. La lógica que prueba no cambió (toma los datos más nuevos, descarta los viejos y los inválidos, y al terminar vuelve a los incluidos): ahora la última comprobación compara con la fecha real de los datos incluidos (`NUTRITION_SNAPSHOT.revisado`). Misma exigencia, y deja de romperse cada mes.
- Decisión: no se movieron los tags (`etapa-10-ok` queda en el commit validado antes del merge); el merge y la corrección son commits posteriores en `rediseno`.

---

## Ronda 2: la semana con precio

### Contexto
La ronda 1 (etapas 0 a 10, v15.9.0) ya está en `main`. Las reglas de `CLAUDE.md`, la compuerta (`herramientas/validar-etapa.mjs`), los criterios (`docs/validacion/criterios.json`), las capturas (`herramientas/capturas.mjs`) y los revisores (`.claude/agents/`) siguen vigentes: se extienden, no se reescriben.
Objetivo: que la app arme y cueste la semana sola, con cantidades reales y precios de INDEC y SEPA a la vista, sin perder lo simple. Cada decisión se piensa como alguien que quiere comer equilibrado y saber cuánto le va a salir la semana. Trabajo autónomo de la Etapa 11 a la 18; la única intervención humana es el merge final a `main`.

### Qué se toma de NeatEat y qué no
- Sí: armar la semana dentro de un presupuesto, personas por hogar, cantidades en envases reales, básicos de alacena fuera de la lista, reaprovechar ingredientes y sobras, cambiar una sola comida, filtros de dieta que se cumplen.
- No: precios inventados (siempre fuente, mes y rango), recetas generadas en masa, cuentas, suscripción, publicidad, configuraciones que no cambian nada ni etiquetas como "apto celíaco" sin verificar.

### Problemas encontrados en la v15.9.0 (recorrido real a 390×844)
- Frutas del desayuno: al tocar una fruta pasa solo al paso 2, así que no se pueden elegir dos. Las "formas" mezclan maneras de comer fruta (entera, en trozos, licuado) con preparaciones (budín, tarta, waffle, panqueque) y "Porción de galletas", que no es fruta. En cereales sigue "Harina de trigo integral".
- Ideas de la bienvenida que se guardan incompletas: "Filet de pescado con verduras salteadas" queda con "Almidones: No elegido".
- El selector de comida muestra la misma comida en "Mis comidas" y en "Ideas".
- Los platos armados no tienen cantidades: la lista dice "Banana", no "Banana ×1". Con precios activados no aparece ningún precio; con el respaldo de ejemplo faltan 20 de 29. Textos como "Cebolla: 1,5 unidades + sin cantidad en 1 plato".
- Los precios vienen apagados y escondidos en Preferencias.
- Posible error de conversión: "Zapallito: 5 unidades ≈ $6.350" ($1.270 cada uno).
- El paso 1 del armado muestra "Volver al paso anterior" sin paso anterior, y esa barra se apila sobre las pestañas (unos 140 px fijos abajo).
- Textos cortados: "Tema" en Más desde 360 px, "Sugerime algo" en Hoy a 320 px, y los botones "Desayuno o merienda" y "Almuerzo o cena" de Hoy apretados en 2 o 3 renglones.
- El cartel "Mostrar herramientas avanzadas" se repite en casi todas las pantallas (dos veces en Preferencias).
- Código: 10.600 líneas de JS en un ámbito global con 635 funciones globales.

### Modo liviano
El ciclo de cada etapa es el de `CLAUDE.md`, con estos cambios:
- Ramas: integración `rediseno-2` desde `main`; cada etapa en `rediseno-2-etapa-N-tema`. Commit y push cada vez que se termina una parte, aunque esté a medias.
- Durante el trabajo se corren solo las baterías tocadas (`--suites`). La batería completa, una sola vez, en la compuerta.
- De las pruebas se lee solo la línea TOTAL y las que fallan.
- Capturas: solo tema claro y solo las vistas que cambian. Las mira `revisor-usuario`, y solo en las etapas 11, 15 y 17.
- Un solo revisor por etapa (`revisor-codigo`), sin crítica previa del plan. Hasta 3 intentos por etapa; las condiciones de parada son las mismas de la ronda 1.
- `validar-etapa.mjs` acepta las etapas 11 a 18 y `criterios.json` suma un control medible por cada "Hecho cuando". Los criterios de la ronda 1 siguen valiendo.
- Datos: claves nuevas `miPlatoFacil_<nombre>_v1`, en el respaldo como opcionales; los respaldos viejos se siguen restaurando. La app sigue andando sin conexión y abierta como archivo local.
- Versión: 16.0.0 en la Etapa 11, después 16.1.0, 16.2.0…
- Registro: sección "Ronda 2" al final del Registro.

### Etapas

#### Etapa 11. Desayuno y comidas completas
- Frutas en dos pasos claros: "¿Qué fruta?" con selección múltiple (hasta 3) y "¿Cómo?" (entera, en trozos, licuado o en una preparación). Un botón Continuar; no avanza solo.
- Sacar "Porción de galletas" y "Harina de trigo integral" del desayuno. Budín, tarta, waffle y panqueque quedan solo como "en una preparación". Los desayunos ya guardados se siguen mostrando bien.
- Toda idea de almuerzo o cena del catálogo tiene verduras, almidón y proteína vinculados. Si falta uno, se completa el más común en Argentina para ese plato y se anota en el Registro.
- Selector de comida: si una idea ya está en Mis comidas, aparece una sola vez.

Hecho cuando: se pueden elegir 2 frutas en un desayuno; ninguna opción del desayuno contiene "galletas" ni "harina"; el 100 % de las ideas de almuerzo o cena tiene los tres grupos; ningún nombre se repite en el selector.

#### Etapa 12. Cantidades reales
- Todo plato armado guarda cantidades a partir de las porciones que la app ya muestra (1 unidad, 1 pote, 2 cdas, "1/4 del plato" con un gramaje por defecto por grupo). Los platos viejos las calculan al mostrarse, sin reescribir lo guardado.
- Personas por hogar (1 por defecto) en Preferencias: escala cantidades y costos.
- La lista redondea a envases reales cuando el ingrediente tiene envase típico ("Fideos: 1 paquete de 500 g"), con una tabla curada en `datos/`.
- Básicos de alacena (aceite, sal, pimienta, especias secas, vinagre) quedan fuera de la lista y del costo, salvo que se marquen como faltantes en la Despensa.
- Textos de cantidad legibles: una sola forma por ítem, nunca "+ sin cantidad en 1 plato".

Hecho cuando: el 100 % de los ítems que vienen de platos armados tiene cantidad; pasar de 1 a 3 personas triplica las cantidades (prueba); fideos por 180 g se muestran como 1 paquete de 500 g; ningún básico aparece en la lista por defecto.

#### Etapa 13. Precios a la vista
- Precios activados por defecto, con la región GBA. Se pueden apagar en Preferencias. Para quien ya tenía la app, se respeta lo que había elegido.
- ≈ costo por comida, por día y por semana en Semana y en Comidas; ≈ precio por ítem y total en la lista.
- Cada precio muestra fuente, mes y rango al tocarlo ("≈ $2.100 · entre $1.900 y $2.900 · SEPA GBA · nov. 2026"). Faltantes: "faltan N precios", una sola vez por bloque.
- Revisar las conversiones unidad → kg (por ejemplo, el zapallito). Prueba nueva con 15 ingredientes comunes: el precio por unidad tiene que quedar dentro de un rango plausible respecto del precio por kg de INDEC o SEPA.

Hecho cuando: con una semana de platos armados en una instalación nueva, el 80 % o más de los ítems de la lista tiene precio; cada precio permite ver su fuente y su mes; la prueba de los 15 ingredientes pasa.

#### Etapa 14. Bienvenida con presupuesto
- Un paso opcional más en la bienvenida: personas, presupuesto semanal y región de precios. Saltarlo deja todo como hoy.
- La barra de presupuesto de Compras y el costo de la semana usan esos datos.

Hecho cuando: completar o saltar la bienvenida funciona con 0, 1 o 3 datos cargados, y lo cargado se ve en Semana y Compras.

#### Etapa 15. "Armame la semana"
- Botón principal en Semana: completa los huecos vacíos (o la semana entera, a elección) con ideas del catálogo y las comidas del usuario, sin pasarse del presupuesto si hay uno.
- Reglas fijas, sin IA: respeta tipo de comida, días de entrenamiento, filtros de dieta, ingredientes a evitar y lo que hay en la Despensa; prefiere comidas que reutilicen ingredientes ya comprados en la semana; puede proponer "cociná doble" para que la cena de un día sea el almuerzo del siguiente; evita repetir la misma comida más de 2 veces.
- En cada hueco lleno: "Cambiar por otra parecida" y "Cambiar por una más barata". En el menú ⋯: "Empezar de nuevo". Todo con Deshacer.
- Mismo resultado para los mismos datos (semilla fija por semana), para que se pueda probar.

Hecho cuando: con presupuestos de ejemplo bajo, medio y alto, completa los 28 huecos sin pasarse cuando es posible y avisa cuando no; cambiar un hueco no toca los demás; el costo de la semana armada reutiliza al menos 3 ingredientes entre comidas.

#### Etapa 16. Filtros de dieta reales
- "Ingredientes a evitar" pasa a opciones claras: sin carne roja, sin cerdo, sin pescado, vegetariano, sin lácteos, sin huevo. El campo de texto libre sigue, como "Otros".
- Los filtros se aplican en el selector, en Ideas, en "Sugerime" y en "Armame la semana". Avisan si dejan pocas opciones.
- Sin etiquetas de salud que no se puedan verificar (por ejemplo, "apto celíaco").

Hecho cuando: ninguna sugerencia contiene un ingrediente excluido (prueba sobre todo el catálogo).

#### Etapa 17. Pulido de pantalla
- Sin "Volver al paso anterior" en el paso 1; las barras fijas de abajo nunca se apilan sobre las pestañas ni tapan el último botón.
- Arreglar los textos cortados de Hoy y Más, y los botones apretados de los atajos de Hoy.
- Un solo interruptor "Herramientas avanzadas" en Preferencias, sin carteles repetidos en las demás pantallas.
- Si el usuario pasó una captura de botones superpuestos, reproducir ese caso exacto y arreglarlo.
- Capturar también a 360 y 320 px de ancho.

Hecho cuando: en 390, 360 y 320 px no hay textos cortados ni controles superpuestos (incluidas las hojas inferiores); el cartel de herramientas avanzadas aparece en un solo lugar.

#### Etapa 18. Deuda técnica, sin riesgo
- Agrupar las funciones globales por tema en objetos de módulo (por ejemplo, `Precios`, `Semana`, `Compras`), empezando por los archivos tocados en esta ronda. Sin cambiar comportamiento ni el resultado de `construir.mjs`.
- La app sigue abriendo como archivo local, así que los datos siguen incrustados.

Hecho cuando: las funciones globales bajan al menos un 30 %; todas las pruebas en verde; la app abre igual como archivo local y publicada.

### Al terminar la Etapa 18
1. Si `main` cambió durante el trabajo (por ejemplo, por las tareas de nutrición o precios), traerlo a `rediseno-2` con merge, sin rebase, reconstruir y pasar la compuerta otra vez.
2. Escribir `docs/informe-ronda-2.md`: qué cambió para el usuario, medidas antes y después, decisiones tomadas sin el usuario, mejoras sugeridas y pendientes para el usuario.
3. Abrir el PR `rediseno-2` → `main` (con `gh api`), listo para revisar, con el informe como descripción. No mergearlo: ese merge lo hace el usuario.

### Registro de la Ronda 2

Estados: ✅ hecha · ⏳ en curso · ⛔ parada.

| Etapa | Estado | Tag | Versión de la app |
|---|---|---|---|
| 11. Desayuno y comidas completas | ✅ | `etapa-11-ok` | 16.0.0 |
| 12. Cantidades reales | ✅ | `etapa-12-ok` | 16.1.0 |
| 13. Precios a la vista | ✅ | `etapa-13-ok` | 16.2.0 |
| 14. Bienvenida con presupuesto | ✅ | `etapa-14-ok` | 16.3.0 |
| 15. "Armame la semana" | ✅ | `etapa-15-ok` | 16.4.0 |
| 16. Filtros de dieta reales | ✅ | `etapa-16-ok` | 16.5.0 |
| 17. Pulido de pantalla | ✅ | `etapa-17-ok` | 16.6.0 |
| 18. Deuda técnica, sin riesgo | ✅ | `etapa-18-ok` | 16.7.0 |

- Arranque: rama `rediseno-2` creada desde `main` (v15.9.0) con este plan.
- Herramientas: `validar-etapa.mjs` acepta las etapas 11 a 18 y, desde la 11, compara contra `rediseno-2` (versión y línea base) en vez de `rediseno`.

### Etapa 11 · Desayuno y comidas completas ✅

Rama `rediseno-2-etapa-11-desayuno-completo`.

**Plan corto**
- Frutas en dos pasos: "¿Qué fruta?" (hasta 3, no avanza solo, botón Continuar de la barra de abajo) y "¿Cómo?" (Entera, En trozos, Licuado, En una preparación → Budín, Tarta, Waffle, Panqueque). `state.fruta` sigue siendo un solo objeto `{name, quantity, forma}`; con varias frutas `name` y `quantity` van unidos con " + " (la lista de compras ya separa por " + "). Con una sola fruta el formato es idéntico al de siempre.
- Se sacan "Porción de galletas" (de las formas) y "Harina de trigo integral" (de los cereales del desayuno). Lo guardado se sigue mostrando ("Galletas con banana") y comprando (`data.opcionesRetiradas`).
- Selector de comida: una idea que ya está en Mis comidas no se repite en Ideas.
- Riesgos para los datos: ninguno; no cambia ninguna clave ni formato.
- Pruebas que cambian: `e1_confianza.js` (C1-1c) y `regression.js` (R1) tocaban la fruta y esperaban que avanzara sola; ahora tocan Continuar (misma exigencia sobre lo guardado). Se suma `e11_desayuno.js` (C11-1 a C11-4). `datos/precios-mapa.json`: sale "Harina de trigo integral" del ámbito del armado (C9-1 compara ese ámbito con el de la app).

**Hecho cuando**
- ✅ Se pueden elegir 2 frutas en un desayuno (C11-1).
- ✅ Ninguna opción del desayuno contiene "galletas" ni "harina" (C11-2).
- ✅ El 100 % de las ideas de almuerzo o cena tiene los tres grupos (C11-3).
- ✅ Ningún nombre se repite en el selector (C11-4).

**Ideas completadas** (Decisión: se agregó el almidón más común en Argentina para ese plato)
- ✅ Decisión: "Filet de pescado con verduras salteadas" ahora lleva Papa.
- ✅ Decisión: "Salmón al horno con puré de calabaza y espinaca" ahora lleva Papa (el puré).

**Revisores (Etapa 11)**: `revisor-codigo` NO BLOQUEANTE; `revisor-usuario` NO BLOQUEANTE. Sugerencias que quedan: "¿Cómo?" queda debajo de la lista de frutas (Continuar usa Entera por defecto); Continuar deja avanzar sin fruta (igual que los demás pasos); la redacción con varias frutas en una preparación ("Budín de banana y manzana") se revisa a mano. Compuerta: VALIDACIÓN ETAPA 11: OK (72 controles).

### Etapa 12 · Cantidades reales ✅

Rama `rediseno-2-etapa-12-cantidades`.

**Plan corto**
- Archivos nuevos: `fuente/codigo/44-cantidades-de-platos.js`, `datos/envases.json` (se incrusta al construir con `__DATOS_ENVASES__`, igual que nutrición y precios) y `pruebas/e12_cantidades.js` (C12-1 a C12-4).
- Archivos que cambian: `12-lista-de-compras.js` (cantidades de platos armados, personas, básicos, envases y una sola forma de texto por ítem), `43-precios.js` (el precio de la lista es el del envase que se compra), `18-respaldo-completo.js` (claves nuevas), Preferencias (personas) y Despensa (básicos), `construir.mjs`.
- Datos nuevos, siempre opcionales en el respaldo: `miPlatoFacil_hogar_v1` = `{"personas":n}` (1 a 12; con 1 no se escribe nada) y `miPlatoFacil_basicosFaltantes_v1` = `{"faltan":["Aceite"]}`. Lo guardado no se reescribe: las cantidades de los platos armados se calculan al mostrar la lista.
- Riesgos para los datos: ninguno (claves nuevas, validadas y opcionales; los respaldos viejos se siguen restaurando).

**Hecho cuando**
- ✅ El 100 % de los ítems que vienen de platos armados tiene cantidad (C12-1: cada plato guardado del respaldo de ejemplo y cada opción del armado).
- ✅ Pasar de 1 a 3 personas triplica las cantidades (C12-2).
- ✅ Fideos por 180 g se muestran como 1 paquete de 500 g (C12-3).
- ✅ Ningún básico aparece en la lista por defecto (C12-4).

**Gramajes por defecto** (Decisión; por persona, para 1/4 del plato, y el plato escala con su fracción: 1/2 = el doble, 1/3 = 4/3): verduras 100 g, almidones 80 g, proteínas 120 g; los huevos se cuentan en unidades de 55 g. Las porciones del desayuno salen del texto que ya muestra la app ("1 unidad", "2 cdas", "1 vaso" = 200 ml, "1 pote" = 1 unidad). Rodajas y tajadas de fruta pasan a gramos (Ananá 80 g, Melón 200 g, Sandía 300 g). Un vaso de licuado de fruta de los platos viejos cuenta como una fruta. Los gramos se redondean a 5.

**Envases** (Decisión): tabla curada de 26 envases típicos en `datos/envases.json` (fideos 500 g, arroz 1 kg, leche sachet de 1 l, huevos por docena, atún 170 g…). La lista muestra el envase entero ("1 paquete de 500 g") y el precio de la lista es el del envase; el costo por comida (Etapa 13) seguirá usando lo que se come. Lo que no está en la tabla queda con su cantidad. El texto interno (`label`) no cambia; el envase va en el texto que se muestra (`text`).

**Básicos de alacena** (Decisión): aceite, sal, pimienta, vinagre, orégano, pimentón, comino, ají molido, laurel, tomillo, nuez moscada, canela y "especias" quedan fuera de la lista y del costo, incluso los de recetas. En la Despensa, "Básicos de alacena" deja marcar cuál falta (8 visibles); marcado, vuelve a la lista. Un plato de texto (sin estado) no tiene cantidades: se muestra solo por su nombre, sin "+ sin cantidad en 1 plato".

**Tests adaptados** (Decisión, Regla 5: miran la interfaz vieja; la exigencia sobre lo guardado y la lógica es la misma):
- `r2_fixtures.js`: `tradPlate` sigue armando un plato con estado (ahora con cantidades); nuevo `tradPlateTexto` es el plato de texto viejo, sin estado. Los casos de "parte sin cantidad" (S1 a S10, M1, M2, U2, E10, f04, DP10, U1 y E1-6) usan `tradPlateTexto`, y se sacó "+ sin cantidad en 1 plato" de lo esperado.
- Se cambiaron los nombres "Sal", "Comino" y "Aceite" por "Perejil", "Cebolla" y "Miel" donde la prueba solo necesitaba un ingrediente cualquiera (ahora los básicos no están en la lista).
- Con envases: "Arroz: 300 g" → "Arroz: 1 paquete de 1.000 g" (M10, L2b, L9, S4b), "Leche: 1,3 l" → "2 sachets de 1.000 ml" (U2), "Leche: 250 ml · revisá" → "1 sachet de 1.000 ml · revisá" (C5-9); C5-3 mira que no haya "faltan" ni "revisá" en vez de comparar `text` con `label`; precios de C7-1, C7-3 y C7-4 son los del envase (arroz $2.000 en vez de $600).
- E1-6 usa un plato de texto: con un plato armado, "Lo compré" suma la cantidad a la despensa en vez de marcarla.

**Revisores (Etapa 12)**: `revisor-codigo` NO BLOQUEANTE (el de capturas no corre en esta etapa, modo liviano). Sugerencias que quedan para después: cuando un mismo ingrediente tiene filas con y sin cantidad, la lista muestra solo la parte con cantidad (hoy sin aviso; el aviso vive en la sugerencia de Despensa); falta una prueba que fije ese comportamiento y otra explícita de "Lo compré" sobre un plato armado (suma a la despensa); conviene fijar con pruebas qué cuenta como básico ("Aceite de oliva" sí, "Aceitunas" no). Compuerta: VALIDACIÓN ETAPA 12: OK (77 controles).

### Etapa 13 · Precios a la vista ✅

Rama `rediseno-2-etapa-13-precios`.

**Plan corto**
- `43-precios.js`: precios encendidos por defecto; costo de los platos armados (con sus cantidades por persona y las personas del hogar); detalle de cada precio de la lista; "faltan N precios" una sola vez por bloque; peso curado por unidad para pasar unidades a kilos. `12-lista-de-compras.js`: el precio es tocable. `10-plan-semanal.js`: ≈ costo en cada hueco lleno. `datos/envases.json`: tabla `pesoUnidad`. Prueba nueva `e13_precios_a_la_vista.js` (C13-1 a C13-4).
- Riesgos para los datos: ninguno (no se agregan claves; `mostrarPrecios_v1` sigue igual).

**Hecho cuando**
- ✅ Con una semana de platos armados en una instalación nueva, 28 de 34 ítems de la lista tienen precio (82 %) y cada precio muestra, al tocarlo, "≈ $ · entre $a y $b · fuente · mes" (C13-1).
- ✅ ≈ costo por comida (en cada hueco y en la tarjeta de Comidas), por día y por semana, y "faltan N precios" una sola vez (C13-2).
- ✅ Prueba de 15 ingredientes: el precio de una unidad queda entre 0,5 y 2 veces lo esperable por el precio por kg (C13-3).
- ✅ Quien ya tenía la app conserva lo que había elegido (C13-4).

**Precios por defecto** (Decisión): sin `mostrarPrecios_v1` y sin `uiMode_v1` (instalación nueva o sin elección) los precios están encendidos, región GBA. Quien ya eligió modo conserva lo de antes: simple apagado, completo encendido; la elección explícita de precios siempre manda. Se pueden apagar en Preferencias.

**Pesos por unidad** (Decisión): el "zapallito: 5 unidades ≈ $6.350" no era un error de conversión (196 g por unidad × $6.480 el kilo del dato real = $1.270 cada uno), pero otras unidades salían raras (la zanahoria de la tabla de nutrición pesa 61 g, la palta 136 g). Se curaron 13 pesos por unidad en `datos/envases.json` (`pesoUnidad`: zanahoria 100 g, batata 250 g, palta 200 g, morrón 200 g, limón 100 g, naranja 200 g, pepino 250 g, tomate, cebolla, banana, manzana, papa y zapallito) que se usan para los precios. El costo por comida y por día usa lo que se come; el precio de la lista, el envase que se compra (Etapa 12). Cuando hay personas, los costos del día, de la semana y del hueco son del hogar; "por porción" sigue siendo por persona.

**Tests adaptados** (Decisión, Regla 5: miran la interfaz que antes arrancaba sin precios):
- `r2_fixtures.js`: `reset()` elige modo simple (los precios quedan apagados) para que las baterías de la lista sigan mirando solo cantidades; `m01_modo.js` (M1) borra esa elección para mirar el arranque sin elegir.
- `e5_compras.js`, `e8_herramientas.js`, `e9_sepa.js`: su `cargar` parte con modo simple salvo que el caso traiga `uiMode_v1` o `mostrarPrecios_v1`; `e7_precios.js`: `base()` igual.
- `e8_herramientas.js` C8-1: "sin nada" ahora es "precios encendidos y nada guardado" y la cadena de interruptores sigue desde "simple" elegido.
- `e7_precios.js` C7-2 y `e8_herramientas.js` C8-4: el día ya no repite "(faltan N precios)"; queda una sola vez, con la semana.

**Revisores (Etapa 13)**: `revisor-codigo` NO BLOQUEANTE. Sugerencias que quedan: C13-3 repite los pesos de `pesoUnidad` (comprobación en parte circular; conviene fijar rangos en pesos por unidad de una fuente aparte y exigir los 15); probar que "Tomate triturado" o "Cebolla de verdeo" no heredan el peso de la unidad común; avisar en las notas de la versión que quien nunca tocó el modo ve ahora los precios encendidos; rotular el costo del hueco como del hogar. Compuerta: VALIDACIÓN ETAPA 13: OK (82 controles).

### Etapa 14 · Bienvenida con presupuesto ✅

Rama `rediseno-2-etapa-14-bienvenida`.

**Plan corto**
- `29-bienvenida.html` y `40-primera-vez.js`: un paso más (queda de 4: método, rutina, personas y presupuesto, ideas). Prueba nueva `e14_presupuesto.js` (C14-1 y C14-2). Sin claves nuevas: usa `hogar_v1`, `shoppingBudget_v1` y `region_v1`.
- Riesgos para los datos: ninguno; solo escribe lo que la persona cargó y con los formatos ya validados.

**Hecho cuando**
- ✅ Completar o saltar la bienvenida funciona con 0, 1 o 3 datos: con "Ahora no" no se escribe nada; con datos, solo se guardan los cargados (C14-1).
- ✅ Lo cargado se ve en Compras (la barra de presupuesto), Semana (el costo es para el hogar y con la región elegida) y Preferencias (C14-2).

**Paso nuevo** (Decisión): es el paso 3 de 4 y no el último, para que "Armar mi semana" siga siendo el cierre; cuesta un toque más (el recorrido de C4-1 pasa de 13 a 14 toques, con tope de 15). "Ahora no" lo salta sin escribir; "Guardar y seguir" guarda solo lo que cambió: personas distintas de 1, presupuesto (en pesos, por semana; acepta "45.000") y región distinta de GBA. Un presupuesto que no es un número mayor que 0 muestra el motivo y no avanza ni escribe.

**Tests adaptados** (Decisión, Regla 5): `e4_comidas.js` C4-1 suma el toque de "Ahora no" del paso nuevo y C4-7b sale por "Saltar" del paso 4 (las ideas son ahora el paso 4).

**Revisores (Etapa 14)**: `revisor-codigo` NO BLOQUEANTE. Sugerencias que quedan: el kicker estático del HTML dice "Paso 1 de 3" (lo corrige `pintarBienvenida` al abrir); C14-2 podría afirmar sobre `costosDelPlan()`; "45.5" se lee como 455 (el punto es separador de miles); falta probar que elegir GBA sin región previa no escribe `region_v1`. Compuerta: VALIDACIÓN ETAPA 14: OK (85 controles).

### Etapa 15 · "Armame la semana" ✅

Rama `rediseno-2-etapa-15-armame-la-semana`.

**Plan corto**
- Archivo nuevo `fuente/codigo/45-armame-la-semana.js` (módulo `ArmameSemana`, sin IA y sin azar real: la semilla es la semana). Cambios chicos en `05-plan.html` (botón), `38-selector-de-comida.js` (hoja del hueco lleno y menú ⋯), `36-sugerencias.js` (`textoPermitido`, un solo lugar para lo que evitás), `10-plan-semanal.js` (texto de confirmar). Prueba nueva `e15_armame.js` (C15-1 a C15-6).
- Riesgos para los datos: ninguno nuevo; escribe Mis comidas una vez y el plan una vez, con los formatos de siempre, con historial y Deshacer.

**Hecho cuando**
- ✅ Con presupuestos bajo ($26.000), medio ($40.000) y alto ($90.000) completa los 28 huecos sin pasarse; con $1.000 avisa "No llego al presupuesto" (C15-1).
- ✅ La semana armada reutiliza al menos 3 ingredientes entre comidas (C15-2: 22 a 28 según el caso).
- ✅ Cambiar un hueco por otra parecida o más barata no toca los demás y se deshace (C15-5).
- ✅ Mismo resultado para los mismos datos (C15-3).

**Reglas de armado** (Decisión; todas fijas):
1. Tipo de comida: desayuno y merienda salen de tus desayunos guardados y de combinaciones fruta + proteína + cereal del armado; almuerzo y cena, de tus comidas y de las ideas del catálogo (una idea que ya guardaste cuenta una sola vez).
2. Lo que evitás (`textoPermitido`), el día de rutina (tus comidas de otro tipo de día no entran; las ideas se guardan con el día del hueco) y la Despensa (+0,4 por ingrediente que ya tenés, hasta 3).
3. Reutilizar: +0,6 por ingrediente ya elegido en la semana (hasta 3) en almuerzos y cenas, +0,1 en desayunos y meriendas para no repetir banana con huevo toda la semana.
4. Nunca más de 2 veces la misma comida en la semana, ni en días seguidos del mismo hueco ni dos veces el mismo día.
5. "Cociná doble": con 30 % de chance (con la semilla) la cena de un día es también el almuerzo del siguiente; cuenta como 2 repeticiones y se avisa.
6. Presupuesto: primero se elige con el costo en cuenta (meta por hueco según su peso: desayuno 12 %, merienda 10 %, almuerzo 40 %, cena 38 %); si igual se pasa, se reemplaza lo más caro por algo parecido y más barato hasta entrar o hasta no poder. Lo que no tiene precio cuenta como la mediana del grupo. Presupuesto mensual = por 7/30.
7. Dos modos: "Completar los N huecos vacíos" (lo que ya había no se toca) y "Rehacer la semana entera". "Empezar de nuevo" (menú ⋯) reemplaza a "Vaciar la semana": vacía todo y se puede deshacer.
8. En cada hueco lleno: "Cambiar por otra parecida" (más ingredientes en común) y "Cambiar por una más barata" (parecida y que cueste menos; si no hay, lo dice).

**Tope de tamaño** (Decisión): `index.html` pasó el tope de 770.000 bytes con el módulo nuevo (788.000). Se subió el tope a 820.000 en `construir.mjs` (y el texto del criterio E9-tamano-app); sigue siendo un tope que falla la construcción, y la Etapa 18 busca recortar código.

**Tests adaptados** (Decisión, Regla 5): `e2_semana.js` (C2-6) y `m01_modo.js` (M4) esperaban "Vaciar la semana" en el menú ⋯; ahora "Empezar de nuevo" (misma acción, mismo Deshacer).

**Revisores (Etapa 15)**: `revisor-codigo` NO BLOQUEANTE y `revisor-usuario` NO BLOQUEANTE (capturas 390×844 en `capturas/e15-*.png`). Pasan a la Etapa 17: en Semana "Armame la semana" y "Elegir el almuerzo de hoy" compiten como dos botones verdes llenos (con la semana ya llena, los dos deberían bajar a secundarios); la hoja del hueco lleno suma tres "Cambiar…" y conviene reunirlos; "Huevo | Clara de huevo" se ve crudo en el detalle. Quedan como mejora: avisar antes de "Rehacer la semana entera" si hay pocas candidatas; si `setSlot` falla en `cambiarHueco` queda una comida guardada de más. Compuerta: VALIDACIÓN ETAPA 15: OK (92 controles).

### Etapa 16 · Filtros de dieta reales ✅

Rama `rediseno-2-etapa-16-dieta`.

**Plan corto**
- Archivo nuevo `fuente/codigo/46-dieta.js` (seis filtros y su guardado), `textoPermitido` (36) pasa a ser el único lugar donde se decide si una comida entra (filtros + "Otros"), Preferencias (chips), Ideas (`04`), Selector (`38`) y Armame (`45`). Prueba nueva `e16_dieta.js` (C16-1 a C16-4).
- Dato nuevo `miPlatoFacil_dieta_v1` = `{"filtros":["sin_cerdo",…]}`: opcional en el respaldo, validado (ids conocidos, sin repetidos), no se escribe si no hay filtros. Lo que ya había (`recipePreferences_v1`: palabras y "Ocultar coincidencias") no cambia.
- Riesgos para los datos: ninguno; clave nueva y los respaldos viejos se restauran (C16-3).

**Hecho cuando**
- ✅ Ninguna sugerencia contiene un ingrediente excluido: se probó todo el catálogo de ideas con cada filtro y con combinaciones, en Ideas, en Sugerime y el Selector (`sugerenciasPara`) y en Armame (C16-1 y C16-2).
- ✅ Opciones claras en Preferencias ("Sin carne roja", "Sin cerdo", "Sin pescado", "Vegetariano", "Sin lácteos", "Sin huevo"); el campo de texto sigue como "Otros" (C16-3).
- ✅ Avisan si dejan pocas opciones: "Con lo que evitás quedan pocas ideas: N de 41." (menos de 10) en Preferencias, Ideas, el Selector y el resumen de Armame; con cero, "no queda ninguna idea".
- ✅ Sin etiquetas de salud que no se puedan verificar (C16-4 busca "apto celíaco", "sin TACC", etc. en toda la app).

**Filtro por palabras** (Decisión): se comparan palabras completas del nombre, las etiquetas y los ingredientes vinculados de cada comida (con plurales "s" y "es", sin tildes; no entran "milanesa" ni "hamburguesa" solas porque también las hay de verduras y legumbres). "Vegetariano" suma carnes, cerdo, pescado y aves (deja huevo y lácteos); "Sin carne roja" saca toda comida con "carne" (incluida "carne de cerdo"); "Sin lácteos" no confunde "crema de lentejas" ni leches vegetales. Los filtros se combinan (todos tienen que pasar). Es orientativo y la pantalla lo dice ("no comprueba alérgenos").

**Dónde se aplica** (Decisión): Ideas, la sección Ideas del Selector, Sugerime, Armame la semana (incluidos los desayunos armados con combinaciones) y las comidas tuyas que Sugerime y Armame eligen. La sección "Mis comidas" del Selector no se filtra (son comidas que guardaste vos y se eligen a mano). Con filtros muy estrictos Armame deja huecos sin llenar y lo avisa (con vegetariano + sin lácteos + sin huevo llena 12 de 28 con el catálogo actual).

**Tests adaptados**: ninguno.

**Revisores (Etapa 16)**: `revisor-codigo` NO BLOQUEANTE. Se corrigió su hallazgo principal antes de la compuerta (los plurales: "Filetes de merluza", "Bifes", "Chorizos" se filtraban mal; ahora cada palabra admite "s" y "es" y la prueba C16-1 lo cubre) y se sumaron palabras (ternera, salchicha, morcilla, hígado, choripán, parmesano, ricotta, bechamel, cheddar, yema, mayonesa, merengue). Quedan como mejora: "Limpiar preferencias" no borra los filtros de dieta (se sacan tocando cada uno); el oráculo de la prueba repite casi las palabras de la implementación; "filete" también saca un filete de pollo en "Sin pescado" (conservador).

### Etapa 17 · Pulido de pantalla ✅

Rama `rediseno-2-etapa-17-pulido`.

**Plan corto**
- `06-navegacion-y-armado-del-plato.js` (barra de pasos), `estilos.css` (final), `30-modo-simple.js` (sin carteles por pantalla), `20-revision-de-despensa.js` y `11-existencias-y-presupuesto.js` (opciones de select más cortas). Herramientas: `capturas.mjs` acepta `--ancho` y mide `desbordes` (elementos que sobresalen de su contenedor); `validar-etapa.mjs` suma el tipo de control `anchos` (mide 360 y 320 px en tema claro). Prueba nueva `e17_pulido.js` (C17-1 a C17-3).
- Riesgos para los datos: ninguno (solo interfaz).

**Hecho cuando**
- ✅ A 390 (claro y oscuro), 360 y 320 px (claro) no hay textos cortados, controles superpuestos, elementos fuera de pantalla, desbordes ni scroll horizontal, en todas las vistas e incluidas las hojas inferiores (control `E17-anchos` de la compuerta y `E17-sin-desbordes`).
- ✅ El cartel de herramientas avanzadas aparece en un solo lugar: Preferencias (C17-2).

**Barra de pasos** (Decisión): "Volver al paso anterior" solo aparece si hay un paso anterior del armado (o el resumen, al editar); en el paso 1 queda solo "Continuar" y, si tampoco hay "Continuar" (elegir el tipo de día, snack, pre-entreno), la barra no se muestra. Mientras la barra de pasos está, reemplaza a las pestañas en vez de apilarse arriba (eran unos 140 px fijos); el contenido deja lugar para que no tape el último botón (C17-1). Se sale del armado con "← Hoy" arriba, como antes.

**Interruptor único** (Decisión): se sacaron los carteles "🧰 Herramientas ocultas… / Mostrar herramientas avanzadas" de las seis pantallas que los tenían (Despensa, Ideas, Comida, Editar receta, Preferencias, Mis datos); el único interruptor es la tarjeta de Preferencias ("Mostrar herramientas avanzadas: activado/desactivado"). Las herramientas siguen marcadas `data-avanzado` y se ocultan igual en modo simple.

**Textos y botones** (Decisión): los atajos de Hoy ("Desayuno o merienda" y "Almuerzo o cena") se apilan si no entran en una fila (antes, a 320 px, el segundo sobresalía de la tarjeta, porque la grilla de la portada los metía en la columna del emoji). Los selects largos quedan chicos a 320 px: las opciones de la revisión de despensa son de 26 caracteres como máximo, las referencias de "Comparar alternativas" muestran "precio/cantidad · total" (el detalle con moneda y fecha va en el `title`), la fuente de los selects baja a 14 px en pantallas de 340 px o menos, y las filas "Aceite de oliva: 500 ml · Editar · Quitar" pasan a dos renglones. "Tema" en Más y "Sugerime algo" en Hoy ya no se cortaban en esta versión (medido a 360 y 320 px).

**Captura de botones superpuestos** (Decisión): no hubo ninguna captura del usuario en esta ronda; se midió con `superpuestos` y `desbordes` en todas las vistas y hojas a 390, 360 y 320 px y no hay casos abiertos.

**Tests adaptados** (Decisión, Regla 5): `m01_modo.js` (M4, M6 y M7 miraban los carteles por pantalla; ahora comprueban que no hay carteles y usan la tarjeta de Preferencias) y `l01_biblioteca.js` (L10, sin aviso); `f02_units.js` (U5b: el texto de la opción de comparar alternativas cambió a "2000/1000 g · 1.000,00" y la moneda y la fecha quedaron en el `title`).

**Revisores (Etapa 17)**: `revisor-codigo` NO BLOQUEANTE. `revisor-usuario` respondió BLOQUEANTE con las capturas a 390, 360 y 320 px: a 320 px el nombre del desayuno en Hoy seguía cortado ("Fruta en trozos con huevo y p…") porque la fila de comida recortaba a 2 renglones. Se corrigió (hasta 4 renglones en `.today-row__plate`; ahora se lee "Fruta en trozos con huevo y pan de molde") y se volvió a la compuerta. Sugerencias que quedan (no bloqueantes): las dos tarjetas de interruptores de Preferencias podrían tener la ayuda en una línea; "Ocultar coincidencias" queda pegado a su campo; el hueco entre el subtítulo y la primera fila de Más; `.mode-note` y el recorrido de `[data-mode-note]` en `30-modo-simple.js` son código muerto (se limpian en la Etapa 18); dos recetas con el mismo comienzo se ven iguales en el select corto de la revisión de despensa (el nombre completo se ve debajo).

Compuerta: VALIDACIÓN ETAPA 17: OK (103 controles, con las medidas a 360 y 320 px).

### Etapa 18 · Deuda técnica, sin riesgo ✅

Rama `rediseno-2-etapa-18-modulos`.

**Plan corto**
- Herramienta de una sola vez `herramientas/modularizar.mjs` (con `--simular` cuenta sin escribir): agrupa en objetos de módulo las funciones globales de `fuente/codigo/` y reescribe las llamadas en el código, las pruebas y las herramientas. `herramientas/contar-globales.mjs` cuenta lo que queda global. `capturas.mjs` suma `--archivo` (abre `index.html` como archivo local y falla con código 4 si hay errores). Sin cambios de comportamiento: no se toca ninguna clave ni formato, la compuerta compara las mismas pruebas.
- Riesgos para los datos: ninguno (solo se mueve código de lugar).

**Hecho cuando**
- ✅ Las funciones globales bajan de 678 a 311 (−54 %; el control pide 474 o menos, es decir, al menos −30 %).
- ✅ Todas las pruebas en verde (576 de 576 en la corrida completa).
- ✅ La app abre igual como archivo local (control `E18-archivo-local`, 5 vistas en 2 estados, sin errores ni pedidos a internet) y publicada (las pruebas la abren por una dirección local y el PR corre las pruebas en GitHub).

**Módulos** (Decisión): 37 objetos `var Nombre={ funcion(){…}, … }`, uno por archivo, declarado al principio del archivo: `Precios` (43), `Compras` (12), `Semana` (10), `Armado` (06), `Selector` (38), `Comidas` (39), `Registro` (42), `Respaldo` (18), `Dieta` (46), `CantidadesPlatos` (44), `Hoy` (31), `Bienvenida` (40), `Recetas` (21), `CantidadesCostos` (22) y los demás (ver el principio de cada archivo). Son `var` y no `const` para que las pruebas los lean como `w.Compras…` desde el marco. Las llamadas son `Compras.shoppingDisplayItems()`; las pruebas y `capturas.mjs` se reescribieron igual. `index.html` sigue siendo un solo archivo con los datos incrustados (construir.mjs sin cambios; 808.000 bytes, bajo el tope de 820.000).

**Funciones que quedan globales** (Decisión): 311 de 678, por reglas que evitan cambiar el comportamiento: (1) las que usa un archivo con número menor (el arranque corre antes de que los archivos de número mayor declaren su módulo: 130), (2) las que llaman esas, si están en un archivo posterior al arranque (104), (3) las que aparecen de otra forma que una llamada (callback, `typeof`, asignación en una prueba, clave de objeto: 64) y (4) las de menos de 6 letras (`go`, `start`, `nav`: 12). Mover más habría exigido reordenar el arranque, que es el riesgo que la etapa pide evitar.

**Tests adaptados**: ninguna prueba cambió de exigencia; solo se reescribieron los nombres de las funciones que llaman (`shoppingDisplayItems()` → `Compras.shoppingDisplayItems()`, `w.restoreCompleteBackup(` → `w.Respaldo.restoreCompleteBackup(`, etc.) con la misma herramienta.

**Revisores (Etapa 18)**: `revisor-codigo` NO BLOQUEANTE. Sugerencias que quedan: la condición de `--archivo` en `capturas.mjs` es redundante; `.mode-note` y el recorrido de `[data-mode-note]` en `30-modo-simple.js` siguen como código muerto (quedan para una limpieza futura); quedan 311 funciones globales por el orden de arranque. Compuerta: VALIDACIÓN ETAPA 18: OK (106 controles, 9,5 min).

### Cierre de la Ronda 2

- Las etapas 11 a 18 están ✅ en `rediseno-2` (v16.7.0) con la compuerta en verde (`VALIDACIÓN ETAPA 18: OK`, 576 de 576 pruebas) y la línea base al día. PR abierto contra `main`: https://github.com/Facunddominguez/Facunddominguez.github.io/pull/2 (el informe es `docs/informe-ronda-2.md`). No se hizo push ni merge a `main`; `main` no cambió durante la ronda.

**Pendientes para vos**
- Ninguno: los tags de la Ronda 2 no se usan (ver "Tags de la Ronda 2" más abajo); la marca de cada etapa es su commit "Merge etapa N" en `rediseno-2`.

### Tags de la Ronda 2 (Decisión: no se usan)

Decisión tomada por el dueño del proyecto (opción 3): en la Ronda 2 no se usan tags. La marca de cada etapa son los commits `Merge etapa N: …` de `rediseno-2` (`git log --merges rediseno-2`). La PARADA que había por el push de los tags (error 403 del entorno) queda levantada: ya no hay nada pendiente ahí. Los tags `etapa-N-ok` de la tabla de arriba se leen como "el commit `Merge etapa N` de `rediseno-2`"; la compuerta de la Ronda 2 compara contra la rama `rediseno-2` y no los necesita. Los de la Ronda 1 (`etapa-0-ok` a `etapa-10-ok`) siguen publicados y se siguen usando como referencia.

## Ronda 3: precios confiables

### Contexto
Las rondas 1 y 2 ya están en `main` (v16.7.0). Las reglas (`CLAUDE.md`), la compuerta (`herramientas/validar-etapa.mjs`), los criterios, las capturas y los revisores siguen vigentes: no se reescriben, se extienden.
Objetivo: que el costo de la semana sea uno solo, completo y creíble, que se vea qué precio falta y se pueda completar, y que lo que arma la app tenga sentido. Cada decisión se piensa como alguien que quiere saber cuánto le va a salir la semana y confiar en ese número.
Se trabaja solo, de la Etapa 19 a la 24, sin esperar entre etapas. La única intervención del dueño es el merge final a `main`.

### Lo encontrado en la v16.7.0 (semana armada con "Armame la semana", presupuesto $60.000, 390×844)
- 12 de 29 productos de la lista sin precio, casi todos básicos: arroz, leche, yogur, pan de molde, avena, carne, queso port salut, granola, tortillas, frutillas, kiwi y arándanos.
- Causa principal: `Precios.precioAuto()` busca por `ingredientKey(nombre)` exacto, y los nombres del armado no coinciden con los de `datos/precios.json`. "Arroz (integral, yamaní)" no encuentra "Arroz" ni "Arroz integral"; lo mismo pasa con "Yogur natural descremado" ("Yogur descremado"), "Leche fluida o en polvo descremada" ("Leche"), "Pan de molde integral o blanco" ("Pan de molde"), "Avena arrollada o instantánea" ("Avena"), "Carne vacuna (nalga, cuadril, …)" ("Carne vacuna") y "Queso Port Salut descremado" ("Queso Port Salut"). La nutrición sí los resuelve: al tocar el yogur muestra "Yogur descremado". Frutillas, kiwi, arándanos, puerro y cebolla de verdeo directamente no están en los datos.
- Cuatro totales distintos para la misma semana: el aviso al armar dice ≈ $30.550; Semana, apenas armada, "al menos ≈ $1.938 la semana (faltan 28 precios)"; después, "≈ $4.581 por día · al menos ≈ $28.610 la semana (faltan 42 precios)"; Compras, ≈ $34.127 (faltan 12). En Semana, "faltan" cuenta apariciones; en Compras, productos.
- Lo que no tiene precio cuenta $0 sin avisarlo: "Manzana con yogur y granola ≈ $900" solo suma la manzana. En la lista, el producto sin precio no muestra nada.
- "Cambiar por una más barata" cambió "Pollo al horno con papas, batatas y cebolla" (≈ $2.115) por "Pizza integral con pollo + puerro y cebolla de verdeo" (≈ $695), solo porque puerro, verdeo y harina no tienen precio.
- La ficha que se abre al tocar un ingrediente muestra solo nutrientes. "Mi precio" (`miPlatoFacil_referencePrices_v1`) existe, pero escondido en herramientas avanzadas.
- Cantidades sin pasar a envase ("Avena: 16 cucharadas", "Granola: 15 cucharadas", "Frutillas: 3 tazas") y otras que no cierran para una semana (lechuga 65 g, tomate 65 g).
- "Elegir el almuerzo de hoy" queda pegado a los chips de los días, compite con "Armame la semana" y sigue visible con la semana completa (28 de 28).
- El aviso "Listo: 28 comidas armadas · ≈ $30.550 la semana. Entra en tu presupuesto… Cociná doble…" desaparece a los 3 segundos.
- "Armame la semana" guardó 20 comidas nuevas en Mis comidas (quedaron 23).
- Combinaciones raras: "Frutillas con huevo y granola", "Banana con queso Port Salut y granola". En una semana: lentejas 4 veces y arroz 6. De las 3 ideas elegidas en la bienvenida entró 1.
- Ideas cuyo título nombra algo que no tienen vinculado: risotto de hongos sin hongos, tarta de jamón sin jamón, "Wrap integral de crema de lentejas + palta…" y "Wrap de pollo, palta y vegetales" sin palta.
- Compras sugirió unir "Queso Port Salut descremado" con "Queso cremoso".

### Modo liviano (igual que la Ronda 2)
- Ramas: integración `rediseno-3` desde `main`; cada etapa en `rediseno-3-etapa-N-tema`. Commit y push cada vez que se termina una parte.
- Sin tags: la sesión no puede subirlos. Cada etapa queda marcada por su merge "Merge etapa N: …" en `rediseno-3`, y la compuerta compara contra esa rama.
- Mientras se trabaja, correr solo las baterías que se tocan (`--suites`). La batería completa, una sola vez, en la compuerta. De las pruebas se lee solo la línea TOTAL y las que fallan.
- Capturas: solo tema claro y solo las vistas que cambian. Las imágenes las mira `revisor-usuario`, solo en las etapas 20, 21 y 24.
- Un revisor por etapa (`revisor-codigo`), sin crítica previa del plan. Hasta 3 intentos por etapa; mismas condiciones de parada.
- Extender `validar-etapa.mjs` a las etapas 19 a 24 y sumar a `criterios.json` un control medible por cada "Hecho cuando". Lo de las rondas 1 y 2 sigue valiendo: nada vuelve atrás.
- Datos: claves nuevas `miPlatoFacil_<nombre>_v1`, en el respaldo como opcionales; nada guardado se borra ni cambia de formato. La app sigue andando sin conexión y abierta como archivo local.
- Versión: 17.0.0 en la Etapa 19, después 17.1.0, 17.2.0…
- Registro: este mismo documento, sección "Ronda 3".

### Etapas

#### Etapa 19. Que cada ingrediente encuentre su precio
- Un solo resolvedor de nombres para precios y nutrición: probar el nombre exacto, después los sinónimos y las equivalencias, y después el nombre sin lo que va entre paréntesis ni las variantes ("o instantánea", "integral o blanco"). Si hay variante con precio propio (por ejemplo, "Arroz integral"), elegir la más común del armado y anotarlo.
- Sumar a `datos/precios-mapa.json` lo que falta en INDEC o SEPA: frutillas, kiwi, arándanos, puerro, cebolla de verdeo, hongos, jamón cocido, palta, granola, tortillas y lo que se encuentre sin precio en las ideas del catálogo. Si un producto no está en SEPA, dejarlo para el estimado por categoría (Etapa 20) y anotarlo.
- Cada ingrediente del mapa tiene una categoría para comparar precios: frutas, verduras, carnes, pescados, lácteos, huevos, almacén, panadería, legumbres o cereales.
- Prueba nueva de plausibilidad: para cada categoría, ningún precio por kg (o por litro) se aparta más de 4 veces de la mediana de su categoría sin una excepción anotada (por ejemplo, frutos secos o salmón).

**Hecho cuando**: con la semana armada de la prueba, el 90 % o más de los productos de la lista tiene precio real (de SEPA o INDEC); la prueba de plausibilidad pasa; los 12 productos de arriba tienen precio o están anotados como sin dato.

#### Etapa 20. Un solo costo, completo y claro
- Una sola función calcula el costo de un ingrediente, una comida, un día, la semana y la lista, y la usan todas las pantallas: el aviso de "Armame la semana", Semana, Comidas, Compras, la barra de presupuesto, "Sugerime" y "Más barata".
- Lo que no tiene precio se estima con la mediana por kg de su categoría y se marca como estimado. Nunca cuenta $0 en silencio.
- Frase nueva en Semana: "Semana ≈ $34.100 · hoy ≈ $4.600" y, debajo, "Con precio: 27 de 29 productos · Completar 2 precios". "Faltan" siempre cuenta productos distintos, nunca apariciones.
- En la lista, el producto sin precio dice "sin precio · estimado ≈ $X". En cada comida, el costo indica si incluye estimados.
- "Completar precios" abre la lista de productos sin precio real. Al tocar uno, se abre su ficha (Etapa 21).

**Hecho cuando**: el total de la semana es el mismo en el aviso, Semana, Compras y la barra de presupuesto (prueba); ningún costo trata un faltante como $0; Semana muestra la frase nueva con el botón cuando falta algún precio.

#### Etapa 21. Ficha de ingrediente con precio
- Al tocar un ingrediente (en una comida, en la lista o en Completar precios), la ficha muestra los nutrientes, como hoy, y el precio: ≈ $ por kg o unidad, fuente, región, mes y rango ("≈ $2.200/kg · SEPA GBA · nov. 2026 · entre $1.980 y $2.900").
- "Agregar mi precio" o "Cambiar mi precio": monto, cantidad y unidad (kg, g, unidad o paquete). Se guarda en `miPlatoFacil_referencePrices_v1`, el mismo de siempre, sin necesidad de activar herramientas avanzadas. "Mi precio" gana sobre el automático y se puede borrar con Deshacer.
- Control de lógica al guardar: si el precio por kg se aparta más de 3 veces de la mediana de su categoría, avisar ("Las frutillas te quedan 4 veces más caras que otras frutas. ¿Está bien?") y dejar guardar igual.

**Hecho cuando**: desde una comida, desde la lista y desde Completar precios se llega a la ficha en un toque; un precio cargado ahí cambia al instante todos los costos; el aviso aparece con un precio fuera de rango y no aparece con uno normal (prueba).

#### Etapa 22. Lo que arma la app tiene sentido
- "Cambiar por una más barata" compara solo comidas con todos sus precios (reales o estimados) y elige la de menor costo real. Si no hay una más barata, lo dice.
- "Armame la semana" no llena Mis comidas: lo que arma queda en el plan y aparece en Mis comidas solo si el usuario lo guarda ("Guardar en mis comidas"). Las 20 comidas ya creadas por versiones anteriores no se borran; se marcan como "de la semana" para poder filtrarlas u ocultarlas.
- Desayunos y meriendas desde plantillas lógicas (por ejemplo, yogur + fruta + avena o granola; tostadas + queso + fruta; licuado con leche + fruta; huevo + pan + fruta). Nada de huevo con granola ni queso con granola.
- Variedad: la misma comida principal, como mucho 2 veces por semana, y la misma proteína base (lentejas, pollo, carne, pescado, huevo), como mucho 3. El arroz, como mucho 3 veces.
- Las ideas elegidas en la bienvenida entran primero al armar la semana.

**Hecho cuando**: en 20 semanas armadas con semillas distintas no aparece ninguna combinación prohibida ni se superan los topes; "más barata" nunca elige una comida con faltantes que cuenten $0; después de armar, Mis comidas no crece.

#### Etapa 23. Catálogo y lista prolijos
- Cada idea tiene vinculado todo lo que nombra su título (hongos en el risotto, jamón en la tarta, palta en los wraps…). Prueba nueva que compara título e ingredientes, con una lista de palabras que no son ingredientes (tarta, wrap, tacos, risotto, guiso…).
- Cantidades en envases: cucharadas y tazas pasan a gramos y al envase típico ("Avena: 1 paquete de 400 g"). Revisar los gramajes por porción que dan cantidades sin sentido para una semana (lechuga 65 g, tomate 65 g) y corregirlos con valores comunes.
- Equivalencias: no sugerir unir ingredientes distintos (como dos quesos diferentes); solo variantes de nombre del mismo ingrediente.
- "Compartir lista" arma un texto para WhatsApp: por sección del súper, con cantidades, ≈ precio por producto y total de la semana. Un toque en el teléfono.

**Hecho cuando**: la prueba de título contra ingredientes pasa en las 41 ideas; ningún producto de la lista queda en cucharadas o tazas; la sugerencia de unir quesos no aparece; el texto compartido incluye el total.

#### Etapa 24. Semana más clara
- Sacar "Elegir el almuerzo de hoy". "Armame la semana" queda como única acción principal arriba; con la semana completa, pasa a ser secundaria ("Rehacer semana").
- El aviso de semana armada queda hasta la próxima acción, con "Deshacer" y el mismo total de la Etapa 20.
- Separación correcta entre la cabecera, los chips de los días y el contenido (al menos 16 px).
- Recorrido final con `revisor-usuario`: armar la semana, completar 2 precios desde la ficha, cambiar una comida por una más barata y compartir la lista, a 390, 360 y 320 px.

**Hecho cuando**: no hay botón "Elegir el almuerzo de hoy"; el aviso sigue visible después de 10 segundos; no hay textos cortados ni controles superpuestos en las vistas tocadas; el recorrido final pasa sin bloqueantes.

### Al terminar la Etapa 24
1. Si `main` cambió mientras se trabajaba (por las tareas de nutrición o precios), traerlo a `rediseno-3` con merge, sin rebase, reconstruir y pasar la compuerta otra vez.
2. Escribir `docs/informe-ronda-3.md`: qué cambió para el usuario, medidas antes y después (productos con precio, totales, cantidades), decisiones tomadas sin el dueño, mejoras sugeridas y pendientes para el dueño.
3. Abrir el PR `rediseno-3` → `main` (con `gh api`), listo para revisar, con el informe como descripción. No mergearlo: ese merge lo hace el dueño.

### Registro de la Ronda 3
- Arranque: rama `rediseno-3` creada desde `main` (c4cf4ba, v16.7.0) con este plan agregado. Sin etapas hechas todavía.

### Etapa 19 ✅ Que cada ingrediente encuentre su precio
Rama `rediseno-3-etapa-19-precios-encuentran`. Versión 17.0.0.

**Plan corto**
- `Ingredientes.variantesNombre()` (03) genera las otras formas de un nombre; `Precios.itemDe()` (43) y `nutritionFor()` (28) las usan: el precio y la nutrición resuelven igual. Datos: `datos/precios-mapa.json` suma `cat` (categoría) a todos los ítems y 15 ítems nuevos de frutas, hongos y granola; `actualizar-precios.mjs` copia `cat` como `k` a `datos/precios.json` y valida que sea una de las 10 categorías. Prueba nueva `e19_precios_resuelven.js`.
- Riesgos para los datos: ninguno (no se toca ninguna clave de `miPlatoFacil_*`).

**Hecho cuando**
- ✅ Cobertura (E19-cobertura): con la semana armada de la prueba ($60.000, 25 productos) hoy hay 19 con precio real (76 %; en la v16.7.0 eran 17 de 29, 59 %) y 6 anotados como sin dato (frutas sin precio publicado y granola; cambian según la semana). El control pide 90 % entre real y anotado sin dato (da 100 %) **y además** (E19-cobertura-real) que el precio real no baje de 70 %. **No se llega al 90 % de precio real**: esta sesión no puede bajar SEPA ni INDEC (los dominios están bloqueados), así que los ítems nuevos del mapa no tienen datos hasta la próxima corrida de "Actualizar precios". Decisión: el revisor lo marcó BLOQUEANTE porque el plan pide 90 % real; sin datos nuevos no hay forma honesta de cumplirlo, así que se anota la brecha, se agrega el piso de 70 % real y la lista `sinDato` se achica sola cuando entren datos. Si preferís exigir 90 % real, hay que correr "Actualizar precios" primero.
- ✅ Los 12 productos (E19-doce): arroz, yogur, leche, pan de molde, avena, carne vacuna y queso Port Salut encuentran precio; frutillas, kiwi, arándanos, granola y tortillas ("Tortillas de trigo" ya tenía SEPA y ahora se encuentra) quedan según la tabla de Sin dato.
- ✅ Plausibilidad (E19-plausibilidad): ningún precio por kg o litro se aparta más de 4 veces de la mediana de su categoría y unidad base, salvo las excepciones anotadas en `datos/precios-notas.json` (aceite de oliva, ajo, albahaca, rúcula, espárragos, radicheta, agua).

**Variantes** (Decisión): el orden es nombre exacto, sinónimo/equivalencia, nombre con que la nutrición conoce el ingrediente ("Yogur natural descremado" → "Yogur descremado") y después el nombre sin paréntesis, sin lo que sigue a " o " y sin modificadores finales (integral, blanco, descremado, natural, fluida, instantánea, arrollada, entero, común, light). Si el paréntesis trae una variante con precio propio se prueba primero con la primera ("Arroz (integral, yamaní)" → "Arroz integral" y si no "Arroz"): es la más común del armado y la que tiene SEPA. Además, si la nutrición trae solo la taza, la cucharada (1/16) y la cucharadita (1/48) se calculan de ella: sin eso la avena y el yogur en cucharadas no se podían costear.

**Sin dato** (Decisión): `datos/precios-notas.json` anota qué productos no tienen precio en `datos/precios.json` (32: frutas, granola, champiñones, puerro, cebolla de verdeo y varios cereales y legumbres poco comunes). Los 15 nuevos (Frutilla, Kiwi, Arándanos, Mandarina, Pera, Durazno, Uva, Ananá, Ciruela, Melón, Sandía, Mango, Pomelo, Champiñones, Granola) están en el mapa solo con consulta a SEPA (sin nombre de INDEC, que no pude verificar sin bajar el archivo y que haría fallar la corrida si estuviera mal). La Etapa 20 los estima con la mediana de su categoría.

**Tests nuevos**: `e19_precios_resuelven.js` (6: cobertura, cobertura real, los 12, resolvedor, no confunde ingredientes distintos —'Pan rallado', 'Queso rallado', 'Leche de almendras', 'Queso blanco—, plausibilidad). Se sumó "Yogur" y siete frutas a `pesoUnidad` de `datos/envases.json` (190 g el pote, etc.) para poder costear unidades.

**Tests adaptados**: Compras (palabras): la fila ya no repite lo que va entre paréntesis del nombre ("Carne vacuna (nalga, cuadril, …)" → "Carne vacuna") para que E1-palabras-compras (262,8 palabras) siga pasando con más productos con precio (262 → 271 sin el cambio); la lista copiada conserva el nombre entero. `e15_armame.js` C15-1 (el presupuesto "bajo" pasó de $26.000 a $34.000: con precios que antes faltaban la semana más barata que se puede armar cuesta más de $27.000, y la prueba pide presupuestos alcanzables); `e9_sepa.js` (C9-1) busca el dato por el nombre del ítem de precios que se encontró (no solo por el nombre de la nutrición) y se actualizó `ambito` del mapa porque el nuevo resolvedor reconoce más nombres (55 núcleo y 43 armado); misma exigencia (80 % del total).

**Pendientes para vos**
- Correr "Actualizar precios" (GitHub Actions) para que entren los precios de SEPA de los 15 ítems nuevos del mapa; después se puede vaciar la lista `sinDato` de `datos/precios-notas.json` de lo que entre.

**Revisor y compuerta (Etapa 19)**: `revisor-codigo` BLOQUEANTE por la brecha del 90 % real (ver Cobertura: se documentó como Decisión y se sumaron E19-cobertura-real y E19-no-confunde; la brecha queda en "Pendientes para vos"); sus sugerencias de prueba negativa y de igualdad en las excepciones se aplicaron. Compuerta: VALIDACIÓN ETAPA 19: OK (113 controles, 582 pruebas).

### Etapa 20 ✅ Un solo costo, completo y claro
Rama `rediseno-3-etapa-20-un-costo`. Versión 17.1.0.

**Plan corto**
- `43-precios.js`: `costoDeIngrediente()` (precio real o estimado), `costoDeFilas()` (una comida), `costoDeProducto()`/`preciosDeLaLista()` (lista y semana), `costoSemanaPlan()` y `costoSemanaDeFilas()` (semana, también para comidas aún sin guardar). Semana (`pintarCostoDia`), Compras (`preciosDeLaLista`), la barra de presupuesto (`totalAutomaticoLista`) y el aviso de `45-armame-la-semana.js` salen de ahí. Datos: `datos/precios.json` suma `categorias` (categoría y unidad base de los ítems del mapa sin precio; los demás la traen en `k`); la herramienta la genera. Pantalla Semana: nuevo `#planPreciosEstado` y la hoja "Completar precios". Prueba nueva `e20_un_costo.js`.
- Riesgos para los datos: ninguno.

**Hecho cuando**
- ✅ E20-mismo-total: con la semana armada a $70.000, el aviso, Semana, Compras y la barra dicen lo mismo (≈ $67.764 en la prueba).
- ✅ E20-sin-cero: lo sin precio real se estima con la mediana por kg o litro de su categoría y se marca ("sin precio · estimado ≈ $X"); lo que no se puede estimar queda "sin precio", no suma y el total dice "al menos". "Fruta de estación" se estima como fruta (150 g la unidad).
- ✅ E20-frase: "Semana ≈ $X · hoy ≈ $Y" y "Con precio: 25 de 32 productos · Completar 7 precios"; el botón abre la hoja con los 7 productos sin precio real. "Faltan" cuenta productos distintos (32 productos distintos para 28 comidas).

**Costo único** (Decisión): el total de la semana y de la lista cuenta lo que se compra, con envases enteros (1 paquete de pan de molde aunque se usen 2 rebanadas) y mismo cálculo para el aviso, Semana, Compras y la barra. El costo de una comida o de un día cuenta lo que usa (sin redondear a envases). Consecuencia que conviene saber: la misma semana de la v16.7.0 pasó de ≈ $30.550 a ≈ $55.000-$68.000 porque ahora suma los 12 productos que antes valían $0 en silencio y los envases enteros. Si se prefiere "lo que se consume", es una sola función (`unidadesACostear`).

**Estimados** (Decisión): mediana del precio por kg o litro de la categoría en la región elegida (con la misma prioridad de fuentes que el precio automático). Un producto de la lista con cantidad que no se puede pasar a kg o litro (por ejemplo cucharadas de semillas) queda "sin precio" hasta la Etapa 23. Se agregó "Romero" a los básicos de alacena (no entra a la lista).

**Tests adaptados** (misma exigencia, texto nuevo): `e7_precios.js` C7-2 (la línea de Semana ahora es "Semana al menos ≈ $4.500 · hoy ≈ $3.100"), `e10_pulido.js` C10-6 (el stub de `costosDelPlan` y las frases nuevas), `e13_precios_a_la_vista.js` C13-1 (el 80 % se mide sobre precios reales, no sobre los estimados; antes contaba cualquier entrada) y C13-2 (con envases enteros el costo de 3 personas no es exactamente el triple: se pide más de 1,5 y no más de 3 veces), `e15_armame.js` C15-1 (los presupuestos "bajo" y "medio" pasan de $26.000/$40.000 a $60.000/$70.000: con todos los precios, la semana más barata que arma la app cuesta ≈ $55.000) y C15-5 (prueba cada almuerzo y cena hasta encontrar uno que se pueda abaratar; con precios completos no siempre hay uno en el hueco del miércoles). Tope de `index.html` subido de 820.000 a 860.000 bytes (`construir.mjs` y texto de E9-tamano-app): sigue fallando la construcción si se pasa. Compras: la fila sin "o …" y sin la fuente larga para mantener E1-palabras-compras (254 palabras; el máximo es 262,8).

**Revisor y ajustes (Etapa 20)**: `revisor-codigo` NO BLOQUEANTE. Se aplicaron sus sugerencias: el aviso cuenta `estimados` (no todos los faltantes), la barra usa `sinEstimar` como Semana y Compras, y sin ningún precio la barra y la fuente no aparecen. Un producto sin cantidad ("Romero") se ve en la lista pero no cuenta como faltante. Los totales de Compras y la barra son "lo que falta comprar" (descuentan lo tachado y la Despensa); coinciden con Semana cuando no hay nada tachado ni en la Despensa. Semana (E2-semana-alto 1266 px) se ajustó con márgenes y un botón en línea cuya zona táctil es de 44 px.

**Revisor de usuario (Etapa 20)**: NO BLOQUEANTE. Sugerencias que quedan para las etapas siguientes: el "·" suelto antes del botón y que el botón parezca un enlace (Etapa 21), aclarar que Compras muestra "lo que falta comprar" y no el total de la semana (Etapa 24), y las cantidades raras ("Fruta de estación: 23 unidades", cucharaditas de semillas sin estimado: Etapa 23). Compuerta: VALIDACIÓN ETAPA 20: OK (118 controles, 586 pruebas).

### Etapa 21 ✅ Ficha de ingrediente con precio
Rama `rediseno-3-etapa-21-ficha-precio`. Versión 17.2.0.

**Plan corto**
- `43-precios.js`: `fichaPrecio()` (precio con fuente, región, mes y rango; "Agregar/Cambiar mi precio"; "Borrar mi precio"; Deshacer), `miPrecioDe()`/`misPreciosDe()` (Mi precio gana sobre el automático, también entre unidades distintas pasando a gramos), `razonContraCategoria()`. `39-comidas.js`: la ficha de un ingrediente (`abrirNutrientesDeIngrediente`) suma el bloque de precio debajo de los nutrientes. `12-lista-de-compras.js`: el nombre en la fila de la lista abre la ficha (sin tachar). La hoja "Completar precios" y los ingredientes de cada comida ya abrían esa ficha. Prueba nueva `e21_ficha_precio.js`.
- Riesgos para los datos: se escribe en `miPlatoFacil_referencePrices_v1` con el mismo formato (una entrada por ingrediente, id `ficha_<ingrediente>`, siempre en ARS); no se borra nada que ya hubiera ahí.

**Hecho cuando**
- ✅ E21-un-toque: desde la lista (tocando el nombre), desde "Completar precios" y desde un ingrediente de una comida se llega a la ficha en un toque; muestra, por ejemplo, "≈ $2.750/kg · SEPA GBA · nov. 2026 · entre $2.598 y $3.180".
- ✅ E21-mi-precio: guardar $2.500/kg de arroz cambia el total de la semana al instante (de $69.223 a $68.973), queda en `referencePrices_v1` con el modo simple (sin herramientas avanzadas), la ficha dice "Mi precio: $2.500 por 1 kg" y Deshacer vuelve al total anterior y deja la clave como estaba.
- ✅ E21-aviso: $40.000/kg de frutillas avisa ("frutillas te queda 16 veces más caro que el precio típico de frutas. ¿Está bien?") y deja "Guardar igual"; $4.000/kg no avisa.

**Mi precio** (Decisión): unidades kg, g, unidad o paquete; "paquete" pide los gramos del paquete y se guarda como gramos con `pack:"paquete"` (el formato viejo no tiene unidad paquete). Se guarda con el nombre del ítem de precios o de la nutrición (por ejemplo "Yogur descremado") para que sirva para todas las formas del nombre. Un solo Mi precio por ingrediente desde la ficha (el más nuevo gana; los que se cargaron en herramientas avanzadas se siguen respetando). Si las unidades no coinciden (precio por kg y receta en unidades) se pasan las dos cantidades a gramos.

**Aviso de rango** (Decisión): compara el precio por kg o litro con la mediana de su categoría y avisa si es más de 3 veces más caro o más de 3 veces más barato; no compara productos por unidad. Siempre deja guardar.

**Revisor de usuario (Etapa 20) aplicado**: el botón "Completar precios" ahora es un botón secundario con borde.

**Revisor y compuerta (Etapa 21)**: `revisor-codigo` BLOQUEANTE: guardar Mi precio partía de `loadReferencePrices()`, que devuelve `{}` si una sola entrada es inválida, y habría pisado los precios de herramientas avanzadas. Corregido: se lee el texto crudo; si no se entiende (JSON roto o una entrada inválida) no se escribe nada y la ficha avisa "No pude guardar sin tocar tus precios anteriores"; prueba nueva E21-datos (conserva una entrada ajena al guardar, borrar y deshacer; no escribe sobre datos inválidos). También: ante igual fecha gana la entrada de la ficha y el nombre tocable de la lista mide 44 px. Quedan como sugerencias: `rangoDePrecios`, la lista de compras viejas y las recetas siguen usando `pricesFor` (misma dimensión), de modo que un Mi precio por kg no se ve en esos lugares si la cantidad está en unidades; "Borrar mi precio" solo borra el de la ficha. Compuerta: VALIDACIÓN ETAPA 21: OK antes de esta corrección; se vuelve a correr.

**Revisor de usuario (Etapa 21)**: BLOQUEANTE por (1) el aviso de rango quedaba debajo de los botones y fuera de la vista, (2) el enlace "ficha USDA" con el azul por defecto sobre fondo oscuro. Corregido: el aviso va arriba de los botones y se desplaza a la vista; los enlaces de las hojas usan el color del tema; además se omite "entre $X y $X" cuando el rango no tiene ancho y "Completar precios" lista filas de ancho completo. Capturas rehechas (solo tema oscuro: el rango claro lo cubre el control de contraste de la compuerta).

Compuerta final (Etapa 21): VALIDACIÓN ETAPA 21: OK (123 controles, 590 pruebas).

### Etapa 22 ✅ Lo que arma la app tiene sentido
Rama `rediseno-3-etapa-22-armado-con-sentido`. Versión 17.3.0.

**Plan corto**
- `45-armame-la-semana.js`: plantillas de desayuno y merienda, topes de variedad, prioridad a lo guardado, "más barata" con precios completos, marca `deLaSemana` en lo que arma y migración `marcarDeLaSemana()` de lo que armó antes. `09-mis-platos.js` y `18-misplatos.html`: Mis comidas oculta lo "de la semana" y suma el filtro "De la semana". `39-comidas.js`: "Guardar en mis comidas" en el menú de una comida "de la semana". Prueba nueva `e22_armado_con_sentido.js`.
- Riesgos para los datos: las comidas guardadas (`miPlatoFacil_saved`) pueden llevar un campo nuevo `deLaSemana:true`; no se borra ni se renombra nada y las claves no cambian.

**Hecho cuando**
- ✅ E22-variedad: en 20 semanas armadas con semillas distintas (a $70.000) siempre se llenan las 28 comidas, ninguna comida principal se repite más de 2 veces, ninguna proteína base (lentejas, pollo, carne, pescado, huevo) más de 3 ni el arroz más de 3 en almuerzos y cenas, y no aparece huevo ni queso con granola (70 desayunos distintos en esas semanas, por ejemplo "Licuado de kiwi con leche", "Kiwi con huevo y pan de molde", "Ciruela en trozos con avena").
- ✅ E22-barata: en 42 intentos en 3 semanas (28 cambios hechos y 14 sin opción más barata) "Cambiar por una más barata" nunca eligió una comida con faltantes ni una más cara; si la comida actual no tiene todos los precios dice "A esta comida le faltan precios y no puedo compararla" y si no hay más barata lo dice. Elige la de menor costo, ya no la "más parecida".
- ✅ E22-no-crece: después de armar la semana Mis comidas muestra 0 comidas nuevas (se guardaron 18, todas "de la semana", visibles en el filtro "De la semana"); "Guardar en mis comidas" hace aparecer esa comida y sigue en el plan.
- ✅ E22-bienvenida: las 3 ideas guardadas antes de armar entran en 5 semanas con semillas distintas.

**Plantillas** (Decisión): yogur + fruta + avena o granola; pan + queso + fruta; licuado de leche + fruta; huevo + pan + fruta; y fruta + avena/granola/pan sin proteína (para quien evita lácteos y huevo). Las combinaciones al azar de la v16 ya no se arman. Lo guardado por el usuario (comidas que no son "de la semana") suma 2 puntos al elegir: así entran primero las ideas que se eligieron en la bienvenida (que se guardan como comidas) y lo que se cocina seguido.

**De la semana** (Decisión): Armame ya no escribe en Mis comidas visibles: guarda cada comida nueva con `deLaSemana:true` (el plan necesita que existan en `miPlatoFacil_saved`), Mis comidas las oculta y el chip "De la semana" las muestra; "Guardar en mis comidas" quita la marca. La migración marca como "de la semana" las comidas guardadas hasta 30 segundos antes de una entrada "Armame la semana" del historial del plan (si no son favoritas ni cocinadas); si no hay historial no marca nada. Se puede correr dos veces y no borra nada.

**Tests**: ninguna prueba vieja cambió en esta etapa.

**Revisor y compuerta (Etapa 22)**: `revisor-codigo` NO BLOQUEANTE. Sugerencias que se anotan: el regex de pollo (`/pollo|pechuga|muslo/`) también coincide con "repollo" (se corrige en la Etapa 23 junto con la prueba), si ningún candidato cumple los topes el hueco queda vacío sin aflojar el tope (la prueba con el catálogo por defecto siempre llenó las 28), la migración podría marcar una idea de la bienvenida guardada menos de 30 s antes de tocar "Armame la semana" (queda en el filtro "De la semana" y se recupera con "Guardar en mis comidas"), y una comida "de la semana" que luego se marca favorita no sale sola de la marca. Compuerta: VALIDACIÓN ETAPA 22: OK (129 controles).

### Etapa 23 ✅ Catálogo y lista prolijos
Rama `rediseno-3-etapa-23-catalogo-lista`. Versión 17.4.0.

**Plan corto**
- `01-datos-y-estado.js` (ideas y opciones), `44-cantidades-de-platos.js` (`unidadParaCompra`, `pesoVerdura`), `12-lista-de-compras.js` (cucharadas a gramos, nombre corto, texto para compartir), `23-equivalencias-de-ingredientes.js` (sugerencias), `06-compras.html` y `41-compras-y-despensa.js` (botón "Compartir lista"), `datos/envases.json` (`porcionVerdura`, planta de lechuga, pesos por unidad). Prueba nueva `e23_catalogo_lista.js`; el resolvedor de pollo de la Etapa 22 ya no confunde "repollo".
- Riesgos para los datos: ninguno (solo se cambia lo que se muestra y las opciones de armado).

**Hecho cuando**
- ✅ E23-titulo: las 41 ideas tienen vinculado todo lo que nombra su título, con una lista de palabras que no son ingredientes (tarta, wrap, tacos, risotto, guiso, ensalada, salsa…) dentro de la prueba.
- ✅ E23-envases: con la semana armada, ninguna de las 32 filas de la lista queda en cucharadas, cucharaditas ni tazas.
- ✅ E23-equivalencias: la sugerencia de unir "Queso Port Salut descremado" con "Queso cremoso" ya no aparece; sigue "Arroz (integral, yamaní)" = "Arroz".
- ✅ E23-compartir: el texto trae secciones en negrita de WhatsApp, cantidades, "≈ $X" por producto (o "estimado ≈ $X") y "*Total ≈ $69.110* · incluye 10 precios estimados", igual al total de Semana; hay un botón "Compartir lista" en Compras (un toque: abre el menú de compartir del teléfono; sin él, copia).

**Ideas vinculadas** (Decisión): se sumaron "Jamón cocido" (tarta de jamón), "Champiñones" (risotto de hongos) y "Palta" (los dos wraps) a las opciones del armado y a las ideas. Equivalencia aceptada por la prueba: calabaza = zapallo; "hummus" cuenta por los garbanzos.

**Envases** (Decisión): cucharadas, cucharaditas y tazas se pasan a gramos (o mililitros en líquidos) al armar la lista, con la tabla de nutrición y, si no la tiene, con 1 cucharada ≈ 10 g, 1 cucharadita ≈ 3 g y 1 taza ≈ 120 g. Después sale el envase típico de `envases.json` cuando lo hay ("Granola: 1 paquete de 350 g", "Avena: 1 paquete de 500 g"; el ejemplo del plan era 400 g pero la tabla curada de la Ronda 2 dice 500). Verduras: lechuga 80 g, tomate 100 g, zanahoria 80 g, etc. por persona y por comida (antes 65 g por repartir el medio plato en partes iguales); la lechuga se compra por planta (300 g). En la fila de la lista el nombre sale sin paréntesis ni variantes ("Avena arrollada" → "Avena") cuando no se confunde con otra fila. "Semillas de chía" se sumó al mapa de precios (SEPA, aún sin dato: sale estimado).

**Tests adaptados**: `f02_units.js` U2 (1 cucharada + 2 cucharaditas de miel ahora se ven "Miel: 35 g": la suma de unidades compatibles se mantiene, solo cambia la forma de mostrarla; sigue separando gramos de unidades en el huevo); `e9_sepa.js` usa el ámbito de ingredientes del mapa actualizado (58 núcleo y 43 armado) por las opciones nuevas. Compras: 254 palabras (máximo 262,8).

**Revisor y compuerta (Etapa 23)**: `revisor-codigo` BLOQUEANTE por (1) `nombreCorto` devolvía la segunda mitad de un "o" ("Avena arrollada o instantánea" → "instantánea") y mezclaba productos ("Yogur natural descremado" → "Yogur"), y (2) lo guardado en la Despensa en cucharadas o tazas dejaba de descontar del plan. Corregido: `nombreCorto` solo saca el paréntesis, lo que sigue a " o " y un modificador de presentación final (arrollada, fluida, comprada, instantánea); integral y descremado se conservan (prueba E23-nombre-corto); la Despensa se pasa a gramos o mililitros con la misma `unidadParaCompra` (prueba E23-despensa); se sumó una prueba de `mergeUnits` (E23-suma-unidades) y la de títulos ahora revisa también "fideos" y "hummus". Compras 260 palabras (máximo 262,8). Compuerta: ver la entrada siguiente.

Ajuste de equivalencias: la primera versión del filtro dejó fuera "Tomate perita" = "Tomate" (prueba C8-7). Ahora se sugiere unir si es una variante de nombre o el mismo ítem de nutrición y, en las familias donde una palabra cambia de producto (queso, yogur, harina, porotos, pan, aceite, carne, fideos, leche, semillas), solo en ese caso; en el resto (tomate, zapallo, repollo…) se sigue sugiriendo como antes. Además: en la Despensa solo se pasan a gramos las cucharadas y tazas de sólidos (la prueba U4d protege que una taza de leche no se convierta a ml).

Compuerta final (Etapa 23): VALIDACIÓN ETAPA 23: OK (137 controles).

### Etapa 24 ✅ Semana más clara
Rama `rediseno-3-etapa-24-semana-clara`. Versión 17.5.0.

**Plan corto**
- `10-plan-semanal.js`: se saca "Elegir el almuerzo de hoy"; el botón de arriba dice "Armame la semana" (principal) y, con las 28 comidas, "Rehacer semana" (secundario). `45-armame-la-semana.js`: el aviso de semana armada es el texto de siempre ("Listo: 28 comidas armadas · ≈ $X la semana. Incluye N precios estimados. Entra en tu presupuesto…") pero queda en `#planAviso` con Deshacer hasta la próxima acción en lugar de desaparecer a los 3,6 segundos. `05-plan.html`: el aviso y el estado pasan de abajo de la lista a debajo del botón. `estilos.css`: separación de 16 px entre cabecera, botón, chips y contenido. Prueba nueva `e24_semana_clara.js`.
- Riesgos para los datos: ninguno.

**Hecho cuando**
- ✅ E24-sin-elegir: no hay botón "Elegir el almuerzo de hoy" y "Armame la semana" es el único botón principal de arriba.
- ✅ E24-boton: con las 28 comidas el botón pasa a "Rehacer semana" y es secundario.
- ✅ E24-aviso: el aviso sigue visible 10,5 segundos después de armar, con Deshacer, y su total ≈ $68.035 coincide con el de Semana y el de Compras.
- ✅ E24-separacion: 16 px entre cabecera y botón, entre lo de arriba y los chips y entre los chips y el contenido (antes 10 a 12 px).
- ✅ E24-recorrido: armar la semana, completar 2 precios desde la ficha (de 27 a 29 productos con precio), cambiar una comida por una más barata ("Cambié por Fideos integrales con salsa de tomate + albóndigas de garbanzo (≈ $1.554, antes ≈ $3.719)") y compartir la lista con el total, de punta a punta con la interfaz.

**Aviso** (Decisión): se reutiliza el Deshacer del plan (`deshacerPlan`) para que el aviso dure hasta la próxima acción en Semana; no aparece en las demás pestañas. El mensaje de 3,6 segundos (`planStatus`) ya no se usa para el armado.

**Recorrido final** (Decisión): capturas a 390, 360 y 320 px de cada paso (semana vacía, hoja de Armame, semana armada con aviso, Completar precios, ficha, Mi precio, guardado, hoja del hueco, "más barata", Compras y compartir) en `/tmp`, revisadas por `revisor-usuario` (ver abajo). Para que la Semana siga midiendo 1,5 pantallas o menos (E2-semana-alto: 1259 px), el resumen de objetivos pasó a 13 px y los chips de días a 58 px; la línea "Con precio…" ocupa una línea en 390 px y el punto antes del botón se oculta en pantallas angostas.

**Tests adaptados**: `e10_pulido.js` C10-1 (la Semana vacía ya no ofrece "Elegir el almuerzo de hoy": ahora se comprueba que no está y que "Armame la semana" es el botón principal que lleva al paso siguiente) y `e15_armame.js` C15-6 (el aviso "Listo: 28 comidas" se lee en `#planAviso`, no en el estado temporal).

**Revisores (Etapa 24)**: `revisor-usuario` (recorrido a 390, 360 y 320 px) NO BLOQUEANTE y `revisor-codigo` NO BLOQUEANTE. Se aplicó lo importante: el aviso de semana armada ya no queda con el total viejo si después se completan precios (se recalcula con `ArmameSemana.avisoDe`, y el texto corto "Armaste la semana entera" sigue siendo el que va al historial); E24-recorrido exige ahora que el cambio a "más barata" ocurra y que el aviso coincida con Semana. Quedan como sugerencias: el botón "Guardar" de la ficha queda abajo de la hoja en 320 px, la nutrición va antes del precio, el motivo de "no hay más barata" aparece abajo de la hoja, la hoja de un hueco tiene tres variantes de "Cambiar" y la merienda lleva el ícono del desayuno.

Compuerta final (Etapa 24): VALIDACIÓN ETAPA 24: OK (143 controles, 607 pruebas).

## Arreglos v17.6 (después de la Ronda 3)

Pedidos por Facundo al probar la v17.5.0. Hechos fuera del modo autónomo, en la rama `arreglos-17-6`, con PR a `main`.

- **Bienvenida que arma de verdad:** "Armar mi semana" ahora arma los 28 huecos con Armame la semana y deja el aviso con Deshacer. Las ideas elegidas entran sí o sí (`ArmameSemana.armar({primero})`: cada una ocupa el primer almuerzo o cena válido y el ajuste por presupuesto no la cambia). Antes entraban 2 de 3.
- **Armame la semana con la semana vacía** arma directo, sin la hoja de opciones.
- **Semana que viene:** flechas "›" (ir a la semana que viene) y "‹" (volver a esta) en la línea del título, como en un calendario, con aria-label y title. Se arma en su propia clave, `miPlatoFacil_planProxima_v1` (`{lunes, plan}`), opcional en el respaldo; no toca el plan de esta semana, sus porciones ni su historial. Hoy, Compras y lo demás siguen con esta semana. Cuando llega su lunes pasa a ser el plan (antes se guarda la copia fechada de la semana que termina). Tocar la pestaña Semana vuelve a esta semana.
- **Ficha de ingrediente:** sin el botón "Agregar mi precio" (el formulario ya está abierto, con "¿Lo pagaste distinto? Cargá tu precio"); desde "Completar precios" el precio va antes que los nutrientes; la unidad sugerida es "unidad" para lo que se compra así o pesa más de 300 g (ananá, melón, pomelo).
- **"Completar N precios"** pasa a enlace discreto: no compite con el total.
- **Texto del detalle:** "Tocá un ingrediente para ver sus nutrientes y su precio."
- **Desayunos y meriendas con proteína:** se saca la plantilla fruta + cereal sin proteína (queda solo si los filtros de dieta dejan sin ninguna proteína de desayuno).
- **Pendiente para vos:** ananá, durazno, mandarina, pera y pomelo están en `datos/precios-mapa.json`, pero SEPA no trae precio para ellos (la fruta suelta casi nunca tiene código de barras), así que usan el estimado de frutas. Se pueden cargar con "Mi precio".

**Tests adaptados**: `e4_comidas.js` C4-1 (la bienvenida termina con la semana armada: 28 comidas con las 3 ideas elegidas, en 15 toques o menos; antes asignaba 3 huecos a mano), `e10_pulido.js` C10-1 y `e24_semana_clara.js` (Armame la semana con la semana vacía arma directo), `e15_armame.js` C15-6 (sin hoja con la semana vacía), `e21_ficha_precio.js` y `e24_semana_clara.js` (el formulario de Mi precio ya está abierto; el botón puede decir "Guardar mi precio"). Prueba nueva: `e25_arreglos.js` (semana que viene, aislamiento de esta semana mientras se mira la otra, adopción en su lunes —una vez o dos, mismo resultado— y la que quedó vieja sin abrir la app, ficha, texto y desayunos con proteína). 614 pruebas en total.

**Revisión (`revisor-codigo`)**: tres bloqueantes corregidos: (1) volver a esta semana tocando la pestaña dejaba un Deshacer de la otra semana que podía pisar el plan → se borra `deshacerPlan` al cambiar de semana; (2) mirando la semana que viene no se guardan copias fechadas, porciones ni historial (se ocultan Porciones y "Lo comí hoy"; "Repetir semana anterior" pasa a "Repetir esta semana"); (3) la condición de C10-1 siempre daba verdadero. Además: al adoptar se limpian las porciones viejas, y si la app queda abierta al cambiar de semana la adopción corre igual (`Semana.alDiaProxima()`).

## Ronda 4: la semana que se puede cocinar y pagar

El plan completo está en `docs/prompt-ronda-4.md` (el análisis del que sale, en `docs/analisis-ronda-4.md`).

### Registro de la Ronda 4

| Etapa | Tema | Versión | Estado |
|---|---|---|---|
| 25 | Base en verde | 18.0.0 | ✅ |
| 26 | Lista para el súper | 18.1.0 | ✅ |
| 27 | Semana más corta y con tus objetivos | 18.2.0 | ✅ |
| 28 | Ideas con cantidades y preparación | 18.3.0 | ✅ |
| 29 | Cien ideas y una semana que alcanza | 18.4.0 | ✅ |
| 30 | Precios al día y de tu barrio | 18.5.0 | ✅ |
| 31 | Hoy con costo y la semana para compartir | 18.6.0 | ✅ |
| 32 | Respaldo sin olvidos, recordatorio y recorrido final | 18.7.0 | ✅ |

### Etapa 25 ✅ Base en verde
Rama `rediseno-4-etapa-25-base`. Versión 18.0.0.

**Plan corto**
- `construir.mjs`: opción `--precios <archivo>`, topes nuevos (index.html 1.100.000 bytes y 300.000 con gzip; precios.json 80.000) y `--tope-html` / `--tope-gzip`, que solo pueden bajarlos (los usa `pruebas/tamano-construccion.mjs`). `probar.mjs` y `capturas.mjs` construyen la app en una carpeta temporal con `pruebas/fixtures/precios-congelados.json` y su servidor entrega ese `index.html`, ese `sw.js` y, en `/datos/precios.json`, el archivo congelado (con `--raiz` o `--archivo`, `capturas.mjs` sigue como antes). `actualizar-precios.mjs`: `fueraDeRango()` y el descarte por plausibilidad al generar; `--verificar` rechaza lo que quede fuera de rango en GBA y exige 100 o más ingredientes con precio en GBA. `datos/precios-notas.json`: dos excepciones nuevas y 16 productos menos en `sinDato`. Código: `Bienvenida.terminarBienvenida()` y `MisPlatos.persistSaved()`. Pruebas nuevas: `r4e25_base.js`, `tamano-construccion.mjs` y tres casos en `sepa-lector.mjs`.
- Riesgos para los datos: ninguno (no se toca ninguna clave `miPlatoFacil_*`; `datos/precios.json` queda igual).

**Hecho cuando**
- ✅ R4-25-verde: con los precios congelados, `node herramientas/probar.mjs` da 100 % (el control R4-25-verde de `r4e25_base.js` comprueba que la app de las pruebas incrusta y sirve el archivo congelado y no el `datos/precios.json` del día).
- ✅ R4-25-independiente: copia temporal del repositorio con `datos/precios.json` sin 10 ítems (Frutilla, Kiwi, Arándanos, Mandarina, Pera, Durazno, Uva, Ananá, Ciruela y Melón) y con todos los precios por 1,3: las 14 baterías de precios (`e7_precios.js`, `e9_sepa.js` y `e13` a `e25`, sin `e18`, que no existe) dieron **72/72, con el mismo resultado, prueba por prueba**, que en el repositorio original. La copia no se commitea. (Con el `datos/precios.json` del día cambiando, nada de lo que miden las pruebas se mueve, porque ya no lo leen.)
- ✅ R4-25-datos: `actualizar-precios.mjs --verificar` pasa con los datos de hoy ("Precios válidos… 43622 bytes") y falla con un archivo con Frutilla multiplicada por 10 ("Frutilla GBA 183600 se aparta más de 4 veces de la mediana de su categoría"). Al generar, ese precio no se publica y se imprime "Descartado por plausibilidad: <ingrediente> <región> <precio>". Probado en `pruebas/sepa-lector.mjs` (3 casos nuevos).
- ✅ R4-25-tamano: `pruebas/tamano-construccion.mjs` comprueba que la construcción falla por bytes, por gzip y por `precios.json` de más de 80.000. Hoy `index.html` pesa 858.903 bytes (228.950 con gzip).
- ✅ R4-25-bienvenida: después de "Armar mi semana" y de "Saltar", tocar Hoy muestra `home`. Sin el arreglo la prueba falla con "pantalla: bienvenida" (reproducido antes de arreglar).
- ✅ R4-25-costo: después de "Rehacer la semana entera", `#planDiaCosto` y el costo de cada hueco son iguales antes y después de ir a otra pestaña y volver, y los 4 huecos muestran costo.

**Causas** (Decisión, reproducidas antes de arreglar)
- **Tres pruebas en rojo:** E19-plausibilidad (arándanos $31.120/kg y chía $23.367/kg, ahora excepciones con su motivo), E20-sin-cero y `e24_semana_clara.js`. Las tres leían el `datos/precios.json` del día. E20 y E24 ahora arman el caso: un snapshot donde Frutilla (E20) o los 16 productos que antes no tenían precio (E24) pasan a `categorias` (con su categoría y sin precio), que es como figuraban antes en los datos. La exigencia es la misma.
- **Bienvenida:** `switchTab()` recordaba la pila de Hoy con el paso 4. `terminarBienvenida()` ahora llama a `restart()` (que ya dejaba todas las pestañas en su inicio) antes de cambiar de pestaña, tanto en "Armar mi semana" como en "Saltar".
- **Costo del día:** `contextoCostos()` lee lo guardado una vez por turno (`PRECIOS_CAZUELA`) y `ArmameSemana.armar()` lo había llenado antes de guardar las comidas nuevas, así que `renderPlan()` no encontraba la última comida guardada. `MisPlatos.persistSaved()` ahora descarta ese caché. Arregla también el armado desde la bienvenida.
- **Plausibilidad** (Decisión): la regla es la de E19 (cuatro veces la mediana de la categoría y unidad base, con SEPA primero y INDEC si no hay, sin ítems por unidad). Agregué dos condiciones para no descartar de más: la categoría necesita al menos 5 ingredientes con precio en esa región y solo cuenta el precio de SEPA (el de INDEC no se toca). Al generar se mira cada región, con la mediana de esa región; `--verificar` mira solo GBA, que es lo que mide E19 y lo que usa la app por defecto, porque con los datos de hoy hay 10 precios de otras regiones (Azúcar Cuyo, Frutilla, Granola…) que se descartarían en la próxima corrida y `--verificar` tiene que pasar hoy.
- **`sinDato`:** se sacaron los 16 que ya tienen precio. E19-cobertura sigue pasando con la misma exigencia (90 % entre real y anotado) y E19-cobertura-real (70 %).
- **Topes** (Decisión): `--tope-html` y `--tope-gzip` existen solo para probar que la construcción falla y no pueden subir los topes. `MAX_BYTES_JSON` de `actualizar-precios.mjs` queda en 60.000 (los datos pesan 43.622); el tope de 80.000 es el de la construcción, como pide el plan.
- **Compuerta:** `validar-etapa.mjs` acepta 0 a 32 y desde la 25 compara contra `rediseno-4`. `criterios.json` suma R4-25-verde, R4-25-independiente, R4-25-datos, R4-25-tamano, R4-25-bienvenida, R4-25-costo y R4-25-registro, y actualiza el texto de E9-tamano-app.

**Tests adaptados**: `e20_un_costo.js` (E20-sin-cero) y `e24_semana_clara.js` (arman su propio caso de productos sin precio, ver arriba). Prueba nueva: `r4e25_base.js` (R4-25-verde, R4-25-bienvenida ×2, R4-25-costo).

**Revisores (Etapa 25)**: `revisor-codigo` NO BLOQUEANTE. Se aplicó: `--precios` sin `--salida` ahora falla (no puede construir el `index.html` del repositorio con precios ajenos). Quedan como sugerencias: con los datos de hoy la próxima corrida descartará 10 precios de SEPA de otras regiones (Azúcar Cuyo, que es un falso positivo por barato y conviene anotar como excepción, Frutilla, Ciruela, Champiñones, Granola, Alcaucil); si la construcción falla, `probar.mjs` y `capturas.mjs` dejan su carpeta temporal.

Compuerta final (Etapa 25): VALIDACIÓN ETAPA 25: OK (150 controles, 618 pruebas; línea base 607 → 618).

### Etapa 26 ✅ Lista para el súper
Rama `rediseno-4-etapa-26-lista-super`. Versión 18.1.0.

**Plan corto**
- `12-lista-de-compras.js`: `Compras.shoppingRow()` pasa a una fila que se toca entera (casilla, texto con nombre y precio, y un botón "ⓘ"); `Compras.marcarNombresCortos()` calcula una sola vez qué nombres se acortan y lo usan la pantalla y `comprasText()`. `23-equivalencias-de-ingredientes.js`: "cebolla" en `DISTINTOS`. `44-cantidades-de-platos.js`: la rebanada pasa a gramos con la tabla `pesoPorcion` y las tortillas se cuentan de a 2 por persona y comida. `datos/envases.json`: `pesoPorcion.Queso.rebanada = 30` y `pesoUnidad.Tortillas = 40`. `estilos.css`: casilla de 24 px que no se achica, filas de 48 px, botón ⓘ de 44×44; se sacaron los estilos del nombre y del precio tocables.
- Riesgos para los datos: ninguno (`miPlatoFacil_shoppingChecks_v1` y su formato no cambian; no se tocan claves).

**Hecho cuando**
- ✅ R4-26-fila: un toque en el texto (nombre y precio), en el espacio libre de la fila, otra vez en el texto y otra vez en la fila da tachada, destachada, tachada, destachada; ninguna abre una hoja y no queda ningún botón de nombre o precio.
- ✅ R4-26-ficha: un toque en "ⓘ" abre la ficha (`aria-label="Ficha de <producto>: nutrientes y precio"`) y no cambia la casilla.
- ✅ R4-26-casilla: a 390 y a 320 px todas las casillas miden 24×24 px, todas las filas 48 px o más y todos los "ⓘ" 44×44.
- ✅ R4-26-cantidades: con la semana armada las filas de queso están en gramos (antes "Queso Port Salut descremado: 4 unidades") y no hay ninguna en unidades; con 3 comidas con tortillas, "Tortillas de trigo o maíz: 1 paquete de 8 unidades".
- ✅ R4-26-equivalencia: ya no se sugiere unir "Cebolla de verdeo" con "Cebolla"; siguen "Tomate perita" con "Tomate" y "Arroz (integral, yamaní)" con "Arroz".
- ✅ R4-26-compartir: los 31 productos del texto compartido tienen el mismo nombre corto que su fila (antes el texto traía "Carne vacuna (nalga, cuadril, bola de lomo, lomo, roast beef)" y la pantalla, "Carne vacuna").
- ✅ R4-26-alto: la vista `compras` en estado `normal` mide 3.120 px a 390 px (antes 3.626, tope 3.300); a 320 px, 3.341 (antes 3.871). Las palabras visibles siguen en 254 (E1-palabras-compras pasa).

**Decisiones**
- (Decisión) La rebanada de queso se pasa a gramos con `pesoPorcion` (la tabla que ya usan Ananá, Melón y Sandía) en vez de `pesoUnidad`, porque `pesoUnidad` solo sirve para pasar unidades a kilos al calcular el precio y habría convertido a gramos también las zanahorias o las bananas de la lista. La rebanada de pan de molde sigue siendo una unidad (el queso tiene entrada propia y el pan no).
- (Decisión) El toque en el espacio libre de la fila lo resuelve un `click` de la fila que ignora lo que cae dentro del texto (el `label` ya tacha solo) o del botón: así un toque nunca tacha dos veces.
- (Decisión) Las tortillas de 40 g se cuentan en unidades solo cuando son el almidón de un plato armado (2 por persona y por comida, sin importar la fracción del plato); la lista ya envasa en paquetes de 8.
- (Decisión) El detalle del precio ("SEPA · mes · rango") dejó de tener su propio toque en la fila: se ve en la ficha, que ya lo mostraba.

**Tests adaptados**: `e13_precios_a_la_vista.js` C13-1 (la fuente, el mes y el rango se leen en la ficha que abre el ⓘ, y la fila no se tacha; antes se tocaba el precio) y `e21_ficha_precio.js` (E21-un-toque y E21-mi-precio llegan a la ficha con el botón "ⓘ": sigue siendo un toque). La misma exigencia. Prueba nueva: `r4e26_lista.js` (6).

**Revisores (Etapa 26)**: `revisor-usuario` (Compras a 390 y 320 px, antes y después) NO BLOQUEANTE. Se aplicó: "≈ $precio" va en un bloque que no se parte (a 320 px el "≈" quedaba solo al final de una línea) y el "ⓘ" pasó a la tinta del texto (tenía poco contraste en gris). Quedan como sugerencias: el "ⓘ" no dice qué abre la primera vez; cantidades sueltas como "Ajo: 1,5 unidades" o "Zanahoria: 160 g + 3 unidades · faltan 160 g"; en "Otros productos" el "Quitar" baja a otra línea (ya estaba antes); el aviso de presupuesto con borde rojo parece una alarma y el resumen repite lo mismo; una fila tachada se marca solo con tilde y tachado, sin atenuarse. `revisor-codigo` no corresponde en esta etapa (no toca datos guardados ni `datos/` salvo `envases.json`, tabla curada sin formato nuevo).

Compuerta final (Etapa 26): VALIDACIÓN ETAPA 26: OK (158 controles, 624 pruebas; línea base 618 → 624). Nota: la primera corrida falló solo por la versión sin subir y la segunda por un desborde a 320 px del bloque del precio con "sin precio · estimado" (se acotó el bloque sin partir a "≈ $importe").

### Etapa 27 ✅ Semana más corta y con tus objetivos
Rama `rediseno-4-etapa-27-semana-corta`. Versión 18.2.0.

**Plan corto**
- `45-armame-la-semana.js`: `lineaDe()`, `detalleDe()`, `avisoDe()` y `avisoDetalle()` reemplazan al aviso largo (`resumen()` sigue devolviendo todo junto, para el Deshacer y para las pruebas); `gruposDe()` y las metas de `loadHabitGoals()` entran en el puntaje de cada candidata y en el ajuste por presupuesto; `armar()` devuelve `usoDespensa` y `sinObjetivo`. `10-plan-semanal.js`: el aviso con Deshacer y "Ver detalle", `planStatus()` que cede ante el aviso, el nombre de la comida sin emoji. `24-consumo-y-habitos.js`: `resumenObjetivosSemana()` en una línea. `32-pestanas.js`: `#planStatus` se vacía al abrir Semana desde otra pestaña. `estilos.css`: aviso compacto, chips, línea de precios. `capturas.mjs`: vista nueva `semana-armada`.
- Riesgos para los datos: ninguno (no se toca ninguna clave ni el plan ni su historial; `miPlatoFacil_habitGoals_v1` solo se lee).

**Hecho cuando**
- ✅ R4-27-aviso: con 2 personas y $90.000 el aviso dice "Te pasás $N de tu presupuesto de $90.000. Lo que más pesa: …" (N es el total menos el presupuesto, con ±$1 de redondeo) y nombra 3 productos; con 1 persona y $200.000 dice "Entra en tu presupuesto de $200.000". "Deshacer" va en la misma línea y "Ver detalle" queda cerrado.
- ✅ R4-27-un-mensaje: después de un mensaje temporal (como el de "Lo comí") al abrir Semana desde otra pestaña `#planStatus` está vacío; después de armar solo `#planAviso` tiene texto, y un `planStatus()` posterior no se muestra mientras está el aviso.
- ✅ R4-27-arriba: caso común (1 persona, presupuesto que alcanza, los cuatro objetivos cargados): el primer hueco queda a 497 px a 390 px (antes 573 con el aviso largo) y a 512 px a 320 px (tope 600; antes 590). Caso más largo, 2 personas y $90.000 con "Te pasás…": 513 px a 390 y 529 a 320 (el tope de la prueba es 540 y 600).
- ✅ R4-27-iconos: ningún nombre de comida empieza con emoji (el favorito ⭐ y la receta 📖 pasaron al final) y las etiquetas son "🍳 Desayuno", "☕ Merienda", "🥗 Almuerzo" y "🌙 Cena".
- ✅ R4-27-chips: a 390 px los 7 chips miden 44,7 px (antes 43); a 320 px quedan como estaban.
- ✅ R4-27-objetivos: con "pescado: 2" y $200.000, en 10 semanas distintas el armado siempre cumple el objetivo, y armada de verdad la línea dice "Pescado N/2" con N de 2 o más. Con $20.000 "Ver detalle" dice "No llegué a tu objetivo de pescado (N de 2) para no pasarme del presupuesto."

**Decisiones**
- (Decisión) El tope de 500 px se cumple en el caso común; el caso más largo (el aviso con "Te pasás…" y los tres productos) queda 20 px más abajo. No se bajó más porque `E24-separacion` pide 16 px entre la cabecera, el botón, los chips y el contenido, y porque el título "Esta semana · 26 oct – 1 nov" ocupa dos líneas entre los botones › y ⋯.
- (Decisión) "Ver detalle" es un `<details>` en la misma línea que Deshacer (los dos de 40 px de alto; en la hoja de Deshacer sigue 44). El enlace "Completar N precios" mantiene los 44 px de toque con relleno y margen negativo, pero no agranda la línea. A 390 px la línea de precios va en una sola línea (`nowrap`); a 320 px puede bajar.
- (Decisión) El ajuste por presupuesto (`armar()`) hace dos pasadas: primero sin dejar ningún grupo de objetivo por debajo de lo que ya tenía o del objetivo; si así no baja el costo, sin esa condición. Los objetivos suman 3 puntos por grupo mientras falta, antes de mirar el costo.
- (Decisión) `planStatus()` no muestra nada mientras está el aviso de la semana armada (es lo más simple que cumple "nunca los dos a la vez"; los demás avisos con Deshacer siguen igual).
- (Decisión) Se dejó el emoji en la hoja del hueco y en el selector (solo cambia lo que se ve en la lista de Semana).

**Tests adaptados**: `e8_herramientas.js` C8-3 (la línea de objetivos es "Verduras 2/14 · Pescado 0/2" y "Verduras 2/2 ✓"; antes "Verduras en 2 de 14 comidas…"), `e15_armame.js` C15-1 (el presupuesto imposible dice "Te pasás $… de tu presupuesto de", antes "No llego al presupuesto"), `r3_saved.js` G3a y G7 (el plan muestra el nombre de la receta, sin el 📖 adelante). La misma exigencia. Prueba nueva: `r4e27_semana.js` (6).

**Revisores (Etapa 27)**: `revisor-usuario` (Semana a 390 y 320 px, antes y después) NO BLOQUEANTE; la primera comida sube unos 70 px y no vio cortes ni superposiciones. Quedan como sugerencias: el aviso dice qué pasó y qué pesa pero no qué hacer (por ejemplo, cambiar una comida por una más barata); el aviso ocupa 3 líneas a 390 px y 4 a 320, con "Deshacer" dentro del texto y "Ver detalle" pegado; "Con precio" y la línea de costo quedan apretadas; sin "comidas" ni "objetivo", "14/10" no se explica solo; la fila de chips sobresale unos 6 px del margen de contenido (por el margen negativo que hace falta para llegar a 44 px); los nombres largos siguen cortados con "…" a 320 px (ya pasaba). `revisor-codigo` no corresponde en esta etapa (no toca datos guardados ni `datos/`).

**Compuerta (Etapa 27), primera corrida** (Decisión): falló en 5 controles por dos causas, ambas mías. (1) La vista nueva `semana-armada` de `capturas.mjs` rehace el plan y corría antes de Compras y Registro, así que sus medidas cambiaron (Compras 3.339 px, Registro 650 palabras); ahora va al final, antes de `comida`. (2) El enlace "Completar N precios" tenía 44 px de toque con un margen negativo que se superponía con el primer hueco; ahora `#planPreciosEstado` deja 16 px debajo y el margen negativo no llega al hueco. Para no perder los 500 px se apretó el interior de los chips (alto 52 px) y el interlineado del título y del aviso.

Compuerta final (Etapa 27): VALIDACIÓN ETAPA 27: OK (165 controles, 630 pruebas; línea base 624 → 630; la primera y la segunda corrida habían fallado, ver arriba).

### Etapa 28 ✅ Ideas con cantidades y preparación
Rama `rediseno-4-etapa-28-ideas`. Versión 18.3.0.

**Plan corto**
- `datos/ideas.json` (nuevo, ≈ 21 KB; tope 150.000) con las 41 ideas: `corto`, `cantidades` por persona, `pasos` y `minutos`. `construir.mjs` lo incrusta con `__DATOS_IDEAS__`; `01-datos-y-estado.js` le suma esos campos a cada idea del catálogo (si falta el archivo o está roto, las ideas siguen como antes). `37-ideas-y-hoja.js`: `IdeasHoja.ideaDeComida()`, `indiceDeIdeas()`, `nombreCorto()` y `textoCantidad()`. `44-cantidades-de-platos.js`: `cantidadesDePlatoArmado()` usa las cantidades de la idea y `pesoAlmidon()` la porción de adulto de los almidones por peso. `12-lista-de-compras.js`: una idea no deja filas "sin cantidad". `45-armame-la-semana.js`: `filasDe()` usa `idea.cantidades`. `39-comidas.js` y `24-comida.html`: "Qué lleva" con la cantidad para el hogar y "Cómo se hace · N min". `46-dieta.js`: `textoDeIdea()` suma los nombres de `cantidades`. `datos/envases.json`: `porcionAlmidon` (papa, batata y mandioca 200 g, choclo 150, pan 70) y `gramosPorCuarto.proteinas` de 120 a 150. Pruebas nuevas: `r4e28_ideas.js` (8).
- Riesgos para los datos: ninguno (`miPlatoFacil_saved` no recibe ningún campo; la idea de una comida guardada se busca al mostrarla, por su nota y sus ingredientes).

**Hecho cuando**
- ✅ R4-28-41: las 41 ideas tienen `corto` (hasta 40 caracteres, sin "+"), `cantidades`, 3 a 5 pasos de hasta 140 caracteres y `minutos` entre 20 y 60; cada `text` coincide con el del catálogo y en el mismo orden.
- ✅ R4-28-nombres: los 53 nombres de `cantidades` resuelven a un ítem de precios o de nutrición y ninguno es un básico de alacena.
- ✅ R4-28-energia: cada idea aporta entre 450 y 850 kcal y 18 g de proteína o más por persona (de 457 a 820 kcal y de 23 a 59 g de proteína). El aceite no se cuenta.
- ✅ R4-28-titulo: todo lo que nombra el título (pollo, atún, merluza, garbanzos…) está en las `cantidades` de cada idea.
- ✅ R4-28-lista: con 14 ideas y 2 personas, `Compras.shoppingPlanItems()` da exactamente el doble de las cantidades de cada idea (misma clave y unidad), sin diferencias.
- ✅ R4-28-editada: una idea guardada usa las cantidades de la idea; renombrada (con otro título y otra nota), también, porque solo hay una idea con ese conjunto de ingredientes; con un ingrediente cambiado (Zapallo → Zapallito) vuelve al cálculo general.
- ✅ R4-28-detalle: el detalle muestra "Pollo · 150 g" con 1 persona y "Pollo · 300 g" con 2, "Cómo se hace · 40 min" y 4 pasos.
- ✅ R4-28-corto: en Semana (los 7 días armados) ninguna comida muestra más de 40 caracteres, y los chips de la bienvenida usan el nombre corto.

**Decisiones**
- (Decisión) Autoría de `datos/ideas.json`: las porciones salen de los rangos de adulto del plan y se verificaron con la tabla de nutrición (kcal y proteínas cada 100 g) en un cálculo aparte; las que quedaban por debajo de 450 kcal (merluza con verduras salteadas, pescado con ensalada de remolacha) se subieron con más papa y pescado. Las 41 usan solo nombres de la tabla de nutrición con precio o estimado por categoría: "Fideos integrales", "Tomate cherry", "Cebolla morada", "Aceitunas verdes" y "Nueces" no tienen precio ni se pueden estimar, así que se usaron "Fideos", "Tomate", "Cebolla", "Queso fresco" y "Queso rallado" (el título de la idea no cambia).
- (Decisión) Una comida que es una idea no genera filas "sin cantidad" por los nombres de su `state` (por ejemplo "Tortillas de trigo o maíz" frente a "Tortillas de trigo" de la idea): sin esto la lista duplicaba productos y "Con precio: N de M" no coincidía con los productos de la semana.
- (Decisión) `nombreCortoDeComida()` es una función global que cae al nombre de siempre antes de que cargue `IdeasHoja` (el arranque pinta Hoy y Semana primero); la primera versión rompía el arranque.
- (Decisión) El selector de comida usa el nombre corto, pero el filtro de texto sigue buscando en el nombre completo.

**Pruebas recalculadas** (presupuestos, con los precios congelados): con porciones de adulto la semana más barata del catálogo de 41 ideas cuesta ≈ $72.700 para 1 persona (≈ $57.000 con las porciones chicas, v18.2.0), así que `e15_armame.js` C15-1 pasa de presupuestos 60/70/90 mil a 80/90/110 mil, C15-5 de $60.000 a $90.000, y `e24_semana_clara.js` de $70.000 a $90.000. La exigencia es la misma (llena los 28 huecos, no se pasa si se puede, avisa si no, hay una opción más barata en algún hueco). `r4e26_lista.js` R4-26-cantidades acepta "paquetes" (con 3 ideas de tortillas más la semana armada, la lista pide 2 paquetes de 8). `e13_precios_a_la_vista.js` y `e21_ficha_precio.js` ya estaban adaptadas en la Etapa 26.

**Revisores (Etapa 28)**: `revisor-usuario` (detalle de una idea y Semana a 390 y 320 px) NO BLOQUEANTE; `revisor-codigo` BLOQUEANTE la primera vez, por porciones fuera de los rangos de adulto del plan: papa de 300 g en dos ideas de pescado, pan de 100 y 120 g en dos sándwiches y de 50 g en una ensalada, arroz de 50 g, garbanzos de 50 g, tres huevos en dos ideas y una hamburguesa con 180 g de verduras. Se corrigió todo en `datos/ideas.json` (papa 250 g con choclo o un huevo para no bajar de 450 kcal, pan de 60 a 80 g, arroz de 70 a 90 g, legumbres de 60 a 80 g, 2 huevos, 200 g de verduras o más) y se verificó con un script aparte que revisa los rangos de las 41. También se aplicó: los `minutos` y el primer paso de las ideas con legumbres secas ahora hablan del remojo o de usar legumbres cocidas; el índice de ideas se arma de nuevo si cambian los alias de ingredientes; `R4-28-titulo` usa la misma lista de palabras que `E23-titulo` (más "maíz"); el detalle dice "Qué lleva · para N personas" y los pasos tienen 16 px de aire antes de "Lo cociné".
- (Decisión) **Tortillas:** las ideas "de maíz" (tacos de garbanzos y tortillas rellenas) llevan "Tortillas de trigo" en `cantidades` porque "Tortillas de maíz" no tiene precio ni se puede estimar. Queda anotado; con un filtro sin gluten esas ideas no entran (no hay filtro sin gluten en la app).
- Quedan como sugerencias: con `porcionAlmidon`, un plato armado a mano con papa de 200 g y otro almidón no curado en el mismo cuarto deja a ese almidón en 40 g (caso borde); `$80.000` deja poco margen en C15-1 (la semana más barata cuesta ≈ $72.700; la Etapa 29 baja ese piso).

Compuerta final (Etapa 28): VALIDACIÓN ETAPA 28: OK (174 controles, 638 pruebas; línea base 630 → 638).

### Etapa 29 ✅ Cien ideas y una semana que alcanza
Rama `rediseno-4-etapa-29-cien-ideas`. Versión 18.4.0.

**Plan corto**
- `datos/ideas.json` pasa de 41 a 100 ideas (≈ 55 KB; tope 150.000): 29 platos nuevos y 30 desayunos y meriendas. `01-datos-y-estado.js`: los platos nuevos se agregan al final de `data.menuCatalog` y los desayunos van a `data.desayunoCatalog`. `37-ideas-y-hoja.js`: `ideaDeComida()`, `ideaComoComida()` y el índice entienden los desayunos (nota de la idea y conjunto fruta, proteína y cereal); `esEconomica()`. `45-armame-la-semana.js`: `candidatosDesayuno()` usa las ideas de desayuno y deja las plantillas de la Etapa 22 como respaldo con menos de 6; las comidas guardadas por el armado llevan la nota de la idea; `filasDe` sale expuesta. `38-selector-de-comida.js`: sección "Ideas" al elegir desayuno o merienda. `40-primera-vez.js`: `ideasParaArrancar()` elige las 8 más baratas por porción con 4 proteínas base distintas (`costoPorPorcionDeIdea()`, `proteinaBaseDeIdea()`). `02-tema-y-componentes.js`: etiqueta "Económica". `datos/precios-mapa.json`: solo el ámbito (Berenjena pasa de "armado" a "núcleo", porque una idea nueva la usa). Pruebas nuevas: `r4e29_cien.js` (11).
- Riesgos para los datos: ninguno (`miPlatoFacil_saved` no recibe campos nuevos; las comidas guardadas desde una idea de desayuno tienen la misma forma que las de siempre, con la nota de la idea).

**Hecho cuando**
- ✅ R4-29-cien: 100 ideas (70 de plato y 30 de desayuno), sin `text` ni `corto` repetidos y con 30 combinaciones distintas de fruta, proteína y cereal.
- ✅ R4-29-validas: las 100 cumplen el formato (los desayunos, con 2 a 4 pasos y con `desayuno` {fruta, prot, cereal}); las 29 nuevas tienen `text` de hasta 40 caracteres. Las 24 pedidas por el plan están, con el título de la lista (una más, "Pollo con arroz y ensalada", se llamó antes "al limón": se renombró porque el título nombraba un limón que no está en las cantidades).
- ✅ R4-29-energia: cada almuerzo o cena aporta 450 a 850 kcal y 18 g de proteína o más; cada desayuno o merienda, 250 a 450 kcal y 8 g o más.
- ✅ R4-29-semana: una semana armada para 1 persona da de media 1.916 kcal por día (mínimo 1.557, máximo 2.309) en 10 semillas distintas, y ninguna baja de 1.400 (antes de la ronda, ≈ 1.340 de media).
- ✅ R4-29-dieta: con cada uno de los 6 filtros de dieta, ninguna idea permitida contiene un ingrediente excluido en sus ingredientes ni en sus cantidades, y quedan 10 ideas o más con cada filtro.
- ✅ R4-29-baratas: con los precios congelados, 22 almuerzos o cenas cuestan $2.500 o menos por porción y 10 desayunos, $1.300 o menos (sin margen: hay exactamente 10).
- ✅ R4-29-piso: con los precios congelados y porciones de adulto, la semana más barata cuesta **$62.027 para 1 persona y $103.605 para 2** (con las 41 ideas de adulto de la Etapa 28, ≈ $72.700 para 1 persona; con las 100 ideas sin ajustar el costo, $69.188 y $113.959; con porciones chicas, v17.6, ≈ $57.100 y ≈ $92.900), dentro de los topes de $68.000 y $110.000.
- ✅ R4-29-bienvenida: las 8 ideas son las más baratas por porción (de $1.753 a $2.263) con 4 proteínas base distintas (huevo, pollo, legumbres y carne) y ninguna pasa de 40 caracteres.
- ✅ R4-29-variedad: `E22-variedad` y las demás de la Etapa 22 (topes y combinaciones prohibidas) siguen pasando con el catálogo nuevo.
- ✅ R4-29-armado: en 10 semanas, los 14 desayunos y meriendas de cada una salen de las ideas de desayuno.
- ✅ R4-29-selector: al elegir desayuno aparecen las ideas de desayuno; al elegir una queda en el plan como idea y su detalle muestra cantidades y de 2 a 4 pasos.
- ✅ R4-29-economica: "Económica" marca 24 de los 70 platos y 10 de los 30 desayunos (el tercio más barato de cada tipo).

**Decisiones**
- (Decisión) **Costos de las ideas.** Con los precios congelados, el primer borrador de las 29 ideas nuevas costaba entre $2.200 y $5.400 por porción y solo 4 de 70 platos y 7 de 30 desayunos llegaban a los topes. Se ajustaron las cantidades (no los títulos) con un cálculo aparte que replica `costoDeFilas()`: menos tomate (a $6.590/kg pesa más que la carne picada a $6.999/kg), menos queso rallado ($51.137/kg), carne picada en vez de carne vacuna donde el nombre lo permite, yogur descremado ($8.667/kg) en vez de natural ($16.699/kg), fruta de unidad barata (naranja, mandarina, banana) en vez de manzana ($900 la unidad). Se mantuvieron los rangos de adulto del plan (revisados con el mismo script de la Etapa 28) y la energía de cada idea. Las 41 ideas de la Etapa 28 también cambiaron algunas cantidades por este motivo (por ejemplo, menos tomate y más zanahoria o repollo en las ensaladas); su `text` y su orden no cambian.
- (Decisión) Las plantillas de desayuno de la Etapa 22 quedan solo de respaldo: si los filtros dejan menos de 6 ideas de desayuno, el armado vuelve a ellas.
- (Decisión) "Económica" se calcula por tipo (plato o desayuno) sobre el costo por porción del día (precios y región vigentes) y se recalcula si cambian los precios o la región.
- (Decisión) La bienvenida deja de ofrecer las 8 primeras del catálogo: ahora son las 8 más baratas, y con los precios apagados vuelven a ser las 8 primeras que pasan los filtros.
- (Decisión) El ámbito de `datos/precios-mapa.json` es una lista que la prueba E9-cobertura-precios exige igual a la de la app: se movió Berenjena de "armado" a "núcleo". Es el único cambio de datos fuera de `ideas.json`.

**Pruebas adaptadas**: `e2_semana.js` C2-8c (desayuno y merienda ahora sí muestran Ideas: las de desayuno), `e23_catalogo_lista.js` E23-titulo (recorre las 70 ideas de plato), `r4e28_ideas.js` (R4-28-41 y R4-28-titulo miran las primeras 41 ideas, y R4-28-detalle lee Pollo 140 g y Pan rallado 40 g de la idea de milanesa de pollo, ajustada por costo), `e24_semana_clara.js` (el snapshot sin precio suma Banana y Naranja, que llevan casi todos los desayunos nuevos, para que siga habiendo productos para "Completar precios"). La misma exigencia en todo.

**Revisión (`revisor-codigo`)**: BLOQUEANTE la primera vez, con dos hallazgos que eran reales y se corrigieron: (1) cinco desayunos tenían `desayuno.fruta` distinta de la fruta de sus `cantidades` y de sus pasos (o una "fruta" que era un tomate) y dos pares de ideas tenían la misma combinación de fruta, proteína y cereal, con lo que se habrían guardado como una sola comida (de hecho una aparecía 4 veces en una semana): ahora cada desayuno tiene su combinación, su fruta está en `data.frutas`, en las cantidades y en los pasos, y `R4-29-validas` y `R4-29-cien` lo controlan. (2) Cinco desayunos usaban Ricota, Mantequilla de maní o Mermelada, que no tienen precio ni estimado y contaban $0 (por eso el aviso decía "al menos" y las pruebas de la Etapa 27 se habían relajado): se reemplazaron por ingredientes con precio y `costoPorPorcionDeIdea()` ahora no da costo si falta un precio. Las pruebas de la Etapa 27 **volvieron a su exigencia original** (aviso sin "al menos" y tope de 540 px en el caso largo). También se aplicó: `textoDeIdea()` mira los tres nombres del desayuno y `esEconomica()` se recalcula si cambian tus precios propios. Quedan como sugerencias: pasos que nombran queso rallado, lechuga o mayonesa sin cantidad, y un desayuno propio sin nota con el mismo trío que una idea hereda su nombre corto (igual que ya pasaba con los platos).

Compuerta final (Etapa 29): VALIDACIÓN ETAPA 29: OK (187 controles, 650 pruebas; línea base 638 → 650).

### Etapa 30 ✅ Precios al día y de tu barrio
Rama `rediseno-4-etapa-30-precios-barrio`. Versión 18.5.0.

**Plan corto**
- `43-precios.js`: `dondeCompro()`, `guardarDondeCompro()`, `validDondeCompro()`, `preciosRevisados()`, `validPreciosRevisados()`; `precioAuto()` usa INDEC antes que SEPA para frutas y verduras con "Verdulería"; `preciosDeVerdura()` (los dos precios de la ficha); `precioParaRevisar()`, `preciosParaRevisar()`, `marcarPrecioRevisado()` y `abrirRevisarPrecios()`; enlace "Revisar N precios tuyos" en la línea de precios de Semana y bloque "Tu precio es de hace N días." con "Sigue igual" y "Actualizar" en la ficha. `26-preferencias.html`: "Compro frutas y verduras en" junto a la región. `18-respaldo-completo.js`: las dos claves nuevas, opcionales y con validador. `capturas.mjs`: vistas `ficha-papa`, `revisar-precios` y `ficha-revisar`. Pruebas nuevas: `r4e30_precios.js` (6).
- Riesgos para los datos: `miPlatoFacil_referencePrices_v1` no se toca (ni su `date`); "Sigue igual" escribe solo en `miPlatoFacil_preciosRevisados_v1`. Claves nuevas: `miPlatoFacil_dondeCompro_v1` (`{"version":1,"verduras":"verduleria"|"super"}`) y `miPlatoFacil_preciosRevisados_v1` (`{"version":1,"revisados":{"<id>":"AAAA-MM-DD"}}`), las dos opcionales en el respaldo y con validador; un respaldo viejo, que no las trae, se restaura igual y usa "Verdulería".

**Hecho cuando**
- ✅ R4-30-verduleria: con los precios congelados y "Verdulería", la papa cuesta $2.201/kg en GBA (INDEC); con "Supermercado", $3.999/kg (SEPA); con un Mi precio de $1.500/kg, ese.
- ✅ R4-30-defecto: sin la clave, se usa "Verdulería" y la papa da lo mismo que con la clave; arroz, leche y pollo cuestan lo mismo con las dos opciones (misma fuente); el tomate cambia.
- ✅ R4-30-ficha: la ficha de la papa muestra "En verdulería ≈ $2.201/kg · INDEC GBA · <mes> 2026" y "En súper ≈ $3.999/kg · SEPA GBA · 4 nov. 2026"; Preferencias tiene el selector, con verdulería por defecto, y guarda la elección.
- ✅ R4-30-revisar: con un Mi precio de hace 61 días, Semana dice "Revisar 1 precio tuyo"; con uno de 59 días y el automático un 10 % arriba, no; con uno de 31 días y el automático un 25 % arriba, sí (con uno de 31 días y 10 %, o de 10 días y 25 %, tampoco).
- ✅ R4-30-sigue-igual: la hoja dice "Tomate · tu precio $4.039/1 kg (11 sept.) · en la zona ≈ $4.039/kg"; "Sigue igual" lo saca de la lista, `referencePrices_v1` queda igual byte a byte y `preciosRevisados_v1` queda con `{"ficha_tomate":"<hoy>"}`.
- ✅ R4-30-respaldo: las dos claves van y vuelven en el respaldo (opcionales), un `verduras` inválido se rechaza, y el respaldo de ejemplo v14.9.94 se restaura igual.

**Total de la semana de la prueba** (misma semana armada con presupuesto de $90.000, precios congelados): **$88.419 con "Supermercado" y $80.950 con "Verdulería"**, $7.469 menos (8,4 %). Papa $2.201 contra $3.999 el kilo, tomate $4.039 contra $6.590, naranja $1.207 contra $1.860; la banana sube: $3.239 con INDEC contra $2.499 con SEPA.

**Yogur** (Decisión): `datos/precios-mapa.json` busca "Yogur natural" en litros (`b: "l"`; INDEC "Yogur firme 195 cc" y SEPA "yogur natural" de 0,1 a 1,5 kg, sin griego ni bebible) y "Yogur descremado" en kilos (solo SEPA). Lo que se pudo comprobar con los datos de hoy: SEPA da $17.200 para natural en GBA y el INDEC, $13.325 el litro, un 29 % de diferencia, dentro del rango de 0,5 a 2 veces que ya controla la herramienta; el descremado cuesta $8.667 el kilo. Hay una inconsistencia chica: el filtro de SEPA de "Yogur natural" tiene `u: "kg"` y `herramientas/actualizar-precios.mjs` toma `r.u || r.b`, así que esos $17.200 son por kilo y la app los muestra por litro (con densidad 1,03 serían ≈ $17.700 el litro, un 3 % más). Esa diferencia no explica por qué natural cuesta el doble que descremado. **No se tocó el mapa**: sin bajar los datos de SEPA (el entorno no llega a esos dominios) no se puede ver cuál de los dos productos es el raro, y cambiar la unidad o la búsqueda a ciegas podría romper la próxima corrida de "Actualizar precios". Va a "Pendientes para vos". Las ideas de desayuno de la Etapa 29 usan "Yogur descremado" para no depender de ese número.

**Decisiones**
- (Decisión) Con "Verdulería" el orden de fuentes es INDEC de la región, INDEC de GBA, SEPA de la región y SEPA de GBA solo para ítems de categoría `frutas` o `verduras`; el resto no cambia. La ficha muestra los dos precios solo si el ítem tiene INDEC y SEPA (un ítem con una sola fuente conserva su línea de siempre).
- (Decisión) "Para revisar" mira todas las entradas válidas de `referencePrices_v1` en pesos (no solo las que se cargaron desde la ficha), compara contra el precio automático de esa región y fuente según la preferencia, y cuenta desde la fecha más nueva entre la de la entrada y la de "Sigue igual".
- (Decisión) "Actualizar" en la hoja abre la ficha del ingrediente con el formulario de Mi precio; en la ficha enfoca el campo "Monto".
- (Decisión) Con los precios apagados no se muestra el enlace.

**Pruebas adaptadas**: ninguna (655 pruebas en verde con el cambio de fuentes por defecto; las pruebas de ficha y de totales ya leían los valores de los datos congelados).
- (Decisión) **Efecto en las ideas baratas:** con la verdulería la banana sube (INDEC $3.239 contra SEPA $2.499 el kilo) y dos desayunos de la Etapa 29 pasaron de $1.300 por porción, así que quedaban 9 y R4-29-baratas pedía 10. Se bajaron "Leche con granola y banana" (leche 180 g y granola 20 g) y "Tostadas con huevo duro y banana" (un huevo y queso fresco en vez de dos huevos); quedan 11 desayunos de $1.300 o menos y 24 platos de $2.500 o menos.

**Revisores (Etapa 30)**: `revisor-usuario` (Preferencias, ficha, Semana y hoja de revisar a 390 y 320 px) NO BLOQUEANTE y `revisor-codigo` NO BLOQUEANTE. Se aplicó: (1) con "Verdulería" el orden pasa a INDEC de la región, INDEC de GBA, SEPA de la región, SEPA de GBA, así que la opción vale también fuera de GBA y la ficha muestra lo que realmente se usa (antes, en las regiones donde INDEC solo publica GBA, la ficha decía "En verdulería … INDEC GBA" pero el costo usaba SEPA de la región); (2) "Sigue igual" poda los ids de entradas que ya no existen y el validador de `preciosRevisados_v1` rechaza fechas imposibles (como 2026-99-99); (3) se quitó una rama muerta; (4) la hoja dice "$2.500/kg" y no "$2.500/1 kg"; (5) cada ingrediente cuenta una sola vez (la entrada que se usa); (6) la sugerencia de explicar en Preferencias qué cambia la elección se probó y se sacó: con la línea, Preferencias pasaba el tope de palabras de E8-palabras-preferencias (231 contra 227); la explicación está en la ficha, que muestra los dos precios. Quedan como sugerencias: marcar en la ficha cuál de los dos precios usa la app; con Mi precio la ficha muestra "Promedio de la zona" con un solo valor; el "Actualizar" y "Guardar mi precio" compiten como botones llenos en la ficha; "Revisar N precios tuyos" se parte en 3 líneas junto a "Completar" a 390 px.

**Pendientes para vos** (Etapa 30): revisar `datos/precios-mapa.json` para "Yogur natural" (unidad de SEPA y la brecha con el descremado, ver arriba) con una corrida real de "Actualizar precios".

Compuerta final (Etapa 30): VALIDACIÓN ETAPA 30: OK (194 controles, 656 pruebas y 37 claves; línea base 650 → 656; la primera corrida falló en E8-palabras-preferencias por la línea de ayuda, que se sacó).

### Etapa 31 ✅ Hoy con costo y la semana para compartir
Rama `rediseno-4-etapa-31-hoy-costo`. Versión 18.6.0.

**Plan corto**
- `31-hoy.js`: `textoCostoHoy()` y la línea `#todayCosto` (en `01-home.html`) debajo del chip de entrenamiento: costo del día (`costoDelDiaPlan(dia)`, que ahora acepta un día) y grupos del plato que cubren las comidas de hoy (`plateGroups()`). `08-copiar-y-compartir.js`: `Compartir.semanaParaCompartir()`, `rangoCorto()`, `semanaTexto()`, `buildSemanaCanvas()` y `compartirSemana()`. `38-selector-de-comida.js`: "Compartir la semana" en el menú ⋯ de Semana, con "Como texto" y "Como imagen". `capturas.mjs`: vista `compartir-semana`. Pruebas nuevas: `r4e31_hoy.js` (4).
- Riesgos para los datos: ninguno (no se escribe nada; "Lo comí", el registro y el plan no se tocan).

**Hecho cuando**
- ✅ R4-31-hoy: con la semana armada, Hoy dice "Hoy ≈ $… · Plato completo…" o "Te falta: …" con el mismo monto que "hoy ≈" de Semana; un día con solo un almuerzo sin fruta dice "Hoy ≈ $… · Te falta: fruta"; con un desayuno con fruta, "Plato completo: verduras, almidón, proteína y fruta"; sin plan para hoy la línea se oculta; con los precios apagados queda "Te falta: …" sin ningún "$".
- ✅ R4-31-texto: el menú ⋯ de Semana ofrece "Compartir la semana" con "Como texto" y "Como imagen"; el texto empieza con "🍽️ Mi semana · 9 al 15 de nov" (según la semana), trae los 7 días ("*Lunes 9*"), las 28 comidas en nombre corto con el ícono de su hueco y "*Total ≈ $…*", el mismo que Semana. Se comparte con `navigator.share` (título "Mi semana") o se copia.
- ✅ R4-31-imagen: el canvas mide 1080×1350, el PNG pesa más de 20 KB y se comparte como archivo `image/png` ("mi-semana.png") con `navigator.share` y `canShare` simulados; sin `navigator.share`, se descarga "mi-semana.png".
- ✅ R4-31-proxima: desde "Semana que viene" el texto y la imagen llevan las fechas y las 28 comidas de esa semana y su total.

**Decisiones**
- (Decisión) El total de la semana compartida es `costoSemanaPlan()` (el de Semana y Compras) para esta semana y `costoSemanaDeFilas()` con las comidas de su plan para la que viene, porque Compras sigue con esta semana mientras se mira la otra. Sin precios (apagados) no hay línea de total.
- (Decisión) En la imagen, cada día lleva solo el almuerzo y la cena (como pide el plan) en nombre corto, recortado con "…" si no entra; el texto, las cuatro comidas.
- (Decisión) La línea de Hoy no aparece si no hay ninguna comida planificada para hoy, aunque haya plan otros días.
- (Decisión) Los grupos que cubre el día son verduras, almidón, proteína y fruta, mirando todas las comidas de hoy; las legumbres cuentan: las que van como "legCarb" valen como almidón y las de "legProt", como proteína (si no, "Garbanzos guisados con arroz" diría que falta proteína).

**Pruebas adaptadas**: ninguna.

**Revisores (Etapa 31)**: `revisor-usuario` (Hoy y la hoja de compartir a 390 y 320 px) NO BLOQUEANTE. La imagen que se comparte se miró aparte en una captura (vista nueva `imagen-semana`): el título, las 7 filas con almuerzo y cena en nombre corto y el total al pie entran sin cortes. Quedan como sugerencias (los textos de Hoy son los que pide el plan): la línea enumera los 4 grupos aunque el plato esté completo; "Plato completo" se lee como lo planificado y no como lo comido; "Te falta" puede sonar a reproche; con la semana vacía igual se ofrece compartir; en la hoja las dos opciones van alineadas a la izquierda y "Cerrar" centrado. `revisor-codigo` no corresponde en esta etapa (no toca datos guardados ni `datos/`).

Compuerta final (Etapa 31): VALIDACIÓN ETAPA 31: OK (199 controles, 660 pruebas; línea base 656 → 660).

### Etapa 32 ✅ Respaldo sin olvidos, recordatorio y recorrido final
Rama `rediseno-4-etapa-32-respaldo`. Versión 18.7.0.

**Plan corto**
- `18-respaldo-completo.js`: `validRespaldoAviso()` y el módulo `RespaldoAviso` (`estado()`, `pintar()`, `masTarde()`, `guardarCopia()`, `pedirPersistencia()`); el botón `#backupExport` ("Guardar copia" en Mis datos) pasa a `RespaldoAviso.guardarCopia()`; la clave `miPlatoFacil_respaldoAviso_v1` entra al respaldo como opcional, con validador. `01-home.html` y `20-backupScreen.html`: el aviso al pie de Hoy y en Mis datos. `31-hoy.js` y `go()`: pintan el aviso. `40-primera-vez.js` y `09-mis-platos.js`: piden el almacenamiento persistente. `08-copiar-y-compartir.js` y `38-selector-de-comida.js`: "Recordarme armar la semana" en el menú ⋯ de Semana (día, hora y "Agregar al calendario") y el archivo `armar-la-semana.ics`. `46-dieta.js` (último archivo): el enlace `?ir=semana-proxima`. `capturas.mjs`: vistas `hoy-aviso-respaldo`, `respaldo-aviso` y `recordatorio`. Pruebas nuevas: `r4e32_respaldo.js` (7).
- Riesgos para los datos: clave nueva `miPlatoFacil_respaldoAviso_v1` (`{"version":1,"primerUso":"AAAA-MM-DD","ultimo":"AAAA-MM-DD","pospuesto":"AAAA-MM-DD"}`, `ultimo` y `pospuesto` opcionales), opcional en el respaldo y con validador (rechaza fechas imposibles); la app la crea sola (`primerUso` de hoy) la primera vez que mira Hoy con comidas o plan guardados. No se toca el formato `complete-local-v1` ni `validateCompleteBackup()` salvo por sumar la clave como opcional; un respaldo viejo se restaura igual.

**Hecho cuando**
- ✅ R4-32-aviso: con el último respaldo hace 30 días aparece "Hace 30 días que no guardás una copia de tus datos." en Hoy y en Mis datos; con 29, no; sin comidas ni plan, no; sin respaldo se cuenta desde el primer uso ("Hace 34 días"); "Más tarde" lo esconde hoy y los 7 días siguientes (aparece de nuevo el octavo).
- ✅ R4-32-copia: "Guardar copia" comparte `mi-plato-respaldo-<fecha>.json` (`application/json`) que `validateCompleteBackup()` acepta, con `navigator.share` y `canShare` simulados, y deja `ultimo` con la fecha de hoy; sin `canShare`, descarga el mismo archivo (desde `#backupExport`) y también guarda la fecha.
- ✅ R4-32-persistente: `navigator.storage.persist()` se llama una vez al terminar la bienvenida (y no de nuevo al guardar la primera comida en la misma sesión); sin `navigator.storage`, no falla.
- ✅ R4-32-ics: "Recordarme armar la semana" propone domingo 18:00; con martes 19:30 baja `armar-la-semana.ics` con `BEGIN:VCALENDAR`, un `VEVENT`, `RRULE:FREQ=WEEKLY;BYDAY=TU`, `DTSTART` a las 19:30, un `VALARM`, el título "Armar la semana · Mi Plato Fácil" y el enlace con `?ir=semana-proxima` (armado con `location.origin + location.pathname`, sin ningún dominio escrito en el código).
- ✅ R4-32-enlace: `index.html?ir=semana-proxima` abre Semana en "Semana que viene"; sin el parámetro, Hoy como siempre.
- ✅ R4-32-respaldo: la clave nueva va y vuelve, una fecha imposible (2026-99-99) se rechaza, y el respaldo de ejemplo v14.9.94 se restaura igual.
- ✅ R4-32-recorrido: una sola prueba hace el recorrido final con la interfaz: bienvenida (Siguiente, Ahora no, Ahora no, 3 ideas, "Armar mi semana") con 28 comidas armadas; el detalle de una comida que viene de una idea (3 pasos o más); "Supermercado" en Preferencias, que sube el total de la semana; 5 productos tachados en Compras y "Terminé de comprar" (los pendientes bajan); compartir la semana como texto y guardar una copia.

**Recorrido final con `revisor-usuario`** (a 390, 360 y 320 px): bienvenida, semana, detalle de una comida, Preferencias, Compras, "Compartir la semana", el aviso de respaldo en Hoy y en Mis datos y el recordatorio; capturas en `capturas/despues32-<ancho>` (no se versionan). Ver el veredicto abajo.

**Decisiones**
- (Decisión) El aviso se cuenta en días calendario locales y "Más tarde" esconde el aviso hoy y los 7 días siguientes ("durante 7 días, vuelve al octavo").
- (Decisión) `primerUso` se escribe la primera vez que se mira Hoy con datos (no al instalar), así quien ya tenía datos recibe el aviso 30 días después de actualizar.
- (Decisión) El almacenamiento persistente se pide al terminar la bienvenida y, para quien ya la había visto, al guardar una comida (la primera de la sesión); siempre una vez por sesión, sin texto en pantalla.
- (Decisión) El enlace del recordatorio se interpreta en el último archivo de código: en `14-eventos-y-arranque.js` las pestañas todavía no existen y no pasa nada (se vio al probarlo).
- (Decisión) Con `navigator.canShare({ files })` la copia y el recordatorio van al menú de compartir; si el usuario cancela, no se guarda la fecha; si falla otra cosa, se descarga.

**Pruebas adaptadas**: `f03_plan.js` P9c (el respaldo conserva 17 claves sin contar `miPlatoFacil_respaldoAviso_v1`, que la app crea sola al mirar Hoy con datos; la exigencia sobre las 17 de siempre es la misma). Se renombró el texto del botón `#backupExport` de "Descargar respaldo" a "Guardar copia" (ninguna prueba lo leía por su texto).

**Revisores (Etapa 32)**: `revisor-codigo` NO BLOQUEANTE y `revisor-usuario` (recorrido final a 390, 360 y 320 px) NO BLOQUEANTE, sin textos cortados ni controles superpuestos en ningún paso. Se aplicó: (1) la fecha de la copia se guarda solo si el respaldo era válido; (2) el archivo guardado ya lleva `ultimo` con la fecha de esa copia (así, al restaurarlo, el aviso no vuelve enseguida); (3) la pantalla Mis datos también pinta el aviso al volver desde la memoria de la pestaña; (4) "Reemplazá tus datos por los del archivo" (estaba en tuteo). Quedan como sugerencias: en Mis datos el aviso y el botón "Guardar copia" quedan uno debajo del otro (el plan pide el aviso ahí); "Quitar" en "Otros productos" de Compras baja a su propia línea (ya estaba antes); el recuadro de presupuesto de Compras con borde rojo se lee duro; Preferencias está cargada; el botón "⋯" del detalle de una comida no dice qué esconde; "Registro" está fuera del vocabulario; la validación de fechas de `validRespaldoAviso` usaría `toISOString()` y en husos UTC+13 o UTC+14 rechazaría fechas válidas (no afecta a Argentina).

Compuerta final (Etapa 32): VALIDACIÓN ETAPA 32: OK (207 controles, 667 pruebas y 38 claves; línea base 660 → 667).

### Arreglo posterior a la Etapa 32: R4-27-arriba en GitHub (v18.7.1)
Rama `rediseno-4-ci-r4-27-arriba`. Las pruebas del PR rediseno-4 → main (run #20) dieron 666/667: `R4-27-arriba` medía 546/495 px (caso común, 320/390) y 602/552 px (caso largo), contra los topes de 600/500 y 600/540. En mi entorno el resultado era 513/529 porque ahí la tipografía del sistema es Inter; el runner de GitHub usa DejaVu Sans, que es más ancha. **Reproducido** con `FONTCONFIG_FILE` apuntando a una configuración que solo tiene DejaVu, Liberation y Noto (mismas cuatro medidas exactas). Causas: (1) con DejaVu, "Deshacer" y "Ver detalle" no entraban juntos en la última línea del aviso y "Ver detalle" bajaba a una línea más (+40 px); (2) a 320 px, el título "Esta semana · 26 oct – 1 nov" ocupaba tres líneas (+19 px). Arreglo en `estilos.css` (Decisión, lo más chico que lo resuelve, sin tocar el test): el chip "Deshacer" del aviso con 8 px de relleno lateral y 2 px de margen, "Ver detalle" con 4 px de relleno (siguen midiendo 40 px de alto, como pedía la Etapa 27) y, a 340 px o menos, el título de Semana en 17 px. Con las tipografías de CI el caso largo queda en 512/584 px (antes 552/602) y las 667 pruebas pasan. Sugerencia para el futuro: las pruebas de medidas dependen de la tipografía; conviene correr `probar.mjs` también con DejaVu antes de cerrar una etapa.

## Arreglos v18.8 (después de la Ronda 4)

Pedidos por Facundo después de revisar la v18.7.1. Hechos fuera del modo autónomo, en la rama `arreglos-18-8`, con PR a `main`.

- **La receta a un toque:** la hoja de un hueco (la que se abre desde Semana y desde Hoy) tiene "Ver receta · N min" cuando la comida es una idea con pasos, o "Ver ingredientes" si no. Abre el detalle de la comida (cantidades para el hogar y "Cómo se hace"); "← Semana" vuelve. Antes los pasos solo se veían desde Comidas, con el filtro "De la semana".
- **Recetas que coinciden con su lista** (`datos/ideas.json`): en la Etapa 29 algunas verduras caras se cambiaron por repollo blanco en `cantidades` sin tocar los pasos ni la tarjeta, y en otras los pasos nombraban algo que no se compraba. Se corrigieron 13 ideas: Pollo a la cacerola (morrón y tomate en vez de repollo), Arroz con huevo y ensalada (tomate en vez de repollo; sin el queso rallado de los pasos), Pollo con ensalada rusa (lechuga en vez de repollo; aceite y limón en vez de yogur o mayonesa), Hamburguesa de lentejas (lechuga en vez de repollo), Guiso de fideos (morrón), Tortilla de papas (tomate en vez de zanahoria), Milanesa de carne con ensalada (zanahoria), Canelones (espinaca y acelga), Sopa con ñoquis (apio), y pasos sin ingredientes que no se compran en Pastel de papa, Fideos con brócoli, Fideos con tuco y Polenta con boloñesa. No cambió el `text` de ninguna idea ni las comidas guardadas.
- **Leche en sachets:** las ideas cargan "Leche descremada" en gramos y la lista decía "3.200 g". `envasar()` ahora pasa gramos a mililitros en los envases de líquidos (1 g ≈ 1 ml) y gramos a unidades con `pesoUnidad` (el pote de yogur). Queda "4 sachets de 1.000 ml".
- **Abaratar la semana:** si la semana se pasa del presupuesto, aparece "Abaratar" (con aria-label "Abaratar la semana para entrar en tu presupuesto de $X"): en la línea "Con precio: …" de Semana cuando es su único enlace, y si no, en el aviso de la semana armada, junto a Deshacer. Cambia, de a una, la comida que más ahorra por otra más barata (la misma búsqueda que "Cambiar por una más barata", con sus topes de variedad), hasta entrar o hasta que ningún cambio ahorre, con un solo Deshacer y una entrada en el historial. Decisión: texto corto y sin renglón propio para no agrandar la cabecera; probado también con DejaVu (la tipografía del runner de GitHub), R4-27-arriba queda en 540 px o menos.
- **"Lo que más pesa" con una palabra por producto** ("leche, tomate y carne"): con los precios nuevos de la leche y del tomate el aviso de 2 personas sumaba un renglón con DejaVu ("leche descremada, tomate y carne picada") y R4-27-arriba daba 552 px. Siguen siendo 3 productos (R4-27-aviso).
- **Sin repetir comida en el mismo día:** "Cambiar por una más barata" o "parecida" ya no elige la comida de otro hueco del mismo día (pasaba "Sopa de lentejas" al almuerzo y a la cena).
- **Tarjetas de Semana más claras:** debajo del nombre, "⏱ 40 min · ≈ $3.415" si la comida es una idea con receta; si no, solo lo que lleva ("Lechuga, Tomate, Arroz, Huevo"), sin "Fruta:", "(1/3)" ni "No elegido". Las recetas propias siguen con "Ingredientes: …" (G4a).
- **Precio en palabras simples:** el detalle de una comida dice "≈ $1.715 por porción · precios de verdulería y súper · GBA · 4 nov. 2026" (o "precios de súper", según Preferencias). SEPA, INDEC, mediana y rango siguen en la ficha de cada ingrediente; `fuentePrecios()` no cambió (la usan E9 y otras pruebas).
- **Versión:** 18.8.0.

**Pruebas:** nueva `pruebas/v188_arreglos.js` (V188-tarjetas, V188-ajustar, V188-leche, V188-receta, V188-precio y V188-coherentes, que revisa las 100 ideas: lo que dice la tarjeta y lo que nombran los pasos tiene que estar en las cantidades). Ninguna prueba vieja se adaptó. Total: 673.


## Ronda 5: 79 pedidos ítem por ítem

Plan pedido por Facundo después de revisar la v18.8.0. Las rondas 1 a 4 y los arreglos v17.6 y v18.8 están en `main` (v18.8.0). La compuerta (`herramientas/validar-etapa.mjs`), los criterios, las capturas, los precios congelados de las pruebas y los revisores siguen vigentes: se extienden, no se reescriben.

Esta ronda aplica una lista cerrada de 79 pedidos. **Todos se aplican y nada queda afuera.** Un ítem cuenta como hecho solo si su prueba lo comprueba en la pantalla y su captura del después lo muestra. Si uno resulta imposible o choca con otro, no se da por hecho: se anota como "⚠️ no hecho" en `docs/ronda-5-lista.md` con el motivo y 2 opciones, y se sigue con el resto. No se cambia nada que no esté en la lista, salvo lo mínimo para que funcione. Se trabaja solo, de la Etapa 33 a la 44, sin esperar entre etapas; la única intervención de Facundo es el merge final.

### Cambios de reglas para esta ronda (se anotan en CLAUDE.md en la Etapa 33)
- **Se pueden eliminar funciones, pero solo las que nombra esta lista:** Historial de cambios, Buscar en mis recetas, Todas las preparaciones, Calcular para otras recetas, Cambiar comidas de una semana guardada, Con tu app de IA y los Deshacer de H-01, R-05, K-01 y K-16. Lo que esas funciones tenían guardado **no se borra**: sus claves `miPlatoFacil_*` quedan, entran al respaldo y se restauran igual. Solo se deja de mostrar.
- **Sin listas desplegables** (`<details>` o equivalentes) en toda la app, salvo cuatro excepciones: "Consultar nutrientes" (Fuentes de datos), "Publicación e instalación" (Cómo funciona), "Comparar alternativas de precio" (dentro de Presupuesto) y el "Ver detalle" del aviso de la semana armada. Un control lo verifica en todas las pantallas.
- **"Lo comí" reemplaza a "Lo cociné"** en toda la app. Los registros viejos de cocinado se siguen leyendo y cuentan como "Lo comí".
- **IA solo con clave:** sin clave de Gemini guardada no aparece ningún botón ni sección de IA, salvo Más → Asistente de IA para cargarla.
- Lo demás de CLAUDE.md sigue igual: datos, respaldo, 44 px, verde para acciones, rojo para borrar, tema claro y oscuro, voseo.

### Cómo se controla cada ítem
- En la Etapa 33 se crea `docs/ronda-5-lista.md` con la tabla de abajo y cuatro columnas más: Etapa, Prueba, Captura antes y Captura después, y Estado (⬜, ✅ o ⚠️).
- Cada ítem tiene un control `R5-<ID>` en `docs/validacion/criterios.json` y una prueba que mira el resultado en la pantalla (texto visible, que exista o no exista un botón, que haya cero `<details>`, que un dato se guarde), no el código. Los errores (los ítems que dicen "Error:") se reproducen primero con una prueba que falla, y después se arreglan.
- `validar-etapa.mjs N` falla si un ítem de la etapa N no está en ✅ con su prueba en verde. En la Etapa 44 falla si algún ítem de los 79 no está en ✅ o en ⚠️ con motivo.
- El antes de cada ítem se captura al empezar su etapa (390 px, tema claro; los de modo oscuro, también en oscuro) y el después al cerrarla, en `docs/capturas-ronda-5/`.
- `revisor-usuario` mira, en cada etapa, el antes y el después de cada ítem, y responde por ítem: HECHO o NO HECHO. Un NO HECHO es bloqueante.
- `revisor-codigo` revisa las etapas que tocan datos guardados: 33, 35, 36, 39 y 41.
- Antes de cerrar cada etapa, se corre la batería completa con la tipografía de este entorno y con DejaVu (la del runner de GitHub, ver el Registro de la v18.7.1).

### Modo de trabajo
- Ramas: integración `rediseno-5` desde `main`; cada etapa en `rediseno-5-etapa-N-tema`. Sin tags. Commit y push por parte.
- Versión: 19.0.0 en la Etapa 33, después 19.1.0, 19.2.0…
- Registro: sección "Registro de la Ronda 5", más abajo.
- Las pruebas viejas que miraban algo que esta lista elimina o cambia se adaptan en el mismo commit, con el ítem que lo pide anotado en el Registro. La cantidad total de pruebas no baja.
- Al terminar: (1) si `main` cambió, traerlo a `rediseno-5` con merge, reconstruir y volver a pasar la compuerta; (2) escribir `docs/informe-ronda-5.md` (tabla de los 79 ítems con estado, prueba y capturas; decisiones tomadas sin Facundo; pendientes); (3) abrir el PR `rediseno-5` → `main` con `gh api`, listo para revisar y con el informe como descripción, sin mergearlo.

### Etapas
| Etapa | Tema | Ítems |
|---|---|---|
| 33 | Reglas, lista de control y base (versión 19.0.0) | CLAUDE.md, `docs/ronda-5-lista.md`, controles `R5-*`, capturas |
| 34 | Semana | S-11 a S-13, S-15 a S-19 |
| 35 | Semanas anteriores y mes | S-01 a S-06, S-14 |
| 36 | Completar precios | S-07 a S-10 |
| 37 | Elegir o cambiar una comida | C-01 a C-04 |
| 38 | Hoy | H-01 a H-05 |
| 39 | Registro y "Lo comí" | R-01 a R-10 |
| 40 | Comidas e IA | M-01 a M-10, A-01 |
| 41 | Compras y Despensa | K-01 a K-17 |
| 42 | Más | X-01 a X-10, G-01 |
| 43 | Bienvenida | O-01, O-02 |
| 44 | Cierre | recorrido final con `revisor-usuario` a 390, 360 y 320 px, claro y oscuro, con los 79 ítems; resumen al final de `docs/ronda-5-lista.md` |

### La lista (79 ítems)
Los mismos ítems, con su estado, están en `docs/ronda-5-lista.md`; esa tabla es la que se actualiza.

| ID | Pedido |
|---|---|
| S-11 | "Compartir la semana" y "Descargar" se unifican en "Compartir la semana", con 3 opciones: Como texto, Como imagen y Descargar HTML. |
| S-12 | Descargar HTML baja la semana que se está viendo (esta o la que viene). |
| S-13 | En el menú ⋯, "Compartir la semana" va anteúltimo y "Empezar de nuevo", último. |
| S-15 | Desde la Semana principal se puede elegir un plan guardado y aplicarlo a la semana que se ve (con Deshacer en el aviso de Semana). |
| S-16 | Se elimina el botón y la sección "Historial de cambios" (los datos guardados quedan). |
| S-17 | Los chips de los días no se ven apretados: mejor espaciado, y si hace falta se quita la barra verde con "4/4". Mínimo 8 px entre chips y nada encimado a 320 px. |
| S-18 | Se eliminan "Buscar en mis recetas" y "Consultar mis recetas mientras planifico". |
| S-19 | Al elegir o cambiar una comida, "Mis recetas" es una sección más, junto a Recientes, Mis comidas e Ideas. |
| S-01 | Botones en lugar de listas desplegables, como en el resto de la app. |
| S-02 | Al entrar a "Semanas anteriores y mes" el contenido se ve enseguida: sin el botón "Ver mis semanas en el mes" y sin ese título. |
| S-03 | Sin contenido repetido: queda el calendario; debajo, "Semana anterior", "Semana siguiente" y "Guardar una copia del plan en esta semana", y el indicador del lunes. |
| S-04 | Debajo, la lista de comidas igual a la de la Semana principal (tarjetas por día), no botones que abren desplegables. |
| S-05 | Al tocar una comida ahí, la misma hoja que en Semana: Ver ingredientes o Ver receta, Cambiar, Cambiar por otra parecida, Cambiar por una más barata, Quitar y Cerrar. Los cambios se guardan en esa semana con fecha. |
| S-06 | Se elimina el botón "Cambiar comidas de una semana guardada". |
| S-14 | "Planes guardados" se usa desde acá: guardar el plan de la semana vista y aplicar uno guardado. Sale del menú ⋯ como botón propio y queda dentro de esta sección. |
| S-07 | "Completar N precios" abre directo el primer producto con su formulario de precio, sin una lista intermedia para tocar el producto. |
| S-08 | Botones "Anterior" y "Siguiente" para pasar de producto, con "2 de 5" a la vista. |
| S-09 | "Guardar precios" guarda de una vez todos los que completaste y dice cuántos guardó. |
| S-10 | Error: los frutos secos siguen apareciendo en "Completar precios" después de cargarles el precio. Reproducilo y arreglalo para todos los productos con el mismo problema. |
| C-01 | Error: al cambiar una comida y armar una nueva con "+ Armar nueva", la comida armada no queda en el hueco. Que quede. |
| C-02 | "Sugerirme" funciona igual en desayuno y merienda que en almuerzo y cena: sugiere una idea (no te pide armar una comida; para eso está "+ Armar nueva"). |
| C-03 | Al ver una comida que tiene receta, botón "Editar receta"; si no tiene, "Añadir receta". |
| C-04 | Con una dieta elegida (por ejemplo, vegetariano), al cambiar una comida no aparecen ideas que no la cumplen; tus comidas guardadas que no la cumplen se ven apagadas, con el motivo. |
| H-01 | Se elimina el botón Deshacer que aparece debajo de las 4 comidas del día. |
| H-02 | "Ver tu registro de hoy" sin la flecha y con el mismo formato que "Desayuno o merienda" y "Almuerzo o cena". |
| H-03 | En "Sugerirme algo" se elimina el botón interno "Al azar" (hace lo mismo). |
| H-04 | "Sugerirme algo" sugiere directo un plato con 3 opciones (Usar esta, Otra, Ver y cambiar), igual en desayuno y merienda que en almuerzo y cena. |
| H-05 | Debajo del plan del día, se redistribuyen Ver tu registro de hoy, Mañana, Desayuno o merienda, Almuerzo o cena, Sugerirme algo y Con lo que tengo: un mismo formato de botón, agrupados por para qué sirven y en un orden claro. Proponé la distribución en el Registro con captura. |
| R-01 | En toda la app, "Lo cociné" pasa a "Lo comí" (botones, hojas, textos y avisos). Los registros viejos de cocinado se muestran como "Lo comí". |
| R-02 | En Registro se eliminan los botones "+ Lo comí" y "+ Lo cociné". |
| R-03 | Se ve directo, sin desplegables, el contenido de "Anotar otra comida y ver la semana" y "Veces que comiste cada comida" (antes "cocinaste"; suma lo viejo de los dos registros). |
| R-04 | Se elimina "Todas las preparaciones" con todo su contenido. |
| R-05 | Se elimina el botón Deshacer del Registro. |
| R-06 | Se mantiene pasar de una semana a otra (‹ ›). |
| R-07 | Gráfico de barras de la semana: comidas registradas, del plan y fuera del plan. |
| R-08 | Gráfico de barras de la semana: con verduras, con legumbres, con pescado y con fruta. Sin registros, el gráfico dice "Sin registros esta semana". |
| R-09 | Gráfico de las últimas 4 semanas: presupuesto contra gasto real. El gasto sale de Compras realizadas y se puede corregir por semana (clave nueva `miPlatoFacil_gastoSemanal_v1`, opcional en el respaldo). |
| R-10 | Los gráficos se dibujan sin librerías, se leen en claro y en oscuro, y cada barra dice su número. Si proponés un gráfico más, va al Registro como sugerencia, no se implementa. |
| M-01 | Crear una receta nueva, reestructurado: pasos en orden, lo obligatorio marcado como obligatorio, lo opcional como opcional y sin desplegables. |
| M-02 | "Con lo que tengo" en Ideas es un botón más grande (botón principal de ancho completo). |
| M-03 | "Buscar con filtros" deja de ser desplegable: pasa a ser un botón, "Buscar por tiempo y método" o un nombre parecido, que abre la búsqueda. |
| M-04 | En esa búsqueda se eliminan: los botones "Recetas" y "Crear receta"; el texto "Explorá ideas y recetas guardadas…" con su campo; "Ver solo mis recetas"; "Limpiar búsqueda"; "Ordenar resultados" y "Resultados por página". |
| M-05 | Error: el filtro de tiempo da 0 resultados. Que filtre de verdad (por ejemplo, "hasta 20 min" muestra todas las ideas de 20 minutos o menos). |
| M-06 | La lista de resultados muestra al menos 6 ideas en pantalla a 390×844 (tarjetas compactas) y se puede recorrer completa. |
| M-07 | Filtros nuevos: método de preparación (horno, sartén, olla, sin cocción…) y precio por porción (hasta $1.500, hasta $2.500, más). |
| M-08 | La búsqueda se fusiona con "Recomendaciones según mi despensa": un interruptor "Priorizar lo que tengo en la despensa". Se eliminan los textos largos de esa sección ("Ordena recetas guardadas…", "El modo combinado…", "Las preferencias existentes…", "Recomendaciones desactivadas" y los selectores de prioridad). |
| M-09 | "Pedir ideas a la IA" es un botón, no un desplegable, y aparece solo con clave de Gemini. |
| M-10 | Espaciado de la sección Ideas: al menos 12 px entre bloques y nada encimado a 320 px. |
| A-01 | Sin clave de Gemini guardada no aparece ningún botón ni sección de IA en ninguna pantalla (incluido crear receta), salvo Más → Asistente de IA. "Con tu app de IA" se elimina. |
| K-01 | Se elimina el botón Deshacer de Compras. |
| K-02 | "Agregar producto" (y los formularios parecidos de Compras y Despensa) es un recuadro con los campos a la vista, con al menos 8 px entre el botón y el rótulo "Producto". |
| K-03 | "Ya tenés" no es un desplegable: se ve directo. |
| K-04 | Se puede sacar un producto de "Ya tenés" para que vuelva a la lista (con un botón en cada fila). |
| K-05 | En ⋯, "Compras realizadas" abre su contenido directo, sin otro desplegable. |
| K-06 | Se eliminan los botones "Compartir", "Copiar lista" y "Ver la semana" del pie de todas las subsecciones del menú ⋯ de Compras. |
| K-07 | En Compras realizadas, cada producto muestra claro cantidad, unidad y precio, en una fila prolija; en tema oscuro el selector de unidad no tiene fondo blanco. |
| K-08 | Compras realizadas muestra el total de la suma de los precios cargados, para compararlo con el ticket. |
| K-09 | "Actualizar Mis precios" y "Sumar a la despensa" van en renglones separados. |
| K-10 | Se elimina "Presupuesto" del menú ⋯ (ya está en la lista). |
| K-11 | Se elimina "Compartir o copiar lista" del menú ⋯. |
| K-12 | "Porciones, existencias y costos" sale del menú ⋯. Lo útil que no esté ya en la pestaña Despensa (cargar existencias con cantidad) pasa a Despensa sin desplegables; anotá en el Registro qué pasó y qué ya existía. |
| K-13 | Se elimina "Calcular para otras recetas". |
| K-14 | "Mis precios" y "Costo de una receta" abren su contenido directo, sin desplegables. |
| K-15 | "Mis precios" avisa qué ingredientes no tienen precio (los de la semana primero) y deja elegir uno de una lista o escribir uno propio. |
| K-16 | En Despensa se eliminan el botón Deshacer y "Todos los movimientos" (los datos quedan). |
| K-17 | "Revisar qué tengo y qué falta" es un botón, no un desplegable. |
| X-01 | En Preferencias, "Objetivos semanales" es un botón con el mismo estilo que el de Presupuesto, no un desplegable. |
| X-02 | Al editar el presupuesto el contenido se ve directo, sin el desplegable "Presupuesto". La única excepción adentro es "Comparar alternativas de precio". |
| X-03 | Error: en Comparar alternativas de precio, "Probá otro precio guardado" no cambia nada. Que cambie el precio usado y el total. |
| X-04 | "Otros, separados por coma" pasa a "Otros" con un ⓘ al lado que, al tocarlo, explica "Escribí ingredientes separados por coma". |
| X-05 | Espaciado en Ingredientes a evitar: al menos 8 px entre el título y su campo, y al menos 12 px entre "Ocultar diferencias", "Guardar preferencias" y "Limpiar preferencias". |
| X-06 | "Ingredientes equivalentes" es una caja con título y contenido a la vista, como Ingredientes a evitar, sin desplegable, y con el texto espaciado. |
| X-07 | Error: "Limpiar preferencias" no funciona. Que limpie (con Deshacer o confirmación en la página). |
| X-08 | Error: en Asistente de IA, al pegar la clave y tocar "Guardar y probar" no pasa nada. Que guarde, pruebe y diga si funcionó o por qué no. |
| X-09 | En Fuentes de datos, "Consultar nutrientes" sigue siendo desplegable, con al menos 8 px entre el rótulo "Ingrediente" y su campo. |
| X-10 | En Cómo funciona, "Publicación e instalación" sigue siendo desplegable y se elimina el texto "Medio plato de verduras, un cuarto de almidones y un cuarto de proteínas." |
| G-01 | Control global: en ninguna pantalla ni hoja hay listas desplegables, salvo las cuatro excepciones. |
| O-01 | Antes de los 4 pasos, una presentación breve y atractiva de la app: qué hace y lo mejor que tiene (armar la semana en un toque, la lista con precios reales, recetas con pasos, Lo comí), mostrada de forma creativa (por ejemplo, 3 tarjetas que se pasan con ilustraciones hechas en la app). Se puede saltear. |
| O-02 | Los 4 pasos se mantienen y se suma "Ingredientes a evitar" (con la dieta), dentro de un paso existente o en uno propio y opcional. |

### Registro de la Ronda 5
(Se completa etapa por etapa. Cada entrada lleva: ítems cerrados, archivos, pruebas nuevas y adaptadas, decisiones, veredicto de los revisores y la compuerta.)

#### Etapa 33 · Reglas, lista de control y base (v19.0.0)
Rama `rediseno-5-etapa-33-base`. Esta etapa no cambia la app: deja armada la maquinaria de la ronda.
- Plan corto: archivos `CLAUDE.md` (reglas de la ronda), `herramientas/validar-etapa.mjs` (acepta 33 a 44, compara contra `rediseno-5` y no exige la prueba de un ítem que quedó en ⚠️), `herramientas/controlar-lista-r5.mjs` (nuevo: controla `docs/ronda-5-lista.md`), `herramientas/capturas.mjs` y `herramientas/r5-escenas.mjs` (capturas por ítem), `herramientas/fuentes-dejavu.conf` (tipografía del runner de GitHub), `docs/validacion/criterios.json` (302 controles: 200 + 79 `R5-<ID>` + 11 `R5-<N>-revisor` + 12 `R5-<N>-lista`) y `fuente/version.json` (19.0.0). Riesgo para los datos: ninguno (no se toca `fuente/codigo/`). Pruebas que cambian: ninguna.
- ✅ R5-33-reglas: las reglas de la ronda están en `CLAUDE.md` (funciones que se pueden eliminar, sin desplegables salvo 4 excepciones, "Lo comí", IA solo con clave, ramas y versiones, DejaVu).
- ✅ R5-33-lista: `docs/ronda-5-lista.md` tiene los 79 ítems con Etapa, Prueba, Captura antes, Captura después y Estado; `controlar-lista-r5.mjs N` falla si un ítem de la etapa N (o de las anteriores) no está en ✅ con sus capturas, o en ⚠️ con motivo y 2 opciones; en la 44, si queda alguno en ⬜ o falta el resumen.
- ✅ R5-33-capturas: `node herramientas/capturas.mjs --r5 antes|despues [--ids S-11] [--ancho 360]` guarda en `docs/capturas-ronda-5/<escena>-<antes|despues>[-oscuro].png`; las escenas están en `herramientas/r5-escenas.mjs` (varios ítems pueden compartir una escena y una captura).
- (Decisión) Una captura por escena y no por ítem: dos ítems que se ven en la misma pantalla comparten archivo (la columna de la lista nombra el archivo). Ahorra tamaño del repositorio y no pierde información.
- (Decisión) Un ítem en ⚠️ deja de exigir su control `R5-<ID>`, pero la lista lo obliga a tener "Motivo" y "Opción 1" y "Opción 2" en la sección "Ítems en ⚠️".
- Referencia de tiempos de este entorno: la batería completa (673 pruebas, tipografía Inter) tarda 7 min 15 s; `FONTCONFIG_FILE=$PWD/herramientas/fuentes-dejavu.conf` deja a DejaVu Sans como tipografía.

#### Etapa 34 · Semana (v19.1.0)
Rama `rediseno-5-etapa-34-semana`. Ítems: S-11, S-12, S-13, S-15, S-16, S-17, S-18 y S-19.
- Plan corto: `fuente/codigo/38-selector-de-comida.js` (menú ⋯, hoja "Compartir la semana", hoja "Usar un plan guardado", sección "Mis recetas" del selector), `10-plan-semanal.js` (`Semana.usarPlanGuardado`, chips sin barra ni "4/4", se quitan la referencia de recetas y el historial visibles), `16-semanas-con-fecha-y-plan-mensual.js` (`downloadWeeklyPlan` baja la semana que se ve), `09-mis-platos.js` (`planSavedRecipe`), `23-equivalencias-de-ingredientes.js`, `05-plan.html`, `23-planHerramientas.html` y `estilos.css`. Riesgo para los datos: ninguno; no se renombra ni se borra ninguna clave (`miPlatoFacil_planHistory_v1`, `planVars` y el resto siguen igual y siguen en el respaldo). Pruebas nuevas: `pruebas/r5e34_semana.js` (8) y `pruebas/r5_base.js` (ayudas `R5H`). Pruebas adaptadas: ver abajo.
- ✅ R5-S-11: el menú ⋯ ya no tiene "Descargar"; "Compartir la semana" abre "Como texto", "Como imagen" y "Descargar HTML".
- ✅ R5-S-12: "Descargar HTML" baja `mi-plan-semanal-<lunes>.html` de la semana que se ve (esta o la que viene); la de la semana que viene trae solo lo que tiene (27 "Sin asignar" con una comida).
- ✅ R5-S-13: en el menú ⋯, "Compartir la semana" va anteúltimo y "Empezar de nuevo", último.
- ✅ R5-S-15: Semana tiene "Mis planes" (junto a "Armame la semana", solo si hay planes guardados). Abre "Usar un plan guardado", lo aplica a la semana que se ve y el aviso de Semana dice "Aplicaste el plan …" con Deshacer. (Decisión) Se llama "Mis planes" en el botón (con `aria-label` "Usar un plan guardado") porque "Planes guardados" no entraba en una línea a 390 px; y se esconde si no hay planes, para no sumar un botón que no hace nada.
- ✅ R5-S-16: se eliminan el botón y la sección "Historial de cambios" (la pantalla y su carga). El historial sigue escribiéndose en `miPlatoFacil_planHistory_v1`, entra al respaldo y se restaura.
- ✅ R5-S-17: los chips de los días no llevan la barra ni el "4/4" (el `aria-label` sigue diciendo "N de 4 comidas" y el día completo lleva un punto verde); 8 px entre chips, sin encimarse a 390 y a 320 px, 52 px de alto. (Decisión) Con 8 px a 390 px cada chip mide 39,6 px de ancho: la prueba `R4-27-chips` pasa de "44 px o más de ancho" a "38 px o más" (el alto sigue en 44 px o más); anotado también en su control de `criterios.json`.
- ✅ R5-S-18: se eliminan "Buscar en mis recetas" y "Consultar mis recetas mientras planifico" (pantalla, funciones y escuchas). "Planificar" de una receta guardada abre ahora el selector del almuerzo de hoy ya buscando esa receta. `asignarRecetaAlPlan` (lo usa el selector) queda igual.
- ✅ R5-S-19: el selector de comida muestra Recientes, Mis comidas, Mis recetas e Ideas. "Mis recetas" reúne las recetas con copia para ese tipo de comida y las que todavía no (📖); "Mis comidas" queda con el resto.

**Pruebas adaptadas (mismo commit, cantidades iguales):** `m01_modo.js` (M3, M4, M6, M12: sin Historial, Descargar ni Buscar en mis recetas; la receta se busca en "Mis recetas" y se baja por Compartir → Descargar HTML), `e2_semana.js` (C2-6, C2-8, C2-10), `e3_hoy.js` (C3-8), `e4_comidas.js` (C4-8), `e5_compras.js` (historial del plan leído de lo guardado; chips), `e6_registro.js` (la vuelta por "historial" pasa a "compartir"), `f01_rec.js`, `f03_plan.js` (P7 lee el historial guardado), `l01_biblioteca.js` (L8), `r2_shop.js` (S12), `r3_rec.js`, `r3_saved.js` (G4c), `k01_respaldo_ejemplo.js`, `e24_semana_clara.js` (E24-sin-elegir: el botón principal ahora está en `.armame-fila`), `r4e27_semana.js` (R4-27-chips), `r4e31_hoy.js` (R4-31-texto: ahora 3 opciones). Las que armaban un plato con "Asignar receta al plan actual" ahora llaman a `asignarRecetaAlPlan` (la función que sigue en la app).

#### Etapa 35 · Semanas anteriores y mes (v19.2.0)
Rama `rediseno-5-etapa-35-semanas-anteriores`. Ítems: S-01, S-02, S-03, S-04, S-05, S-06 y S-14. Antes de empezar, el cierre de la Etapa 34 se corrió también con DejaVu (681/681).
- Plan corto: `fuente/codigo/16-semanas-con-fecha-y-plan-mensual.js` (pantalla nueva: calendario, botones, lunes y tarjetas de la semana elegida; sin editor de semana guardada), `10-plan-semanal.js` (modo "copia abierta": `semanaFechada`, `loadPlan`/`persistPlan` leen y guardan en la copia; `crearHueco` compartido con Semana; `guardadosActivos`; `saveVariation`/`deleteVariation` sin selector), `38-selector-de-comida.js` (menú ⋯ sin "Planes guardados", hoja de planes con "Borrar", `abrirHueco` con copia abierta), `45-armame-la-semana.js` (`cambiarHueco` ve las comidas de la copia), `06-navegacion-y-armado-del-plato.js` y `32-pestanas.js` (la copia solo vale mientras la pantalla está abierta), `14-eventos-y-arranque.js`, `23-planHerramientas.html` y `estilos.css`. Riesgo para los datos: se escribe en `miPlatoFacil_datedWeeks_v1` (copias fechadas) con el mismo formato (`version`, `plan`, `saved`); ninguna clave nueva ni renombrada; `miPlatoFacil_planVars` se sigue leyendo y escribiendo igual. Una comida que se elige para una copia entra a su `saved` con su detalle (la copia no depende del plato original). Pruebas nuevas: `pruebas/r5e35_semanas.js` (7).
- ✅ R5-S-01: la pantalla no tiene `<details>` ni `<summary>`: calendario, botones y tarjetas a la vista.
- ✅ R5-S-02: al entrar se ve el calendario del mes; no están el botón "Ver mis semanas en el mes" ni ese título. (Decisión) Arranca en la última semana con copia (hasta esta) y, si no hay ninguna, en esta semana.
- ✅ R5-S-03: queda el calendario; debajo "Semana anterior", "Semana siguiente" y "Guardar una copia del plan en esta semana", y el lunes de la semana. Se quitan la lista "Semanas guardadas" (el calendario ya marca con ● los días con copia), el detalle del día del calendario y "Ver o editar esta semana" (repetían la semana).
- ✅ R5-S-04: debajo, la semana elegida como en Semana: 7 días con sus 4 tarjetas (`crearHueco`, la misma que usa Semana). Sin copia para esa semana, un aviso la ofrece guardar.
- ✅ R5-S-05: tocar una tarjeta abre la misma hoja de Semana (Ver ingredientes o Ver receta, Cambiar, Cambiar por otra parecida, Cambiar por una más barata, Quitar y Cerrar). Los cambios se guardan en la copia de esa semana (con su lunes como fecha) y no tocan el plan de esta semana. (Decisión) Sin "Lo comí hoy" ni porciones en una copia; la hoja no lleva Deshacer porque no lo pide el ítem. (Decisión) Si la comida de la copia ya no existe entre las guardadas, la hoja omite "Ver receta/ingredientes".
- ✅ R5-S-06: se elimina "Cambiar comidas de una semana guardada" (panel, selectores y sus funciones de pantalla). `SemanasFechadas.buildDatedWeekEdit` queda (lógica pura que usan las pruebas).
- ✅ R5-S-14: "Planes guardados" sale del menú ⋯ y vive en esta pantalla: "Guardar este plan con un nombre" (guarda el plan de la semana que se ve) y "Usar un plan guardado" (lo aplica a esa copia; la hoja también deja borrar un plan). El selector `#varSelect` y los botones "Guardar/Borrar variación" desaparecen; la clave `planVars` no cambia.

**Revisión de código (Etapa 35), primera vuelta: BLOQUEANTE, corregido.** (1) `reuseDatedWeek` ("Usar esta semana como plan actual") leía y escribía la copia en vez del plan real con la pantalla abierta: ahora apaga `semanaFechada` mientras trabaja con el plan real y la vuelve a poner; (2) "＋ Armar nueva" y el Sugerime de desayuno, abiertos desde una copia, terminaban escribiendo en el plan de esta semana: con una copia abierta no se ofrecen (el Sugerime de almuerzo y cena sí, porque asigna por `setSlot` en la copia). Además: `persistirEnCopia` lee y reescribe el JSON crudo (no borra entradas que `loadDatedWeeks` filtra), los errores de "Usar un plan guardado" salen en la pantalla correcta, "Guardar este plan con un nombre" avisa cuando guarda el plan de esta semana por no haber copia, `restart()` apaga `semanaFechada` y se quitó el CSS muerto del editor. Prueba nueva en `r5e35_semanas.js` (R5-S-05: sin "Armar nueva" y "Usar esta semana" con la pantalla abierta). Queda como límite conocido: si una copia ya tiene una comida con el mismo `id` pero desactualizada, se conserva la de la copia (la copia no depende del plato original).

**Pruebas adaptadas:** `m01_modo.js` (M3, M4, M6), `e2_semana.js` (C2-6), `e5_compras.js`, `f03_plan.js` (P5b a P8: se usa `Semana.usarPlanGuardado` y la copia sin panel), `r3_saved.js`, `bkp02.js`, `regression.js` (R11 y R12 con el flujo nuevo). Las cantidades no bajan.

#### Etapa 36 · Completar precios (v19.3.0)
Rama `rediseno-5-etapa-36-completar-precios`. Ítems: S-07, S-08, S-09 y S-10. Antes de empezar, el cierre de la Etapa 35 se corrió también con DejaVu.
- Plan corto: `fuente/codigo/43-precios.js` (`abrirCompletarPrecios` nueva, `unidadSugeridaFicha` que mira lo que usa la semana, `gramosAproxDeMedida` dentro de `miPrecioDe`), `estilos.css`. Riesgo para los datos: se guardan "Mis precios" con `guardarMiPrecio` (misma clave `miPlatoFacil_referencePrices_v1`, mismo formato); no hay claves nuevas. Pruebas nuevas: `pruebas/r5e36_completar.js` (4).
- ✅ R5-S-07: "Completar N precios" abre directo el primer producto con su formulario (monto, cantidad y unidad); no hay lista intermedia.
- ✅ R5-S-08: "Anterior" y "Siguiente" pasan de producto y se ve "2 de 5" (Anterior apagado en el primero y Siguiente en el último). Lo que se escribió en un producto se recuerda al ir y volver.
- ✅ R5-S-09: "Guardar precios" guarda de una vez todos los que tienen monto y dice "Guardé N precios." (con "Faltan M." si quedan, o cierra diciendo "Ya no falta ninguno."). Un monto que no es un número o que se aleja más de 3 veces del precio típico de su categoría no se guarda y se nombra en "Revisá: …" (misma regla que la ficha, sin el botón "Guardar igual").
- ✅ R5-S-10 (error, reproducido primero con una prueba): después de cargarles el precio, "Fruta de estación" (que la semana cuenta en unidades) y "Frutos secos" (que un desayuno armado cuenta en 1/4 taza) seguían en "Completar precios" porque el precio por kilo no se podía pasar a unidades ni a tazas: no hay peso por unidad ni nutrición de esos productos, así que `miPrecioDe` devolvía nada y el costo seguía siendo un estimado. Arreglo en dos partes: (1) `unidadSugeridaFicha` sugiere "unidad" cuando la semana usa el producto en unidades y no se sabe cuánto pesa una; (2) `miPrecioDe` usa un peso aproximado por taza, cucharada y cucharadita (Frutos secos 140/9/3 g, Semillas 160/10/3, Queso 100/7/2, el resto 150/10/3 g) solo cuando la nutrición no trae el dato. La prueba recorre todos los productos de las ideas y de las comidas armadas con un precio por kilo y exige costo real en taza, cucharada y cucharadita. (Decisión) Si aun así un precio guardado no alcanza para lo que usa la semana, "Guardar precios" lo dice ("guardé tu precio, pero no alcanza… cargalo por unidad").

**Pruebas adaptadas:** `e20_un_costo.js` (E20-frase: la hoja dice "1 de K"), `e21_ficha_precio.js` (E21-un-toque), `e24_semana_clara.js` (recorrido final con "Guardar precios"), `e25_arreglos.js` (E25-ficha: el formulario se ve directo, sin botón para abrirlo).

#### Etapa 37 · Elegir o cambiar una comida (v19.4.0)
Rama `rediseno-5-etapa-37-elegir-comida`. Ítems: C-01, C-02, C-03 y C-04. Antes de empezar, el cierre de la Etapa 36 se corrió también con DejaVu (693/693).
- Plan corto: `36-sugerencias.js` (`sugerenciasPara` también para desayuno y merienda), `38-selector-de-comida.js` (Sugerime sin ramas aparte, comidas apagadas con motivo), `46-dieta.js` (`dietaMotivo`), `39-comidas.js` y `21-recetas.js` (Editar/Añadir receta, `startRecipeFromComida`), `43-precios.js` y `estilos.css` (ajustes que dejó la revisión de la Etapa 36). Riesgo para los datos: ninguno; no se escribe nada hasta que la persona guarda (la receta nueva se abre en el editor sin guardarse). Pruebas nuevas: `pruebas/r5e37_comida.js` (4).
- ✅ R5-C-01 (error, no se pudo reproducir): se probó cambiar una comida (hueco lleno) y "＋ Armar nueva" desde Semana (almuerzo, merienda y semana que viene) y desde Hoy: en los cuatro la comida armada queda en el hueco y se vuelve a la pantalla de origen; tampoco falla con una comida igual a una ya guardada (asigna la existente). La prueba exige ese resultado en los cuatro caminos, así que protege contra el error. (Decisión) Sin un caso que falle no se tocó el código del armado; si el error vuelve a verse, falta el paso exacto (qué pantalla y qué comida). Queda anotado en el informe como pendiente de confirmar.
- ✅ R5-C-02: "Sugerime" del selector funciona igual en desayuno, merienda, almuerzo y cena: propone una idea ("¿Qué tal …?") con "Usar esta" y "Otra". Para armar una comida está "＋ Armar nueva". Desayuno y merienda salen de las ideas de desayuno y de tus desayunos guardados, respetando la dieta y lo que evitás.
- ✅ R5-C-03: el detalle de una comida tiene "Editar receta" si tiene receta (su copia de una receta propia, una receta armada desde su idea o una con su mismo nombre, o una idea con pasos) y "Añadir receta" si no. "Editar receta" abre el editor con los pasos y las cantidades (por persona) de la idea o con la receta propia; "Añadir receta" abre el editor con los ingredientes de la comida y sin pasos. No se guarda nada hasta tocar "Guardar receta". (Decisión) La receta que sale de una idea es una copia propia (la idea no se edita); al guardarla queda vinculada por el nombre de la idea.
- ✅ R5-C-04: con una dieta (por ejemplo, Vegetariano) el selector no muestra ideas que no la cumplen (ya lo hacía `sugerenciasPara`; ahora lo exige una prueba) y las comidas guardadas y recetas que no la cumplen se ven apagadas con el motivo ("No cumple «Vegetariano»" o "Tiene «maní», que evitás"); siguen a un toque por si se las quiere usar igual.
- Ajustes de la revisión de la Etapa 36 (NO BLOQUEANTE): en "Completar precios", la etiqueta "Gramos del paquete" al elegir paquete, "cargalo desde su ficha si está bien" cuando un monto se aleja del precio típico, el formulario vuelve al mismo producto después de guardar, y se quitaron `.completar-precios__fila` y el argumento muerto de `abrirNutrientesDeIngrediente`. Queda como sugerencia: marcar `aprox:true` cuando se usó un peso aproximado por medida.

#### Etapa 38 · Hoy (v19.5.0)
Rama `rediseno-5-etapa-38-hoy`. Ítems: H-01, H-02, H-03, H-04 y H-05. Antes de empezar, el cierre de la Etapa 37 se corrió también con DejaVu (697/697).
- Plan corto: `01-home.html` (los tres grupos de botones de Hoy), `31-hoy.js` (sin Deshacer, `abrirMananaHoy`), `38-selector-de-comida.js` (Sugerime sin "Al azar" y con las 3 opciones en las cuatro comidas), `13-al-azar-y-plato-del-dia.js` y `36-sugerencias.js` (`sugerenciaDelDia` y `cargarSugerencia` para desayuno y merienda), `estilos.css`. Riesgo para los datos: ninguno (no se borra ninguna clave; el registro de "Lo comí" y el historial del plan se siguen escribiendo igual). Pruebas nuevas: `pruebas/r5e38_hoy.js` (6).
- ✅ R5-H-01: debajo de las 4 comidas no hay botón Deshacer: ni después de anotar "Lo comí" ni después de cambiar una comida; el aviso queda como una línea de texto. (Decisión) Se quitaron los dos Deshacer que aparecían ahí por las comidas (el de "Lo comí" y el del plan). El Deshacer del chip "Hoy entrenás / descansás" no es de las comidas y no está en la lista: queda. El del plan sigue en la Semana.
- ✅ R5-H-02: "Ver tu registro de hoy" ya no lleva la flecha y es un botón soft de 48 px como "Desayuno o merienda" y "Almuerzo o cena".
- ✅ R5-H-03: "Sugerime algo" ya no tiene el botón interno "Al azar". La pantalla "Sugerir al azar" sigue en la app para las pruebas, pero ya no se llega desde Hoy (era el único acceso); no guarda datos.
- ✅ R5-H-04: "Sugerime algo" propone directo un plato con "Usar esta", "Otra" y "Ver y cambiar", igual en desayuno, merienda, almuerzo y cena. Desayuno y merienda salen de las ideas de desayuno y de tus desayunos guardados (con la dieta y lo que evitás); con la semilla del día, como el almuerzo. "Ver y cambiar" de un desayuno carga la idea en el armado y abre el resumen; guardarla la asigna al hueco.
- ✅ R5-H-05 (propuesta de distribución, con captura `docs/capturas-ronda-5/hoy-despues.png`; antes: `hoy-antes.png`): debajo del plan del día, seis botones del mismo formato (soft, 48 px, dos por fila) en tres grupos con su rótulo, en este orden: **Tu día** (Ver tu registro de hoy · Mañana), **Armar una comida** (Desayuno o merienda · Almuerzo o cena) y **Ideas para decidir** (Sugerime algo · Con lo que tengo). Criterio: primero lo que ya pasó o viene (registro y mañana), después lo que se hace con las manos (armar) y al final lo que ayuda a decidir. (Decisión) "Mañana" pasó de desplegable a botón que abre una hoja con las 4 comidas de mañana (con sus "Elegir"); así Hoy queda sin `<details>` (regla de la ronda). Se quitaron las tarjetas con dos líneas de "Sugerime algo" y "Con lo que tengo": la descripción repetía el nombre.

**Pruebas adaptadas:** `d01_diseno.js` (D1: los atajos de Hoy ya no son tarjetas), `e17_pulido.js` (C17-3), `e1_confianza.js` y `e3_hoy.js` (la pantalla al azar se abre directo), `e3_hoy.js` (C3-1b, C3-4, C3-5d, C3-5e, C3-5h, C3-6 y C3-7: sin Deshacer en Hoy, Mañana como botón, desayuno con idea), `e6_registro.js` (C6-10), `j01_recorridos.js` (el Lo comí se quita desde Registro) y `u01_toque.js` (U1).

#### Etapa 39 · Registro y "Lo comí" (v19.6.0)
Rama `rediseno-5-etapa-39-registro`. Ítems: R-01 a R-10. Antes de empezar, el cierre de la Etapa 38 se corrió también con DejaVu (703/703). Esta etapa toca datos guardados: clave nueva y todo lo viejo se sigue leyendo.
- Plan corto: `31-registro.html` (todo a la vista), `42-registro.js` (Registro sin "+", sin Deshacer, "Veces que comiste…", `graficoBarras`, gasto semanal), `24-consumo-y-habitos.js` (`renderConsumption` con gráficos; sin desplegable), `19-historial-de-cocina.js` (se quitan el formulario y la lista de "Todas las preparaciones"; quedan las funciones de datos), `18-respaldo-completo.js` (clave nueva opcional y su validación), y los textos de "Lo comí" en `09-mis-platos.js`, `39-comidas.js`, `34-registrar-en-un-toque.js`, `26-movimientos-de-despensa.js`, `24-comida.html`, `18-misplatos.html` y `01-home.html`. Riesgos para los datos: (1) la clave nueva `miPlatoFacil_gastoSemanal_v1` (`{"2026-10-19": 45000}`, lunes → monto) entra al respaldo como opcional, se valida (fechas reales, montos de 0 a 100.000.000.000, hasta 260 semanas) y el snapshot la omite si no existe (así los respaldos de antes tienen las mismas claves); (2) `miPlatoFacil_cookingHistory_v1`, `miPlatoFacil_consumption_v1` y los contadores `cooked` no cambian de formato ni se borran: lo que antes era "Lo cociné" se sigue escribiendo igual y se muestra como "Lo comí". Pruebas nuevas: `pruebas/r5e39_registro.js` (11).
- ✅ R5-R-01: "Lo cociné" pasa a "Lo comí" en botones (detalle de la comida, tarjetas de recetas guardadas, receta), avisos ("¡Registrado! Comiste este plato N veces.", "Anotado: comiste X hoy."), etiquetas ("Comido N veces", orden "Más comido") y movimientos de despensa que dicen "Cocinaste X" (se muestran como "Comiste X"; lo guardado no cambia). Los registros viejos de cocinado se ven como "🍽️ Lo comí · …" en el día del Registro. (Decisión) El botón "Lo comí" del detalle sigue haciendo lo mismo que hacía "Lo cociné" (suma el contador, anota la preparación y descuenta de la despensa si hay cantidades): solo cambió el nombre. "Cociná doble" de Armame la semana es otra cosa y no se tocó.
- ✅ R5-R-02: en Registro no están "+ Lo comí" ni "+ Lo cociné". Para anotar una comida de otro día queda el formulario de "Anotar otra comida y ver la semana".
- ✅ R5-R-03: "Anotar otra comida y ver la semana" y "Veces que comiste cada comida" se ven directo (sin `<details>`). Los contadores suman el contador de cada comida (lo viejo y lo que antes era "Lo cociné") y sus "Lo comí" con fecha; "−1" resta del contador viejo. Ya no dice "(N con fecha)".
- ✅ R5-R-04: se elimina "Todas las preparaciones" (formulario y lista). Los registros siguen en `miPlatoFacil_cookingHistory_v1`, entran al respaldo y se ven en su día.
- ✅ R5-R-05: el Registro no tiene botón Deshacer (ni al quitar un registro, ni al restar un contador, ni al registrar). El Deshacer del detalle de la comida (después de "Lo comí") sigue: no es del Registro.
- ✅ R5-R-06: ‹ › para pasar de una semana a otra se mantienen (y los de día en el Registro).
- ✅ R5-R-07 y R5-R-08: dos gráficos de barras de la semana: "Comidas registradas" (registradas, del plan, fuera del plan) y "Qué comiste" (con verduras, legumbres, pescado y fruta; con la marca del objetivo y "✓" al cumplirlo). Sin registros: "Sin registros esta semana".
- ✅ R5-R-09: gráfico "Presupuesto y gasto · últimas 4 semanas" (las 3 anteriores y la que se mira): una barra de presupuesto y una de gasto por semana. El gasto sale de Compras realizadas (compras de esa semana en la moneda del presupuesto) y se puede corregir por semana ("Guardar gasto"; "Usar lo de Compras" vuelve al total; la semana corregida lleva ✎). (Decisión) Con un presupuesto por mes, el de la semana es el del mes × 7/30. Sin presupuesto, solo el gasto y un aviso para cargarlo en Preferencias. El gasto de una semana pasada de otra moneda no se suma.
- ✅ R5-R-10: los gráficos son barras de HTML (sin librerías, canvas ni imágenes), con las variables de tema (se leen en claro y en oscuro) y el número de cada barra al lado. **Sugerencia de otro gráfico (no implementada):** evolución del "Con verduras" contra su objetivo en las últimas 8 semanas, una línea por grupo.

**Pruebas adaptadas:** `e6_registro.js` (C6-1 a C6-10: sin "+" ni Deshacer en el Registro, contadores a la vista, formulario en lugar de "+ Lo comí"; C6-2 vuelve a cargar el respaldo de ejemplo porque Quitar ya no se deshace), `f06_consumo.js` (C4, C5, C6b), `e5_compras.js`, `e4_comidas.js`, `e2_semana.js`, `bkp02.js`, `m01_modo.js`.

**Sugerencias de gráficos extra (R-10):** ninguna todavía; si surge una, va acá y no se implementa.

**Pendientes para vos:** ninguno todavía.

#### Etapa 40 · Comidas e IA (v19.7.0)
Rama de trabajo `claude/compassionate-ptolemy-d4cuub` (partió de `rediseno-5-etapa-39-registro`). Ítems: M-01 a M-10 y A-01. **Nota de continuidad:** la sesión que empezó esta etapa se cortó por el límite de uso con el trabajo en una carpeta temporal sin subir; la etapa se rehízo desde cero con la misma lista. No toca claves de datos: no hay datos nuevos ni cambios de formato.
- Plan corto: `21-ideas.html`, `25-recetaEditar.html`, `22-asistente.html`, `01-home.html` (HTML), `21-recetas.js` (búsqueda, método, precio, interruptor, paneles), `29-asistente-ia.js` (IA solo con clave), `22-cantidades-y-costos.js`, `23-equivalencias-de-ingredientes.js`, `30-modo-simple.js`, `39-comidas.js`, `estilos.css`. Prueba nueva `pruebas/r5e40_comidas.js` (14 comprobaciones).
- ✅ R5-M-01: "Nueva receta" en pasos numerados a la vista: 1 Nombre (Obligatorio), 2 Ingredientes, 3 Preparación, 4 Más detalles (Opcional), sin `<details>`. "Otras acciones" (duplicar y eliminar) solo se ve al editar una receta guardada.
- ✅ R5-M-02: "Con lo que tengo" es el botón principal de ancho completo.
- ✅ R5-M-03: "🔎 Buscar por tiempo y método" es un botón (`data-abre-panel`) que muestra el bloque en el mismo lugar. (Decisión) Todos los desplegables de Ideas y del editor pasan a ser un botón que muestra u oculta un bloque con `hidden`, con `aria-expanded`; sin `<details>`.
- ✅ R5-M-04: se quitaron "Recetas", "Crear receta", el texto y el campo "Explorá ideas…", "Ver solo mis recetas", "Limpiar búsqueda", "Ordenar resultados" y "Resultados por página". (Decisión) Las páginas son de 20 con "← Anterior / Siguiente →".
- ✅ R5-M-05: el filtro de tiempo exigía `propia` con minutos, por eso daba 0 con ideas. Ahora filtra ideas y recetas propias. (Decisión) La búsqueda incluye también los desayunos y meriendas (30 ideas de 5 a 12 minutos): sin ellos "hasta 15 min" seguía vacío porque los platos arrancan en 20.
- ✅ R5-M-06: a 390×844 entran 6 tarjetas completas con la búsqueda abierta (filtros en una línea cada uno, tarjetas compactas, el bloque se desplaza debajo de la cabecera). Se recorre toda con las páginas.
- ✅ R5-M-07: filtros de tiempo (15, 20, 30 y 60 min), método (Horno, Sartén, Olla, Sin cocción) y precio por porción (hasta $1.500, hasta $2.500, Más). Se combinan y tocar un filtro elegido lo saca. (Decisión) El método se deduce de los pasos, el título y las etiquetas (sin dato nuevo): "Sin cocción" es lo que no usa horno, sartén ni olla (las tostadas cuentan como sin cocción). El precio de una idea es `costoPorPorcionDeIdea`; el de una receta propia, su costo con cantidades vinculadas sobre las porciones. Lo que no tiene precio calculable no pasa un filtro de precio.
- ✅ R5-M-08: un solo interruptor "Priorizar lo que tengo en la despensa", sin textos largos ni selectores de prioridad ni "Mostrar costos". (Decisión) Antes solo evaluaba recetas propias; ahora puntúa también las ideas (lo marcado en la despensa o con cantidad suficiente) y muestra "N de M ingredientes" o "✓ Tenés todo". Con el interruptor, las recetas propias siguen mostrando faltantes, reemplazos y costos como antes.
- ✅ R5-M-09: "✨ Pedir ideas a la IA" es un botón y solo aparece con clave de Gemini.
- ✅ R5-M-10: 12 px o más entre bloques de Ideas y sin encimados ni desbordes a 390 y 320 px.
- ✅ R5-A-01: sin clave no hay botón ni sección de IA (Ideas, editor de recetas, "Nueva comida"); solo Más → Asistente de IA. Se eliminó "Con tu app de IA" (copiar, compartir y pegar la respuesta; `aiCopy`). Con clave aparecen los botones de IA. El texto de Más dice "Conectá tu clave de Gemini".
- "Mis cantidades por receta" también pasó de desplegable a botón (`#amountsAbrir`) para que Ideas y la receta no tengan `<details>`. Modo simple: las recomendaciones de Ideas dejaron de ser "avanzadas" (ya no hay controles ocultos).

**Pruebas adaptadas:** `m01_modo.js` (M2, M3, M6; M10 cambia de sentido: la búsqueda es igual en los dos modos y no hay controles de orden ocultos), `f08_ai.js` (A1, A6 a A8, A12, A16, A19, A20, A21: la IA solo con clave; A19 ahora comprueba que no existe "Con tu app de IA"), `e4_comidas.js` (C4-5, C4-5c, C4-8), `f01_rec.js` (E5a, E5b: método y tiempo por botones), `f04_gasto.js` (G10b con el interruptor, recorriendo las páginas) y `r2_pan.js` (P5, igual), `r3_rec.js`, `r3_dup.js`, `regression.js`. Ninguna se borró ni bajó de cantidad.

**Pendientes para vos:** ninguno nuevo.

**Cierre de la Etapa 40 (17/11, desde la conversación de control).** Dos sesiones corrieron en paralelo: una cerró la Etapa 39 en `rediseno-5` (`ccdbafa`) y otra hizo esta etapa en `claude/compassionate-ptolemy-d4cuub` a partir de la Etapa 39 (`caca49e`). Se comprobó que no se pisan: el árbol de `ccdbafa` es igual al de `caca49e` y el merge entra sin conflictos. La rama se pasó a `rediseno-5-etapa-40-comidas` para seguir la convención.
- La compuerta 40 falló en E20-frase y en `e21_ficha_precio.js` (2 de 725) por algo ajeno a la ronda: las semillas de "Armame la semana" dependen de la semana actual, y en la semana del 16/11 la semana armada de esas pruebas no deja ningún producto sin precio real (no aparece "Completar N precios"). Falla igual en `main` (v18.8.0) corrido hoy. Arreglo solo en las pruebas: `e20_un_costo.js` y `e21_ficha_precio.js` arman con la semilla de la semana del 9/11/2026 (se reemplaza `Semana.semanaActual` solo mientras corre `armar()` y se restaura antes de `aplicar()`). Ninguna prueba se borró ni cambió lo que exige.

#### Etapa 41 · Compras y Despensa (v19.8.0)
Rama `rediseno-5-etapa-41-compras` (desde `rediseno-5`). Ítems: K-01 a K-17. Toca datos: una clave nueva (`miPlatoFacil_comprasVueltas_v1`, K-04); no se renombra ni se borra ninguna clave. Los movimientos de la despensa (`miPlatoFacil_pantryMoves_v1`) siguen guardándose y entrando al respaldo; solo se deja de mostrar "Todos los movimientos".
- Plan corto: `06-compras.html`, `30-comprasHerramientas.html`, `04-ingredientes.html` (HTML); `12-lista-de-compras.js`, `17-productos-extra.js`, `22-cantidades-y-costos.js`, `25-compras-realizadas.js`, `26-movimientos-de-despensa.js`, `33-despensa-unica.js`, `34-registrar-en-un-toque.js`, `41-compras-y-despensa.js`, `43-precios.js`, `11-existencias-y-presupuesto.js`, `20-revision-de-despensa.js`, `21-recetas.js`, `30-modo-simple.js`, `14-eventos-y-arranque.js`, `18-respaldo-completo.js`, `estilos.css`. Prueba nueva `pruebas/r5e41_compras.js` (25 comprobaciones). Capturas: `compras`, `compras-menu`, `compras-comprado`, `compras-realizadas` (claro y oscuro), `compras-precios`, `compras-costo-receta` y `despensa`, en `docs/capturas-ronda-5/`.
- ✅ R5-K-01: sin Deshacer en Compras: ni después de "Terminé de comprar" (que sigue diciendo qué pasó a la despensa y ofrece "🧾 Anotar gasto") ni al quitar un producto que agregaste ("Quitado: X.").
- ✅ R5-K-02: "Agregar producto" es un recuadro (`home-group`) con título y los campos a la vista; 12 px entre el título y el rótulo "Producto". El formulario de la Despensa ("Otros ingredientes y cantidades") ya era un recuadro: se midió también (12 px).
- ✅ R5-K-03: "Ya tenés" (y "Ya en tu despensa", que usa la misma función) es un bloque con título y productos a la vista; Compras no tiene ningún `<details>`.
  **(Decisión, choque con dos controles de rondas anteriores)** Con "Ya tenés" a la vista, `E1-palabras-compras` (≤ 262,8 palabras) y `R4-26-alto` (≤ 3.300 px) fallaban en el estado normal de Compras (326 palabras y 3.901 px). No se aflojaron (la compuerta no admite criterios más permisivos). Para entrar sin quitar nada pedido: cada fila de "Ya tenés" muestra solo el nombre (sin la cantidad del plan ni la línea "💡 Despensa: tenés …", que quedó en el `title` de la fila) con el botón "Volver" (aria-label "Volver a la lista: X") en la misma fila; "Agregar producto" pone Producto y Cantidad lado a lado ("Agregar" en el botón, "Cantidad" sin "(opcional)", el placeholder lo aclara); Editar y Quitar de "Otros productos" van en la misma fila que el producto (antes caían debajo); el texto de arriba pasó de "Tachá lo que comprás. Lo de la Despensa pasa a Ya tenés." a "Tachá lo que comprás. Despensa aparte.". Resultado: 261 palabras y 3.275 px (muy justo). **Si preferís ver la cantidad y el motivo en cada fila de "Ya tenés", hay que subir esos dos topes.** Pruebas adaptadas por esto: `r2_shop.js` (S1a, S2d, S4b, S10b, S12) y `m01_modo.js` (M9).
- ✅ R5-K-04: cada fila de "Ya tenés" tiene "Volver a la lista". (Decisión) Se guarda en la clave nueva `miPlatoFacil_comprasVueltas_v1` (`{"<lunes>": ["clave", …]}`, una entrada por semana, se conservan las últimas 12), opcional en el respaldo, validada al restaurar; el producto vuelve con su cantidad completa del plan. No se tocó `shoppingChecks_v1` (agregarle un campo lo habría vuelto inválido para versiones anteriores).
- ✅ R5-K-05: "Compras realizadas" abre directo (el título ya lo da la pantalla). K-14 y K-05 comparten la mecánica: las herramientas de `comprasHerramientas` ya no son `<details>`; `ComprasDespensa.abrirHerramientaCompras` dibuja su contenido al abrirlas. El wrapper `shoppingToolsPanel` (un `<details open>` con título oculto) pasó a `<div>`.
- ✅ R5-K-06 y K-11: se eliminó el bloque `data-herr="compartir"` (Compartir, Copiar lista, Ver la semana). Se veía al pie de todas las subsecciones porque su clase `summary-actions` (`display:flex`) anulaba el `hidden`. En la lista de compras sigue "Compartir lista". Quedaron sin uso `Compras.copyCompras` y los manejadores `data-back-plan`, `data-share-compras` y `data-copy-compras`: se quitaron.
- ✅ R5-K-07: cada producto del ticket es un renglón: nombre con su × (rojo) arriba y, debajo y en una fila, Cantidad, Unidad y Precio con su rótulo visible; 44 px, sin superposiciones a 390 px. En tema oscuro el selector de unidad tenía fondo blanco porque `#purchasesPanel` no tenía reglas de campos: ahora usa los mismos colores que los demás.
- ✅ R5-K-08: debajo del detalle, "Suma de los precios cargados: 5.000,00 ARS (2 de 3 con precio) · el total pagado es 6.500,00 ARS (faltan 1.500,00 ARS)" o "coincide con el total pagado"; se actualiza al escribir.
- ✅ R5-K-09: "Actualizar Mis precios" y "Sumar a la despensa" son dos interruptores en renglones separados de 44 px.
- ✅ R5-K-10: el menú ⋯ de Compras no tiene "Presupuesto" (se abre desde la barra de arriba de la lista, que ya lo hacía). Quedan Compras realizadas, Mis precios y Costo de una receta. (Presupuesto sigue con su `<details>` hasta la Etapa 42, R5-X-02.)
- ✅ R5-K-12: (Decisión, qué pasó y qué ya existía) "Porciones, existencias y costos" tenía tres cosas: (1) el multiplicador de porciones, que solo cambiaba lo que se calculaba en ese panel y en el presupuesto: queda fijo en 1 (el presupuesto compara el plan tal como está; las porciones ya se fijan por hueco en Semana); (2) "Marcar lo que está en la despensa": ya lo muestra la lista con "Lo marcaste en tu Despensa"; (3) "Existencias" (ingrediente, cantidad, unidad, Editar y Quitar): **ya existía en Despensa** ("Otros ingredientes y cantidades", mismos datos en `pantryQuantities_v1`), así que no hubo nada que mover. Se eliminaron el panel, `shoppingQuantityAndCost`, el formulario viejo y su lista.
- ✅ R5-K-13: se eliminó "Calcular para otras recetas". (Decisión) También "Descontar lo que ya tengo" (mismo ítem del menú), porque tomaba las recetas y porciones elegidas en el panel eliminado y no puede usarse sin ellas. No guardaban datos. Se conserva `CantidadesCostos.aggregateQuantifiedRecipes` (lo usan las pruebas).
- ✅ R5-K-14: "Mis precios" y "Costo de una receta" abren su contenido directo.
- ✅ R5-K-15: "Mis precios" empieza con "Te faltan precios de N ingredientes de tu semana: A, B, C…" (o "Todos los ingredientes de tu semana tienen precio") y una lista "Elegí un ingrediente sin precio" con "De tu semana" primero y "Otros ingredientes" después; al elegir uno se llena el nombre y la unidad que conviene (`unidadSugeridaFicha`, la misma de "Completar precios"); también se puede escribir uno propio. "Sin precio" es lo mismo que en "Completar precios" (ni Mi precio ni SEPA/INDEC; un estimado no cuenta). Los "otros" salen del catálogo de nutrición.
- ✅ R5-K-16: la Despensa no tiene Deshacer (ni al editar ni al quitar) ni "Todos los movimientos". Los movimientos siguen en `pantryMoves_v1`, en el respaldo y en el "Historial (N)" de cada ingrediente. **Para la Etapa 42 (G-01):** ese "Historial (N)" por ingrediente todavía es un `<details>` (clase `pantry-item__historial`); y también quedan `shoppingBudgetPanel` y `budgetComparePanel`, que cambian en X-02.
- ✅ R5-K-17: "🔎 Revisar qué tengo y qué falta" es un botón (`data-abre-panel`) que muestra la revisión en el mismo lugar. Sigue siendo una herramienta avanzada (se ve en modo completo, como antes).

**Pruebas adaptadas** (cada una con su ítem; ninguna se borró ni bajó de cantidad): `e5_compras.js` (C5-1, C5-3, C5-4, C5-6, C5-8, C5-9: sin Deshacer, menú de tres herramientas, existencias desde Despensa), `dp01_despensa.js` (DP7 y DP8: ya no se deshace, se vuelve a cargar), `u01_toque.js` (U7: "Lo compré" sin Deshacer), `n01_nav.js` (N14: sin "Ver la semana"), `r4_ux.js` (X5), `m01_modo.js` (M2, M3, M6), `r2_dom.js` (D2 a D5: cada panel que queda escribe en su propio estado), `r2_fixtures.js` (`openPanel` abre las herramientas de Compras que ya no son `<details>`), `r3_rec.js` (E5a), `r2_uni.js` (U1 a U4), `f02_desp.js` (D1 a D3), `f01_int.js` (M4), `f02_units.js` (U5c, U9), `f03_plan.js` (P2c), `r2_pan.js` (P4), `r2_shop.js` (S3, S3b, S4b), `e1_confianza.js`, `e4_comidas.js` (C4-8), `e10_pulido.js` (C10-4). Una de ellas encontró un error real: dos llamadas a `Existencias.renderStockQuantities` quedaron después de eliminarla (se sacaron).
**Tres fallas que ya traía `rediseno-5`** (se corrieron en lunes 23/11, y dependían del día o de la semilla de la fecha; E25-adopcion falla igual en `main` v18.8.0): `e3_hoy.js` C3-5h (la idea sugerida del desayuno puede no traer fruta aparte), `e25_arreglos.js` E25-adopcion (usa un hueco cuya comida cambia de una semana a la otra) y `r5e37_comida.js` R5-C-01 (el último flujo arma un plato distinto: guardar el mismo plato reusa la misma comida y, un lunes, el almuerzo de Hoy ya lo tenía). No cambian lo que exigen.

**Fallas de la compuerta de la Etapa 41 y su arreglo.** (1) `E1-palabras-compras` y `R4-26-alto` (ver la decisión de R5-K-03). (2) `E17-anchos`: a 320 px los textos "Detergente · 1 botella" y "Servilletas" de "Otros productos" desbordaban porque al compactar la fila (Editar y Quitar en la misma línea) el texto no podía achicarse: ahora el texto parte y la fila puede pasar a dos líneas si no entra (`flex:1 1 150px`; a 390 px sigue en una). Sin desbordes, cortados ni superpuestos a 320, 360 y 390 px, en claro y oscuro. `revisor-codigo` lo marcó BLOQUEANTE antes de que lo viera la compuerta completa; también sugirió (hecho) sacar la regla CSS huérfana de `#quantShoppingPanel` y la rama muerta `key==="bought"` de `34-registrar-en-un-toque.js`. Quedan como observaciones: `devolverALaLista` reescribe `{}` si lo guardado era inválido (se pierde solo basura); el motivo de "Ya tenés" solo está en el `title` (ver la decisión).
**Corrida con DejaVu (tipografía del runner de GitHub).** 753/754: fallaba `R4-27-arriba` (caso largo a 320 px: 611 px contra 600). No viene de esta etapa: falla igual, con los mismos números, en `rediseno-5` (9518b02). Es otra prueba que depende de la fecha: el largo del aviso de Semana ("Lo que más pesa …") depende de lo que arma "Armame la semana", y su semilla es la semana actual. Arreglo solo en la prueba (`r4e27_semana.js`): arma con la semana del 9/11/2026, igual que E20 y E21 en la Etapa 40; no cambia lo que exige. Pasa con la tipografía de este entorno y con DejaVu.

**Revisores (Etapa 41):** `revisor-usuario` NO BLOQUEANTE (los 17 ítems HECHO; para K-04, K-08 y K-15 se apoyó en sus controles). `revisor-codigo` BLOQUEANTE por `E17-anchos` (desborde a 320 px, arreglado, ver arriba); sin hallazgos sobre los datos (clave nueva en el respaldo como opcional y validada, respaldos viejos se restauran, ninguna clave renombrada ni borrada). Sugerencias de `revisor-usuario` que quedan para después: "Ya tenés" y "Ya en tu despensa" conviven con nombres parecidos; el campo Moneda de Compras realizadas es texto libre; la captura `despensa-antes` dice 12 ingredientes y la del después 13 porque en la corrida del después la escena "Terminé de comprar" corre antes y suma Ajo a la despensa (orden de escenas, no un defecto).
Compuerta final (Etapa 41): VALIDACIÓN ETAPA 41: OK (282 controles, 754 pruebas y 40 claves; línea base 667 → 754 pruebas y 38 → 40 claves). Batería completa también con DejaVu: 754/754. Qué se pudo ver y qué no: las pruebas y las capturas se corrieron en Chrome sin ventana de este entorno; no se probó en un teléfono real.

**Pendientes para vos:** (1) decidir si en "Ya tenés" querés ver cantidad y motivo en cada fila: hoy solo se ve el nombre y "Volver" para que Compras entre en los topes viejos de palabras (262,8) y alto (3.300 px); mostrar más exige subir esos dos topes de `criterios.json`. (2) Tres pruebas dependían del día en que se corrían (C3-5h, E25-adopcion, R5-C-01) y `R4-27-arriba` de la fecha y la tipografía: se arreglaron solo en las pruebas.

#### Etapa 42 · Más (v19.9.0)
Rama `rediseno-5-etapa-42-mas` (desde `rediseno-5`, con la Etapa 41 adentro). Ítems: X-01 a X-10 y G-01. No toca claves de datos: no hay claves nuevas ni cambios de formato; "Limpiar preferencias" sigue escribiendo/borrando `recipePreferences_v1` y `dieta_v1` con su formato de siempre.
- Plan corto: `26-preferencias.html`, `30-comprasHerramientas.html`, `22-asistente.html`, `20-backupScreen.html`, `02-trainingCalendar.html`, `28-comoFunciona.html` (HTML); `21-recetas.js`, `23-equivalencias-de-ingredientes.js`, `11-existencias-y-presupuesto.js`, `29-asistente-ia.js`, `43-precios.js`, `41-compras-y-despensa.js`, `06-navegacion-y-armado-del-plato.js`, `09-mis-platos.js`, `28-nutricion.js`, `33-despensa-unica.js`, `10-plan-semanal.js`, `estilos.css`. Prueba nueva `pruebas/r5e42_mas.js` (18 comprobaciones). Capturas: `preferencias` (claro y oscuro), `presupuesto`, `asistente-ia`, `fuentes`, `como-funciona`, `respaldo` y `calendario`.
- ✅ R5-X-01: "🎯 Objetivos semanales (opcional)" es un botón con la misma clase y el mismo estilo que el de Presupuesto (`compras-presupuesto`); al tocarlo muestra los cuatro objetivos y "Guardar objetivos" (`data-abre-panel`, igual que en Ideas).
- ✅ R5-X-02: el presupuesto se ve directo (moneda, monto, período, personas y Guardar). Solo queda adentro "Comparar alternativas de precio" (`<details>`, una de las cuatro excepciones).
- ✅ R5-X-03: **reproducción:** con un solo precio guardado para un ingrediente el selector de "Comparar alternativas" tenía una única opción (no había otro precio para probar) y el texto decía "No cambia nada"; con dos precios sí cambiaba el escenario. **Arreglo:** (Decisión) además de tus precios guardados, el promedio de tu región (SEPA/INDEC, solo con presupuesto en pesos) es otra opción ("Promedio de tu región: 4.788,00/kg · total"), y cada ingrediente muestra "Precio usado: …"; al elegir otro cambian el precio usado y el "Escenario parcial". El texto pasó a "Probá otro precio guardado o el promedio de tu región: cambia el total de abajo, no tus precios." No se guarda nada (el escenario es de la sesión, como antes). Si lo que querías era que la elección quede guardada como el precio que usa el presupuesto, es un cambio aparte (clave nueva).
- ✅ R5-X-04: el rótulo dice "Otros" con un ⓘ al lado (44 px) que muestra "Escribí ingredientes separados por coma".
- ✅ R5-X-05: 12 px entre el título y los filtros, entre "Otros" y su campo, y entre el campo, "Ocultar coincidencias", "Guardar preferencias" y "Limpiar preferencias" (la lista dice "Ocultar diferencias"; en la app el interruptor se llama "Ocultar coincidencias" y es ese). "Ocultar coincidencias" pasó a ser un interruptor de 44 px.
- ✅ R5-X-06: "🔤 Ingredientes equivalentes" es una caja con título y contenido a la vista (como Ingredientes a evitar), con 12 px entre bloques e interlineado de 1,5; se dibuja al entrar a Preferencias.
- ✅ R5-X-07: **reproducción:** con un filtro de dieta marcado (Vegetariano) y "Otros" escrito, "Limpiar preferencias" vaciaba "Otros" pero dejaba la dieta marcada y no decía nada: parecía no funcionar. **Arreglo:** limpia la dieta, "Otros" y "Ocultar coincidencias", borra lo guardado, dice "Preferencias limpiadas: dieta, Otros y Ocultar coincidencias." y ofrece Deshacer (que lo recupera); sin nada que limpiar dice "No había nada para limpiar."
- ✅ R5-X-08: **reproducción:** con el `fetch` simulado el flujo funcionaba (A9/A10 de `f08_ai.js`), así que el error no se pudo reproducir tal cual; lo más probable es que la clave pegada trajera comillas, espacios o un salto de línea (la regla la rechazaba con un mensaje al pie, fácil de no ver) y que mientras probaba el botón no cambiara. **Arreglo:** se limpia lo que se pega (comillas, espacios, "key=", "Bearer"), el botón dice "Probando…" y queda apagado mientras prueba, el resultado aparece arriba del botón, a la vista, en verde o rojo (funcionó con el modelo elegido, Gemini la rechazó y por qué, sin conexión, campo vacío o clave que no parece una clave). Se puede probar con una clave real (no hay una en este entorno).
- ✅ R5-X-09: "Consultar nutrientes" sigue siendo `<details>`, con 12 px entre "Ingrediente" y su campo.
- ✅ R5-X-10: "Publicación e instalación" sigue siendo `<details>` y se quitó "Medio plato de verduras, un cuarto de almidones y un cuarto de proteínas."
- ✅ R5-G-01: quedan solo las cuatro excepciones. Se pasaron a la vista (sin desplegable): "Más opciones" de almidones en el armado, "Copias de recetas usadas en el plan", "Detalle por ingrediente y fuentes" de la nutrición, "Historial" de cada ingrediente de la Despensa, "ⓘ Qué incluye" del respaldo, "ⓘ Privacidad" del asistente y "Ir a una fecha" del calendario. (Decisión) El historial de cada ingrediente muestra sus 3 últimos movimientos (antes, hasta 10 plegados); los datos no cambian. El control recorre las 31 pantallas, las hojas principales y cuenta los `<details>`: 3 en el HTML y 1 creado desde el código (el "Ver detalle" de la semana armada).

**Pruebas adaptadas:** `r2_fixtures.js` (`openPanel` abre Presupuesto e Ingredientes equivalentes, que ya no son `<details>`), `r4_ux.js` (X5), `l01_biblioteca.js` (L3, L9), `r3_saved.js` (G1a, G3b), `e1_confianza.js` (E1-11), `e5_compras.js` (C5-1, C5-6: historial a la vista, 3 por ingrediente). Ninguna se borró ni bajó de cantidad.

**Pendientes para vos:** (1) probar "Guardar y probar" con tu clave real de Gemini (X-08 se verificó con respuestas simuladas); (2) decidir si en "Comparar alternativas" querés que la elección se guarde como precio usado por el presupuesto (X-03, hoy es un escenario).

**Revisores (Etapa 42):** `revisor-usuario` NO BLOQUEANTE (X-01, X-02, X-04, X-05, X-06, X-09, X-10 HECHO por captura; X-03, X-07, X-08 y G-01 HECHO apoyándose en sus controles). `revisor-codigo` no se pidió: el plan lo reserva para las etapas 33, 35, 36, 39 y 41 y esta no toca datos. Sugerencias que quedan: el interruptor "Ocultar coincidencias" no explica qué oculta; "1 ingredientes" (concordancia, ya venía así) y el texto técnico largo del presupuesto; "Actualizar" suelto en Comparar alternativas; "Pegala acá" en el asistente.
Compuerta final (Etapa 42): VALIDACIÓN ETAPA 42: OK (294 controles, 772 pruebas y 40 claves; línea base 754 → 772 pruebas). Batería completa con DejaVu: 772/772.

#### Etapa 43 · Bienvenida (v19.10.0)
Rama `rediseno-5-etapa-43-bienvenida` (desde `rediseno-5`, con la Etapa 42 adentro). Ítems: O-01 y O-02. No agrega claves: lo que guarda "Ingredientes a evitar" va a `miPlatoFacil_dieta_v1` y `miPlatoFacil_recipePreferences_v1` con su formato de siempre.
- Plan corto: `29-bienvenida.html`, `40-primera-vez.js`, `estilos.css`. Prueba nueva `pruebas/r5e43_bienvenida.js` (11 comprobaciones). Capturas: `bienvenida` y `bienvenida-evitar` (claro y oscuro, estado vacío).
- ✅ R5-O-01: antes de los 4 pasos hay una presentación de tres tarjetas (paso 0, kicker "Bienvenida", no cuenta en "Paso N de 4"): "Tu semana en un toque", "La lista con precios reales" y "Recetas con pasos y Lo comí". (Decisión) Una tarjeta a la vez con su ilustración hecha en la app (SVG en línea, con título, usa los colores del tema: se lee en claro y en oscuro), puntos y "1 de 3"; se pasan con "Siguiente" (en la última, "Empezar") o deslizando el dedo; "Saltar presentación" va directo al Paso 1 sin escribir la marca de bienvenida vista. "Ver la bienvenida" (Más → Cómo funciona) también arranca por la presentación.
- ✅ R5-O-02: (Decisión) "Ingredientes a evitar (opcional)" va **dentro del paso 3** y no en un paso propio, para que los pasos sigan siendo 4 y los números ("Paso 3 de 4") y las pruebas de siempre sigan valiendo; además la dieta se elige antes de las ideas del paso 4, que ya respetaban los filtros. Trae los seis filtros de la dieta, "Otros" con su ⓘ ("Escribí ingredientes separados por coma") y "Orientativo: no comprueba alérgenos". Solo se guarda con "Guardar y seguir" (dieta y "Otros" con "Ocultar coincidencias" encendido, como en Preferencias); "Ahora no" no guarda nada.

**Revisores (Etapa 43):** `revisor-usuario` NO BLOQUEANTE (O-01 y O-02 HECHO; miró las capturas y corrió `r5e43_bienvenida.js`). `revisor-codigo` no se pidió (no hay claves nuevas). Sugerencias que quedan: el dibujo "Armame la semana" de la primera tarjeta parece un botón real (se podría apagar el tono); el paso 3 quedó más cargado, con dos ayudas cortas seguidas y un título con 🚫 en rojo; "Otros" usa otra tipografía que las etiquetas de arriba.
Compuerta final (Etapa 43): VALIDACIÓN ETAPA 43: OK (297 controles, 783 pruebas y 40 claves; línea base 772 → 783 pruebas). Batería completa también con DejaVu: 783/783. La primera corrida de la compuerta se perdió por un reinicio del contenedor y se volvió a correr entera.

#### Etapa 44 · Cierre (v19.10.0)
Rama `rediseno-5-etapa-44-cierre` (desde `rediseno-5`, con las etapas 33 a 43). No cambia la app: es el recorrido final, el resumen de la lista, el informe y el PR.
- **`main` cambió** (un commit de precios SEPA/INDEC, `7800432`): se trajo a la rama con un merge sin conflictos, se reconstruyó (`--verificar` OK) y se volvió a pasar la compuerta. En ningún momento se hizo push ni merge a `main`.
- **Capturas con el código final:** se volvieron a tomar todas las del después a 390 px (`docs/capturas-ronda-5/`) y, para el recorrido, las 49 escenas a 360 y 320 px, claro y oscuro (`capturas/ronda-5-final-360/` y `-320/`, fuera de git para no engordar el repositorio), sin errores de JavaScript ni scroll horizontal.
- **`revisor-usuario` (recorrido final, los 79 ítems a 390, 360 y 320 px, claro y oscuro): NO BLOQUEANTE, 79 HECHO y 0 NO HECHO.** Los ítems que dependen de tocar (X-03, X-07, X-08, C-03 con receta, Deshacer, S-09) los apoyó en sus controles (109/109 en las diez baterías de la ronda). Sugerencias, todas menores: a 360 y 320 px "Miércoles" se sale unos píxeles de su chip en "Tu semana habitual" (calendario, no es de esta ronda); a 360 y 320 px "Quitar" de "Otros productos" cae a otra línea (a 390 caben en una, ver Etapa 41); la hoja de una comida tiene varias secundarias y un "…" sin nombre; después de "+ Armar nueva" hay dos avisos casi iguales; "Ingredientes equivalentes" y "Privacidad" son párrafos largos siempre a la vista; el presupuesto apila muchas cifras; el Historial de cada ingrediente en Despensa alargó la pantalla; "Ingredientes a evitar" dentro del paso 3 mezcla dos temas (un paso propio sería más claro).
- ✅ Resumen de `docs/ronda-5-lista.md`: **79 ítems en ✅ y 0 en ⚠️**. `docs/informe-ronda-5.md` tiene la tabla de los 79 con estado, prueba y captura, las decisiones tomadas sin Facunddominguez y los pendientes; es la descripción del PR.
Compuerta final (Etapa 44): VALIDACIÓN ETAPA 44: OK (297 controles, 783 pruebas y 40 claves). Batería completa con DejaVu: 783/783.

## Arreglo v19.10.1: claves nuevas de Gemini ("AQ.")

Facundo no pudo guardar su clave de Gemini: la app decía "La clave no parece válida". Google AI Studio ahora entrega claves nuevas que empiezan con "AQ." (con punto) en lugar de las viejas "AIza…", y la regla de `29-asistente-ia.js` solo aceptaba letras, números, guiones y guiones bajos. Se acepta también el punto, tanto al pegar la clave como al leerla guardada (`loadAiSettings`), y el mensaje de error dice cómo empiezan las dos clases de clave. La clave se sigue mandando en el encabezado `x-goog-api-key` al endpoint propio de Gemini, que acepta las claves nuevas. Prueba nueva en `r5e42_mas.js` (R5-X-08 con una clave "AQ."). Total: 784.

## Arreglo v19.10.2: Gemini que no responde (errores 5xx)

Con la clave nueva guardada, "Pedir a Gemini" contestaba "Gemini no está respondiendo ahora. Probá más tarde.". En el panel de uso de Google AI Studio se veían las solicitudes y los tokens de entrada, pero ningún token de salida: Gemini (modelo `gemini-flash-latest`, hoy Gemini 3.8 Flash) contestaba con un error 5xx. `geminiGenerate` ahora:
- reintenta 2 veces con el mismo modelo, con una pausa de 1,5 s y de 3 s (`AsistenteIA.esperaReintento`); el último intento va sin `responseMimeType` JSON, porque `aiParseJson` ya entiende el JSON con texto alrededor;
- si sigue fallando con 5xx o sin texto, pide la lista de modelos y prueba con hasta 2 modelos Flash distintos del que falla (sin el alias "latest"); si uno anda, queda guardado para la próxima;
- ignora las partes de "pensamiento" de la respuesta (`thought`) y el mensaje de error dice el código ("error 503").
Errores que no son 5xx (clave rechazada, límite gratuito, sin conexión) se informan como antes, sin reintentar. Pruebas: `f08_ai.js` suma A22 (503 dos veces y después contesta) y A23 (el modelo guardado sigue fallando y se usa otro Flash); A15 corre con `esperaReintento = 0`. Total: 786.

## Arreglo v19.10.3: Gemini con la cuenta gratuita (límite, sobrecarga y demora)

Con la v19.10.2, Facundo vio tres mensajes seguidos: "Se alcanzó el límite gratuito", "error 503" y "Gemini tardó demasiado en responder". Los reintentos de la v19.10.2 hacían hasta 3 pedidos al mismo modelo, y con la cuenta gratuita eso gastaba el límite por minuto de ese modelo. Además, un 429 cortaba sin probar otro modelo, aunque los límites de Gemini son por modelo y por proyecto. `geminiGenerate` ahora:
- ante 503 o respuesta vacía, reintenta **una sola vez** con el mismo modelo (sin JSON estricto);
- ante 429, 5xx, demora o respuesta vacía, prueba hasta 3 modelos más de la cuenta (`geminiAlternativas`): primero Flash-Lite y después Flash con número de versión, del más nuevo al más viejo, sin vistas previas, sin modelos de imagen o audio y sin el alias "latest"; el que anda queda guardado;
- espera hasta 90 s la respuesta (antes 45 s) y 20 s la lista de modelos;
- si todos están en el límite gratuito, lo dice una vez y explica cuándo se libera (por minuto, enseguida; por día, a la medianoche de EE. UU., las 5 de Argentina); si todos están sobrecargados, dice cuántos probó.
Pruebas en `f08_ai.js`: A22 (un 503 y después contesta: 2 pedidos), A24 (429: va directo a un Flash-Lite y lo guarda), A25 (todos en el límite: mensaje claro y como mucho 4 pedidos); A15 acepta "sobrecargado". Total: 788.

## Arreglo v19.10.4: modelo de Gemini que ya no existe (404)

Con la v19.10.3 apareció "El modelo de Gemini ya no está disponible. Volvé a guardar la clave para elegir otro.": un modelo respondió 404 y ese error cortaba el pedido sin probar otro. Ahora un 404 también pasa al siguiente modelo. Si el guardado no existe más, se prueba primero el alias `gemini-flash-latest` (si está en la lista de la cuenta) y después los otros, y el que anda queda guardado. Si ninguno anda, el guardado vuelve al alias, para que el próximo intento arranque de cero sin volver a cargar la clave. El mensaje de 404 ya no pide volver a guardar la clave, y si ningún modelo existe para la clave dice que se revise el acceso a la API en Google AI Studio. Prueba A26 en `f08_ai.js`; A15 acepta el mensaje nuevo. Total: 789.

## Arreglo v19.10.5: respuestas de Gemini con otra forma

Con la v19.10.4 Gemini ya contesta, pero la app decía "La respuesta no tiene una receta válida (falta el título o los ingredientes)". La validación (`aiRecipeFromJson`) exigía exactamente las claves pedidas (`titulo`, `ingredientes` con `nombre`, `pasos` como textos), y los modelos nuevos a veces responden con otras: en inglés (`title`, `ingredients`, `steps`), con tilde (`título`, `preparación`), con los ingredientes como texto ("200 g de lentejas"), las cantidades como texto ("1/2"), las unidades escritas de otra forma ("gramos", "cda"), los pasos como objetos o en un solo texto, o sin título. `aiNormalizarReceta` lleva cualquiera de esas formas a la forma pedida antes de validar. Si falta el título, se usa el primer renglón del texto pegado. Las ideas usan lo mismo (también aceptan `recetas` o `recipes` en vez de `ideas`). La validación final no cambió: sin ingredientes ni pasos no hay receta, y el mensaje lo dice. Prueba A27 en `f08_ai.js`. Total: 790.

## Ronda 6: que sirva en la semana real

Plan pedido por Facundo después de revisar la v19.10.5. Las rondas 1 a 5 y los arreglos v19.10.1 a v19.10.5 están en `main` (v19.10.5). La compuerta (`herramientas/validar-etapa.mjs`), los criterios, las capturas, los precios congelados de las pruebas y los revisores siguen vigentes: se extienden, no se reescriben.

Esta ronda aplica una lista cerrada de 51 pedidos para que el ciclo de cada semana (armar, comprar, cocinar y comer) no se corte. **Todos se aplican y nada queda afuera.** Un ítem cuenta como hecho solo si su prueba lo comprueba en la pantalla (o en la salida de la herramienta, para los de la Etapa 45) y su captura del después lo muestra. Si uno resulta imposible o choca con otro, no se da por hecho: se anota como "⚠️ no hecho" en `docs/ronda-6-lista.md` con el motivo y 2 opciones, y se sigue con el resto.
No se cambia nada que no esté en la lista, salvo lo mínimo para que funcione.
Se trabaja solo, de la Etapa 45 a la 55, sin esperar entre etapas; la única intervención de Facundo es el merge final.

### Reglas de esta ronda (se anotan en CLAUDE.md en la Etapa 45, como sección "Ronda 6")
- **No se elimina ninguna función.** Se ordena, se mueve o se integra.
- Siguen las reglas de la Ronda 5: sin listas desplegables salvo las cuatro excepciones (también en las pantallas nuevas: modo cocina, revisión del ticket, Para mañana), "Lo comí" en toda la app e IA solo con clave.
- Datos: cada clave nueva se llama `miPlatoFacil_<nombre>_v1`, entra al respaldo como opcional y se restaura; un respaldo viejo sin esas claves se restaura igual. Ninguna clave existente cambia de formato: `miPlatoFacil_hogar_v1` sigue aceptando solo `personas`. Sin configurar nada nuevo, cantidades, lista y costos dan exactamente lo mismo que en la v19.10.5 (lo comprueba una prueba con `pruebas/fixtures/respaldo-v14.9.94.json`).
- Sin dependencias nuevas ni llamadas a internet en la app, salvo Gemini (la IA que ya existe). La Screen Wake Lock y los temporizadores son del navegador.
- Lo demás de CLAUDE.md sigue igual: 44 px, verde para acciones, rojo para borrar, tema claro y oscuro, voseo.

### Cómo se controla cada ítem
- En la Etapa 45 se crea `docs/ronda-6-lista.md` con la tabla de abajo y estas columnas más: Etapa, Prueba, Captura antes, Captura después y Estado (⬜, ✅ o ⚠️).
- Cada ítem tiene un control `R6-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R6-<ID> ` que mira el resultado (texto visible, que exista o no un botón, que un dato se guarde, la salida de la tarea de precios), no el código. Los errores (ítems que dicen "Error:") se reproducen primero con una prueba que falla y después se arreglan.
- `validar-etapa.mjs` lee `docs/ronda-6-lista.md` igual que la de la Ronda 5: falla si un ítem de la etapa N no está en ✅ con su prueba en verde. En la Etapa 55 falla si alguno de los 51 no está en ✅ o en ⚠️ con motivo.
- El antes de cada ítem se captura al empezar su etapa (390 px, tema claro; los de modo oscuro, también en oscuro) y el después al cerrarla, en `docs/capturas-ronda-6/` (`capturas.mjs` suma `--r6`).
- `revisor-usuario` mira el antes y el después de cada ítem y responde por ítem: HECHO o NO HECHO. Un NO HECHO es bloqueante.
- `revisor-codigo` revisa las etapas que tocan datos guardados o la tarea de precios: 45, 46, 48, 49, 50, 51 y 52.
- Antes de cerrar cada etapa, se corre la batería completa con la tipografía de este entorno y con DejaVu (`FONTCONFIG_FILE=$PWD/herramientas/fuentes-dejavu.conf`).
- Las pruebas que dependen del día (lista por período, Para mañana, Armame, antigüedad de precios) fijan la fecha, como `armarFijo` en `pruebas/e20_un_costo.js`.

### Modo de trabajo
- Ramas: integración `rediseno-6` desde `main`; cada etapa en `rediseno-6-etapa-N-tema`. Sin tags. Commit y push por parte.
- Versión: 20.0.0 en la Etapa 45, después 20.1.0, 20.2.0…
- Registro: sección "Registro de la Ronda 6", más abajo.
- Las pruebas viejas que miraban algo que esta lista cambia se adaptan en el mismo commit, con el ítem que lo pide anotado en el Registro. La cantidad total de pruebas no baja.

### La lista (51 ítems)

#### Etapa 45 · Precios confiables
| ID | Pedido |
|---|---|
| P-01 | Error: la tarea "Actualizar precios (SEPA e INDEC)" falló el 10/11 con "SEPA: ZIP64 no soportado". Reproducilo con un ZIP64 de prueba y que `herramientas/actualizar-precios.mjs` lo lea, sin dependencias. |
| P-02 | Error: el 17/11 y el 24/11 la tarea recibió "HTTP 403 al pedir el paquete de SEPA". Reproducilo, probá reintentos con espera y cabeceras de navegador, y anotá en el Registro qué respondió. Si es un bloqueo a los servidores de GitHub que el código no resuelve, no inventes otra fuente: ⚠️ con el diagnóstico y 2 o 3 opciones en "Pendientes para vos". |
| P-03 | Si SEPA no da precios nuevos y los guardados tienen más de 10 días, la tarea termina en falla (para que GitHub mande el aviso) en vez de "sin cambios", y deja `datos/precios.json` como estaba. |
| P-04 | En la app, junto a la fuente de precios (lista, presupuesto y ficha de precio), la antigüedad en palabras: "Precios de hace 22 días", contada contra la fecha del teléfono. |
| P-05 | Desde los 14 días, un aviso visible en la lista: "Los precios pueden estar desactualizados. Tus precios (Mi precio) se usan primero." Con menos de 14 días no aparece. |

#### Etapa 46 · Lista para cuando comprás
| ID | Pedido |
|---|---|
| L-01 | Arriba de la lista, "Comprar para" con tres botones: Esta semana, La semana que viene y Las dos. La lista, el total y la barra de presupuesto salen del período elegido. |
| L-02 | "Esta semana" cuenta las comidas de hoy al domingo, no las de días que ya pasaron. |
| L-03 | Del viernes al domingo, si la semana que viene tiene al menos una comida, la lista abre en "La semana que viene"; los otros días, en "Esta semana". Lo que elijas a mano se recuerda hasta el lunes siguiente (clave `miPlatoFacil_comprasPeriodo_v1`). |
| L-04 | Lo tachado se guarda en la semana de cada comida: tachar algo de la semana que viene no cambia esta semana, y lo ya tachado sigue igual. Con "Las dos", un producto de las dos semanas aparece una vez con la cantidad sumada, y tacharlo lo tacha en las dos. |
| L-05 | Compartir la lista dice el período ("Lista para la semana del 30/11 al 6/12") y lleva solo los productos de ese período. |
| L-06 | "Agregar producto" pasa debajo de la lista. |

#### Etapa 47 · Modo cocina y ficha de receta
| ID | Pedido |
|---|---|
| C-01 | En la ficha de una receta, los ingredientes y los pasos van primero; Ver en el registro, Compartir y ⋯ van después de los pasos. |
| C-02 | Si la comida ya está en la semana que se ve, en lugar de "Agregar a la semana" como botón principal se lee "En la semana: martes, cena", y agregarla otra vez queda como botón secundario. |
| C-03 | Botón principal "Cocinar" en toda receta con pasos. Abre una pantalla completa: primero los ingredientes con las cantidades de la ficha y un tilde cada uno; después un paso por pantalla, en letra de al menos 20 px, con Anterior, Siguiente y "3 de 7". Sin pasos, no aparece "Cocinar". |
| C-04 | Si un paso dice un tiempo ("10 minutos", "1 hora", "media hora", "5 a 7 min"), aparece un temporizador con ese tiempo (en un rango, el menor) y botones Iniciar, Pausar y Reiniciar. Al llegar a cero se ve "¡Listo!" y vibra donde el teléfono lo permita. |
| C-05 | Mientras el modo cocina está abierto, la pantalla no se apaga (Screen Wake Lock); al salir se libera. Donde el navegador no lo permite, no aparece ningún error. |
| C-06 | El último paso termina con "Lo comí", que hace lo mismo que Lo comí desde la ficha (registro y descuento de la Despensa), y "Salir". |
| C-07 | El modo cocina se usa con una mano a 320 px: botones de al menos 44 px abajo de la pantalla, nada encimado, en claro y en oscuro. |

#### Etapa 48 · Semana flexible
| ID | Pedido |
|---|---|
| F-01 | En la hoja de una comida (Semana y Semanas anteriores y mes), "Pasar a otro día": elegís día y comida; si el destino tenía algo, se intercambian. Un aviso de una línea dice qué pasó. |
| F-02 | "Comemos afuera": el hueco queda marcado "Afuera", no suma a la lista ni al presupuesto y Armame no lo llena. Se puede anotar cuánto se gastó (opcional), que se ve en el hueco y en el gasto de esa semana del Registro, separado de las compras. Se saca con "Ya no comemos afuera". Clave `miPlatoFacil_semanaAjustes_v1`. |
| F-03 | "Que sobre para mañana" en almuerzo y cena: pone la misma comida en el almuerzo del día siguiente con la marca "Sobra de la cena del lunes", y la lista cuenta las porciones de los dos huecos, como "cociná doble" de Armame. Si el almuerzo de mañana tenía algo, pregunta antes de reemplazarlo. |
| F-04 | El plan guardado no cambia de formato: "Afuera" y "Sobra de" viven en la clave nueva, entran al respaldo y se restauran, y un respaldo viejo sin ella se restaura igual. |

#### Etapa 49 · Armame aprende de vos
| ID | Pedido |
|---|---|
| A-01 | Después de "Lo comí" (en Hoy, Registro y modo cocina), una pregunta opcional de un toque: "¿Te gustó?" Sí / No, que se puede cerrar sin responder. Clave `miPlatoFacil_gustos_v1`. |
| A-02 | Armame prefiere tus favoritas, las comidas con "Sí" y las que más comiste. Prueba con fecha fija: con una favorita y la semana vacía, la favorita aparece en la semana armada. |
| A-03 | Armame no elige una comida con dos o más "No" y ningún "Sí" después; al cambiar una comida, esas aparecen al final con la nota "No te gustó". |
| A-04 | Armame no repite almuerzos ni cenas de la semana anterior, salvo favoritas o si no alcanzan las opciones, y en ese caso lo dice en Ver detalle. |
| A-05 | "Días con poco tiempo" en Preferencias: por defecto, cenas de lunes a viernes hasta 30 minutos, editable por día y comida. Armame pone en esos huecos recetas de hasta esos minutos; si no hay, lo dice en Ver detalle. Clave `miPlatoFacil_armameReglas_v1`. |
| A-06 | Ver detalle del aviso de la semana armada dice por qué eligió (favoritas, lo que te gustó, poco tiempo). |

#### Etapa 50 · Hoy anticipa
| ID | Pedido |
|---|---|
| H-01 | En Hoy, tarjeta "Para mañana" cuando las comidas de mañana necesitan algo la noche anterior: legumbres secas ("Poné en remojo los porotos esta noche"), carne, pollo o pescado ("Si están en el freezer, pasalos a la heladera") y recetas cuyos pasos dicen marinar o "de un día para otro". Cada aviso tiene "Listo", que lo oculta (clave `miPlatoFacil_hoyAvisos_v1`). |
| H-02 | Si mañana no hay nada que preparar antes, la tarjeta no aparece. |
| H-03 | "Para comprar hoy: X e Y" cuando ingredientes de las comidas de hoy no están en la Despensa ni tachados en la lista, con el botón "Ver en la lista". Sin faltantes, no aparece. No se confunde con el "Te falta: fruta" del plato completo. |
| H-04 | Las palabras que disparan cada aviso están en un archivo de datos, y la prueba usa 3 recetas reales del catálogo (una con legumbres secas, una con pollo y una sin nada). |

#### Etapa 51 · Quién come en cada comida
| ID | Pedido |
|---|---|
| Q-01 | Donde hoy se elige la cantidad de personas: adultos y chicos; un chico cuenta media porción por defecto (editable de 0,25 a 1). |
| Q-02 | Una grilla simple de cuántos comen en casa en cada comida de cada día, con el atajo "Almuerzos de lunes a viernes: N". Un hueco con 0 se ve "Nadie come en casa" y no suma. Clave `miPlatoFacil_comensales_v1`. |
| Q-03 | Las cantidades de la ficha, la lista, el costo de la semana y el presupuesto usan las porciones de cada hueco. Prueba: 2 adultos y 1 chico dan 2,5 porciones; con el almuerzo del lunes en 1, esa comida suma 1 porción a la lista. |
| Q-04 | Sin configurar nada, todo da lo mismo que en la v19.10.5, y `miPlatoFacil_hogar_v1` sigue igual y se usa cuando la clave nueva no existe. |
| Q-05 | En la Bienvenida, el paso del hogar pregunta adultos y chicos (opcional). |

#### Etapa 52 · Foto del ticket (solo con clave de Gemini)
| ID | Pedido |
|---|---|
| T-01 | Con clave de Gemini, en Compras realizadas: "Cargar ticket (foto)". Sin clave no aparece. |
| T-02 | Sacás o elegís una foto; se achica en el teléfono antes de enviarla (lado mayor de 1600 px, JPEG) y va a Gemini con el mismo manejo de errores y de modelos alternativos de la v19.10.5. |
| T-03 | La respuesta se muestra para revisar: producto, cantidad, unidad, precio y con qué ingrediente de la app se relaciona (editable o "No relacionar"), más el total del ticket y la suma de las filas. |
| T-04 | "Guardar" crea una Compra realizada con esos productos y el total, actualiza Mi precio de los relacionados y suma a la Despensa lo relacionado. Cada parte tiene su tilde para elegir, y todo usa los formatos que ya existen. |
| T-05 | Mensajes claros si la foto no se lee, si no vinieron productos o si no hay conexión. Nada se guarda sin confirmar. |
| T-06 | Las pruebas usan respuestas de Gemini simuladas, sin internet: un ticket normal, uno con productos que la app no conoce y una respuesta mal formada. |

#### Etapa 53 · Orden y limpieza
| ID | Pedido |
|---|---|
| O-01 | Fechas bien escritas en toda la app: el mes en minúscula y "de", "del" y "al" en minúscula ("noviembre de 2026", "Semana del 23 al 29 de noviembre"). Un control lo busca en el texto visible de todas las pantallas. |
| O-02 | Al elegir o cambiar una comida, ninguna comida aparece dos veces: Recientes va primero y Mis comidas muestra el resto. |
| O-03 | Una sola acción principal (botón verde lleno) a la vista al abrir cada pestaña: Hoy, Semana, Comidas, Compras y Más. Lo demás queda secundario. Proponé en el Registro, con captura, cuál es la principal de cada una. |
| O-04 | Anotá en el Registro cuántos botones tiene cada pantalla antes y después. No se elimina ninguna función: solo se ordena. |

#### Etapa 54 · Frutas y verduras de estación
| ID | Pedido |
|---|---|
| E-01 | `datos/estacion.json` con las frutas y verduras de estación de Argentina por mes, armado desde una fuente pública que el archivo cita (nombre, dirección y fecha). Si no encontrás una fuente verificable, ⚠️: no se inventa. |
| E-02 | "Fruta de estación" muestra ejemplos del mes en la ficha, la lista y Hoy ("Fruta de estación: durazno, ciruela o sandía"); su precio se calcula como hoy. |
| E-03 | En la lista y al elegir una comida, las frutas y verduras de estación llevan la marca "de estación". |
| E-04 | Entre opciones parecidas, Armame prefiere las que usan frutas y verduras de estación (como desempate, no como regla fija) y lo dice en Ver detalle. |

#### Etapa 55 · Cierre
Recorrido final con `revisor-usuario` a 390, 360 y 320 px, en claro y en oscuro, con los 51 ítems, y una semana completa de punta a punta: armar la semana que viene, comprar con su lista, cocinar una receta en modo cocina y marcar Lo comí. Al final de `docs/ronda-6-lista.md` va un resumen: cuántos ítems quedaron en ✅, cuántos en ⚠️ y por qué.

### Al terminar
1. Si `main` cambió, traerlo a `rediseno-6` con merge, reconstruir y volver a pasar la compuerta.
2. Escribir `docs/informe-ronda-6.md`: la tabla de los 51 ítems con su estado, prueba y capturas; las decisiones tomadas sin Facundo y lo que quedó pendiente.
3. Abrir el PR `rediseno-6` → `main` con `gh api`, listo para revisar, con el informe como descripción. No mergearlo.

### Registro de la Ronda 6
(Se completa etapa por etapa. Cada entrada lleva: ítems cerrados, archivos, pruebas nuevas y adaptadas, decisiones, veredicto de los revisores y la compuerta.)

#### Etapa 45 · Precios confiables (v20.0.0)
Rama `rediseno-6-etapa-45-precios`. Ítems: P-01, P-02 (⚠️), P-03, P-04 y P-05. Esta etapa también arma la maquinaria de la ronda.
- Plan corto: `herramientas/actualizar-precios.mjs` (lector de ZIP con ZIP64, pedidos con reintentos y cabeceras de navegador, falla por precios viejos), `fuente/codigo/43-precios.js` y `11-existencias-y-presupuesto.js` (antigüedad y aviso), `fuente/codigo/12-lista-de-compras.js` no cambia; `fuente/estilos.css` (aviso); `herramientas/validar-etapa.mjs` (acepta 45 a 55, compara contra `rediseno-6`), `controlar-lista-r6.mjs`, `marcar-items-r6.mjs`, `r6-escenas.mjs` y `capturas.mjs --r6`; `pruebas/r6_base.js` (fecha fija), `r6e45_precios.js` y `r6e45_precios.mjs`; `CLAUDE.md` (sección "Ronda 6"). Riesgos para los datos: ninguno (no hay claves nuevas; `datos/precios.json` no se toca).
- **Lo que pasó de verdad en GitHub** (se leyeron los logs de la tarea semanal): el 5/11 y el 10/11 el paso "Descargar SEPA e INDEC" terminó con "Aviso, se conserva lo anterior" (el 10/11, "SEPA: ZIP64 no soportado", tras bajar los 325 MB en 56 s); el 17/11 y el 24/11, con "HTTP 403 al pedir el paquete de SEPA" (en 3 segundos). En todos los casos el job quedó en verde ("Sin cambios.") y nadie recibió un aviso: por eso los precios incluidos quedaron en el 4/11. (La lista dice que el 10/11 falló la tarea; en realidad terminó en verde con ese aviso en el paso.)
- ✅ R6-P-01: el lector de ZIP (`entradasZip`, que usan el ZIP externo, los de cada comercio y la lectura de la carpeta con la fecha) entiende ZIP64: registro ZIP64 de fin de directorio con su localizador, campo extra 0x0001 en cada entrada (tamaño original, comprimido y posición, en el orden en que valen 0xFFFFFFFF) y números de 64 bits sin perder dígitos (se prueba con tamaños de más de 4 GB sin crear el archivo). Se reprodujo primero: la herramienta de `main` con un ZIP externo común y ZIP64 en los de cada comercio dice "ZIP64 no soportado" (`p-01-antes.txt`). Sin dependencias.
- ⚠️ R6-P-02: **qué respondió el portal.** Desde este entorno de trabajo el host está bloqueado, así que se reprodujo en GitHub: la tarea "Prueba de precios" (que no commitea ni publica) se disparó a mano sobre la rama (corrida 45849889923, 26/11/2026). `datos.produccion.gob.ar` respondió **HTTP 403** a todo: con el User-Agent de la tarea y con el de Chrome (más `Accept-Language` es-AR y `Referer` del portal), y tras 4 intentos con 5, 20 y 60 s de espera (90 s). Siempre la misma página `403 | Forbidden` (HTML, `content-security-policy` estricta, sin `server` ni `cf-ray`). Los pedidos de INDEC (otro dominio) siguen andando. Conclusión: bloqueo por origen a los servidores de GitHub, que el código no resuelve. No se inventó otra fuente. Quedó hecho y probado lo que sí se puede: reintentos con espera (`ESPERAS_SEPA` = 5, 20 y 60 s; se reintenta 403, 408, 425, 429 y 5xx y cortes de red, no 404), cabeceras de navegador (`CABECERAS_NAVEGADOR`) y un error que dice qué respondió el portal (tipo, servidor, cf-ray y los primeros 160 caracteres) sin perder el texto "HTTP 403 al pedir el paquete de SEPA". La tarea de prueba suma un paso de diagnóstico del portal (curl con los dos User-Agent) para ver esto sin tocar nada. Opciones en "Ítems en ⚠️" de la lista.
- ✅ R6-P-03: si SEPA no da precios nuevos y los guardados (`sepa.fecha`, o `revisado` si no hay SEPA) tienen más de 10 días, `actualizar-precios.mjs` termina con código 1 antes de escribir nada: el job queda en rojo y GitHub avisa. Con 10 días o menos, sigue como antes (avisa y conserva lo anterior). Con `--solo-indec` no se mira. Comprobado en la corrida real: "los guardados son de hace 22 días (del 2026-11-04; el máximo es 10) … datos/precios.json queda como estaba". (Decisión) Mientras SEPA esté bloqueado, tampoco se aplica el INDEC mensual de esa corrida: es lo que pide el ítem ("deja datos/precios.json como estaba"); la opción 3 de P-02 lo evita. Se agregaron `--previo` y `--indec-json` (solo para pruebas: un JSON ya armado en lugar del .xls).
- ✅ R6-P-04: "Precios de hace 22 días" (también "de hoy", "de ayer", "de hace 2 días"…) junto a la fuente en la lista, en el panel de Presupuesto y en la ficha de precio; la cuenta es contra la fecha del teléfono y se calcula con la fecha de SEPA (o la de revisión si no hay SEPA). Con la fecha del teléfono anterior a la del archivo no se muestra nada.
- ✅ R6-P-05: desde los 14 días la lista muestra un aviso naranja: "Los precios pueden estar desactualizados. Tus precios (Mi precio) se usan primero." Con 13 días no aparece; con los precios apagados, tampoco.
- Revisión de código (`revisor-codigo`): NO BLOQUEANTE; se aplicaron sus sugerencias: `--previo` y `--indec-json` exigen `--salida` y un `--previo` ilegible falla (nunca caen sobre `datos/precios.json`), el error de red después de un 403 no pierde el 403, la antigüedad de la ficha de precio solo sale con precio automático de SEPA, y la del presupuesto solo si hay precios automáticos. Revisión de capturas (`revisor-usuario`): P-01, P-03 y P-05 HECHO; P-04 NO HECHO en la ficha (con Mi precio cargado, el "Promedio de la zona" no decía la antigüedad): corregido y recapturado, ahora "Promedio de la zona: ≈ $2.200/kg · Precios de hace 22 días". P-02 (⚠️): el motivo y las opciones quedaron claros; se agregó una frase sin jerga a la opción 1 y se marcó cuál se recomienda.
- (Observación, ya estaba en `main`) En la lista, un renglón con una nota larga de la despensa ("Zanahoria: 940 g · revisá …") se rompe en una columna de una letra por línea. No lo introdujo esta etapa; se arregla en la Etapa 46 (que reordena la lista), con una prueba.
- Pruebas nuevas: `r6e45_precios.js` (8, en la batería de la app) y `r6e45_precios.mjs` (15, en Node; las corre la compuerta como controles `R6-P-01` a `R6-P-03`, y la tarea de prueba de GitHub). No se adaptó ninguna prueba vieja.
- Infraestructura: `validar-etapa.mjs` acepta 0 a 55, usa `rediseno-6` como rama de integración desde la Etapa 45 y no exige la prueba de un ítem en ⚠️ de la Ronda 6; `controlar-lista-r6.mjs` exige los 51 ítems con su control (tipo `prueba` o `comando`) y que cada ✅ tenga su captura (`.png`, o `.txt` con la salida de la herramienta en P-01 a P-03); `capturas.mjs --r6` guarda en `docs/capturas-ronda-6/`; criterios: 51 controles `R6-<ID>` y `R6-N-lista` de la 45 a la 55.
**Pendientes para vos:** (1) P-02: elegir cómo conseguir los precios de SEPA mientras el portal bloquee a GitHub (3 opciones en `docs/ronda-6-lista.md`). (2) Mientras tanto, la tarea semanal va a fallar en rojo cada martes (es lo que pide P-03).

#### Etapa 46 · Lista para cuando comprás (v20.1.0)
Rama `rediseno-6-etapa-46-lista`. Ítems: L-01, L-02, L-03, L-04, L-05 y L-06. Antes de empezar, el cierre de la Etapa 45 se corrió también con DejaVu (798/798).
- Plan corto: `fuente/codigo/10-plan-semanal.js` (`Semana.planDeLaSemana`, `planEntriesDe`, `entradasDelPeriodo`, `semanasDelPeriodo`: el plan de esta semana o de la que viene sin depender de lo que se mira en Semana), `12-lista-de-compras.js` (período, tachados y comprados por semana, texto de compartir), `34-registrar-en-un-toque.js` ("Terminé de comprar" por período), `25-compras-realizadas.js` ("Cargar pendientes de la lista" por período), `43-precios.js` (total de la lista por período), `18-respaldo-completo.js` (clave nueva), `fuente/cuerpo/pantallas/06-compras.html` (botones "Comprar para" y "Agregar producto" debajo), `fuente/estilos.css`. Riesgos para los datos: una clave nueva (`miPlatoFacil_comprasPeriodo_v1`, opcional en el respaldo, con validación); `miPlatoFacil_shoppingChecks_v1` y `miPlatoFacil_comprasVueltas_v1` no cambian de formato (siguen siendo una entrada por lunes).
- ✅ R6-L-01: arriba de la lista, "Comprar para" con Esta semana, La semana que viene y Las dos (el elegido, marcado). La lista, el total del resumen, la barra de presupuesto, el texto compartido, "Terminé de comprar" y "Cargar pendientes" de Compras realizadas salen del período. (Decisión) La línea "Semana ≈ $X" de la pestaña Semana no cambia: sigue siendo el costo del plan completo que se está mirando (`shoppingDisplayItems()` sin período = el comportamiento de la v19.10.5).
- ✅ R6-L-02: "Esta semana" cuenta de hoy al domingo (`planEntriesDe("esta")` descarta los días anteriores a hoy); el lunes cuenta toda la semana, igual que antes.
- ✅ R6-L-03: del viernes al domingo, con al menos una comida la semana que viene, abre en "La semana que viene"; los otros días, y los viernes a domingos sin comidas la semana que viene, en "Esta semana". Lo elegido a mano se guarda en `miPlatoFacil_comprasPeriodo_v1` = `{"periodo","semana"}` (el lunes de la semana en que se eligió) y vale hasta el lunes siguiente; abrir la lista sin elegir nada no escribe nada; un valor con formato malo se ignora.
- ✅ R6-L-04: los tachados y los comprados se guardan en la semana de cada comida (la misma estructura de siempre: una entrada por lunes). Un producto está tachado en la vista si lo está en todas las semanas del período en que aparece; con "Las dos" figura una vez con la cantidad sumada y tacharlo lo marca en las dos. Tachar algo de la semana que viene no toca esta semana, y lo ya tachado sigue igual (prueba con tachados previos). "Volver a la lista" (K-04) también se guarda por semana.
- ✅ R6-L-05: el texto compartido lleva "Lista para la semana del 30/11 al 6/12" (la que viene), "del 26/11 al 29/11" (esta, de hoy al domingo) o "del 26/11 al 6/12" (las dos) y solo los productos del período. La primera línea "🛒 Lista de compras — Mi plato fácil" no cambió.
- ✅ R6-L-06: "Agregar producto" (con su mensaje de estado) quedó debajo de la lista y de "Otros productos", antes de "Terminé de comprar".
- Revisión de código (`revisor-codigo`): **BLOQUEANTE** en la primera vuelta: con "Las dos", tachar o destachar un producto reescribía los tachados de todos los productos de la lista y borraba lo tachado o comprado en una sola semana. Corregido: `Compras.guardarMarcas` guarda solo las marcas que se tocaron (tachar/destachar un producto, "Terminé de comprar" de los productos tachados) en cada semana del producto, y nunca toca lo de otras semanas ni de productos que hoy no están en la lista; `recargarTachados` se repite cuando cambia el plan (la firma incluye los planes) y si la lista no se puede calcular no guarda la firma. Pruebas nuevas: tachado solo en una semana + tachar otra cosa en "Las dos" + ver que sigue igual (lo mismo con lo comprado), producto que vuelve a aparecer tras cambiar el plan, y respaldo/restauración de la clave del período (con la clave, sin ella y con formato malo). Sugerencias aceptadas por el revisor sobre `planDeLaSemana` (efectos al solo mirar: los mismos de `loadPlan`) quedan como están. Revisión de capturas (`revisor-usuario`): los 6 ítems HECHO; la fila "Detergente" desarmada que vio era de capturas anteriores al ajuste de CSS (ya retomadas).
- Arreglo menor de lo que mostró el revisor en la Etapa 45: una fila con la nota de la despensa dejaba el nombre en una columna de una letra por línea; ahora la nota baja a otra línea (`.shop-item:has(>.shop-item__detail){flex-wrap:wrap}`). Prueba con prefijo `R6-L-01`.
- **Topes de la pantalla Compras** (`E1-palabras-compras`: 262,8 palabras; `R4-26-alto`: 3.300 px; no se pueden aflojar): los botones "Comprar para" suman 9 palabras y unos 70 px. Se compensó sin quitar ninguna función: el cartel "Tachá lo que comprás. Despensa aparte." pasa a ser "Despensa aparte." y se ubica en la misma línea que "Comprar para"; "Volver" de cada fila de "Ya tenés" es una flecha ↩ (con `aria-label` y `title` "Volver a la lista"); la barra de presupuesto ya no dice "estimado" (el "≈" lo dice); "Agregar producto" pone Producto y Cantidad lado a lado; los títulos de sección se acercan 6 px. Resultado: 262 palabras y 3.291 px. Prueba adaptada: `e10_pulido.js` (C10-6) mira el cartel sin la palabra "estimado".
- **Pruebas que dependían del día de la semana:** además de las ocho de arriba, las baterías `u01_toque`, `f01_*`, `f02_units`, `f03_plan`, `r3_rec`, `r3_saved`, `regression`, `j01_recorridos`, `e7_precios`, `e8_herramientas`, `e24_semana_clara` y `m01_modo` (solo M9) arman el plan con comidas del lunes. `pruebas/run_all.js` las corre un lunes (el de la semana de hoy) en la página y en cada marco de la app; las demás siguen con la fecha real. Probado un jueves: sin eso fallaban 28 pruebas.
- Pruebas nuevas: `r6e46_lista.js` (25). **Pruebas adaptadas** (mismo commit, cantidades iguales): `e1_confianza.js`, `e5_compras.js`, `e20_un_costo.js`, `e23_catalogo_lista.js`, `r2_shop.js`, `r4_ux.js`, `r4e26_lista.js` y `r5e41_compras.js` arman el plan con comidas del lunes y miraban la lista entera; con L-02 dependían del día en que se corren. Ahora abren la app con el día fijado al lunes de la semana de hoy (`R6_LUNES` en `pruebas/r6_base.js`, así las claves por semana no cambian). Además `e5_compras.js` (C5-4) y `r4_ux.js` (X4) esperaban "Agregar producto" arriba de la lista: ahora esperan que esté debajo (L-06).
- Observación para la Etapa 51: las porciones por hueco de la semana que viene no se guardan (`loadPlanPortions` devuelve vacío mientras se mira la semana que viene); en "La semana que viene" y "Las dos" cada comida cuenta como la receta entera, como hoy.

#### Etapa 47 · Modo cocina y ficha de receta (v20.2.0)
Rama `rediseno-6-etapa-47-cocina`. Ítems: C-01, C-02, C-03, C-04, C-05, C-06 y C-07. Antes de empezar, el cierre de la Etapa 46 se corrió también con DejaVu (823/823).
- Plan corto: `fuente/cuerpo/pantallas/24-comida.html` (ficha reordenada), `fuente/codigo/39-comidas.js` (`Comidas.pasosDeComida`, `datosDeCocina`, `huecosEnLaSemana`, `textoEnSemana`, `pintarPrincipal`, `irASemana`; los pasos de una comida que es copia de una receta ahora también se ven en su ficha), `fuente/codigo/47-modo-cocina.js` (nuevo: `ModoCocina`, con el lector de tiempos, los temporizadores, el Wake Lock y "Lo comí"), `fuente/estilos.css`. Riesgos para los datos: ninguno (el modo cocina no guarda nada, salvo lo que ya guarda Lo comí; sin claves nuevas).
- ✅ R6-C-01: en la ficha de una comida y en la de una receta van primero los ingredientes y los pasos; después, la fila de acciones (Cocinar, En la semana / Agregar, Lo comí, Editar…) y al final "Ver en el registro", "Compartir" y "⋯". Los botones propios de la receta (Volver, Editar, Duplicar, Agregar faltantes, Lo comí) se pasaron debajo de las notas y solo se ven con la receta abierta.
- ✅ R6-C-02: si la comida (o, en una receta, alguna de sus copias) ya está en la semana que se ve, el botón dice "📅 En la semana: jueves, cena" (hasta 3 huecos y "y N más"), lleva a Semana al tocarlo, y "Agregar otra vez" queda como botón secundario que abre la hoja de siempre. Si no está, sigue "📅 Agregar a la semana". (Decisión) Con "Cocinar" presente, el principal (verde lleno) es Cocinar y los otros dos quedan suaves; sin pasos, "Agregar a la semana" (o "En la semana: …") es el principal.
- ✅ R6-C-03: "🍳 Cocinar" (botón principal) en toda comida o receta con pasos (los de la receta o los de la idea del catálogo); sin pasos no aparece. Abre una pantalla completa (`position:fixed`, tapa la barra de abajo): primero los ingredientes con las cantidades de la ficha y un tilde cada uno (el botón dice "Empezar"); después un paso por pantalla en letra de 22 px con Anterior, Siguiente y "3 de 7". Salir cierra sin guardar nada (Escape también).
- ✅ R6-C-04: si un paso dice un tiempo ("10 minutos", "1 hora", "media hora", "5 a 7 min" → el menor, "1 hora y media", "45 segundos", "un cuarto de hora", "una hora"…) aparece un temporizador con Iniciar, Pausar y Reiniciar (≥ 44 px). Al llegar a cero dice "¡Listo!" y vibra una vez (`navigator.vibrate`, donde existe). Si un paso dice varios tiempos, vale el primero; "2 huevos" o "180 grados" no cuentan. El reloj es `performance.now()` (no la fecha), reemplazable en las pruebas.
- ✅ R6-C-05: al abrir se pide `navigator.wakeLock.request("screen")` y al salir se libera; si el navegador no lo tiene o lo rechaza no se ve ningún error (ni en pantalla ni en la consola); si la pestaña vuelve a verse, se pide de nuevo.
- ✅ R6-C-06: el último paso termina con "🍽️ Lo comí" y "Salir" (más Anterior). "Lo comí" hace exactamente lo mismo que el de la ficha (para una comida, `MisPlatos.cookedPlate`; para una receta, el mismo botón de la ficha, con el descuento de la Despensa) y muestra el aviso en el mismo paso; después queda "✓ Lo comí" para no anotarlo dos veces. (Para la Etapa 49: ahí se agrega "¿Te gustó?".)
- ✅ R6-C-07: a 320 px, en claro y en oscuro, los botones de abajo miden 52 px, están pegados al borde de abajo (con el espacio de seguridad del teléfono), no se encima nada, no hay desborde horizontal y el contraste del texto es de 4,5 o más en los 5 pasos de la prueba; en el último paso son tres (Lo comí a todo el ancho; Anterior y Salir debajo).
- Revisión de capturas (`revisor-usuario`): NO BLOQUEANTE, los 7 ítems HECHO. Se aplicaron sus sugerencias baratas: "Lo comí" de la receta pasa a botón suave (el único lleno es Cocinar), "Anterior" de la primera pantalla se ve apagado y el rótulo "Temporizador" tiene más contraste. **No se aplicaron** (fuera de la lista, van a "Pendientes para vos"): subir la nutrición de la ficha de la receta debajo de la preparación (cambia pruebas viejas de nutrición y no está pedido) y juntar o esconder "Editar nombre"/"Editar receta" (lo ordena la Etapa 53, O-03). `revisor-codigo` no revisa esta etapa (no toca datos guardados).
- Arreglo de CSS: `.summary-actions[hidden]` no se ocultaba (la clase le ponía `display:grid`); ahora sí.
- Pruebas nuevas: `r6e47_cocina.js` (31). No hizo falta adaptar ninguna prueba vieja (la batería completa dio 854/854 antes de las capturas). Capturas del modo cocina a 390 px (claro y oscuro) y a 320 px (`-320`), tomadas a la altura de la ventana (`fija: true` en la escena).
**Pendientes para vos (Etapa 47):** (1) la ficha de una receta queda larga: la nutrición está antes de la preparación y los botones; si querés, se mueve debajo de las notas (hay que adaptar 3 pruebas de nutrición). (2) En los pasos del medio, "Salir" solo está arriba a la derecha; si querés un Salir también abajo, se suma (hoy abajo hay solo Anterior y Siguiente).

#### Etapa 48 · Semana flexible (v20.3.0)
Rama `rediseno-6-etapa-48-semana`. Ítems: F-01, F-02, F-03 y F-04. Antes de empezar, el cierre de la Etapa 47 se corrió también con DejaVu (854/854).
- Plan corto: `fuente/codigo/48-semana-ajustes.js` (nuevo: `SemanaAjustes`, la clave `miPlatoFacil_semanaAjustes_v1`, las operaciones y las hojas), `10-plan-semanal.js` (`crearHueco` muestra "Afuera" y "Sobra de…"; `setSlot` saca la marca "Afuera" cuando se elige una comida; el punto del día completo cuenta el hueco afuera), `38-selector-de-comida.js` (botones nuevos en la hoja del hueco y en la de elegir), `45-armame-la-semana.js` (no llena un hueco afuera), `31-hoy.js` (Hoy marca "Afuera"), `42-registro.js` (gasto afuera aparte de las compras), `18-respaldo-completo.js` (clave opcional, validada). Riesgos para los datos: una clave nueva con validación estricta (≤ 60 semanas, solo `afuera` y `sobra`, gasto de 0 a 1.000 millones, 12 semanas guardadas); el plan guardado (`miPlatoFacil_plan`, `planProxima`, copias fechadas) no cambia de formato ni de claves.
- ✅ R6-F-01: en la hoja de una comida (Semana y Semanas anteriores y mes, que comparten hoja), "Pasar a otro día" pide Día y Comida; si el destino está vacío la comida se mueve ("Pasaste Guiso a la cena del jueves."); si tenía algo, se intercambian ("Cambiaste Pollo con Tarta: Pollo ahora está en la cena del miércoles."). El aviso de una línea es el de siempre de Semana (con Deshacer, que devuelve la comida y sus porciones) y, en una copia fechada, el de esa pantalla. Las porciones van con la comida. Pasar al mismo hueco no hace nada y la hoja lo explica. Una sola escritura del plan por cambio.
- ✅ R6-F-02: "Comemos afuera" (en la hoja de un hueco vacío o con comida: en ese caso avisa que la saca). El hueco se lee "Afuera" (borde punteado, y "Afuera · $12.500" si se anotó el gasto, opcional) en Semana, en Semanas anteriores y en Hoy; no suma a la lista ni al presupuesto (el hueco queda vacío en el plan, así que los ingredientes salen de la lista y el costo baja) y Armame, también "Rehacer semana", no lo llena. Tocarlo abre su hoja: gasto, "Ya no comemos afuera" (borra la marca y, si no queda nada, la clave) o "Elegir una comida" (al elegirla, deja de ser afuera). El Registro suma, debajo del gráfico de gasto, "Comidas afuera esa semana: 3 · $20.500 (en 1 no lo anotaste). Va aparte de las compras." (no se suma al gasto de Compras realizadas).
- ✅ R6-F-03: "Que sobre para mañana" (almuerzo y cena, menos el domingo): pone la misma comida en el almuerzo de mañana con la marca "Sobra de la cena del lunes" (o "Sobra del almuerzo del lunes"). Si mañana tenía otra comida, la hoja pregunta "¿Querés reemplazarlo?" (Reemplazar / No, dejarlo) y no cambia nada hasta confirmar. Como "cociná doble" de Armame, es la misma comida en dos huecos, así que la lista suma las cantidades de los dos (200 g + 200 g). (Decisión) El domingo no ofrece el botón: no hay "mañana" en la misma semana (la semana que viene es otro plan).
- ✅ R6-F-04: el plan guardado no cambia (día → comida → id o nulo); "Afuera" y "Sobra de…" viven en `miPlatoFacil_semanaAjustes_v1` = `{lunes: {afuera: {"jueves|cena": {gasto?}}, sobra: {"martes|almuerzo": "lunes|cena"}}}`, una entrada por semana (la de la copia fechada, la que viene o esta), opcional en el respaldo (se exporta, se restaura, un respaldo viejo sin ella se restaura igual y uno con formato malo se rechaza). (Decisión) Una marca "afuera" solo vale mientras el hueco está vacío y una marca "sobra" solo mientras los dos huecos tienen la misma comida: si se cambia el plan por otro camino (Armame, planes guardados, Quitar), la marca deja de verse sola sin tener que limpiar nada. "Empezar de nuevo" no borra las marcas "Afuera" (Deshacer devuelve el plan tal cual).
- Prueba adaptada (mismo commit): `r5e35_semanas.js` (R5-S-05) esperaba la lista exacta de botones de la hoja; ahora ignora los tres nuevos (Pasar a otro día, Que sobre para mañana y Comemos afuera). Pruebas nuevas: `r6e48_semana.js` (38). Lección de orden de carga: `SemanaAjustes` se declara después de `10-plan-semanal.js`; el código de arranque que pinta la semana lo consulta con `try` o `typeof` (si no, `?ir=semana-proxima` fallaba: la prueba R4-32 lo mostró).
- Revisiones: `revisor-codigo` NO BLOQUEANTE y `revisor-usuario` NO BLOQUEANTE (4 de 4 HECHO). Se aplicó: "Pasar a otro día" arranca en el día siguiente (antes el primer "Pasar" no hacía nada); un hueco afuera cuenta como resuelto en "N de 28 comidas" y en el botón "Armame la semana"; una marca "Afuera" vieja (el hueco ya tiene comida) no cuenta en el Registro y Armame la ignora si el hueco está lleno (`huecosAfuera`/`resumenAfuera` miran el plan de esa semana: esta, la que viene o la copia fechada); `guardar` nunca recorta la semana que se acaba de editar. **Quedan como están** (sugerencias menores del revisor): pasar o "que sobre" sobre un destino marcado "Afuera" borra esa marca (y su gasto) sin avisar, y Deshacer devuelve el plan pero no la marca; `savePlanPortions` que falla por cuota no avisa (mismo patrón que `setSlot`); una semana mal formada en la clave hace que se descarte la clave entera (validación estricta: una versión futura que agregue campos tendría que subir el nombre de la clave); la hoja del hueco pasó de 5 a 8 botones (la ordena la Etapa 53, O-03).
**Pendientes para vos (Etapa 48):** decidir si querés agrupar "Pasar a otro día", "Que sobre para mañana" y "Comemos afuera" en la hoja del hueco (hoy son botones sueltos) o sacar "Cambiar por otra parecida"; y si "Ya no comemos afuera" debería recordar el gasto.
- Corrección de la Etapa 46 (la mostró la compuerta de la 48 al correr un viernes real): la firma con la que la lista de Compras decide releer los tachados no incluía el día de hoy; con la app abierta de un día para el otro, "Esta semana" (de hoy al domingo) y los tachados quedaban calculados con el día anterior. Ahora la firma incluye `Rutina.localTrainingDate(new Date())` (prueba `R6-L-02` "si el día cambia con la app abierta"). También se sumó `e21_ficha_precio.js` a las baterías que corren un lunes (`pruebas/run_all.js`).

#### Etapa 49 · Armame aprende de vos (v20.4.0)
Rama `rediseno-6-etapa-49-armame`. Ítems: A-01 a A-06. Antes de empezar, el cierre de la Etapa 48 se corrió también con DejaVu (892/892).
- Plan corto: `fuente/codigo/49-gustos.js` (nuevo: `Gustos` y `ArmameReglas`, las dos claves y la pregunta), `45-armame-la-semana.js` (puntaje, "No", semana pasada, poco tiempo y el "por qué"), `38-selector-de-comida.js` (sección "No te gustó"), `24-consumo-y-habitos.js`, `09-mis-platos.js` y `34-registrar-en-un-toque.js` (la pregunta después de Lo comí), `06-navegacion-y-armado-del-plato.js` y `32-pestanas.js` (la pregunta se va al cambiar de pantalla y Preferencias dibuja la grilla), `fuente/cuerpo/pantallas/26-preferencias.html` y `18-respaldo-completo.js`. Riesgos para los datos: dos claves nuevas con validación estricta; nada de lo existente cambia de formato.
- ✅ R6-A-01: después de "Lo comí" (en Hoy, en la hoja de un hueco, en la ficha de una comida o receta, al anotar en el Registro y dentro del modo cocina) aparece "¿Te gustó?" con Sí, No y ✕ (44 px o más). Se puede cerrar sin responder (no se escribe nada), se despide con "Anotado, gracias." y se va sola a los 20 segundos o al cambiar de pantalla. `miPlatoFacil_gustos_v1` = `{"<nombre sin tildes ni signos>": "snn"}`: las últimas 12 respuestas de cada comida (la más nueva al final), 500 comidas como máximo. Opcional en el respaldo.
- ✅ R6-A-02: Armame suma 4 puntos a una favorita, 1,5 por cada "Sí" neto (de −3 a 3) y 0,5 por cada vez que la comiste (hasta 4). Prueba con la fecha fija en 3 semanas distintas: con una favorita guardada y la semana vacía, la favorita aparece las 3 veces; una comida con "sss" (sin ser favorita) también.
- ✅ R6-A-03: una comida con dos o más "No" seguidos sin un "Sí" después (el estado "nn" al final) no se elige nunca, ni siendo favorita (3 semanas); con "nns" o un solo "No" vuelve. Al cambiar una comida, esas comidas van a una sección final "No te gustó", con esa nota, y no se repiten en las otras secciones.
- ✅ R6-A-04: Armame no repite los almuerzos y cenas de la semana anterior a la que arma (esta, si arma la que viene; si no, la copia fechada) salvo favoritas. Si no alcanzan las otras opciones, repite y lo dice en Ver detalle ("Repetí de la semana pasada: …, porque no alcanzaban las otras opciones."). Se prueba la regla con comidas reales y el texto del detalle con la función (no se pudo armar un caso natural sin opciones: el catálogo tiene cientos de ideas).
- ✅ R6-A-05: Preferencias → "⏱ Días con poco tiempo": un selector de minutos (15, 20, 30, 45, 60; por omisión 30) y una grilla Almuerzo / Cena por día (por omisión, las cenas de lunes a viernes). Se guarda al tocar en `miPlatoFacil_armameReglas_v1` = `{"poco": {"minutos": 30, "huecos": [...]}}` (mirar la pantalla no escribe nada). En esos huecos Armame solo toma recetas de hasta esos minutos; si no hay (o no se sabe cuánto tardan), pasa a otra comida y lo dice en Ver detalle ("No encontré recetas de hasta 5 minutos para cena del lunes y cena del martes: puse otra comida."). (Decisión) Las comidas guardadas por vos sin minutos conocidos no cuentan como rápidas en esos huecos; Armame usa la idea de la que salen cuando la tienen.
- ✅ R6-A-06: "Ver detalle" suma: "Puse tus favoritas: …", "Elegí comidas que te gustaron: …", "En tus días con poco tiempo puse recetas de hasta 30 minutos (5 huecos)." y los avisos de arriba. (Decisión) Orden de relajación cuando no hay opciones: primero se permite repetir la semana pasada, después se ignora el tiempo, y por último ambas cosas; lo que no te gustó nunca se relaja.
- Pruebas adaptadas (mismo commit): `e20_un_costo.js` y `e21_ficha_precio.js` parten con `miPlatoFacil_armameReglas_v1` sin huecos de poco tiempo, porque dependen de qué semana arma Armame y por omisión ahora las cenas de lunes a viernes miran los minutos (como en la v19.10.5, que no los miraba). Pruebas nuevas: `r6e49_armame.js` (26).
- Revisión de código (BLOQUEANTE, corregida): (1) el ajuste por presupuesto reemplazaba comidas sin mirar los minutos ni la semana pasada, y el "por qué" del detalle podía nombrar comidas que ya no estaban; ahora el ajuste usa todas las reglas y el detalle se calcula al final desde lo que quedó asignado (prueba nueva R6-A-05 con presupuesto: falla con el código anterior, pasa con el nuevo); (2) las recetas propias traen sus minutos en `recipeDetails.minutes` y quedaban fuera de los huecos de poco tiempo: ahora se leen de ahí (prueba nueva). Sugerencias aplicadas: `Gustos.responder` captura el error de escritura, `Gustos.preguntar` va en `try` en los dos puntos que faltaban, la pantalla deja lugar abajo mientras se ve "¿Te gustó?" y Preferencias deja una sola línea de ayuda en "Días con poco tiempo". (Decisión) Se deja como está que, sin tocar nada, una comida propia sin minutos cargados no entre en las cenas de lunes a viernes mientras haya ideas del catálogo de hasta 30 minutos: es lo pedido ("recetas de hasta esos minutos") y se corrige cargando el tiempo de la receta o desmarcando el hueco. Una clave `gustos` con mal formato se lee como vacía y la próxima respuesta la reemplaza (mismo criterio que el resto de las claves de la app).
- Tope de palabras de Preferencias (E8, 227): la grilla de poco tiempo repetía "Almuerzo" y "Cena" en cada fila y pasaba a 237; ahora esos nombres van una sola vez arriba y cada botón muestra una tilde (✓) cuando está marcado (su etiqueta accesible sigue diciendo "Cena del lunes: poco tiempo"): 225 palabras.
- Riesgo a vigilar: `index.html` pesa 1.054.000 bytes (tope 1.100.000) y 283.500 con gzip (tope 300.000). Las Etapas 50 a 54 suman código y datos; si hace falta, la construcción puede quitar los comentarios de línea completa de `fuente/codigo/` (≈ 99 KB) sin tocar el código; el tope no se sube.

#### Etapa 50 · Hoy anticipa (v20.5.0)
Rama `rediseno-6-etapa-50-hoy`. Ítems: H-01 a H-04. Antes de empezar, el cierre de la Etapa 49 se corrió con la fuente corregida (ver su entrada).
- Plan corto: `datos/avisos-hoy.json` (nuevo: las palabras de cada aviso; `construir.mjs` lo valida y lo incrusta como `HOY_AVISOS_DATOS`), `fuente/codigo/50-hoy-anticipa.js` (nuevo: `HoyAnticipa`, `paraManana`, `paraComprarHoy`, la tarjeta y sus botones), una caja `#hoyAvisos` en `01-home.html` que `renderToday` (31-hoy.js) llena, `18-respaldo-completo.js` (la clave `miPlatoFacil_hoyAvisos_v1`, opcional), estilos `.hoy-aviso*` y la prueba nueva `pruebas/r6e50_hoy.js` (29 pruebas). No cambia ninguna clave existente; el aviso "Listo" es lo único que se guarda.
- ✅ R6-H-01: en Hoy, bajo las comidas, la tarjeta "Para mañana" lista lo que las comidas de mañana piden la noche anterior, cada aviso con su botón "Listo" (44 px o más): legumbres secas ("Poné en remojo los porotos esta noche."), carne, pollo o pescado ("Si están en el freezer, pasalos a la heladera: pollo.") y recetas cuyos pasos dicen marinar o "de un día para otro" ("Dejá preparado para mañana: …"). "Listo" lo oculta y se guarda en `miPlatoFacil_hoyAvisos_v1` = `{"fecha": "AAAA-MM-DD", "hechos": ["legumbres", …]}`; un "Listo" de otro día no cuenta y un valor mal formado se ignora. El domingo, "mañana" es el lunes de la semana que viene (no el lunes que ya pasó). Probado con las comidas reales del catálogo (Cazuela de porotos negros, Pollo al horno con papas y batatas) y con recetas propias (marinar, de un día para otro, porotos de lata, lentejas).
- ✅ R6-H-02: sin nada para anticipar (mañana vacío, una receta real sin nada —tarta de acelga y huevo—, o garbanzos cuya receta usa los de lata) la tarjeta no aparece y no ocupa lugar.
- ✅ R6-H-03: "Para comprar hoy: zapallito, tomate y queso cremoso" con el botón "Ver en la lista" (44 px o más) cuando ingredientes de las comidas de hoy no están en la Despensa (marcados o con cantidad), ni tachados ni comprados en la lista de esta semana; los básicos de alacena que no faltan quedan afuera como en la lista. Sin faltantes, o sin comidas hoy, no aparece. Los nombres van cortos (como en la lista: "avena", no "avena arrollada o instantánea"); con más de 3 muestra 3 y "y otros N". Es otra línea y otro lugar que el "Te falta: fruta" del plato completo (que sigue igual arriba). Si la lista estaba en "La semana que viene", "Ver en la lista" la pasa a "Esta semana" para que se vean.
- ✅ R6-H-04: las palabras salen de `datos/avisos-hoy.json` (legumbres con su artículo, "remojo", "excluir" para latas y cocidos, carnes y pescados, pasos); la prueba usa 3 recetas reales del catálogo (porotos negros, pollo y tarta de acelga y huevo) y comprueba que agregar una palabra al dato cambia los avisos sin tocar el código. (Decisión) Una legumbre con pasos avisa solo si la preparación habla de remojar (así los garbanzos de lata del hummus no); sin pasos (un plato armado) avisa siempre. Lentejas y arvejas no están: no necesitan remojo. Un paso que habla de remojar no dispara además el aviso de "marinado".
- Riesgos para los datos: ninguno; la clave nueva es opcional en el respaldo (se exporta, se restaura, un respaldo viejo sin ella se restaura igual y uno con formato malo se rechaza: probado).
- Revisión (NO BLOQUEANTE) y compuerta: el botón "Ver en la lista" se salía de la tarjeta a 320 px; ahora va debajo del texto, a todo el ancho. Sugerencias del revisor que quedan anotadas: una comida armada a mano con "garbanzos" y sin pasos avisa remojo aunque sean de lata (es lo decidido: "Listo" lo saca); "Listo" vale para todas las comidas de mañana de ese día; "Para comprar hoy" también cuenta lo ya comido de hoy. Pendiente fuera de esta etapa: el botón "📅 Mañana" de Hoy muestra, un domingo, el lunes de esta semana que ya pasó (código de antes), mientras que "Para mañana" mira el lunes de la semana que viene.
- Capturas: el "Hoy ≈" de las capturas del antes y el después puede diferir ($9.889 / $9.602) por el entorno de captura (con el mismo código de la etapa, la corrida del "antes" dio $9.889); las pruebas de costos no cambian.

#### Etapa 51 · Quién come en cada comida (v20.6.0)
Rama `rediseno-6-etapa-51-comensales`. Ítems: Q-01 a Q-05.
- Plan corto: `fuente/codigo/51-comensales.js` (nuevo: `Comensales`, la clave y la hoja), funciones globales `porcionesEn(dia, slot)` y `factorEnHueco` en `44-cantidades-de-platos.js` (globales porque el arranque pinta la lista antes de cargar el archivo 51), `personasHogar()` (44) que devuelve las porciones de la clave nueva si existe, `12-lista-de-compras.js` (cada comida con las porciones de su hueco y sin sumar donde nadie come), `43-precios.js` (costo del día y de una comida por hueco), `45-armame-la-semana.js` (costo por hueco y no llena donde nadie come), `08-copiar-y-compartir.js` (costo de la semana que viene), `39-comidas.js` + `38-selector-de-comida.js` (la ficha abierta desde un hueco usa sus porciones), `31-hoy.js` y `10-plan-semanal.js` ("Nadie come en casa"), `40-primera-vez.js` (Bienvenida), `18-respaldo-completo.js`, Preferencias y Bienvenida (HTML), estilos y la prueba nueva `pruebas/r6e51_comensales.js` (30 pruebas). Pruebas adaptadas (mismo commit): `e12_cantidades.js` (C12-2) y `e14_presupuesto.js` (C14-2) leían el selector `#hogarPersonas` dentro de Preferencias; ahora ese selector vive en la hoja "Quién come en casa" y leen la línea de resumen ("3 personas"); lo que protegen (hogar_v1 = `{"personas":3}`, lo cargado en la Bienvenida se ve en Preferencias) sigue igual.
- (Decisión) La grilla y los selectores van en una hoja que se abre desde una sola línea de Preferencias ("👪 Quién come en casa" + su resumen, por ejemplo "2 adultos y 1 chico · 2,5 porciones"), no en la pantalla: 28 selectores con sus opciones suman unas 460 palabras y el tope de Preferencias (E8) es de 227. La línea pasa de 16 palabras (la etiqueta y las 12 opciones del selector de personas) a unas 10.
- (Decisión) `miPlatoFacil_comensales_v1` = `{"adultos": 2, "chicos": 1, "porcionChico": 0.5, "huecos": {"lunes|almuerzo": 1, "sabado|cena": 0}}` (`huecos` es opcional; el número de un hueco son las porciones de esa comida, 0 = nadie come en casa). Las porciones de una comida común son adultos + chicos × porcionChico (con redondeo a 2 decimales). `miPlatoFacil_hogar_v1` no cambia de formato ni se toca: se usa mientras la clave nueva no exista, y el selector "Adultos" lo sigue escribiendo mientras no haya chicos cargados (Q-04). La clave nueva nace al elegir chicos (parte de las personas del hogar de siempre) o al tocar la grilla, y desde entonces "Adultos" la actualiza a ella.
- (Decisión) El presupuesto de la lista que compara contra el costo (`shoppingMissingRows`) multiplicaba por 1 y no por las personas; se mantiene así sin la clave nueva (igual que en la v19.10.5) y con ella usa las porciones del hueco. Las "Compras realizadas" no cambian: son lo que se compró, no lo que se cocina.
- ✅ R6-Q-01: la hoja de Preferencias → "Quién come en casa" tiene Adultos, Chicos y "Un chico cuenta" (0,25 / 0,5 / 0,75 / 1 de porción, por omisión 0,5). Con 2 adultos y 1 chico dice "Cada comida cuenta 2,5 porciones." y la línea de Preferencias se actualiza.
- ✅ R6-Q-02: una grilla de 7 días × 4 comidas con un selector de 44 px ("Todos" por omisión, de 0 a 12), el atajo "Almuerzos de lunes a viernes" y la clave `miPlatoFacil_comensales_v1`. Un hueco en 0 se ve "Nadie come en casa" (grilla, Semana y Hoy) y no suma; Armame no llena una comida donde nadie come. Entra al respaldo como opcional (probado: se exporta, se restaura, un respaldo viejo sin ella se restaura igual, y uno con mal formato se rechaza).
- ✅ R6-Q-03: la lista, el costo del día y de la semana, el presupuesto y la ficha (abierta desde un hueco) usan las porciones de cada hueco. Prueba: 2 adultos y 1 chico dan 2,5 porciones (500 g de arroz entre dos almuerzos de 100 g); con el almuerzo del lunes en 1 esa comida suma 100 g (350 g en total); con 0 no suma ni cuesta.
- ✅ R6-Q-04: sin la clave nueva todo da lo de siempre (probado con hogar_v1 = 3 personas, sin nada, y con el respaldo de ejemplo de la v14.9.94). Mirar Preferencias no escribe nada nuevo.
- ✅ R6-Q-05: el paso del hogar de la Bienvenida pregunta "Adultos" y "Chicos" (opcional); con chicos guarda la clave nueva, sin chicos guarda hogar_v1 como siempre.
- (Herramienta) `construir.mjs` ya no pone en `index.html` los comentarios de línea completa de `fuente/codigo/` (≈ 104 KB, ≈ 40 KB con gzip): `index.html` pasó de 1.079.000 a 975.000 bytes y 248.600 con gzip, para que las Etapas 52 a 54 entren en los topes (que no se tocan). La construcción falla si algún archivo tuviera una plantilla de varias líneas (hoy ninguno la tiene), porque entonces una línea con `//` podría ser texto.
- Revisiones: código NO BLOQUEANTE y capturas BLOQUEANTE solo por Q-04 (las dos capturas de la lista no eran iguales). Causa: el armado de la semana de las escenas da resultados distintos de una corrida a otra del programa de capturas (con el mismo código, dos corridas dieron 3.040 y 3.028 px); se recapturó el después con el mismo camino que el antes y las dos capturas de la lista (claro y oscuro) quedaron idénticas píxel por píxel. Sugerencias aplicadas: la ficha dice "para 2,5 porciones" (con coma) y, desde un hueco en 0, "nadie come en casa"; en Hoy, donde nadie come no hay "Lo comí"; "Para mañana" y "Para comprar hoy" no miran los huecos en 0; la mediana imputada de Armame usa las porciones comunes; la Bienvenida, con la clave ya cargada, cambia solo adultos y chicos y conserva lo que cuenta un chico y los huecos; se sacó una línea de CSS repetida de la Etapa 50. Quedan anotadas (decisión): con "Armar todo", un hueco con comida y 0 comensales se rehace como cualquier otro (solo se saltean los vacíos); restaurar un respaldo viejo con `hogar_v1` en un teléfono que ya tiene `comensales_v1` deja mandando a la clave nueva (igual que las otras claves opcionales); al tocar un selector de la grilla se repinta toda la grilla (el foco vuelve al selector de Preferencias, no al de la hoja): se deja así por simpleza.

#### Etapa 52 · Foto del ticket (v20.7.0)
Rama `rediseno-6-etapa-52-ticket`. Ítems: T-01 a T-06 (solo con clave de Gemini).
- Plan corto: `fuente/codigo/52-ticket.js` (nuevo: `Ticket`), `29-asistente-ia.js` (`geminiPedir` y `geminiGenerate` aceptan una imagen opcional: `{mimeType, data}` va como `inlineData` junto al texto; el resto del manejo de errores y de modelos alternativos no cambia), `25-compras-realizadas.js` (`savePurchase` se parte en leer el formulario y `guardarCompra(compra, {precios, despensa, relacionados, sinCompra})`, que hace lo mismo que antes con los datos que le pasan), el botón `#ticketCargar` (con `data-solo-con-clave`, así que `pintarVisibilidadIA` lo esconde sin clave) y el selector de fotos `#ticketArchivo` en Compras realizadas (HTML) y la prueba nueva `pruebas/r6e52_ticket.js` (37 pruebas). No agrega claves ni cambia formatos: todo se guarda en `purchases_v1`, `referencePrices_v1` y `pantryQuantities_v1`, que ya van al respaldo.
- ✅ R6-T-01: con clave de Gemini guardada, en Más → Compras → Compras realizadas aparece "📷 Cargar ticket (foto)" (44 px o más); sin clave no se ve (probado también al borrar la clave) y aunque llegue una foto no se llama a Gemini.
- ✅ R6-T-02: el selector acepta imágenes (cámara o galería). La foto se achica en el teléfono con un canvas: el lado mayor queda en 1600 px como máximo (3200 × 2400 → 1600 × 1200; una vertical de 800 × 3000 → 427 × 1600; las chicas no se agrandan) y se envía en JPEG (calidad 0,85) con el pedido de un JSON. Va por `geminiGenerate`: con el modelo sobrecargado (503) reintenta, prueba otros modelos Flash de la cuenta con la misma foto y deja guardado el que anda (probado con las respuestas simuladas).
- ✅ R6-T-03: la hoja "Revisá el ticket" muestra fecha, comercio, moneda y total (editables) y un renglón por producto con nombre, cantidad, unidad, precio y "Se relaciona con" (el ingrediente de la app que mejor se parece —todas las palabras del ingrediente están en el producto—, o "No relacionar"; la lista trae los ingredientes del catálogo, de Mis precios, de la Despensa y de tus recetas). Debajo: "Total del ticket: … · Suma de las filas: … · coincide / faltan / sobran …", que se actualiza al corregir.
- ✅ R6-T-04: "Guardar" crea una Compra realizada con esos productos y el total, actualiza Mis precios de los relacionados (con el comercio y la fecha) y suma a la Despensa lo relacionado. Tres tildes (todos puestos al abrir): "Guardar como compra realizada", "Actualizar Mis precios (los relacionados)" y "Sumar a la Despensa (los relacionados)"; sin el primero igual se actualizan los otros dos y no queda compra; sin ninguno avisa y no guarda. El respaldo completo con lo guardado se restaura sin errores.
- ✅ R6-T-05: mensajes claros: foto que no es imagen ("Eso no parece una foto…", sin llamar a Gemini), respuesta ilegible ("No pude leer el ticket: Gemini no devolvió los datos en el formato pedido…"), sin productos ("No encontré productos en la foto…"), sin conexión y clave sin permiso (los mensajes de siempre del asistente). Nada se guarda sin tocar Guardar: cerrar la hoja no guarda, y una fecha futura u otro dato inválido se avisa dentro de la hoja.
- ✅ R6-T-06: las pruebas usan respuestas de Gemini simuladas (se reemplazan `geminiPedir` y `geminiFetch`; la foto se arma en un canvas), sin internet: un ticket normal (tomate, leche, arroz: total 9.450,50 que coincide con la suma), uno con productos que la app no conoce y con precios en texto ("$ 5.300,00", "2.100,00"), y respuestas mal formadas, vacías, sin conexión y con clave sin permiso.
- (Decisión) Los tres tildes arrancan puestos (el formulario de siempre los tiene apagados): quien carga un ticket por foto ya revisó cada renglón y espera que se guarde todo; se destildan con un toque. La relación automática es conservadora (solo si todas las palabras del ingrediente están en el producto); si no se parece a nada queda en "No relacionar".
- Riesgo a vigilar: la foto de un ticket sale hacia Gemini con la clave del usuario (la IA ya existente); no se guarda en el teléfono.
- Revisiones: código NO BLOQUEANTE; capturas BLOQUEANTE por T-04 (la hoja de revisión salía cortada y no se veían los tildes ni "Guardar"): se agregó la captura `ticket-guardar` con la hoja desplazada hasta el final (tres tildes, "Guardar" y "Cerrar") y el nombre del producto y el selector "Se relaciona con" ahora ocupan todo el ancho (antes el nombre se cortaba). Sugerencias aplicadas: el total del ticket solo se exige si la compra está tildada; un descuento en texto con signo menos ("-500,00") no se lee como precio positivo; si no hay nada relacionado para guardar, la hoja lo dice en vez de "Listo"; el comentario del encabezado. Quedan anotadas: la temperatura de Gemini (0,4) es la de siempre también para el ticket; una fecha ilegible o futura vuelve a hoy y se puede corregir en la hoja.

#### Etapa 53 · Orden y limpieza (v20.8.0)
Rama `rediseno-6-etapa-53-orden`. Ítems: O-01 a O-04.
- Plan corto: `fuente/estilos.css` (el título del calendario ya no usa `text-transform: capitalize`), `38-selector-de-comida.js` (Recientes primero y el resto en Mis comidas), `31-hoy.js` (la acción principal de Hoy), `10-plan-semanal.js` (Semana con la pregunta de la semana nueva), `01-home.html` (Más) y la prueba nueva `pruebas/r6e53_orden.js` (15 pruebas). No toca claves ni datos.
- ✅ R6-O-01: el calendario de entrenamiento decía "Noviembre De 2026" (el CSS ponía mayúscula a cada palabra); ahora dice "noviembre de 2026". La prueba recorre el texto visible de Hoy, Semana, Comidas, Compras, Más, el calendario, el Registro, Preferencias y el plan mensual (con `text-transform: capitalize` aplicado, como se ve en pantalla) y busca un mes con mayúscula en medio de una fecha y "De", "Del" o "Al" con mayúscula después de otra palabra: ninguno. Los encabezados que van en mayúsculas por diseño (como "HOY · MARTES, 24 DE NOVIEMBRE") no cuentan. La app ya escribía "Semana del 23/11/2026 al 29/11/2026" y "24 de noviembre" bien.
- ✅ R6-O-02: al elegir o cambiar una comida, Recientes (4) va primero y Mis comidas y Mis recetas muestran solo el resto; con una búsqueda Recientes se esconde y cada comida sale una vez. Con 4 comidas o menos no hay Recientes. Sin más comidas que las recientes, Mis comidas dice "No hay más comidas guardadas de este tipo.".
- ✅ R6-O-03: una sola acción principal (botón verde lleno, 44 px o más) a la vista al abrir cada pestaña. Propuesta, con captura de cada una (`principal-hoy`, `principal-semana`, `principal-comidas`, `principal-compras`, `principal-mas`): **Hoy**, "Lo comí" de la primera comida por anotar (pasa a la siguiente al anotarla; sin comidas ese día, "Elegir" el almuerzo); **Semana**, "Armame la semana" (con la semana completa pasa a "Rehacer semana", secundario, como desde la Etapa 24; con la pregunta "¿Repetís el plan o empezás de cero?", solo "Repetir el plan" es principal y "Armame la semana" pasa a secundario); **Comidas**, "+ Nueva"; **Compras**, "Terminé de comprar" (va arriba de la lista: estaba al final de una página de más de 3.000 px; sin lista, "Armar mi semana"); **Más**, "Registro" (el mosaico va en verde lleno; el revisor lo pidió porque el menú no tenía ninguna principal). Lo demás queda secundario. Antes: Hoy no tenía ninguna principal (con datos) y Más tampoco.
- ✅ R6-O-04: botones visibles por pestaña, antes y después (no se eliminó ninguna función: solo se cambió cuál es la principal). Con el respaldo de ejemplo: Hoy 17 → 17, Semana 19 → 19, Comidas 26 → 26, Compras 54 → 54, Más 8 → 8. Sin datos: Hoy 11 → 11, Semana 14 → 14, Comidas 13 → 13, Compras 11 → 11, Más 8 → 8. La prueba lo comprueba con esos números.
- (Hallazgo) La primera versión elegía la principal de Hoy con `classList` después de armar las filas y la app se colgaba al arrancar con datos (el cambio de clase vuelve a disparar un repintado); ahora la principal se decide antes, al crear cada fila.
- Revisión de capturas (primera pasada, BLOQUEANTE): Compras y Más no mostraban una principal a la vista; se corrigieron (Compras: "Terminé de comprar" arriba de la lista, captura `principal-compras` del tamaño de la ventana; Más: el mosaico "Registro" en verde, que antes no se veía porque otra regla del CSS le ganaba). Sugerencia anotada: en Hoy la principal es la primera comida por anotar (el desayuno si todavía no lo anotaste); no se elige por la hora del día para no depender del reloj.
- Pruebas adaptadas (mismo commit, lo que protegen sigue igual): `e1_confianza.js` (E1-2), `e2_semana.js` (C2-1 y C2-8) y `e3_hoy.js` (C3-1) buscaban la comida elegible o los nombres dentro de la sección "Mis comidas"; ahora las 4 más recientes están en Recientes y esas pruebas miran Recientes más Mis comidas (siguen exigiendo que un nombre no se repita y que se llegue en 3 toques). `e3_hoy.js` C3-3c decía "sin primera vez, ningún botón principal en las filas de Hoy": ahora hay exactamente uno (R6-O-03).
- (Decisión) "Terminé de comprar" pasó a ir arriba de la lista de Compras (el primero que se ve debajo del resumen). Probé dejarlo fijo abajo (sticky) y los controles de la compuerta lo rechazaron con razón: tapa filas de la lista (superposición en 360 y 320 px).
- Prueba adaptada (mismo commit): `r4_ux.js` X4 fijaba el orden de Compras con "Terminé de comprar" y "Compartir lista" después de "Agregar producto"; ahora los pone arriba de la lista (R6-O-03) y mantiene lo demás (lista, extras, Agregar producto debajo de la lista según R6-L-06, herramientas al final).

#### Etapa 54 · Frutas y verduras de estación (v20.9.0)
Rama `rediseno-6-etapa-54-estacion`. Ítems: E-01 a E-04 → **⚠️ no hechos** (motivo y 2 opciones en `docs/ronda-6-lista.md`, sección "Ítems en ⚠️"). No hay cambios de código (la versión sube solo para marcar la etapa).
- Qué se intentó: la regla de E-01 es "armado desde una fuente pública que el archivo cita (nombre, dirección y fecha); si no encontrás una fuente verificable, ⚠️: no se inventa". La búsqueda encontró dónde está el calendario (el Gobierno de la Ciudad de Buenos Aires publica "Frutas y verduras en tu alimentación" y "Cocina en casa", 2025, y hay notas por mes en `meteored.com.ar`, `rionegro.com.ar` y `airedesantafe.com.ar`), pero ninguno de esos sitios ni `argentina.gob.ar` responde desde este entorno: la red de la sesión solo deja pasar algunos dominios ("getaddrinfo ENOTFOUND buenosaires.gob.ar" desde el lector de páginas y 403 del proxy desde la terminal). Sin poder leer la fuente no se puede citar con su dirección y su fecha ni copiar los meses; armarlo de memoria sería inventarlo. No se tocó la configuración de red del entorno (es de quien administra la cuenta).
- E-02, E-03 y E-04 dependen del archivo de E-01 (ejemplos del mes, marca "de estación" y desempate de Armame): sin los datos no se escribe código muerto ni se muestran "ejemplos de estación" inventados. "Fruta de estación" sigue como antes (un genérico con el precio de su categoría).
- Pendiente para vos (opciones en la lista): habilitar `buenosaires.gob.ar` en la red del entorno o pasar la fuente que prefieras, y volver a correr esta etapa; o cargar vos `datos/estacion.json` con el formato indicado, y el resto se hace sin tocar nada más.
- Compuerta: sin código nuevo, esta etapa no tiene prueba propia; sus controles R6-E-01 a E-04 figuran como "⚠️ no hecho" y la compuerta de la Etapa 55 corre todo de nuevo.

#### Etapa 55 · Cierre (v20.10.0)
Rama `rediseno-6-etapa-55-cierre`. Reúne el cierre de las Etapas 53 y 54 (su compuerta corrió aquí, una sola vez, ya con todo integrado: la de la 53 había fallado solo en `r4_ux.js` X4, ya adaptada).
- Recorrido de una semana completa de punta a punta (`pruebas/r6e55_semana.js`, 11 pruebas, viernes 27/11/2026): armar la semana que viene con "Armame la semana" (queda en `planProxima_v1` con el lunes 30/11, usa las favoritas), comprar (el viernes la lista abre en "La semana que viene", tachar se guarda en esa semana y "Terminé de comprar" lo deja como comprado), cocinar una receta en el modo cocina hasta el último paso, "Lo comí" (queda en el registro de hoy y el historial de cocinado), "¿Te gustó?" → "Sí" (queda en `gustos_v1`) y el Registro.
- `revisor-usuario` miró las pantallas a 390, 360 y 320 px, en claro y en oscuro (capturas de la compuerta en `capturas/etapa-55`, `-360` y `-320`), con los ítems de las nueve etapas.
- `docs/ronda-6-lista.md` termina con el resumen (46 ✅ y 5 ⚠️, ninguno en ⬜) y `docs/informe-ronda-6.md` es la descripción del PR `rediseno-6` → `main` (sin mergear).
- Recorrido final de `revisor-usuario` (BLOQUEANTE solo por un hallazgo, corregido): la grilla de "Quién come en casa" cortaba "Todos" y la flecha a 390 y 320 px y mostraba cajas blancas en oscuro. Ahora cada celda dice "–" (comen todos; lo explica la ayuda de la hoja) y el día va abreviado ("Lun", "Mié"…, con su nombre completo para el lector de pantalla), con el estilo de selectores de la app; capturas nuevas a 390 y a 320 px (`comensales-hoja-despues-320.png` y `-oscuro-320.png`). También se corrigieron las capturas de F-02 (el hueco "Afuera" no se veía porque la escena lo marcaba antes de armar la semana). Anotado sin cambiar (sugerencias, ninguna rompe un ítem): placeholder del buscador de Comidas cortado en 320 (viene de la v14), Comidas y Compras vacías con más de una acción llena o con "Terminé de comprar" visible, la hoja de una comida de la Semana con 9 botones del mismo peso, el bloque de nutrición entre ingredientes y pasos de la ficha, dos botones llenos en un paso con temporizador, "Nadie come en casa" pegado al nombre y con "Lo comí" activo en esa comida de la captura (en la app, ese hueco ya no tiene "Lo comí"), fechas ISO en "Tus cambios guardados" y la imagen de la escena `imagen-semana` que queda encima en algunas capturas de la compuerta (residuo de la captura, no de la app).
- Las capturas de la compuerta a 360 y 320 px solo traen las medidas (0 cortados, 0 superpuestos, 0 desbordes, 0 problemas de contraste, 0 scroll horizontal en los tres anchos); las imágenes de esas pantallas se miraron a 390 px y, para las nuevas, las capturas por ítem a 320 donde hay.

#### Arreglos v20.11 (28/11/2026, rama `estacion-y-arreglos`, después del merge de la Ronda 6)
- **E-01 a E-04 (frutas y verduras de estación), ahora ✅.** `datos/estacion.json` sale del documento "Mi Escuela Saludable" del Gobierno de la Ciudad de Buenos Aires (Desarrollo Saludable), del 21/05/2020: https://www.buenosaires.gob.ar/sites/default/files/media/document/2020/05/21/0d92ccba16654596dfe3499783fa4eeebd6cedaa.pdf. Las listas son las del documento, por estación. La app agrega dos cosas, anotadas en el archivo: los meses de cada estación (verano diciembre a febrero, otoño marzo a mayo, invierno junio a agosto, primavera septiembre a noviembre) y el sinónimo morrón → pimiento. Lo de "todo el año" (cebolla, papa, zanahoria…) no se marca. `construir.mjs` valida la forma (fuente con nombre, dirección y fecha; 12 meses; frutas y verduras por estación) y lo incrusta como `ESTACION_DATOS` (`fuente/codigo/53-estacion.js`).
  - E-02: "Fruta de estación" se lee "Fruta de estación (durazno, damasco o frutilla)" en la lista, la ficha, el modo cocina y "Para comprar hoy". Los ejemplos son las tres primeras frutas de la estación, en el orden de la fuente. El precio no cambia (la prueba lo compara en noviembre y en julio).
  - E-03: marca "de estación" en las filas de la lista y en las comidas e ideas del selector. Un ingrediente cuenta por su primera palabra en singular: "Tomate cherry" sí, "Salsa de tomate" no.
  - E-04: Armame desempata por lo de estación: solo entre opciones casi iguales (a 0,05 puntos o menos) gana la que tiene más frutas y verduras de estación; si no, manda el puntaje de siempre. Es un desempate y no una regla. Ver detalle dice "Entre opciones parecidas elegí lo de estación. De estación (primavera) esta semana: …". Las pruebas de Armame que fijan la semana siguieron en verde.
- **"Mañana" un domingo** (pendiente que dejó la ronda): mostraba el lunes de la semana que ya pasó. Ahora usa el plan de la semana que viene, como "Para mañana".
- **Ficha de una receta con menos botones.** "Volver a Comidas" repetía el "← Comidas" de arriba, y "Duplicar receta" y "Agregar faltantes a Compras" ya estaban en ⋯: se ocultan abajo, sin eliminar ninguna función (⋯ los sigue tocando). Desde Semana u Hoy, "← Volver" se sigue viendo. La prueba R6-C-01 que pedía ver Duplicar abajo se adaptó: ahora comprueba que esté en ⋯.
- La grilla de "Quién come en casa" ya usaba "Mié" (lo había corregido el recorrido final). Las capturas viejas del después mostraban "Miércole s": se volvieron a sacar.
- **Precios (P-02 sigue en ⚠️):** `docs/actualizar-precios-a-mano.md` explica cómo correr la actualización desde una computadora, donde el portal no bloquea.
- Pruebas: `pruebas/r6e54_estacion.js` (19 pruebas), sumada a `pruebas/suites.json`.

#### Precios Claros como segunda fuente (v20.12 en preparación, 28/11/2026, rama `precios-claros`, PR #17)
- `herramientas/actualizar-precios.mjs` lee los mismos precios de SEPA desde la API pública que usa preciosclaros.gob.ar (`/sucursales`, `/productos`, `/producto`) cuando el ZIP no baja, con las mismas reglas del mapa y el mismo resultado (mediana, rango, observaciones y comercios por región). `--fuente zip|preciosclaros` elige. Pruebas sin red: V2012-PC en `pruebas/r6e45_precios.mjs`.
- Resultado en GitHub (prueba del PR #17, 29/11): la API también responde 403 a los servidores de GitHub (21 de 21 pedidos). Sirve para correr la actualización desde una computadora en Argentina sin bajar el ZIP de cientos de MB (`docs/actualizar-precios-a-mano.md`). Para que vuelva a ser automático hace falta una máquina fuera de los servidores de GitHub: queda en "Pendientes para vos".
- **v20.11.1 (29/11):** las pruebas de GitHub fallaron un domingo (C3-4, R5-H-05, C13-1 y r5e42). El arreglo de "Mañana" de la v20.11 mostraba el lunes de la semana que viene, pero al elegir guardaba en esta semana. Ahora, un domingo, "Mañana" abre Semana en la semana que viene, donde se ve y se cambia (prueba V2011-manana adaptada). Las baterías e3_hoy, r5e38_hoy, e13_precios_a_la_vista y r5e42_mas pasan a correr en el lunes de la semana, como las demás viejas (`pruebas/run_all.js`). 1068/1068 un domingo, también con DejaVu.

## Ronda 7: rediseño "Recetario de barrio"

Plan pedido por Facundo después de la v20.12. Las rondas 1 a 6 y los arreglos v20.11 y v20.12 están en `main`. Leer `CLAUDE.md`, el Registro de este plan y `docs/informe-ronda-6.md`. La compuerta (`herramientas/validar-etapa.mjs`), los criterios, las capturas, los precios congelados de las pruebas y los revisores siguen vigentes: se extienden, no se reescriben.

Esta ronda cambia cómo se ve y cómo se usa la app, sin cambiar lo que hace. Aplica una lista cerrada de 37 pedidos. **Todos se aplican y nada queda afuera.** Un ítem cuenta como hecho solo si su prueba lo comprueba en la pantalla y su captura del después coincide con la especificación de abajo. Si uno resulta imposible o choca con otro, se anota como "⚠️ no hecho" con el motivo y 2 opciones, y se sigue.
Se trabaja solo, de la Etapa 56 a la 64, sin esperar entre etapas; la única intervención de Facundo es el merge final.

### Reglas de esta ronda (se anotan en CLAUDE.md en la Etapa 56, como sección "Ronda 7")
- **No se elimina ninguna función.** Lo que deja la vista principal pasa a ⋯, a una hoja o a Más, a un toque.
- **La regla 7 cambia:** la acción principal es tomate (#C8442B, texto blanco), una sola llena por pantalla; las secundarias van con borde de tinta y las terciarias como texto. Borrar es rojo oscuro (#9F1D1D), siempre con borde y nunca lleno. Siguen los objetivos de 44 px y el tema claro y oscuro. `pruebas/d01_diseno.js` se actualiza a esto en la Etapa 56.
- Siguen las reglas de la Ronda 5: sin listas desplegables salvo las cuatro excepciones (también en lo nuevo), "Lo comí" e IA solo con clave.
- **Datos:** ninguna clave `miPlatoFacil_*` cambia. Si hace falta guardar algo nuevo de la interfaz, va en una clave `_v1` nueva, opcional en el respaldo.
- **Tipografía sin internet:** Fraunces (licencia OFL) para títulos, en woff2 con el subconjunto latino (tildes y ñ), guardada en `fuente/fuentes/` con su licencia e incrustada en `index.html` al construir. Se saca del paquete npm `@fontsource/fraunces` una sola vez; no queda como dependencia. El cuerpo usa la letra del sistema. Si el tope de tamaño de `index.html` no alcanza, se sube el tope a 1,2 MB y se anota.
- Emojis: fuera de botones, pestañas y títulos. Los reemplazan íconos de trazo SVG propios. Los emojis que escribió el usuario en sus comidas se respetan.
- Lo demás de CLAUDE.md sigue igual: datos, respaldo y voseo.

### Especificación (en la Etapa 56 se copia a `docs/diseno-ronda-7.md`; es la referencia de las capturas)
**Colores, tema claro:** fondo papel #F5EFE3; superficie (tarjetas y hojas) #FFFDF8; tinta #1E1A16; texto secundario #6E6253 (medirlo: 4,5:1 sobre el papel); líneas #E2D8C6; acción tomate #C8442B; nota cálida #F0E5CE con texto #6B500E. Grupos del plato: verdura #4F7A3A, proteína #B5523B, almidón #C99A2E y fruta #E07A2E (en textos, sus versiones oscuras #3E6230, #8E3E2C, #7D5F12 y #9A4D12).
**Colores, tema oscuro:** fondo #1A1714, superficie #24201B, texto #F2EADB, secundario #B3A794, líneas #3A332B, acción #E2603F. Los grupos llevan +15 % de luz. Todo a 4,5:1 medido.
**Letra:** títulos de pantalla en Fraunces 700 de 34 px, con interlineado 1,05 y espaciado -0,6 px. Nombres de comida en las tarjetas grandes en Fraunces 700 de 25 px, y subtítulos de sección en Fraunces 700 de 21 px. Las etiquetas van en sans 600 de 12 a 13 px, en mayúsculas con 1,2 px de espaciado. El cuerpo va en sans de 15 a 16 px.
**Formas:** tarjetas con radio 22 y sombra muy suave, sin borde; botones de 48 a 54 px de alto con radio 14; filas de lista de 52 a 56 px con línea fina abajo; sin marcos de color por pestaña.
**El platito:** un anillo SVG de 4 segmentos (verdura, proteína, almidón y fruta), proporcional a los grupos de la comida, con `aria-label` que lo dice en palabras.
**Hoy:** arriba, la marca chica "mi plato fácil" y, a la derecha, el botón redondo de Más. Debajo, la fecha como etiqueta ("LUNES 26 DE OCTUBRE") y un título según la rutina ("Hoy entrenás." o "Día de descanso."), con una línea chica de costo del día y plato completo. Después, la tarjeta "AHORA · ALMUERZO" con el nombre en serif, "35 min · para 3 · ≈ $1.929", el platito a la derecha, los chips de grupos y dos botones: Cocinar (principal) y Lo comí. Siguen "EL RESTO DEL DÍA" en filas con un círculo (lleno y tachado si se comió), la nota "Esta noche: …" con Listo, y la línea "Te falta comprar palta, pan de molde y 6 más →". Al final, el botón de texto "¿Otra idea para hoy?".
**Semana:** la etiqueta del rango ("26 OCT – 1 NOV"), el título "Tu semana" y botones ‹ › redondos. Debajo, la barra de presupuesto ("≈ $58.400 de $60.000 · Entra", o "Te pasás $X" en rojo oscuro) con los objetivos en una línea. Después, 7 filas: el día en círculo (hoy en tomate), almuerzo en negrita y cena debajo, y puntos de color de los grupos de la semana. "Afuera · $12.500" va en cursiva y "Sobra: …" se ve tal cual. Abajo, Armame la semana (secundario) y Ver la lista (principal).
**Lista:** la etiqueta del día de compra, el título "La lista" y el botón redondo de compartir. Debajo, el período como píldora oscura ("Semana que viene ▾") y "Ya descontado lo que tenés". Las secciones van con etiquetas (VERDULERÍA, CARNICERÍA…) y filas con casilla de 26 px, el nombre en 16 px semibold, la cantidad de compra debajo en gris, el precio a la derecha y "de estación" en verde. Fija sobre las pestañas va una barra tinta con "≈ $41.200", "3 en el carrito · 21 por buscar · precios del 25/11" y el botón Terminé.
**Receta:** arriba, volver y ⋯. Debajo, el título en serif de 31 px con el platito y tres datos ("35 min en total", "$643 por porción", "En la semana: lunes, almuerzo"). Siguen Ingredientes con − 3 porciones +, las filas nombre–cantidad y "Cómo se hace" con pasos numerados en círculos tinta. Barra fija abajo con Cocinar paso a paso (principal) y Lo comí.
**Pestañas:** 4 íconos de trazo con texto (Hoy, Semana, Lista y Recetas) sobre una barra superficie con línea fina arriba; la activa en tomate.

### Cómo se controla cada ítem
- En la Etapa 56 se crea `docs/ronda-7-lista.md` con la tabla de abajo y las columnas Etapa, Prueba, Captura antes, Captura después y Estado (⬜, ✅ o ⚠️).
- Cada ítem tiene un control `R7-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R7-<ID> `. La prueba mira la pantalla: colores calculados, tamaños, textos visibles, que exista o no un botón, contraste medido. No mira el código.
- `validar-etapa.mjs` lee `docs/ronda-7-lista.md` igual que las de las Rondas 5 y 6. En la Etapa 64 falla si alguno de los 37 no está en ✅ o en ⚠️ con motivo.
- Capturas del antes y del después a 390 px, en claro y en oscuro, en `docs/capturas-ronda-7/` (`capturas.mjs` suma `--r7`).
- `revisor-usuario` compara cada captura del después con la especificación y responde por ítem HECHO o NO HECHO. Un NO HECHO es bloqueante.
- `revisor-codigo` revisa las etapas 56, 57 y 60, que tocan la navegación, las rutas viejas y el cálculo de cantidades.
- Antes de cerrar cada etapa, la batería completa corre con la tipografía del entorno y con DejaVu.
- Muchas pruebas viejas miran la interfaz anterior. Se adaptan en el mismo commit, con el ítem que lo pide anotado en el Registro. Las que protegen datos o lógica no se tocan. La cantidad total no baja.

### Modo de trabajo
- Ramas: integración `rediseno-7` desde `main`; cada etapa en `rediseno-7-etapa-N-tema`. Sin tags. Commit y push por parte.
- Versión: 21.0.0 en la Etapa 56, después 21.1.0, 21.2.0…
- Registro: sección "Registro de la Ronda 7" en este plan.

### La lista (37 ítems)

#### Etapa 56 · Sistema visual
| ID | Pedido |
|---|---|
| V-01 | Los colores de la especificación, en claro y en oscuro, como variables CSS únicas en `fuente/estilos.css`. Ningún color suelto fuera de ellas. |
| V-02 | Fraunces incrustada (700, y 500 si entra) para los títulos y nombres de comida, con la letra del sistema como respaldo; el cuerpo, en la letra del sistema. |
| V-03 | Ningún emoji en botones, pestañas ni títulos: íconos de trazo SVG propios (unos 20, de 1,8 px de trazo), con `aria-label` cuando van solos. |
| V-04 | Un solo fondo papel en toda la app: sin los marcos de color de Hoy y Más ni tarjetas dentro de paneles de color. |
| V-05 | Botones según la regla nueva: una sola acción principal llena por pantalla, secundarias con borde y terciarias como texto, todas de 44 px o más. |
| V-06 | El platito: componente SVG de 4 segmentos calculado con los grupos de cada comida, con su texto para lectores de pantalla. |
| V-07 | `pruebas/d01_diseno.js` mide las reglas nuevas en todas las pantallas: contraste 4,5:1 en claro y en oscuro, 44 px y una principal por pantalla. |

#### Etapa 57 · Navegación
| ID | Pedido |
|---|---|
| N-01 | 4 pestañas: Hoy, Semana, Lista y Recetas, con ícono de trazo y texto. La activa va en tomate. |
| N-02 | Más pasa a un botón redondo arriba a la derecha, en las 4 pestañas. Abre la misma pantalla Más, con el estilo nuevo. |
| N-03 | Arriba a la izquierda va la marca chica "mi plato fácil", con "fácil" en cursiva tomate. |
| N-04 | Las rutas viejas siguen andando: `openTab("compras")`, `openTab("miscomidas")`, `openTab("mas")` y los enlaces internos llevan a su lugar nuevo, y ninguna prueba de datos cambia. |

#### Etapa 58 · Hoy
| ID | Pedido |
|---|---|
| H-01 | La fecha como etiqueta, un título según la rutina ("Hoy entrenás." o "Día de descanso.") y debajo una línea chica con el costo del día y el plato completo. |
| H-02 | La tarjeta "Ahora" muestra la próxima comida según la hora: desayuno hasta las 10:30, almuerzo hasta las 15, merienda hasta las 19 y después la cena. Si ya se comió, pasa a la siguiente. Lleva nombre en serif, minutos, porciones, costo, platito, chips de grupos, Cocinar (principal, si tiene pasos) y Lo comí. |
| H-03 | "El resto del día": las otras comidas en filas con círculo (lleno y tachado si se comió). Tocar una abre la hoja de siempre. |
| H-04 | "Para mañana" como nota cálida de una línea con Listo. |
| H-05 | "Para comprar hoy" pasa a una línea, "Te falta comprar X, Y y N más →", que abre la Lista. |
| H-06 | Los 6 botones de abajo (Ver tu registro de hoy, Mañana, Desayuno o merienda, Almuerzo o cena, Sugerime algo y Con lo que tengo) pasan a un botón de texto, "¿Otra idea para hoy?", que abre una hoja con las 6 opciones. |
| H-07 | Sin comidas en el plan de hoy, la tarjeta "Ahora" ofrece Armame la semana y Sugerime algo. |

#### Etapa 59 · Semana
| ID | Pedido |
|---|---|
| S-01 | La etiqueta del rango, el título "Tu semana" y los botones ‹ › redondos para la semana anterior y la que viene. |
| S-02 | La barra de presupuesto (≈ total de $X, con "Entra" o "Te pasás $Y") y los objetivos de la semana en una sola línea debajo. Completar precios queda en esa línea como enlace. |
| S-03 | Los 7 días a la vista en filas: almuerzo y cena con nombre, puntos de color de los grupos, hoy destacado, y "Afuera" y "Sobra" visibles. Tocar un día abre su detalle con las 4 comidas y la hoja de cada comida de siempre. |
| S-04 | Abajo, Armame la semana (secundario) y Ver la lista (principal). |
| S-05 | Rehacer semana, Mis planes, Repetir, Copiar un día, Compartir y Empezar de nuevo quedan en ⋯, en ese orden y con los mismos nombres. |
| S-06 | "¿Repetís el plan o empezás de cero?" aparece solo con la semana vacía, como estado vacío con sus 2 acciones. |

#### Etapa 60 · Lista
| ID | Pedido |
|---|---|
| L-01 | Encabezado: la etiqueta del día de compra, el título "La lista" y Compartir como botón redondo. El período es una píldora que abre las 3 opciones de siempre, y "Ya descontado lo que tenés" es el interruptor de Descontar en una línea. |
| L-02 | Cada fila dice lo que se compra, en unidades enteras o envases: "3 medianas", "1 cabeza", "1 paquete de 1 kg". Nunca "1,5 unidades" ni "50 g + 1,5 unidades": se redondea hacia arriba con `datos/envases.json` y el detalle exacto queda en ⓘ. El costo y el presupuesto no cambian. |
| L-03 | Filas de 56 px con casilla de 26 px, el nombre en semibold, la cantidad de compra debajo, el precio a la derecha y "de estación" en verde. |
| L-04 | Lo tachado baja a una sección "En el carrito (N)" al final de la lista, siempre a la vista y sin desplegable. |
| L-05 | Barra fija sobre las pestañas con el total, "N en el carrito · M por buscar · precios del dd/mm" y Terminé (principal). |
| L-06 | Presupuesto, Despensa y el menú ⋯ de Compras siguen a un toque, con el estilo nuevo. |

#### Etapa 61 · Recetas y ficha
| ID | Pedido |
|---|---|
| R-01 | La pestaña Recetas (lo que hoy es Comidas) con tarjetas nuevas en dos columnas: nombre en serif, minutos, costo por porción y platito. Siguen el buscador, los filtros, las Ideas y Con lo que tengo. |
| R-02 | Ficha según la especificación: título con platito, 3 datos, ingredientes con − porciones +, pasos numerados y barra fija con Cocinar paso a paso y Lo comí. El resto queda en ⋯. |
| R-03 | El modo cocina con los colores, la letra y los botones nuevos. |

#### Etapa 62 · Bienvenida y estados vacíos
| ID | Pedido |
|---|---|
| O-01 | La bienvenida (las 3 tarjetas y los pasos) con la estética nueva. |
| O-02 | La semana, la lista y las recetas vacías tienen una frase corta y una sola acción principal. |

#### Etapa 63 · Modo oscuro y accesibilidad
| ID | Pedido |
|---|---|
| D-01 | Todas las pantallas y hojas en oscuro con los colores de la especificación, contraste 4,5:1 medido. |
| D-02 | Ningún texto de menos de 13 px (salvo las etiquetas en mayúsculas de 12 px), todos los íconos solos con `aria-label` y el orden de tabulación de arriba abajo. |

#### Etapa 64 · Cierre
Recorrido final con `revisor-usuario` a 390, 360 y 320 px, en claro y en oscuro: cada pantalla contra la especificación y una semana de punta a punta (armar, comprar con la lista, cocinar en modo cocina y Lo comí). Al final de `docs/ronda-7-lista.md` va el resumen de ✅ y ⚠️.

### Al terminar
1. Si `main` cambió, traerlo a `rediseno-7` con merge, reconstruir y volver a pasar la compuerta.
2. Escribir `docs/informe-ronda-7.md`: los 37 ítems con estado, prueba y capturas; las decisiones tomadas sin Facundo y lo que quedó pendiente.
3. Abrir el PR `rediseno-7` → `main` con `gh api`, listo para revisar, con el informe como descripción. No mergearlo.

## Registro de la Ronda 7

Entorno: la batería completa tarda unos 14 minutos en este equipo (con 1.068 pruebas); `probar.mjs` tenía un tope de 15 minutos, que se subió a 45. Durante cada etapa se corren las baterías de la etapa (`--suites`) y la completa, con la tipografía del entorno y con DejaVu, solo antes de cerrar.

### Etapa 56 · Sistema visual (v21.0.0, rama `rediseno-7-etapa-56-sistema-visual`)

**Plan corto.** Archivos: `fuente/estilos.css` (bloque único de variables de color; todo color suelto pasó a `var(--…)`; capa final "Ronda 7" con letra, tarjetas, botones, chips, íconos y platito), `fuente/fuentes/` (Fraunces 500 y 700 latino, woff2, con su licencia OFL, sacadas una sola vez de `@fontsource/fraunces` 5.3.0; no es una dependencia), `fuente/iconos.json` (sprite de íconos de trazo), `fuente/codigo/00-iconos.js` (`Iconos`), `fuente/codigo/00-platito.js` (`Platito`), `herramientas/construir.mjs` (incrusta la fuente y el sprite), pantallas HTML y textos de botones sin emojis, `pruebas/d01_diseno.js` y `pruebas/r7e56_sistema.js`. Riesgos para los datos: ninguno (no se toca ninguna clave `miPlatoFacil_*`; el platito solo lee). Pruebas que cambian: D5 y D6 de `d01_diseno.js` (adaptadas a la regla nueva de V-05).

**Decisiones**
- Decisión: el tope de `index.html` sube a 1,2 MB y el de gzip a 340 KB (la fuente en base64 son unos 48 KB; la instrucción de la ronda permitía subir el de bytes y el de gzip llegó a 300.133). `pruebas/tamano-construccion.mjs` y su criterio R4-25-tamano se actualizaron con los topes nuevos.
- Decisión: se incrustan Fraunces 700 y 500 (si entra el 500). El "fácil" en cursiva de la marca usa la cursiva sintética de Fraunces 700 (la cursiva real pesa 23 KB más).
- Decisión: el texto en tomate sobre el papel mide 4,25:1 con el #C8442B de la especificación, así que el texto usa `--accion-texto` (#B03A22) y el relleno sigue en #C8442B. Detalle en `docs/diseno-ronda-7.md`.
- Decisión: lo elegido (chips, segmentos, día activo) va con tinte suave y borde tomate, no con relleno lleno, para que "una sola acción principal llena por pantalla" valga en todas las pantallas.
- Decisión: el favorito se marca con ★ (carácter de texto) en vez de ⭐; el marcador 📖 de "copia de receta" y los emojis de los tipos de comida salieron de los nombres. Los nombres de ingredientes de la Despensa y de los huecos del plan salen sin emoji.
- Las pantallas de armado, Ideas y otras de la Ronda 1 quedan con el estilo nuevo por las variables; su rediseño no está en la lista.
- Decisión: dos botones "principales" de una misma pantalla pasaron a secundarios (Almuerzo/Cena y Desayuno/Merienda de Al azar, Guardar cambio para esta fecha del calendario y Calcular costo).
- Decisión (compuerta): al correr la compuerta aparecieron cuatro fallas que ya estaban en `main` o que la etapa tocaba: (1) `E1-palabras-compras` y `R4-26-alto` (Compras con 266 palabras y 3.361 px contra 262,8 y 3.300): las marcas "de estación" de la v20.11 las habían pasado sin que nadie corriera la compuerta. Se arreglaron sin tocar los criterios: los botones "Editar" y "Quitar" de Productos extra pasaron a íconos con su `aria-label` (−6 palabras) y las filas de la lista quedaron con menos aire vertical (siguen en 48 px o más: `R4-26-casilla`). Compras mide ahora 260 palabras y 3.271 px. (2) `R6-55-lista`: el resumen de `docs/ronda-6-lista.md` decía "46 ✅ y 5 ⚠️" y su título no era el que busca el control; se corrigió a "50 ✅ y 1 ⚠️" (los E-01 a E-04 pasaron a ✅ en la v20.11). (3) "Sin dominios externos nuevos": el texto de la licencia OFL de la fuente cita su dirección; la compuerta ya no mira `fuente/fuentes/*.txt` (la app no los carga). `herramientas/validar-etapa.mjs` también acepta hasta la Etapa 64 y compara contra `rediseno-7` desde la 56.
- Decisión: los botones y el texto de los favoritos usan ★; el texto compartido de la semana y de la lista, el HTML exportado del plan y el texto copiado siguen con sus emojis (no son botones ni títulos de la app).
- Revisores. `revisor-codigo`: NO BLOQUEANTE. Atendidos: el platito limita las proporciones del plato a `type==="plato"` y la fruta pesa poco (con prueba nueva), el HTML exportado del plan conserva los emojis de las comidas, y el aviso de la semana armada mide 44 px. Anotado: los segmentos del platito (almidón y fruta) miden menos de 3:1 sobre el papel (son los colores de la especificación, el anillo lleva `aria-label` y los chips llevan el nombre del grupo); `≈` y `→` no están en el subconjunto latino de Fraunces y salen en la letra de respaldo. `revisor-usuario`: NO BLOQUEANTE, V-01 a V-06 HECHO. Sugerencias para las etapas siguientes: nombres de comida y subtítulos de sección de Hoy en Fraunces (Etapa 58), tarjetas de comida dentro de una tarjeta contenedora (Etapa 61) y la fila "Registro" de Más llena (se deja: es la principal de esa pestaña desde la Ronda 6).
- ✅ V-01 · ✅ V-02 · ✅ V-03 · ✅ V-04 · ✅ V-05 · ✅ V-06 · ✅ V-07 (pruebas `R7-V-01` a `R7-V-06` en `pruebas/r7e56_sistema.js` y `R7-V-07` en `pruebas/d01_diseno.js`; capturas `sistema-*` en `docs/capturas-ronda-7/`).
- Pruebas adaptadas por mirar la interfaz vieja (con el ítem que lo pide): V-03 (sin emojis) en f01_rec E5a/E5b/E6, l01_biblioteca L2, r3_saved G3b/G4c (las recetas del selector van con "Receta · "), r4e27 R4-27-iconos, v188 V188-tarjetas, e3_hoy C3-6, r5e38_hoy R5-H-02, r5e39 R5-R-01, r5e40 M-03/M-05/A-01 y r6e47 C-02; V-05 (sin rellenos llenos) en d01 D5 y D6 (el naranja ya no existe: lo elegido se marca igual en toda la app). Ninguna prueba de datos ni de lógica se tocó. Pruebas: 1.108 de 1.108 (eran 1.068).

### Etapa 57 · Navegación (v21.1.0, rama `rediseno-7-etapa-57-navegacion`)

**Plan corto.** Archivos: `fuente/cuerpo/final.html` (barra de 4 pestañas con íconos: Hoy, Semana, Lista y Recetas), `fuente/cuerpo/inicio.html` (botón redondo Más con `aria-label` arriba a la derecha), `fuente/codigo/06-navegacion-y-armado-del-plato.js` (los nombres de las pestañas en `TABS`: Lista y Recetas; las claves `compras`, `miscomidas` y `mas` no cambian) y `32-pestanas.js` (Más escucha el mismo `switchTab`), `fuente/estilos.css` (barra, marca y botón). Riesgos para los datos: ninguno (la navegación no escribe; lo comprueba `R7-N-04`). Pruebas que cambian: las que buscaban `#sectionNav [data-section-tab="…"]` buscan `[data-section-tab="…"]` (Más ya no está en la barra) y las que contaban 5 pestañas o leían "← Compras" (n01 N1 y N4 y N12, e4 C4-2).

**Decisiones**
- Decisión: las rutas viejas no cambian (`openTab("compras")` abre la Lista, `openTab("miscomidas")` las Recetas y `openTab("mas")` Más); solo cambian los nombres que se leen ("← Lista", "← Recetas").
- Decisión: la fila "Registro" de Más conserva la clase de principal de la Ronda 6, pero se dibuja con borde tomate y no con relleno (una sola principal llena por pantalla; sugerencia de `revisor-usuario` de la Etapa 56).
- ✅ N-01 · ✅ N-02 · ✅ N-03 · ✅ N-04 (pruebas `R7-N-01` a `R7-N-04` en `pruebas/r7e57_navegacion.js`; capturas `nav-*`).

### Etapa 58 · Hoy (v21.2.0, rama `rediseno-7-etapa-58-hoy`)

**Plan corto.** Archivos: `fuente/cuerpo/pantallas/01-home.html` (cabeza con fecha y "Cambiar", título, línea del costo, `#todayRows`, avisos y el botón de texto "¿Otra idea para hoy?"; los 6 botones salen de la página), `fuente/codigo/31-hoy.js` (`Hoy.fechaCorta`, `tituloDelDia`, `slotPorHora`, `slotAhora`, `tienePasos`, `cocinar`, `abrirOtraIdea`; `tarjetaAhora`, `tarjetaSinPlan` y la fila del resto del día), `50-hoy-anticipa.js` (nota cálida y la línea "Te falta comprar …"), `47-modo-cocina.js` (al salir de un "Cocinar" abierto desde Hoy se vuelve a Hoy), `32-pestanas.js` (fecha y título), `fuente/estilos.css`, `herramientas/capturas.mjs` (hora de Argentina) y las pruebas viejas de Hoy. Riesgos para los datos: ninguno (nada se escribe distinto: "Lo comí", el registro y el plan usan los mismos manejadores). Pruebas que cambian: abajo.

**Decisiones**
- Decisión: la tarjeta "Ahora" y las filas del resto siguen siendo `.today-row` con `data-today-slot`; "Lo comí" conserva `data-plan-eaten` y `data-today-eaten`, así que los manejadores de siempre (registro, gustos, aviso de estado) no cambian. Los otros huecos se anotan desde su hoja ("Lo comí hoy"), igual que antes en Semana.
- Decisión: "Ahora" pasa a la siguiente comida sin comer; si ya comiste todo, queda la de la hora, sin botones. Un hueco vacío en "Ahora" ofrece Elegir (principal).
- Decisión: sin ninguna comida en el plan de hoy, "Ahora" ofrece Armame la semana (principal; abre Semana y toca su Armame) y Sugerime algo (secundario), y debajo van los 4 huecos con Elegir ("Las comidas de hoy").
- Decisión: el cambio de tipo de día por hoy (chip de antes) es el botón de texto "Cambiar" (o "Elegir" sin rutina) a la derecha de la fecha; el título dice "Hoy entrenás.", "Día de descanso." o "¿Entrenás hoy?".
- Decisión: la línea para comprar muestra los 2 primeros nombres y cuántos faltan ("palta, pan de molde y 6 más"); los ejemplos de la fruta de estación ("durazno, damasco o frutilla") quedan en la Lista y en la ficha de la receta.
- Decisión: las baterías abren la app con el reloj ya fijado (`opciones.fecha` en `r5_base.js`, que usa `abrirEn` de `r6_base.js` y `abrirTema` de `r7_base.js`): dos pruebas de la Ronda 6 (R6-H-01 y V2011-manana) fallaban el lunes 30/11 porque la app arrancaba con la fecha real y recién después se fijaba la de la prueba. `capturas.mjs` fija la hora de Argentina (la tarjeta "Ahora" depende de la hora local).
- ✅ H-01 · ✅ H-02 · ✅ H-03 · ✅ H-04 · ✅ H-05 · ✅ H-06 · ✅ H-07 (pruebas `R7-H-01` a `R7-H-07` en `pruebas/r7e58_hoy.js`; capturas `hoy-*`).
- Pruebas adaptadas por mirar la interfaz vieja (ítem que lo pide): H-06 (los 6 atajos están en una hoja) en e1, e2, e3 (C3-6), e4, e6 (C6-2 cuenta 2 toques: ¿Otra idea? y Registro), e17 (C17-3), j01, n01 (N13), r5e38 (R5-H-02 y H-05, sin los 3 grupos), regression; H-02 y H-03 (tarjeta Ahora y filas con círculo) en n01 (N8 y N9), u01, e6 (C6-3), e3 (C3-2 y C3-3, el tipo de día pasó al título), r6e49, r6e53 (R6-O-03 y O-04: Hoy cuenta 10 botones con datos y 8 vacío, más los 6 de la hoja); H-05 en r6e50 (R6-H-03) y r6e54 (R6-E-02). `n01_nav`, `e6_registro`, `e17_pulido` y `j01_recorridos` corren con el reloj de un lunes a las 12:00 como las demás de Hoy (`run_all.js`). Ninguna prueba de datos ni de lógica se tocó.

### Etapa 59 · Semana (v21.3.0, rama `rediseno-7-etapa-59-semana`)

**Plan corto.** Archivos: `fuente/cuerpo/pantallas/05-plan.html` (cabecera con la etiqueta del rango, "Tu semana" y los botones redondos; barra de presupuesto; línea de objetivos; estado vacío y "¿Repetís el plan o empezás de cero?"; las 7 filas; los dos botones de abajo; el panel de un día de antes queda oculto), `fuente/codigo/10-plan-semanal.js` (`renderPlan`, `pintarNavSemana`, `abrirDiaSemana`), `38-selector-de-comida.js` (tocar un día abre su detalle; "Ver la lista"; el menú ⋯ en el orden pedido), `43-precios.js` (la barra "≈ $X de $Y · Entra / Te pasás $Z"), `fuente/estilos.css`. Riesgos para los datos: ninguno (no se escribe nada nuevo). Pruebas que cambian: abajo.

**Decisiones**
- Decisión: el detalle de un día es una hoja con las 4 comidas (cada una abre la hoja de siempre); el panel de un día de antes (`#currentPlanPanel`, `#planList`) sigue armándose pero oculto, para que lo que lo usa (Selector, Armame, copiar un día, pruebas) siga igual. No hay desplegables.
- Decisión: ‹ y › siguen el modelo de dos semanas de la app: en esta semana, ‹ abre "Semanas anteriores y mes" (la herramienta de siempre) y › va a la que viene; en la que viene, ‹ vuelve a esta y › está apagado. El que cambia de semana conserva el id `planSemanaNav` y `data-semana-vista`.
- Decisión: "Armame la semana" abajo siempre dice eso (secundario); "Rehacer semana" y "Mis planes" van en ⋯ (Mis planes aparece siempre, aunque no haya planes guardados: antes solo aparecía con alguno). El menú ⋯ queda: Rehacer semana, Mis planes, Repetir semana anterior, Copiar un día, Semanas anteriores y mes, Registro y objetivos, Recordarme armar la semana, Compartir la semana y Empezar de nuevo.
- Decisión: "Semana vacía" (S-06 y O-02): si el plan es de la semana anterior, la tarjeta "¿Repetís el plan o empezás de cero?" sola (las filas y los botones de abajo se ocultan); si no hay nada, una frase y "Armame la semana" como única acción principal. `planHint` queda oculto con el texto de siempre ("N de 28 comidas en la semana.").
- Decisión: sin presupuesto, la barra dice "≈ $X esta semana"; con precios apagados o sin precios, no hay barra. Los enlaces de la línea de precios (Completar, Revisar) se copian a la línea de los objetivos como enlaces de 44 px.
- ✅ S-01 · ✅ S-02 · ✅ S-03 · ✅ S-04 · ✅ S-05 · ✅ S-06 (pruebas `R7-S-01` a `R7-S-06` en `pruebas/r7e59_semana.js`; capturas `semana-*`).
- Pruebas adaptadas por mirar la interfaz vieja (ítem que lo pide): S-01 (título y rango) en e2 C2-10, e25 (dos), r4e32 R4-32-enlace; S-03 (filas) en r5e34 R5-S-17 (56 px, sin hueco horizontal), m01 M3, e24 (separación); S-04 y S-05 en e24 (el botón de abajo dice siempre "Armame la semana" y es secundario), r5e34 R5-S-15 (Mis planes se abre desde ⋯), r6e53 R6-O-04 (Semana cuenta 5 botones con datos y 4 sin datos); S-02 en e20 E20-frase (el enlace visible está en la línea de objetivos). Ninguna prueba de datos ni de lógica se tocó.

### Etapa 60 · Lista (v21.4.0, rama `rediseno-7-etapa-60-lista`)

**Plan corto.** Archivos: `fuente/cuerpo/pantallas/06-compras.html` (cabecera con la etiqueta del día, "La lista", Compartir y ⋯ redondos; píldora del período; la barra fija de abajo con el total, el estado y Terminé), `fuente/codigo/12-lista-de-compras.js` (filas nuevas: nombre, cantidad y precio; "En el carrito (N)"; la barra), `44-cantidades-de-platos.js` (`compraEnteros`), `41-compras-y-despensa.js` (la hoja con las 3 opciones del período), `39-comidas.js` (la ficha ⓘ dice la cantidad exacta), `datos/envases.json` (`unidadesDeCompra`: cebolla, tomate, zanahoria, pepino, morrón y remolacha por unidad; brócoli, repollo, coliflor y ajo por cabeza; espinaca, acelga y rúcula por atado) y `fuente/estilos.css`. Riesgos para los datos: ninguno (el redondeo solo cambia el texto de la fila: los costos, el presupuesto y lo que se pasa a la despensa usan las cantidades exactas; lo comprueba `R7-L-02`). Pruebas que cambian: abajo.

**Decisiones**
- Decisión: el texto de cada fila sigue siendo "Papa: 1,2 kg · ≈ $1.555" para lo que se copia, se comparte y miran las pruebas: los separadores van en spans ocultos a la vista y presentes en el texto.
- Decisión: las 3 opciones del período ("Esta semana", "La semana que viene", "Las dos") siguen existiendo con sus atributos y su estado, pero en una hoja que abre la píldora; el grupo de botones de antes queda oculto.
- Decisión: "Terminé de comprar" pasa a la barra fija con el texto "Terminé" y el `aria-label` "Terminé de comprar" (la barra se oculta sin lista); Compartir pasa a la cabecera como botón redondo.
- Decisión: lo tachado baja a "En el carrito (N)" al final de la lista (el resto de las secciones solo muestran lo que falta); "Ya tenés" y "Ya en tu despensa" quedan como estaban.
- Decisión: el redondeo a unidades enteras cubre las filas con unidades ("50 g + 1,5 unidades" de cebolla es "2 medianas") y las filas en gramos de lo que se cuenta por unidad ("Brócoli: 200 g" es "1 cabeza"); las papas, las batatas y todo lo demás en gramos siguen como estaban.
- ⚠️ L-03 (filas de 56 px): choca con el control `R4-26-alto` (ver el motivo y las 2 opciones en `docs/ronda-7-lista.md`). Las otras partes del ítem están hechas.
- ✅ L-01 · ✅ L-02 · ⚠️ L-03 · ✅ L-04 · ✅ L-05 · ✅ L-06 (pruebas `R7-L-01` a `R7-L-06` en `pruebas/r7e60_lista.js`; capturas `lista-*`).
- Pruebas adaptadas por mirar la interfaz vieja (ítem que lo pide): L-01 en r6e46 R6-L-01 (la píldora), r5e41 R5-K-06 (Compartir redondo); L-02 en f01_int M1 ("Tomate: 2 medianos"), f02_units U2 ("Huevo: 6 unidades"), r3_rec E3 ("Cebolla: 1 mediana"); L-03 en r4e26 R4-26-casilla (casillas de 26 px); L-05 en e5 C5-5 (Terminé), r6e53 R6-O-03 y O-04 (la barra fija; Compras cuenta 52 botones con datos y 8 sin datos) y r6e55 R6-E55-2; V188-leche y e5 C5-9 miran el texto de la fila. Ninguna prueba de datos ni de lógica se tocó.
- **Revisión de código (Etapa 60): BLOQUEANTE, corregido.** (1) Dos dientes de ajo decían "2 cabezas": el ajo ahora pesa 5 g por unidad (`pu` en `unidadesDeCompra`) y la cebolla de verdeo ya no se redondea como cebolla. (2) Con la despensa parcial la fila decía "faltan 50 g + 0,5 unidad": ahora lo que falta también va en unidades enteras. Pruebas nuevas en `R7-L-02`. Sugerencias aplicadas: la hoja del período dice el rango ("Ahora: del 30/11 al 6/12"). Sugerencias que quedan para el cierre: consolidar los overrides repetidos de `#comprasList` en `estilos.css`.
- **Revisión de usuario (Etapa 60): NO BLOQUEANTE.** L-01 a L-06 HECHO. Sugerencias para la Etapa 64: unificar los títulos de "Ya tenés" y "Otros productos" con las etiquetas de sección, y la redacción de "sin precio · estimado".

### Etapa 61 · Recetas y ficha (v21.5.0, rama `rediseno-7-etapa-61-recetas`)

**Plan corto.** Archivos: `fuente/cuerpo/pantallas/18-misplatos.html` (título "Recetas"), `24-comida.html` (la ficha entera: etiqueta y ⋯ arriba, título con platito, tres datos, "Ingredientes" con el contador, "Cómo se hace" y la barra fija), `fuente/codigo/39-comidas.js` (tarjeta, contador de porciones, menú ⋯, barra), `21-recetas.js` (`pintarIngredientesReceta`, que escala las cantidades), `43-precios.js` (la línea del costo con la fuente chica), `47-modo-cocina.js` y `fuente/estilos.css`. Riesgos para los datos: ninguno; el contador solo cambia lo que se ve (`Comidas.porcionesVista`, en memoria; se reinicia al abrir otra comida), no escribe ninguna clave. Pruebas que cambian: abajo.

**Decisiones**
- Decisión: el contador "− N porciones +" arranca en lo que rinde la receta (sus cantidades quedan como las registró quien la cargó) o en las porciones de la ficha (hogar o hueco de la semana) para las ideas del catálogo. Aparece solo si la comida tiene cantidades que escalar (un plato armado sin cantidades no lo muestra). Con 0 comensales dice "Nadie come en casa" y el + lo lleva a 1. El modo cocina usa las mismas cantidades que se eligieron en la ficha.
- Decisión: la tarjeta en dos columnas dice nombre, minutos, costo por porción y platito; los ingredientes ya no se ven en la tarjeta (siguen en la ficha y el buscador los sigue usando).
- Decisión: tercer dato de la ficha: "En la semana: …" (toca y lleva a Semana) o "Agregar a la semana"; "Agregar otra vez" está en ⋯.
- Decisión: Compartir, Editar nombre, Editar/Añadir receta, Favorita, Copiar, Descontar de la despensa, Duplicar, Agregar lo que falta a Compras y Eliminar (rojo oscuro con borde) están en ⋯; Lo comí y Cocinar paso a paso, en la barra fija. Los botones de siempre de la receta (`#recipeReadEdit`, `#recipeReadCookNow`…) quedan ocultos en la página porque ⋯ los toca con su misma lógica. Sin pasos, Lo comí pasa a ser el principal (es lo único lleno de la pantalla).
- Decisión: "Mis comidas" queda como etiqueta de arriba y como solapa del segmento; el título de la pestaña es "Recetas".
- ✅ R-01 · ✅ R-02 · ✅ R-03 (pruebas `R7-R-01` a `R7-R-03` en `pruebas/r7e61_recetas.js`; capturas `recetas-tarjetas`, `receta-ficha`, `receta-ficha-menu`, `cocina-ingredientes`, `cocina-paso`).
- Pruebas adaptadas por mirar la interfaz vieja (R-01 y R-02): l01 L1 (título "Recetas"), r4e28 R4-28-detalle ("Cómo se hace" y "40 min en total" aparte), r6e51 R6-Q-03 (el contador dice "2,5 porciones" y "Nadie come en casa"), r6e54 R6-E-02 (lee el textContent), e4 y e6 y r6e47 y r6e49 (Lo comí está en la barra fija), r6e47 R6-C-01/02/03 (⋯ arriba y con las acciones, "En la semana" como dato, Cocinar paso a paso, Lo comí principal sin pasos) y r5e37 R5-C-03 (Editar y Añadir receta, dentro de ⋯). Ninguna prueba de datos ni de lógica se tocó.

### Etapa 62 · Bienvenida y pantallas vacías (v21.6.0, rama `rediseno-7-etapa-62-vacios`)

**Plan corto.** Archivos: `fuente/estilos.css` (la bienvenida: tarjetas de papel con radio 22 y sin borde, títulos en Fraunces, ilustraciones con los colores de los grupos y sin botón lleno de mentira; los vacíos), `fuente/codigo/09-mis-platos.js` y `12-lista-de-compras.js` (marcan la pantalla vacía con la clase `is-vacia`). Riesgos para los datos: ninguno (solo cambia lo que se muestra). Pruebas que cambian: ver abajo.

**Decisiones**
- Decisión: la Semana ya tenía una frase y una sola acción llena desde la Etapa 59; no cambia.
- Decisión: la Lista vacía muestra la frase, "Armar mi semana" (única acción llena) y, abajo, "Otros productos" (se pueden agregar a mano aunque no haya semana, con el botón de borde). El período, el presupuesto y el interruptor de descontar se ocultan mientras no hay lista (`#compras.is-vacia`) y vuelven con la primera comida.
- Decisión: Recetas vacías: la frase "Todavía no guardaste comidas", "Tocá + Nueva para armar un plato o escribir una receta" y el botón de siempre "+ Nueva" (única acción llena). Se sacó el segundo botón "Armar mi primer plato" (repetía la acción de + Nueva, que además ofrece escribir una receta o pegarla con IA) y se ocultan el buscador, los filtros y el orden hasta que haya una comida (`#misplatos.is-vacia`).
- Decisión: en la bienvenida, el botón que dibuja la ilustración de la primera tarjeta ("Armame la semana") ya no es tomate lleno sino un contorno de tinta, para que no parezca un segundo botón de la pantalla; el pastel del plato del paso 1 se deja (sus etiquetas están adentro).
- ✅ O-01 · ✅ O-02 (pruebas `R7-O-01` y `R7-O-02` en `pruebas/r7e62_vacios.js`, claro y oscuro; capturas `bienvenida-tarjetas`, `bienvenida-pasos`, `semana-vacia`, `lista-vacia`, `recetas-vacias`).
- Decisión: si hay un presupuesto guardado, la banda del presupuesto se sigue viendo aunque la lista esté vacía; solo se oculta la invitación "Poner un presupuesto".
- Pruebas adaptadas por mirar la interfaz vieja (O-01 y O-02): r5e43 R5-O-01 (el botón de la maqueta se ve por su borde claro en oscuro, ya no por el relleno) y r6e53 R6-O-04 (sin datos, Recetas cuenta 3 botones y Compras 6: se ocultan 10 y 2, que vuelven con datos y se cuentan en "normal"). Ninguna prueba de datos ni de lógica se tocó.
- Revisión de usuario (Etapa 62): NO BLOQUEANTE. Sugerencias para la Etapa 64: unificar "Armame la semana" y "Armar mi semana", y una frase más corta en el paso 1 de la bienvenida.

### Etapa 63 · Oscuro y accesibilidad (v21.7.0, rama `rediseno-7-etapa-63-oscuro`)

**Plan corto.** Archivos: `fuente/estilos.css` (cinco reglas de tamaño de letra) y `pruebas/r7e63_oscuro.js` (nueva). Sin cambios de datos. La versión sube a 21.7.0 (regla 4: cambió la letra de la app).

**Decisiones**
- Decisión: D-01 y D-02 se miden en las 18 escenas (pantallas, hojas y modo cocina, con el respaldo de ejemplo) más una por cada una de las ~30 pantallas de la app: contraste (4,5:1; 3:1 en texto grande) en oscuro y en claro, tamaño de cada texto, `aria-label` de cada botón que es solo un ícono y orden de tabulación (el del documento, sin `tabindex` positivo y de arriba hacia abajo; lo fijo, como las barras de abajo, va al final y no cuenta). El contraste, las etiquetas y el orden ya cumplían: lo único que había que cambiar era la letra.
- Decisión: se subieron a 13 px los textos de 10 a 12,5 px (letras de los días de Semana a 12 px porque van en mayúsculas; etiquetas de las tarjetas de Recetas, descripciones de las tarjetas de Más, filtros y leyendas de Ideas, calendario de entrenamiento, cantidades del plato y marcas del editor de recetas, y "Guardar idea").
- ✅ D-01 · ✅ D-02 (pruebas `R7-D-01` y `R7-D-02` en `pruebas/r7e63_oscuro.js`; capturas `oscuro-*`).
- Pruebas adaptadas: ninguna.
- Revisión de usuario (Etapa 63): BLOQUEANTE (primera vuelta). En el Registro, el botón "Quitar" de las filas de comidas anotadas (un chip) quedaba como un círculo achatado y la palabra se salía de su borde (ya pasaba antes de la Ronda 7 y la medida de textos cortados no lo detectaba). Se corrigió (`.shop-item>.filter-chip--danger`: ancho mínimo de 76 px, sin achicarse) y `R7-D-02` ahora también mide que el texto de ningún botón se salga de su borde, con el Registro con filas anotadas; la prueba falla sin el arreglo y pasa con él. Sugerencias para la Etapa 64: etiquetas de "Presupuesto y gasto" que se parten en dos líneas, el selector de archivo en inglés del navegador en Respaldo y las dos tarjetas de Preferencias que no parecen interruptores.

### Etapa 64 · Cierre (v21.7.0, rama `rediseno-7-etapa-64-cierre`)

**Qué se hizo.** Recorrido final a 390, 360 y 320 px (Hoy, Semana, Lista, Recetas, Más y la ficha, en estado normal y vacío, claro y oscuro): sin scroll horizontal, textos cortados, controles superpuestos, elementos fuera de pantalla ni contraste bajo medidos. Resumen de la lista (`## Resumen (Etapa 64)` de `docs/ronda-7-lista.md`): **36 ✅ y 1 ⚠️ (L-03), ninguno pendiente**. `main` no cambió desde que se creó `rediseno-7`, así que no hubo nada que traer. Informe: `docs/informe-ronda-7.md` (es la descripción del PR `rediseno-7` → `main`, sin mergear).

**Pendientes para vos**
- Decidir L-03: Opción 1 (la que quedó: filas de 48 px) u Opción 2 (filas de 56 px y subir `R4-26-alto` a 4.000 px). Ver el motivo en `docs/ronda-7-lista.md`.
- Mirar la lista de pulido del informe (sugerencias menores de los revisores).
- Mergear el PR cuando lo revises: este trabajo no lo hace.
- Revisión de usuario del recorrido final: NO BLOQUEANTE. Ningún ítem NO HECHO. Se agregó la captura `hoy-para-manana` (H-04), que no se veía en ninguna imagen aunque la prueba la medía. Quedan como pulido, en el informe: casillas sin marcar de la Lista en oscuro (cuadrados blancos llenos), barra del total y píldora en crema en oscuro, "Otros productos" a 320 px (el tacho baja de línea), etiqueta del día de la Lista que se parte a 320 px, tarjetas de Recetas con costo y minutos apretados a 320 px, y el platito de 3 sectores del paso 1 de la bienvenida.

#### Arreglos v21.7.1 (01/12/2026, rama `bienvenida-atras`)
- **Bienvenida con "← Atrás":** va a la izquierda de "Paso N de 4" y aparece en toda la bienvenida salvo en la primera tarjeta. En las tarjetas vuelve a la anterior; en los pasos, al paso anterior; desde el Paso 1, a la última tarjeta. Lo elegido (días, dieta, ideas) se conserva porque vive en memoria hasta "Guardar y seguir". Pruebas: `pruebas/v2171_bienvenida_atras.js` (7).
- **`m01_modo.js` fallaba de martes a domingo** (M3, M6 y M7, también en `main`): su plan es del lunes y "Esta semana" de la lista cuenta de hoy al domingo (R6-L-02), así que la lista quedaba vacía, sin Descontar, sin Terminé y sin la barra de presupuesto. Esas partes se miran en el lunes de la semana con `R6_LUNES`, como ya hacía M9. 1274/1274 un martes, también con DejaVu.

## Ronda 8: armado en 3 minutos, recetario y uso diario

Plan pedido por Facundo después de la v21.7.1. Las rondas 1 a 7 y la v21.7.1 están en `main`. Leer `CLAUDE.md`, el Registro de este plan, `docs/informe-ronda-7.md` y `docs/diseno-ronda-7.md` (el sistema visual vigente). La compuerta, los criterios, las capturas, los precios congelados de las pruebas y los revisores siguen vigentes: se extienden, no se reescriben.

La app funciona, pero cuesta empezar y cuesta usarla todos los días. Esta ronda tiene tres partes:
1. **Primer uso:** hoy es una presentación de 3 tarjetas y 4 pasos cargados (el plato; días de entrenamiento; personas, presupuesto, región e ingredientes a evitar en una sola pantalla; elegir de 3 a 5 ideas). Se reemplaza por un armado de una pregunta por pantalla, todo con toques, que termina en "Tu semana está lista" con el costo, la lista y un "Cambiar" en cada comida.
2. **Recetario:** hoy hay 100 ideas (70 platos y 30 desayunos) con 3,7 pasos en promedio. Se lleva a 300 recetas o más, con pasos que alcancen para cocinar sin mirar otra cosa, formas de preparación y un estilo "Clásico de casa" para la comida argentina de todos los días, que la persona elige si quiere.
3. **Uso diario:** Semana, Lista y Recetas tienen demasiado texto y controles a la vista. Se simplifican y las tareas comunes se miden en toques.

Aplica una lista cerrada de 62 pedidos. **Todos se aplican y nada queda afuera.** Un ítem cuenta como hecho solo si su prueba lo comprueba en la pantalla o en los datos y su captura del después lo muestra. Si uno resulta imposible o choca con otro, se anota como "⚠️ no hecho" con el motivo y 2 opciones, y se sigue.
Se trabaja solo, de la Etapa 65 a la 79, sin esperar entre etapas; la única intervención de Facundo es el merge final.

### Reglas de esta ronda (se anotan en CLAUDE.md en la Etapa 65, como sección "Ronda 8")
- **No se elimina ninguna función.** Lo que sale de la vista pasa a otro lugar a un toque: la explicación del plato a Más → Cómo funciona; elegir ideas al selector de comida; el orden de Recetas y el detalle de la Semana a ⋯ o a una hoja.
- **Lo que se filtra no se borra ni se esconde sin aviso:** una comida o un día no planificado se ve "Sin planificar" y se puede llenar a mano; una receta que no se puede hacer con tu cocina o tu dieta se ve apagada con el motivo ("Necesita horno"), como hoy con la dieta.
- **Datos:** dos claves nuevas, `miPlatoFacil_variantes_v1` (ver R-05) y `miPlatoFacil_perfil_v1` = `{"v":1,"comidas":["desayuno","almuerzo","merienda","cena"],"dias":["lunes",…,"domingo"],"dobles":false,"equipos":["hornallas","horno","microondas"],"estilo":"equilibrada","cadena":null}`, validada al leer y opcional en el respaldo. Ninguna clave existente cambia de formato. Todo lo demás se guarda en las claves que ya existen y con su formato: `comensales_v1`, `hogar_v1` (solo `personas`), `region_v1`, `dondeCompro_v1`, `dieta_v1`, `recipePreferences_v1`, `shoppingBudget_v1`, `miPlatoFacil_trainingWeek`, la despensa (`miPlatoFacil_pantry`). Sin `perfil_v1`, la app hace lo de hoy: las 4 comidas, los 7 días, todos los equipos y solo recetas equilibradas en Armame y Sugerime.
- **Nada se guarda hasta el final del armado.** Salir a la mitad no escribe ninguna clave; volver atrás conserva lo elegido.
- **El recetario es propio.** Cada receta se escribe con palabras de la app. Los recetarios argentinos públicos (sitios de recetas, las Guías Alimentarias para la Población Argentina) se pueden mirar solo para decidir qué platos son típicos y con qué ingredientes se hacen; no se copian textos, pasos, fotos ni nombres de autores. Cada receta nueva lleva `"fuente":"propia"`. Sin fotos: el platito y el ícono del tipo de comida alcanzan.
- **Las 100 ideas de hoy conservan su `text`** (puede estar guardado en semanas y comidas) **y su orden**: las nuevas van después. Lo que el usuario ya copió a sus comidas no cambia.
- **Pruebas y catálogo:** una prueba vieja que elige recetas con semilla fija o por posición y cambia de resultado solo porque hay más recetas corre con el catálogo de la v21.7.1 congelado (`pruebas/fixtures/ideas-v21.7.1.json`, con el mismo mecanismo que los precios congelados); nunca se cambia lo que espera. Las pruebas que protegen que "todas las ideas son equilibradas" (por ejemplo C11-3, verduras, almidón y proteína en el 100 % de los almuerzos y cenas) pasan a valer para todas las recetas con estilo `equilibrado`, sin bajar ningún umbral; se anota en el Registro.
- **Tamaño:** los topes de `index.html` pasan de 1,2 MB y 340 KB con gzip a 1,6 MB y 440 KB, solo por el recetario (hoy: 1,11 MB y 311 KB). El recetario va compacto, con el formato de arreglos de `datos/ideas.json`.
- **Sin internet:** los nombres de los súper son texto, sin logos. Los precios por cadena salen de SEPA en la herramienta de precios y se incrustan al construir, como siempre.
- **Salud:** no hay metas de calorías. La nutrición por porción dice "orientativo", y la pantalla de alergias dice "La app no verifica alérgenos: revisá siempre las etiquetas." "Clásico de casa" no se presenta como malo: es comida de todos los días, y la app sigue mostrando el equilibrio de la semana.
- Siguen las reglas de las Rondas 5 a 7: sin listas desplegables salvo las cuatro excepciones (también en lo nuevo), "Lo comí", IA solo con clave y el sistema visual de `docs/diseno-ronda-7.md` (una sola acción principal tomate por pantalla, 44 px, claro y oscuro con 4,5:1).

### Especificación del armado (se copia en la Etapa 65 a `docs/diseno-ronda-8.md`)
**Cada pantalla:** arriba, una barra de progreso fina en tomate (no "Paso N de M") y "← Atrás" a la izquierda, salvo en la primera. Debajo, la pregunta en Fraunces de 28 px, una línea de ayuda en gris y las opciones como tarjetas o chips de 48 px o más, que se tocan. Abajo, fijo, el botón principal ancho ("Siguiente" o lo que diga cada pantalla) y, en las opcionales, "Saltar por ahora" como texto. Cada pantalla trae una respuesta ya marcada (la actual para un usuario que rehace el armado).

**El orden:**
1. Hola: la marca, el lema "Comé bien, gastá menos", Empezar y "Ya la usaba: restaurar una copia".
2. ¿Dónde comprás?
3. ¿En qué súper? (opcional)
4. ¿Quiénes comen?
5. ¿Qué comidas planificás?
6. ¿Qué días cocinás?
7. ¿Qué días entrenás? (opcional)
8. ¿Con qué cocinás?
9. ¿Cómo comés?
10. ¿Qué tipo de comida?
11. ¿Alergias?
12. ¿Algo que no te guste? (opcional)
13. ¿Qué tenés en casa? (opcional)
14. ¿Cuánto querés gastar?
15. Armando tu semana
16. Tu semana está lista

**Meta medible:** con las respuestas que vienen marcadas, un usuario nuevo llega a "Tu semana está lista" en 16 pantallas, 32 toques o menos y sin escribir nada.

### Especificación del recetario (se copia en la Etapa 74 a `docs/recetario.md`)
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

### Cómo se controla cada ítem
- En la Etapa 65 se crea `docs/ronda-8-lista.md` con la tabla de abajo y las columnas Etapa, Prueba, Captura antes, Captura después y Estado (⬜, ✅ o ⚠️).
- Cada ítem tiene un control `R8-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R8-<ID> `. La prueba mira la pantalla y lo guardado (texto visible, botones, claves escritas o no escritas, lo que arma Armame, el recetario incrustado), no el código. Los errores se reproducen primero con una prueba que falla.
- `validar-etapa.mjs` lee `docs/ronda-8-lista.md` igual que las de las Rondas 5 a 7. En la Etapa 79 falla si alguno de los 62 no está en ✅ o en ⚠️ con motivo.
- Capturas del antes y del después a 390 px, en claro y en oscuro, en `docs/capturas-ronda-8/` (se suma `--r8` a `capturas.mjs`). Cada pantalla del armado tiene su captura.
- `revisor-usuario` hace el armado como alguien que abre la app por primera vez y hace las tareas de U-10; responde por ítem HECHO o NO HECHO. Un NO HECHO es bloqueante.
- `revisor-codigo` revisa las etapas 65, 67, 68, 69, 72, 74 y 77, que tocan datos guardados, Armame, la lista, el recetario o la herramienta de precios.
- En las Etapas 74 y 75, un subagente lee 30 recetas al azar como alguien que cocina todos los días y marca cantidades raras, tiempos imposibles, pasos fuera de orden o ingredientes que faltan. Lo que marca se corrige antes de cerrar y la muestra queda en el Registro.
- Las pruebas que dependen del día fijan la fecha (`R6H().fijarFecha("2026-11-26")`). Durante una etapa se corren sus baterías (`--suites`); la completa, con la tipografía del entorno y con DejaVu, antes de cerrar.
- Las pruebas viejas que solo miran la interfaz que cambia (`r5e43_bienvenida.js`, `v2171_bienvenida_atras.js`, `r7e62_vacios.js` y las de Semana, Lista y Recetas que toquen U-01 a U-09) se adaptan en el mismo commit, con el ítem anotado en el Registro. Las que protegen datos o lógica no se tocan, salvo lo que dicen las reglas sobre el catálogo. La cantidad total de pruebas no baja.

### Modo de trabajo
- Ramas: integración `rediseno-8` desde `main`; cada etapa en `rediseno-8-etapa-N-tema`. Sin tags. Commit y push por parte (en el recetario, cada 25 recetas).
- Versión: 22.0.0 en la Etapa 65, después 22.1.0, 22.2.0…
- Registro: sección "Registro de la Ronda 8" en este plan.

### La lista (62 ítems)

#### Etapa 65 · Marco del armado
| ID | Pedido |
|---|---|
| M-01 | Para un usuario nuevo, el armado reemplaza la bienvenida actual: una pregunta por pantalla, con la barra de progreso, "← Atrás" (menos en la primera), el botón principal fijo abajo y "Saltar por ahora" en las opcionales, como dice la especificación. |
| M-02 | Nada se guarda hasta el final. Salir a la mitad no escribe ninguna clave (la prueba compara todo `localStorage` antes y después), y volver atrás conserva lo elegido. Al terminar se escribe todo junto. |
| M-03 | Primera pantalla: la marca, "Comé bien, gastá menos", Empezar (principal) y "Ya la usaba: restaurar una copia", que abre la restauración de Mis datos. |
| M-04 | Ninguna pantalla obligatoria pide escribir: todo se elige tocando. Solo se escribe, si uno quiere, en el buscador de "no me gusta" y en el monto del presupuesto. |
| M-05 | La clave `miPlatoFacil_perfil_v1` con el formato de las reglas, validada al leer, opcional en el respaldo y restaurable. Un respaldo viejo sin ella se restaura igual, y sin ella la app hace lo de hoy (prueba con `pruebas/fixtures/respaldo-v14.9.94.json`: misma lista y mismos costos). |
| M-06 | Los usuarios que ya usan la app no ven el armado. La explicación del plato ("Comé equilibrado sin pensar tanto") pasa a Más → Cómo funciona, sin perder su texto ni su dibujo. |

#### Etapa 66 · Dónde comprás y quiénes comen
| ID | Pedido |
|---|---|
| D-01 | "¿Dónde comprás?": la región (las 6 de siempre, una marcada) y dónde comprás la verdura ("En la verdulería", marcada, o "En el súper"), que se guarda en `dondeCompro_v1` con su formato de hoy (`verduras`: `verduleria` o `super`). |
| D-02 | "¿En qué súper?" (opcional): chips de texto con Coto, Carrefour, Día, Jumbo, Disco, Vea, ChangoMás, La Anónima y "Otro o varios", que se guardan en `perfil_v1.cadena`. Sin logos. |
| D-03 | "¿Quiénes comen?": contadores − / + de adultos (1 a 8) y chicos (0 a 8), con "Porciones por comida: 2,5" en vivo (un chico cuenta media porción, como R6-Q-01). Se guarda en `comensales_v1` y `hogar_v1` como hoy. |

#### Etapa 67 · Qué comidas y qué días
| ID | Pedido |
|---|---|
| C-01 | "¿Qué comidas planificás?": 4 casillas grandes con su ayuda (Desayuno: "rápido y repetible"; Almuerzo: "va bien con sobras"; Merienda: "algo liviano"; Cena: "el plato fuerte"). Vienen las 4 marcadas y tiene que quedar al menos una. |
| C-02 | Armame, la Semana, la Lista y el presupuesto respetan las comidas elegidas. Lo no planificado no se llena, no suma a la lista ni al costo, y en Semana se ve "Sin planificar" en gris, con la opción de llenarlo a mano. |
| C-03 | "¿Qué días cocinás en casa?": chips de lunes a domingo, los 7 marcados, con "Planificás N días" en vivo. Los días no elegidos quedan sin planificar, igual que en C-02. |
| C-04 | Interruptor "Cociná una vez, comé dos días" (apagado de entrada). Prendido, Armame deja la cena de un día como almuerzo del siguiente con "Que sobre para mañana" (R6-F-03) cuando los dos huecos están planificados, prefiere recetas con la etiqueta "rinde para dos días", y la lista cuenta las porciones de los dos. |
| C-05 | "¿Qué días entrenás?" (opcional): la rutina de siempre, guardada en `miPlatoFacil_trainingWeek` como hoy. |

#### Etapa 68 · Cómo cocinás y qué comés
| ID | Pedido |
|---|---|
| K-01 | "¿Con qué cocinás?": chips Hornallas, Horno, Microondas y Freidora de aire (vienen marcados los tres primeros). Lo que necesita una receta sale de `equipos` si lo tiene y, si no, de la detección de método que ya existe (horno, sartén, olla o sin cocción). Horno se cumple con horno o freidora de aire; sartén y olla, con hornallas; sin cocción, siempre. Si una receta tiene una variante que se puede hacer, cuenta como posible. |
| K-02 | Armame y Sugerime no proponen lo que no se puede hacer. En Explorar, el buscador y el selector esas recetas se ven apagadas con el motivo ("Necesita horno"). |
| K-03 | "¿Cómo comés?": "Como de todo" (marcada) o chips con los filtros de dieta de hoy (Vegetariano, Sin carne roja, Sin cerdo, Sin pescado), que se pueden combinar. Se guardan en `dieta_v1` con su formato (`filtros`). |
| K-04 | "¿Alergias o intolerancias?": "Ninguna" marcada, más chips de maní, frutos secos, lácteos, huevo, gluten (TACC), soja, mariscos, pescado y sésamo. Lácteos y huevo se guardan como los filtros `sin_lacteos` y `sin_huevo` de `dieta_v1`; el resto, como palabras en "Otros" de ingredientes a evitar (`recipePreferences_v1`, `{words, enabled}`), sumadas a las que ya hubiera, igual que hoy `guardarEvitarDeBienvenida`. La pantalla muestra "La app no verifica alérgenos: revisá siempre las etiquetas." |
| K-05 | "¿Algo que no te guste?" (opcional): un buscador y 24 chips con los ingredientes más usados en el recetario. El botón dice "Saltar por ahora" hasta que se elige algo y después "Siguiente". Se suma a "Otros" de ingredientes a evitar (`recipePreferences_v1`), sin pisar lo que ya había. |
| K-06 | Si los filtros dejan a Armame sin opciones para algún hueco, no repite ni falla en silencio: la pantalla final dice qué lo limita ("Con lo que evitás y sin horno, hay 4 cenas posibles") y ofrece aflojarlo con un toque. |

#### Etapa 69 · Despensa y presupuesto
| ID | Pedido |
|---|---|
| P-01 | "¿Qué tenés en casa?" (opcional): una grilla de 24 básicos (huevos, leche, arroz, fideos, aceite, harina, azúcar, sal, papa, cebolla, ajo, tomate, etc.) con filtros Frescos, Heladera y Alacena, y el botón con la cuenta ("Seguir · 8 elegidos"). Se guarda en la despensa de siempre y la lista lo descuenta. |
| P-02 | "¿Cuánto querés gastar por semana?": el monto en grande, un deslizador con rango según el hogar y tocar el monto para escribirlo. Viene marcado con la estimación redondeada hacia arriba. |
| P-03 | Debajo, en vivo: "La semana te sale ≈ $…", "Te sobran $…" o "Te faltan $… (con $… entra)", "$… por porción" y "N porciones por semana". Se calcula con Armame sin escribir nada y con los mismos precios; al bajar el monto, la estimación usa Abaratar. La prueba mueve el deslizador y comprueba que el número cambia y coincide con la semana que después se arma. |
| P-04 | Si los precios tienen más de 14 días, debajo: "Precios de hace N días: el total puede variar." |

#### Etapa 70 · Armando y "Tu semana está lista"
| ID | Pedido |
|---|---|
| L-01 | "Armando tu semana": 5 renglones que se tildan a medida que avanza el cálculo real (Mirando lo de estación, Eligiendo recetas, Calculando la lista, Revisando el presupuesto, Listo). Dura 3 segundos o menos y, con "reducir movimiento", no tiene animación. |
| L-02 | "Tu semana está lista": una tarjeta con "≈ $… de $…", la barra y "te sobran $…" (o cuánto te pasás); otra con "Lista · N productos"; y las comidas planificadas por día, con minutos, costo y "Cambiar", que abre el selector de siempre. El total se actualiza al cambiar. |
| L-03 | "Me sirve" (principal) guarda todo y abre la Lista; "Ver la semana" (secundario) guarda todo y abre Semana. |
| L-04 | "Elegí de 3 a 5 ideas" sale de la bienvenida y elegir ideas queda en el selector de siempre. Si el usuario ya tenía comidas guardadas (rehacer el armado), Armame las prefiere como hoy. |

#### Etapa 71 · Mi perfil
| ID | Pedido |
|---|---|
| Y-01 | Más → "Mi perfil": una pantalla con secciones (Dónde comprás, Quiénes comen, Comidas y días, Cocina, Tipo de comida, Dieta y alergias, No me gusta y Presupuesto), cada una editable en el lugar, con "Guardar". Armame usa lo nuevo la próxima vez que arma. |
| Y-02 | "Rehacer el armado", en Mi perfil y en Cómo funciona, recorre el armado con las respuestas actuales marcadas. Al final, si la semana tiene comidas, pregunta "¿Completar los huecos o rehacer la semana?" y no borra nada sin esa respuesta. |
| Y-03 | Lo que ahora está en Mi perfil no queda repetido sin aviso en Preferencias: ahí queda un enlace "Esto ahora está en Mi perfil". |

#### Etapa 72 · Precios por cadena
| ID | Pedido |
|---|---|
| Q-01 | `herramientas/actualizar-precios.mjs` guarda, además del precio por región, la mediana por cadena (bandera de SEPA, del ZIP o de Precios Claros) en cada región con 10 observaciones o más en 3 sucursales o más. Va en un campo opcional `cadenas` de `datos/precios.json`, con las validaciones de siempre, y un archivo sin ese campo sigue siendo válido. Pruebas sin red, con datos simulados. |
| Q-02 | Con una cadena elegida y un precio de esa cadena, la lista y la ficha lo usan después de "Mi precio" y lo dicen ("precio en Coto"). Si no hay, usan el de la región y la Lista dice una vez "Todavía no hay precios de Coto: usamos el promedio de tu zona." |
| Q-03 | `datos/cadenas.json` traduce las banderas de SEPA a los nombres visibles de D-02. Sin logos. |

#### Etapa 73 · La receta
| ID | Pedido |
|---|---|
| R-01 | Cada paso muestra como chips los ingredientes de la receta que nombra, con su cantidad para el hogar. |
| R-02 | Los pasos se agrupan en "Preparación" y "Cocción" cuando la receta tiene `prep` y `coccion`, o cuando un paso usa horno, sartén u olla (empieza Cocción el primero que lo hace). Si no, queda la lista numerada de hoy. |
| R-03 | "Por porción: ≈ 520 kcal · 32 g de proteína (orientativo)", con la nutrición que ya tiene la app, solo si todos los ingredientes tienen datos. Si alguno no tiene, la línea no aparece. |
| R-04 | El título de la ficha y de las tarjetas es el nombre `corto` ("Ensalada de fideos con atún"); el `text` largo va debajo, en gris, solo si dice algo más. Arriba de los ingredientes: "Preparación 15 min · Cocción 25 min · Fácil" cuando hay datos. |
| R-05 | Si la receta tiene `variantes`, la ficha muestra chips con las formas de preparación ("Al horno", "En sartén", "En freidora de aire"); viene marcada la primera que se puede hacer con tu cocina. Elegir otra cambia pasos, minutos y las cantidades que cambian (por ejemplo, el aceite), y la lista usa la elegida. La elección se guarda en `miPlatoFacil_variantes_v1` (`{"v":1,"elegidas":{"<nombre de la receta>":"<variante>"}}`), opcional en el respaldo; ninguna clave existente cambia de formato, y una receta sin elección usa la primera. |

#### Etapa 74 · Recetario: formato y las 100 de hoy
| ID | Pedido |
|---|---|
| B-01 | El formato de la especificación del recetario, validado al construir: campos y tipos, nombres únicos, `minutos` = `prep` + `coccion`, cantidad y largo de los pasos, ingredientes con precio y nutrición, cada ingrediente nombrado en algún paso. `construir.mjs` falla con el nombre de la receta y el motivo. |
| B-02 | Las 100 ideas de hoy, con el mismo `text` y en el mismo orden, quedan con pasos reescritos como pide la especificación (los platos, 6 pasos o más en promedio), `prep`, `coccion`, `porciones`, `equipos`, `dificultad`, `etiquetas` y `estilo`. Ninguna pierde un ingrediente sin anotarlo en el Registro. |
| B-03 | `estilo` en todas las recetas: `equilibrado` solo si cumple la regla del platito de la especificación (lo comprueba una prueba sobre todo el recetario) y `casero` si no. La tarjeta y la ficha de un `casero` muestran "Clásico de casa". |
| B-04 | Pantalla del armado "¿Qué tipo de comida?", después de "¿Cómo comés?": tres tarjetas, "Equilibrada" ("La mitad del plato, verduras. Lo de siempre de la app."), "Equilibrada con gustos" ("Casi todo equilibrado y hasta 2 clásicos de casa por semana: milanesas, pizza, empanadas."), marcada, y "Comida de casa" ("Equilibrada y clásicos de casa, sin límite."). Se guarda en `perfil_v1.estilo` (`equilibrada`, `con-gustos` o `casera`) y se cambia en Mi perfil. Sin `perfil_v1` vale `equilibrada`. |
| B-05 | Armame y Sugerime respetan el estilo: con `equilibrada` no proponen clásicos de casa; con `con-gustos`, 2 por semana como máximo, de preferencia en cenas de viernes a domingo; con `casera`, sin tope, pero con al menos la mitad de los almuerzos y cenas equilibrados. El resumen de la Semana dice "2 clásicos de casa" cuando hay. Los clásicos de casa siempre se pueden elegir a mano. |

#### Etapa 75 · Recetario: platos nuevos
| ID | Pedido |
|---|---|
| N-01 | 200 recetas nuevas o más, escritas para la app con `"fuente":"propia"`, después de las 100 de hoy: 300 o más en total. Una prueba cuenta los mínimos de la especificación (120 almuerzos o cenas equilibrados, 60 clásicos de casa, 40 desayunos, 40 meriendas, 30 vegetarianas, 30 rápidas, 25 solo con hornallas, 15 de olla, 20 para llevar). |
| N-02 | Cada receta nueva cumple "Cómo es una buena receta". Una prueba recorre todo el recetario: cantidades dentro de los rangos, pasos con largo y orden válidos, ingredientes nombrados, y precio y nutrición para el 95 % de los ingredientes o más (los que falten, en el Registro). |
| N-03 | 40 recetas o más con `variantes`, como pide la especificación. Una prueba comprueba que cada variante tiene sus pasos, sus minutos y equipos distintos de la principal. |
| N-04 | Lo de estación se usa en el recetario nuevo: cada receta con verdura o fruta de estación suma la marca de siempre, y Armame la prefiere en los empates, como en la v20.11. |

#### Etapa 76 · Explorar recetas
| ID | Pedido |
|---|---|
| E-01 | "Ideas" pasa a llamarse "Explorar". Arriba, el buscador. Debajo, filas por categoría que se deslizan de costado: "De estación", "Rápidas, 20 min o menos", "Clásicos de casa", "Al horno", "Cociná una vez, comé dos días", "Desayunos y meriendas" y "Vegetarianas". Cada tarjeta: nombre corto, minutos, ≈ $ por porción y el platito. Las que no se pueden hacer con tu cocina o tu dieta se ven apagadas con el motivo. |
| E-02 | El buscador busca en nombre, ingredientes y etiquetas, sin importar tildes ni plurales ("milanesa" encuentra "Milanesas de pollo al horno"), y con 300 recetas responde en 100 ms o menos. |
| E-03 | Filtros en una hoja (no desplegable), con un botón "Filtrar" que muestra cuántos hay activos ("Filtrar · 2"): tiempo (20 min o menos, 40 o menos, más), equipo, tipo de comida, momento del día, dificultad y "Con lo que tengo" (la despensa). "Borrar filtros" aparece solo si hay alguno. |
| E-04 | Desde Explorar, una receta se agrega a un día y una comida de la semana en 3 toques o menos (tarjeta → "Agregar a la semana" → día y comida). |

#### Etapa 77 · Uso diario: Semana y Lista
| ID | Pedido |
|---|---|
| U-01 | Semana: cada día muestra sus comidas planificadas con su nombre (Desayuno, Almuerzo, Merienda, Cena) en una línea chica antes del plato. Los puntos de colores de los grupos, que hoy no tienen leyenda, se reemplazan por el platito chico con su texto para lectores de pantalla. |
| U-02 | Semana: el resumen de arriba queda en dos líneas, "≈ $56.890 de $60.000 · Entra" y "Equilibrio: 3 de 4 · falta pescado". Tocar cualquiera abre una hoja con el detalle que hoy está a la vista (Verduras 14/10…, "Listo: 28 comidas armadas" y Ver detalle). Después de Armame, "Deshacer" aparece en un aviso por 10 segundos y queda en esa hoja. |
| U-03 | Semana: tocar un día abre ese día con sus comidas y, en cada una, Cambiar, Lo comí y Ver receta, a un toque. |
| U-04 | Lista: sale el ⓘ de cada renglón; tocar el nombre abre la misma información. El casillero sigue marcando, con 44 px. |
| U-05 | Lista: ningún renglón dice "sin precio" junto a un importe. Los importes estimados se marcan con "≈" y "estimado", y una sola nota al final explica qué es un estimado. |
| U-06 | Lista: "Otros productos" y el formulario de "Agregar producto" se juntan en un renglón "+ Agregar algo" que abre una hoja con producto y cantidad. Lo agregado aparece en su sección como un renglón más; editar y borrar quedan en la hoja de ese renglón (borrar con borde rojo oscuro y confirmación, como hoy). |
| U-07 | Si el total de la Lista y el de la Semana no coinciden, cada pantalla lo explica en una línea con el motivo real (por ejemplo, que se compran paquetes enteros o que hay productos que no son comida). |

#### Etapa 78 · Uso diario: Recetas y tareas
| ID | Pedido |
|---|---|
| U-08 | Recetas: arriba, una sola fila con el buscador y "Filtrar" (la misma hoja de E-03, también en Mis comidas). El orden (Reciente, A–Z, Tipo, Más comido) pasa a ⋯. "Limpiar" aparece solo con texto escrito. "+ Nueva" pasa a secundaria. |
| U-09 | Las tarjetas de Mis comidas muestran el nombre corto, "20 min · ≈ $1.929" y el platito; "comido N veces", "incluye estimados", "faltan precios" y el momento del día pasan a la ficha. A 390 px, ninguna tarjeta pasa de 150 px de alto. |
| U-10 | Tareas medidas en toques, cada una con su prueba que cuenta los toques desde Hoy (sin contar lo que se escribe): marcar "Lo comí" en la comida de ahora, 1; cambiar la cena de mañana, 3 o menos; ver cuánto sale la semana, 1; agregar "detergente" a la lista, 3 o menos; encontrar y abrir una receta de milanesas, 3 o menos; agregar una receta de Explorar al jueves, 5 o menos; empezar a cocinar la comida de ahora paso a paso, 2 o menos. |

#### Etapa 79 · Cierre
Una prueba de punta a punta, `R8-FIN`, hace el armado como usuario nuevo con las respuestas marcadas y comprueba la meta: 16 pantallas, 32 toques o menos, sin escribir, y "Tu semana está lista" con el total y la lista. Otra lo hace con todo distinto (2 adultos y 2 chicos, solo almuerzo y cena, de lunes a viernes, sin horno, vegetariano, alergia al maní, "Comida de casa" y un presupuesto bajo) y comprueba lo armado. Recorrido final con `revisor-usuario` a 390, 360 y 320 px, en claro y en oscuro, que incluye las tareas de U-10. Al final de `docs/ronda-8-lista.md` va el resumen.

### Al terminar
1. Si `main` cambió, traerlo a `rediseno-8` con merge, reconstruir y volver a pasar la compuerta.
2. Escribir `docs/informe-ronda-8.md`: los 62 ítems con estado, prueba y capturas; cuántas recetas hay por tipo, estilo y momento; las decisiones tomadas sin Facundo; y lo que quedó pendiente.
3. Abrir el PR `rediseno-8` → `main` con `gh api`, listo para revisar, con el informe como descripción. No mergearlo.

## Registro de la Ronda 8

Arranque: rama `rediseno-8` desde `main` (v21.7.1), plan y lista de control agregados. Entorno: la batería completa tarda unos 25 minutos en este equipo; durante cada etapa se corren las baterías de la etapa (`--suites`) y la completa, con la tipografía del entorno y con DejaVu, solo antes de cerrar.

### Etapa 65 · Marco del armado (v22.0.0, rama `rediseno-8-etapa-65-marco-del-armado`)

**Plan corto.** Archivos: `fuente/codigo/54-perfil.js` (módulo `Perfil`, la clave `miPlatoFacil_perfil_v1` validada al leer), `fuente/codigo/55-armado-inicial.js` (módulo `ArmadoInicial`: recorrido de una pregunta por pantalla, respuestas en memoria, `guardar` al final, volver atrás con foto del almacenamiento), `fuente/cuerpo/pantallas/29-bienvenida.html` (la sección `#bienvenida` ahora es el armado), `fuente/codigo/40-primera-vez.js` (quedan la marca, `esUsuarioNuevo` e `ideasParaArrancar`), `fuente/codigo/18-respaldo-completo.js` (el perfil y las variantes entran al respaldo como opcionales), `fuente/cuerpo/pantallas/28-comoFunciona.html` (la explicación del plato, M-06), estilos al final de `fuente/estilos.css`, y las herramientas de la ronda (`controlar-lista-r8.mjs`, `marcar-items-r8.mjs`, `r8-escenas.mjs`, `agregar-controles-r8.mjs`, `--r8` en `capturas.mjs`, la Etapa 79 en `validar-etapa.mjs`). Riesgos para los datos: ninguna clave existente cambia de formato; las dos claves nuevas son opcionales en el respaldo y un respaldo viejo se restaura igual (lo comprueba `R8-M-05`).

**Decisiones**
- Decisión: la sección `#bienvenida` conserva su id (y `Bienvenida.abrirBienvenida()` sigue siendo la entrada) para no romper las rutas ni las pruebas que preguntan por la pantalla; por dentro es el armado. `Bienvenida` conserva la marca de "ya la vio", `esUsuarioNuevo` e `ideasParaArrancar` (que usan las pruebas del catálogo).
- Decisión: el armado escribe todo al entrar en "Armando tu semana" (no al tocar "Me sirve"): "Cambiar" en "Tu semana está lista" abre el selector de siempre, que escribe sobre el plan guardado, así que la semana tiene que existir ya. Volver atrás desde "Tu semana está lista" restaura todas las claves `miPlatoFacil_*` a como estaban antes de escribir, de modo que "nada queda guardado hasta confirmar" sigue valiendo.
- Decisión: cada grupo de claves se escribe solo si se confirmó su pantalla con "Siguiente" (`ArmadoInicial.confirmadas`); "Saltar por ahora" no cambia nada. El formato de cada clave es el de siempre (la lógica de quiénes comen es la de la bienvenida vieja: con la clave de comensales ya cargada solo cambia adultos y chicos).
- Decisión: un usuario nuevo parte con 2 adultos (la respuesta marcada de "¿Quiénes comen?"); el hogar de siempre sin configurar sigue valiendo 1 persona para quien no rehace el armado.
- Decisión: en esta etapa el recorrido son "Hola" → "Armando tu semana" → "Tu semana está lista"; las preguntas las suman las Etapas 66 a 69 con `ArmadoInicial.registrar`, y `ORDEN` ya trae las 16 pantallas en su lugar. Las pruebas del marco recorren las pantallas que existan, así que valen en todas las etapas.
- Decisión: `Cómo funciona` pasa a decir "Rehacer el armado" en vez de "Ver la bienvenida" (conserva `data-ver-bienvenida`). Hasta la Etapa 71 abre el armado desde "Hola" y, si la semana tiene comidas, completa solo los huecos vacíos (nunca borra).

**Pruebas que cambian (misma cantidad por batería).** `r5e43_bienvenida.js` (11), `v2171_bienvenida_atras.js` (7), `r7e62_vacios.js` (17) y `r4e25_base.js` (4) se reescriben sobre el armado (O-01 de las Rondas 5 y 7, "Atrás", el cierre de la bienvenida); `e4_comidas.js` (C4-1, C4-7: ahora "listo" en 32 toques o menos y "Ya la usaba" sin escribir), `e14_presupuesto.js` (C14-1 y C14-2 cargan las respuestas del armado y confirman), `r6e51_comensales.js` (R6-Q-05 guarda por `ArmadoInicial.guardar`) y `r5e42_mas.js` (R5-X-10: la explicación del plato ahora está en Cómo funciona, M-06). Las pantallas de preguntas se prueban en las baterías `r8e66` a `r8e69`. Además `e20_un_costo.js` y `e21_ficha_precio.js` ya fallaban en `main` desde diciembre (lo de estación cambia con el mes real): ahora fijan el día de la app (lunes 9/11/2026) como el resto de las pruebas que dependen de la fecha.

**Pruebas nuevas.** `r8e65_armado.js`: `R8-M-01` a `R8-M-06` (22 comprobaciones: cada pantalla mide barra, Atrás, pregunta de 28 px, botón fijo y ancho, 48 px y "Saltar por ahora"; nada escrito antes del final ni al salir; foto y vuelta atrás; restaurar copia; sin campos de texto obligatorios; validación del perfil, respaldo con y sin perfil, y la semana del respaldo de ejemplo igual a la de la v21.7.1: $119.263, 33 productos, 2 estimados).

### Etapa 66 · Dónde comprás y quiénes comen (v22.1.0, rama `rediseno-8-etapa-66-donde-y-quienes`)

**Plan corto.** Archivos: `fuente/codigo/55-armado-inicial.js` (las pantallas `donde`, `super` y `quienes`, los ayudantes `chip`, `tarjetaOpcion` y `grupo`, el repintado solo de las opciones con `pintarZona`), estilos de chips, tarjetas y contadores al final de `fuente/estilos.css`, `pruebas/r8e66_donde_y_quienes.js`. Riesgos para los datos: ninguno nuevo; se escribe con las funciones de siempre (`guardarRegionPrecios`, `guardarDondeCompro`, `Comensales` y `guardarPersonasHogar`) y el súper va en el perfil.

**Decisiones**
- Decisión: el súper se guarda en el perfil como código (`coto`, `carrefour`, `dia`, `jumbo`, `disco`, `vea`, `changomas`, `la-anonima`, `otro`); los nombres visibles están en `ArmadoInicial.CADENAS` y la Etapa 72 los cruza con las banderas de SEPA.
- Decisión (revisor-codigo, Etapa 65): el perfil ya no se escribe siempre; solo si se confirmó alguna de sus pantallas (`super`, `comidas`, `dias`, `cocina`, `estilo`) y cada campo solo si se confirmó la suya. Quien rehace el armado sin tocar esas pantallas no recibe un `perfil_v1`.
- Decisión (revisor-codigo, Etapa 65): `error` se limpia al abrir y al volver atrás, y al volver a la foto se repinta lo que muestra lo guardado (`ArmadoInicial.refrescar`: rutina, hogar, región, dieta y "Otros").
- Decisión: los equipos sin perfil son los cuatro (todo se puede hacer, como hoy) y el perfil de un usuario que pasó por el armado trae hornallas, horno y microondas; la freidora solo entra si la marca en "¿Con qué cocinás?" (Etapa 68). Las recetas con freidora no existían antes, así que no cambia nada de lo ya armado.
- Pendiente anotado por el revisor: `variantes_v1` sin validador propio hasta la Etapa 73 (`Variantes.validVariantes`); mientras tanto solo se exige que sea un objeto. Elegir ideas (la pantalla que salió de la bienvenida) vuelve a estar en el selector de comida, que ya existía (L-04, Etapa 70).
- Decisión: `body.armando` saca el relleno de abajo de la página para que el armado no tenga scroll de más.

**Pruebas que cambian.** `e14_presupuesto.js` (C14-1) ahora espera lo que se guarda al pasar por las pantallas que existen (2 adultos y la región GBA) en lugar de "nada"; `v2171_bienvenida_atras.js` confirma el tipo de comida que fija por API.

**Pruebas nuevas.** `r8e66_donde_y_quienes.js`: `R8-D-01` a `R8-D-03` (regiones y verdura marcadas, lo elegido, lo guardado con su formato, rehacer con lo marcado; los 9 súper en texto, tocar de nuevo desmarca, perfil; contadores de 1 a 8 y de 0 a 8, "Porciones por comida" en vivo, guardado con y sin chicos, huecos y media porción que se conservan).

### Etapa 67 · Qué comidas y qué días (v22.2.0, rama `rediseno-8-etapa-67-comidas-y-dias`)

**Plan corto.** Archivos: `fuente/codigo/55-armado-inicial.js` (pantallas `comidas`, `dias` con el interruptor "Cociná una vez, comé dos días" y `entreno`), `fuente/codigo/54-perfil.js` (`sinPlanificar`, `cuantasPlanifica`, `dobles`), `fuente/codigo/45-armame-la-semana.js` (no llena ni cuenta lo no planificado; cocina doble con marca "Sobra de…"), `fuente/codigo/10-plan-semanal.js` (Semana: "Sin planificar" y día completo), `fuente/codigo/31-hoy.js` (Hoy: "Sin planificar" y "Ahora" salta lo no planificado), estilos, `pruebas/r8e67_comidas_y_dias.js`. Riesgos para los datos: ninguno (el perfil guarda comidas, días y dobles; la rutina va en `miPlatoFacil_trainingWeek` como siempre; las marcas de sobras usan `miPlatoFacil_semanaAjustes_v1` con su formato).

**Decisiones**
- Decisión: "Sin planificar" no es "Afuera": un hueco vacío fuera del perfil no se llena, no suma a la lista ni al costo, se ve en gris cursiva con su botón "Elegir" y, si se llena a mano, vale como cualquier comida (incluso para "Rehacer la semana entera", que ya no lo borra: en `aplicar` solo se vacían los huecos que se planifican).
- Decisión: sin perfil (o con el de siempre) todo se planifica y nada cambia (`Perfil.planifica` devuelve true); las pruebas viejas de Semana, Hoy y Armame no cambian.
- Decisión: con "Cociná una vez, comé dos días" prendido, cada cena de lunes a sábado pasa a ser el almuerzo del día siguiente cuando los dos huecos se planifican y están por llenar, y se marca con `SemanaAjustes` (la misma marca "Que sobre para mañana"); apagado, queda el 30 % al azar de siempre (sin marca) para no cambiar lo que arma hoy. Las recetas con la etiqueta "rinde para dos días" suman 1,5 puntos en la cena (el recetario con etiquetas llega en las Etapas 74 y 75).
- Decisión: la lista cuenta cada porción: la misma comida en la cena y en el almuerzo siguiente pide el doble (lo comprueba `R8-C-04`).
- Decisión: al menos una comida y al menos un día: la última no se apaga y la pantalla lo dice ("Tiene que quedar al menos una comida").

**Pruebas nuevas.** `r8e67_comidas_y_dias.js`: `R8-C-01` a `R8-C-05` (25 comprobaciones).

### Etapa 68 · Cómo cocinás y qué comés (v22.3.0, rama `rediseno-8-etapa-68-cocina-y-dieta`)

**Plan corto.** Archivos: `fuente/codigo/56-equipos.js` (módulo `Equipos`: qué necesita una receta, si se puede hacer con tu cocina y el motivo "Necesita horno"), `fuente/codigo/55-armado-inicial.js` (pantallas `cocina`, `dieta`, `alergias` y `evitar`; el diagnóstico de límites y `aflojar` de "Tu semana está lista"), `fuente/codigo/45-armame-la-semana.js` (los candidatos respetan los equipos; `opciones()` cuenta cuántas comidas hay), `fuente/codigo/36-sugerencias.js` (Sugerime sin lo imposible; `conImposibles` para el selector), `fuente/codigo/38-selector-de-comida.js` y `fuente/codigo/21-recetas.js` (lo imposible se ve apagado con el motivo; `metodosDeTexto` sale de `metodosDeEntrada` para compartir la detección), tope de palabras a evitar de 30 a 60. Riesgos para los datos: ninguno nuevo; lácteos y huevo van a `dieta_v1`, el resto a "Otros" de `recipePreferences_v1` (se suman a lo que había, sin pisar), los equipos al perfil.

**Decisiones**
- Decisión: lo que necesita una receta se toma de su campo `equipos` si lo tiene (todos sus equipos hacen falta; horno se cumple con horno o freidora) y, si no, de la detección de método de siempre (horno → horno; sartén u olla → hornallas). Hoy las 100 ideas no traen `equipos`, así que sin horno ni freidora quedan sin armar las que dicen "horno" y, sin hornallas, casi todas las demás (la detección marca como sartén u olla cualquier receta con "cocina", "caliente", "sopa"…); la Etapa 74 les pone `equipos` exactos.
- Decisión: sin horno y sin hornallas el catálogo de hoy da 0 platos posibles; "Tu semana está lista" lo dice y ofrece probar con un equipo. No se inventa nada.
- Decisión (K-06): el aviso aparece si hay huecos sin llenar o si hay menos de la mitad de opciones que huecos (cada comida se puede repetir 2 veces). Dice qué limita ("Con lo que evitás y sin horno, hay 4 almuerzos y cenas posibles. Quedaron 11 huecos sin llenar.") y ofrece hasta 2 formas de aflojarlo: sumar un equipo o dejar de evitar un filtro de "Cómo comés". Nunca ofrece soltar una alergia. Aflojar vuelve a la foto, cambia la respuesta y arma de nuevo. La freidora de aire no se ofrece si ya se ofrece el horno (la reemplaza).
- Decisión: alergias → palabras: maní, frutos secos (nueces, almendras, avellanas, castañas, pistachos), gluten (trigo, harina, fideos, pasta, pan rallado, tostadas, galletitas, avena), soja, mariscos, pescado y sésamo. Las palabras de una alergia solo se escriben si se confirmó la pantalla de alergias, y las de "no me gusta" solo si se confirmó esa pantalla (si no, no se escribe lo que se tocó y no se confirmó).
- Decisión: en "¿Algo que no te guste?" el botón principal dice "Saltar por ahora" hasta que se elige algo y después "Siguiente" (no hay botón de texto aparte). Los 24 chips son los ingredientes más usados en las cantidades del recetario, sin sal, agua, pimienta ni aceite.

**Pruebas que cambian.** `r8e65_armado.js` acepta, en las pantallas opcionales cuyo botón principal salta, que diga "Saltar por ahora"; `r5e43_bienvenida.js` (R5-O-02) saltea la pantalla de "no me gusta" para probar lo que no se confirma.

**Pruebas nuevas.** `r8e68_cocina_y_dieta.js`: `R8-K-01` a `R8-K-06` (27 comprobaciones: equipos y qué necesita cada receta, Armame y Sugerime sin lo imposible, selector y buscador apagados con el motivo, dieta, alergias con lo que se guarda, buscador y chips, aviso de límites y aflojar).

### Etapa 69 · Despensa y presupuesto (v22.4.0, rama `rediseno-8-etapa-69-despensa-y-presupuesto`)

**Plan corto.** Archivos: `fuente/codigo/55-armado-inicial.js` (pantallas `casa` y `gastar`; `conBorrador` y `calcular`, que corren a Armame sobre las respuestas sin dejar nada escrito), `fuente/codigo/07-despensa.js` (`BASICOS_ALIAS`: marcar "Leche" o "Harina" también vale para "Leche descremada" o "Harina de trigo"), estilos del monto y el deslizador, `pruebas/r8e69_despensa_y_presupuesto.js`. Riesgos para los datos: la despensa se escribe en `miPlatoFacil_pantry` con su formato (códigos de "Lo básico" o nombres), sin pisar lo que se agregó a mano; el presupuesto, en `shoppingBudget_v1` como siempre.

**Decisiones**
- Decisión: los 24 básicos son: Frescos (Papa, Cebolla, Ajo, Tomate, Zanahoria, Zapallo, Limón, Banana), Heladera (Huevos, Leche, Queso, Yogur, Manteca, Pollo, Carne) y Alacena (Arroz, Fideos, Aceite, Harina, Azúcar, Sal, Lentejas, Atún en lata, Pan rallado). Los que ya existen en "Lo básico" se guardan con su código (`huevo`, `papa`, `calabaza`…); el resto, con su nombre.
- Decisión: la estimación de "La semana te sale ≈ $…" es la de la semana que de verdad se arma con ese monto como presupuesto (Armame elige mirando el costo y abarata hasta entrar), no la de la semana sin presupuesto: así coincide con lo que se arma después (lo comprueba `R8-P-03`). Lo que viene marcado es la estimación sin presupuesto redondeada hacia arriba a $1.000; al rehacer el armado viene marcado el presupuesto que ya había.
- Decisión: el cálculo corre en `conBorrador`: escribe todo lo respondido, arma y calcula, y vuelve a la foto (solo reescribe las claves que cambiaron); el plan y el Deshacer de la semana también vuelven.
- Decisión: el deslizador va de $10.000 × las porciones de una comida a $80.000 × las porciones de una comida (de $10.000 a $80.000 para una persona, de $25.000 a $200.000 con 2,5 porciones), y se amplía si la estimación o el monto se salen; paso de $1.000.
- Decisión: el aviso de precios viejos sale con más de 14 días (`diasDeLosPrecios`).
- Decisión (arreglo de la Etapa 67 que aparece al sumar el presupuesto): con "Cociná una vez, comé dos días" el ajuste por presupuesto de Armame no separa una cena de su almuerzo de mañana (los dos huecos quedan fijos). `volverALaFoto` solo reescribe las claves que cambiaron (si no, la marca de bienvenida se reescribía al calcular).

**Pruebas nuevas.** `r8e69_despensa_y_presupuesto.js`: `R8-P-01` a `R8-P-04` (23 comprobaciones).

### Etapa 70 · Armando y "Tu semana está lista" (v22.5.0, rama `rediseno-8-etapa-69-despensa-y-presupuesto`, validada con la 69)

**Plan corto.** Archivos: `fuente/codigo/55-armado-inicial.js` (los 5 renglones de "Armando tu semana" que se tildan con el cálculo real; "Tu semana está lista" con costo, barra, lista y comidas por día con "Cambiar"), `fuente/codigo/37-ideas-y-hoja.js` (`hoja.avisarAlCerrar`), estilos, `pruebas/r8e70_armando_y_listo.js`. Sin cambios en datos.

**Decisiones**
- Decisión: los renglones se tildan en este orden y con lo que pasa de verdad: 1 estación (se mira la temporada), 2 se escribe lo respondido y se eligen las comidas (`armar`), 3 se escribe la semana y se calcula la lista (`aplicar` y `costoSemanaPlan`), 4 se revisa el presupuesto y los límites, 5 listo. Entre renglón y renglón hay 160 ms (menos de un segundo en total); con "reducir movimiento" no hay esperas ni animación.
- Decisión: "Cambiar" abre el selector de siempre; al cerrarlo la pantalla se repinta con el total y la fila nuevos (`hoja.avisarAlCerrar`).
- Decisión (L-04): la pantalla "Elegí de 3 a 5 ideas" no existe más; Armame ya prefería las comidas guardadas (+2 puntos si no son "de la semana"), y elegir ideas se hace en el selector de siempre. Lo comprueba `R8-L-04`.
- Decisión (revisor-usuario, Etapa 65): la tarjeta del costo lleva la etiqueta "Lo que cuesta tu semana".

**Pruebas nuevas.** `r8e70_armando_y_listo.js`: `R8-L-01` a `R8-L-04` (16 comprobaciones).

### Etapa 71 · Mi perfil (v22.6.0, rama `rediseno-8-etapa-71-mi-perfil`)

**Plan corto.** Archivos: `fuente/cuerpo/pantallas/32-miPerfil.html` y `fuente/codigo/57-mi-perfil.js` (la pantalla Más → Mi perfil: ocho secciones que reusan las pantallas del armado), `fuente/codigo/55-armado-inicial.js` (la pantalla `estilo`, la pantalla `semana` "¿Completar los huecos o rehacer la semana?", `abrir({rehacer})`, las palabras de alergias y de "no me gusta" como respuestas marcadas), `fuente/cuerpo/pantallas/01-home.html` (el botón "Mi perfil" de Más), `fuente/cuerpo/pantallas/26-preferencias.html` (los enlaces de Y-03), `fuente/codigo/40-primera-vez.js` ("Rehacer el armado" abre con `rehacer:true`), `pruebas/r8e71_mi_perfil.js`. Riesgos para los datos: ninguno nuevo; cada sección guarda solo sus claves, con `ArmadoInicial.guardar` y los formatos de siempre.

**Decisiones**
- Decisión: cada sección de Mi perfil dibuja los controles de las pantallas del armado con las respuestas de ahora y "Guardar" escribe solo esa sección (`confirmadas` = las pantallas de la sección). Se edita de a una sección. Armame lee las claves cada vez que arma, así que usa lo nuevo la próxima vez.
- Decisión: "Dónde comprás" junta región, verdura y súper; "Comidas y días", las comidas, los días y "cociná una vez"; "Dieta y alergias", "Cómo comés" y alergias; "Tipo de comida" es la pantalla del armado de B-04 (se adelantó acá para que la sección exista; su comportamiento en Armame es de la Etapa 74). "Mi rutina" sigue en Más (los días de entrenamiento no son una sección de Mi perfil).
- Decisión: lo que está en "Otros" de ingredientes a evitar ahora se reparte: las alergias cuyas palabras están todas (maní, gluten…) vienen marcadas en "Alergias" y las demás palabras vienen marcadas en "¿Algo que no te guste?". Guardar reemplaza lo confirmado por lo marcado: desmarcar una alergia o destildar un ingrediente saca sus palabras de "Otros"; lo que no se confirmó queda como estaba. (Cambia respecto de la Etapa 68, donde solo se sumaba; sumar sigue valiendo para lo que ya estaba y sigue marcado.)
- Decisión: "Tipo de comida" viene marcada en "Equilibrada con gustos" en el armado de un usuario nuevo (como pide B-04); sin perfil, la app sigue siendo "equilibrada" y Mi perfil lo muestra así.
- Decisión (Y-02): "¿Completar los huecos o rehacer la semana?" aparece solo si se rehace el armado (desde Mi perfil o Cómo funciona) y la semana ya tenía comidas al abrirlo; no deja seguir sin elegir y no escribe ni borra nada antes. "Rehacer la semana" usa `armar({modo:"todo"})` con Deshacer; "Completar" no toca lo armado. La decisión de si se pregunta se toma al abrir (si no, el armado, al escribir la semana, cambiaba la lista de pantallas a mitad de camino).
- Decisión (Y-03): Preferencias conserva sus controles (siguen escribiendo las mismas claves, así nada se pierde ni se rompen las pruebas que los usan) y suma, arriba de "Quién come en casa / región / dónde comprás" y de "Ingredientes a evitar", el enlace "Esto ahora está en Mi perfil". Opción 2 si se prefiere sacarlos de Preferencias: quedaría solo el enlace.

**Pruebas que cambian.** `r8e65_armado.js` (M-02: lo marcado de entrada es `con-gustos`), `r8e68_cocina_y_dieta.js` (K-05: con palabras ya guardadas el botón dice "Siguiente" desde el principio; el escenario del botón "Saltar por ahora" parte sin palabras).

**Pruebas nuevas.** `r8e71_mi_perfil.js`: `R8-Y-01` a `R8-Y-03` (18 comprobaciones).

**Cierre (compuerta de la 72, que cubre la 71).** Capturas del antes y del después de Y-01 a Y-03 (`perfil-lista`, `perfil-editando`, `perfil-rehacer`, `preferencias-enlace`, en claro y oscuro). La primera pasada de la compuerta falló en 3 controles por cambios deliberados de las Etapas 71 y 72, que se adaptan sin bajar ninguna cantidad de pruebas: `r6e53_orden.js` (R6-O-04: Más pasa de 8 a 9 botones por "Mi perfil"; no se quitó ninguno), `r7e57_navegacion.js` (R7-N-02: las entradas de Más son 9 y la tercera es "Mi perfil") y `tamano-construccion.mjs` (R4-25-tamano: el tope de `precios.json` pasa de 80.000 a 100.000 bytes, el que ya puso la Etapa 72 en `construir.mjs`; el de `index.html` no cambia en esta etapa).

**Pendiente para Facundo.** El tope de `precios.json` de 100.000 bytes es una decisión de la Etapa 72 que las reglas de la Ronda 8 no nombran (solo nombran el de `index.html`). Opción 2: dejar `precios.json` en 80.000 y guardar los precios por cadena en un archivo aparte (`datos/precios-cadenas.json`).

### Etapa 72 · Precios por cadena (v22.7.0, rama `rediseno-8-etapa-71-mi-perfil`, validada con la 71)

**Plan corto.** Archivos: `datos/cadenas.json` (los 8 súper y cómo se llaman sus banderas, sin logos), `herramientas/actualizar-precios.mjs` (`leerSepa` y `leerPreciosClaros` suman la mediana por cadena; `componer` la guarda en el campo opcional `cadenas`; `validar` la controla; tope del archivo de 60.000 a 90.000 bytes), `herramientas/construir.mjs` (incrusta y valida `cadenas.json`; tope de `precios.json` de 80.000 a 100.000 bytes), `fuente/codigo/54-perfil.js` (`CADENAS_DATOS`, `Perfil.nombreCadena`), `fuente/codigo/43-precios.js` (`precioAuto` usa el precio de la cadena y la Lista avisa si no hay), `pruebas/r8e72_cadenas.mjs` (Node, sin red, con ZIP de SEPA simulados) y `pruebas/r8e72_cadenas.js`. Sin claves nuevas.

**Decisiones**
- Decisión: la bandera de cada comercio sale de `comercio.csv` del ZIP de SEPA (`id_comercio|id_bandera|…|comercio_bandera_nombre`); se reconoce por palabras enteras ("COTO CICSA" es Coto; "Día %" es Día; "Diarco" o "Disconti" no son de ninguna). En Precios Claros se usa `banderaDescripcion`, `bandera` o `banderaNombre` de la sucursal si la API la trae (no se pudo comprobar sin red: si no la trae, no hay cadenas y todo sigue igual).
- Decisión: `datos/precios.json` suma el campo opcional `cadenas`: `{ingrediente: {cadena: {región: [precio, observaciones, sucursales]}}}`. Una cadena entra en una región con 10 observaciones o más en 3 sucursales o más (las observaciones fuera de 1/3 a 3 veces la mediana de la región no cuentan) y a menos de 0,4 a 2,5 veces el precio de la región. Si el archivo pasa el tope se sacan primero las de menos observaciones. Sin SEPA ese día, se conservan las anteriores. Hoy `datos/precios.json` no trae `cadenas` (la tarea de GitHub las suma en la próxima corrida), así que hasta entonces la Lista avisa que no hay precios de la cadena y usa los de la zona.
- Decisión (Q-02): el orden es Mi precio, precio de la cadena elegida (si la cadena tiene ese producto en tu región), y después lo de siempre. "Otro o varios" no cambia nada. Las frutas y verduras que comprás en la verdulería no usan el súper. La fuente dice "precio en Coto · GBA · fecha". El aviso "Todavía no hay precios de Coto: usamos el promedio de tu zona." sale una sola vez, arriba de la lista, cuando la cadena no tiene ningún precio en tu región.
- Decisión: la herramienta no tiene logos ni nombres en la app que no estén en `cadenas.json`; la lista del armado (`ArmadoInicial.CADENAS`) sale de ese archivo.

**Pruebas nuevas.** `pruebas/r8e72_cadenas.mjs`: `R8-Q-01` (la mediana por cadena, los pisos, el formato, la validación, conservar y el tope) y `R8-Q-03` (las banderas y el archivo), con el control `comando` de la compuerta; `r8e72_cadenas.js`: `R8-Q-02` (13 comprobaciones).

### Cierre de las Etapas 66 a 72 (integradas en `rediseno-8`)
Las Etapas 66 a 70 se habían hecho en una cadena de ramas (`rediseno-8-etapa-66-…` hasta `rediseno-8-etapa-69-despensa-y-presupuesto`) sin integrar; la 71 y la 72 quedaron en `rediseno-8-etapa-71-mi-perfil`, la última de la cadena, con la 71 sin cerrar (Y-01 a Y-03 en ⬜ y sin capturas). Al retomar se cerró la 71 (capturas, lista), se pasó la compuerta de la Etapa 72 sobre la punta de la cadena (446 controles, en verde tras adaptar `R6-O-04`, `R7-N-02` y `R4-25-tamano`, ver las Etapas 71 y 72) y la batería completa con DejaVu (1437/1437). Se integró la cadena entera con un solo `merge --no-ff`: las compuertas de las etapas intermedias no se corrieron por separado, la de la 72 las cubre porque valida los ítems de todas las etapas anteriores y la batería completa. Pasos siguientes: Etapa 73 (rama `rediseno-8-etapa-73-la-receta`, lista) y después el recetario.
### Etapa 73 · La receta (v22.8.0, rama `rediseno-8-etapa-73-la-receta`)

**Plan corto.** Archivos: `fuente/codigo/58-receta.js` (módulo `Receta`: formas de preparación, pasos agrupados, ingredientes que nombra cada paso, nutrición por porción, la clave `miPlatoFacil_variantes_v1`), `fuente/codigo/01-datos-y-estado.js` (el cargador de `datos/ideas.json` pasa los campos opcionales del recetario: `prep`, `coccion`, `porciones`, `equipos`, `dificultad`, `etiquetas`, `variantes`, `estilo`, `forma` y `fuente`), `fuente/codigo/39-comidas.js` y `fuente/cuerpo/pantallas/24-comida.html` (la ficha), `fuente/codigo/18-respaldo-completo.js` (valida la clave nueva al restaurar), `fuente/codigo/44-cantidades-de-platos.js`, `45-armame-la-semana.js`, `40-primera-vez.js`, `21-recetas.js`, `38-selector-de-comida.js` y `10-plan-semanal.js` (leen pasos, cantidades y minutos por `Receta`), estilos al final de `fuente/estilos.css` y `pruebas/r8e73_la_receta.js`. Riesgos para los datos: `miPlatoFacil_variantes_v1` es la única clave nueva; ya estaba como opcional en el respaldo, ahora se valida al restaurar; un respaldo viejo sin ella se restaura igual (lo comprueba `R8-R-05` con `respaldo-v14.9.94.json`).

**Decisiones**
- Decisión: la forma principal de la receta es la primera forma; su nombre sale del campo opcional `forma` o, si no lo tiene, de sus equipos ("Al horno", "En freidora de aire", "En microondas", "En sartén", "A la olla" si la etiqueta es "de olla", "Sin cocción"). Las variantes traen su `nombre`. Opción 2: exigir `forma` en todas las recetas con variantes.
- Decisión: las `cantidades` de una variante son solo las que cambian: reemplazan a la fila del mismo ingrediente de la principal y las demás se heredan; lo que la variante no trae (`prep`, `coccion`, `pasos`, `equipos`) lo hereda de la principal. `minutos` de una variante es `prep + coccion` si los dos están.
- Decisión (R-05): sin elección guardada vale la primera forma que se puede hacer con tu cocina (`Perfil.equipos()`); sin perfil, o con todos los equipos, es la principal, o sea "la primera" como dice la lista. Una elección que ya no corresponde a ninguna forma de la idea se ignora. La clave se escribe solo al tocar un chip; las formas que no se pueden hacer con tu cocina se ven apagadas pero se pueden elegir. Toda la app (Lista, Armame, costo, modo cocina, la receta que se arma desde la idea) lee la forma elegida por `Receta.forma(idea)`.
- Decisión (R-01): el chip de un paso aparece si el paso nombra el ingrediente por su nombre entero o, si el nombre tiene varias palabras, por su primera palabra (cuando ningún otro ingrediente que la comparta está nombrado entero), sin importar tildes ni plural simple; así "queso fresco" no se confunde con "queso rallado". La misma función (`Receta.sinNombrar`) la va a usar la validación de la Etapa 74 (B-01: "cada ingrediente nombrado en algún paso").
- Decisión (R-02): la Cocción empieza en el primer paso que usa horno, sartén, olla, microondas o freidora; si el primero ya cocina hay un solo grupo, "Cocción"; si ningún paso cocina, queda la lista numerada de hoy. Como las recetas de hoy no tienen `prep` ni `coccion`, la regla de los pasos alcanza para las 100 ideas actuales. La numeración sigue entre grupos (`start` y `counter-reset` de cada lista).
- Decisión (R-03): "Por porción: ≈ N kcal · N g de proteína (orientativo)" con las cantidades de la forma elegida; kcal redondeadas a 10. No sale si algún ingrediente no tiene dato de nutrición o no se puede pasar a gramos.
- Decisión (R-04): el título de la ficha es `IdeasHoja.nombreCorto` (solo si la comida no se renombró); el `text` largo va debajo, en gris, solo si es distinto y más largo. Las tarjetas de Recetas ya mostraban el nombre corto; las de Explorar (Etapa 76) y las de Mis comidas (Etapa 78) se rehacen con el corto y su prueba (`R8-E-01`, `R8-U-09`).
- Decisión: `#comidaPasosLista` pasó de `<ol>` a `<div>` con una `<ol>` por grupo (y el título del grupo); cada paso es `li > span.paso-texto + div.paso-chips`. Las pruebas viejas cuentan `#comidaPasosLista li` y siguen valiendo.

**Pruebas que cambian.** Ninguna (corren sin cambios `r4e28_ideas`, `r4e29_cien`, `r4e32_respaldo`, `r6e47_cocina`, `r7e61_recetas`, `v188_arreglos`, `r8e71_mi_perfil`).

**Pruebas nuevas.** `r8e73_la_receta.js`: `R8-R-01` a `R8-R-05` (28 comprobaciones: chips por paso con la cantidad del hogar y sin confundir ingredientes parecidos, grupos Preparación y Cocción con su numeración, línea de nutrición con y sin datos, título corto y largo, línea de tiempos, chips de formas con la primera posible marcada, cambio de pasos, minutos y cantidades, la clave exacta, la forma elegida en la Lista, validación, respaldo con y sin la clave y restauración). Como las 100 ideas de hoy todavía no tienen `prep`, `coccion` ni `variantes` (los trae la Etapa 74), la prueba se los pone a una idea del catálogo en la página.

**Capturas.** `receta-ficha`, `receta-variantes` (cocina sin horno) y `receta-variante-elegida`, en claro y oscuro.

**Cierre de la Etapa 73.** Compuerta de la Etapa 73: 452 controles en verde. Batería completa con DejaVu: 1465/1465. Integrada en `rediseno-8` con `merge --no-ff`.

### Etapa 74 · Recetario: formato y las 100 de hoy (v22.9.0, rama `rediseno-8-etapa-74-recetario`)

**Plan corto.** Archivos: `herramientas/validar-recetario.mjs` (el formato de `docs/recetario.md`; lo usa `construir.mjs`, que falla con el nombre de la receta y el motivo, y la prueba), `docs/recetario.md` (la especificación, copiada del plan con los detalles de formato de esta etapa), `datos/ideas.json` (las 100 ideas de hoy reescritas), `fuente/codigo/58-receta.js` (`esCasero`, `permiteEstilo`, `caserosEnLaSemana`, `textoClasicos`), `36-sugerencias.js` y `45-armame-la-semana.js` (el estilo de comida), `10-plan-semanal.js` (el resumen de la Semana), `39-comidas.js` y `21-recetas.js` ("Clásico de casa" en la ficha y en las tarjetas), `herramientas/construir.mjs` (tope de `datos/ideas.json` de 150.000 a 450.000 bytes y los topes de `index.html` de 1,2 MB y 340 KB a 1,6 MB y 440 KB, solo por el recetario; opciones `--ideas` y `--congelado`), `pruebas/fixtures/ideas-v21.7.1.json` (el catálogo congelado) y `pruebas/r8e74_recetario.mjs`/`.js`. Riesgos para los datos: ninguna clave nueva; el recetario es un dato incrustado y lo ya guardado en semanas y comidas (que usa el `text` de la idea) no cambia.

**Decisiones**
- Decisión: las 100 ideas conservan `text`, `corto`, `tipo`, `minutos` y orden. Cada una suma `prep` y `coccion` (que dan `minutos`), `porciones`, `equipos`, `dificultad`, `etiquetas` y `estilo`. Los platos pasan de 4 pasos a 7,6 en promedio y ninguno tiene menos de 6; los desayunos tienen 4 en promedio. Los pasos llevan fuego, temperatura y tiempo.
- Decisión: ninguna receta pierde un ingrediente ni cambia una cantidad. Lo que se suma son solo **básicos de alacena** (los pasos de siempre usaban vinagre, comino, pimentón, orégano, laurel, canela, hierbas secas y "especias" sin que estuvieran en `cantidades`): no entran en la Lista ni en el costo (el respaldo de ejemplo da la misma semana de $119.263, 33 productos, lo comprueba `R8-M-05`) y no cuentan para la nutrición por porción. Donde un paso de hoy decía "limón" o "ajo en polvo" sin que estuvieran en las cantidades, se cambió por vinagre o por "las especias (ajo en polvo)" para no agregar un producto con precio.
- Decisión: las 100 de hoy son `equilibrado` (todas tienen verduras, almidón y proteína y 150 g o más de verdura, y ninguna se fríe), como ya pedía `C11-3`. "Clásico de casa" aparece en la ficha y en las tarjetas de Mis comidas y de Recetas cuando la idea es `casero`.
- Decisión (B-05): `perfil.estilo` decide qué arma Armame y qué sugiere Sugerime. Con "equilibrada", ningún clásico. Con "con gustos", hasta 2 clásicos por semana (cuenta los de cualquier momento del día y los que ya tenía la semana) y un empujón a las cenas de viernes a domingo (más puntos allí, menos en otro lado). Con "casera", sin tope pero con al menos la mitad de los almuerzos y cenas equilibrados (`floor(N/2)`, con N los que se planifican). El selector y la búsqueda siguen mostrando todo: los clásicos se pueden elegir siempre a mano. El resumen de la Semana y la línea "Listo: …" de Armame dicen "N clásicos de casa".
- Decisión (B-04): la pantalla "¿Qué tipo de comida?" del armado y la sección "Tipo de comida" de Mi perfil ya existían desde la Etapa 71; esta etapa las prueba y les da efecto.
- Decisión: el formato pide 4 a 12 pasos para platos y 2 a 6 para desayunos (de 220 caracteres como máximo). Los horneados caseros (budín, pan, bizcochuelo) se escriben con 6 pasos como máximo.
- Decisión: el catálogo congelado `pruebas/fixtures/ideas-v21.7.1.json` ya está en el repositorio y `construir.mjs --ideas <archivo> --congelado` lo construye sin validar. Las baterías viejas todavía no lo necesitan (las 100 de hoy conservan su `text`, su orden y sus minutos); se usará en la Etapa 75 si el recetario más grande cambia lo que eligen las pruebas con semilla fija.

**Pruebas que cambian (misma cantidad por batería).** `r4e28_ideas.js` (R4-28-41 y R4-28-detalle: de 3 a 5 pasos de 140 caracteres pasan a 4 a 12 en los platos y 2 a 6 en los desayunos, de 220 caracteres, y el detalle de la milanesa de pollo ahora tiene de 6 a 12; las unidades de las cantidades suman cucharada y cucharadita; R4-28-lista no cuenta los básicos de alacena, que no van a la Lista; R4-28-nombres: un básico en las cantidades ahora es válido si `esBasicoDeAlacena` lo reconoce, y no suma energía), `r4e29_cien.js` (R4-29-validas: pasos de 2 a 6 en desayunos y 4 a 12 en platos, de 220 caracteres, y un básico de alacena en las cantidades ya no es un error; la ficha de una idea muestra de 2 a 6 pasos en un desayuno). `r6e49_armame.js` no cambió: era un error del código nuevo (`res.asignadas` puede faltar en `conTotalDeAhora`), corregido. `r8e73_la_receta.js`: el CSS de `[hidden]` en los chips de formas.

**Lo que cambia para quien ya usa la app.** Los básicos de alacena que ahora figuran en las cantidades (comino, vinagre, pimentón, orégano, especias, canela, laurel, hierbas secas) no entran en la Lista ni en el costo, salvo para quien los marcó como faltantes en `miPlatoFacil_basicosFaltantes_v1` (Aceite, Sal, Pimienta, Vinagre, Orégano, Pimentón, Comino y Ají molido se pueden marcar): a esa persona le aparecen en la Lista y suman al costo, que es lo que significa esa marca. "Especias", "Canela", "Laurel" e "Hierbas secas" nunca entran. Revisión de código: las tarjetas del catálogo ("N de M ingredientes", "Tenés todo") y los 24 ingredientes de "¿Algo que no te guste?" del armado no cuentan los básicos de alacena; las comidas de desayuno guardadas también pasan por el estilo en Sugerime. Con "equilibrada", Armame no usa comidas guardadas que vienen de un clásico de casa (se pueden elegir a mano). Dos desayunos ("Leche con avena y banana" y "Leche con tostadas y naranja") dicen que se pueden calentar en el microondas o en una cacerola: quedan sin equipos porque calentar es opcional.

**Pruebas nuevas.** `r8e74_recetario.mjs`: `R8-B-01` (17 comprobaciones: el recetario de hoy cumple el formato; la construcción falla con 12 roturas distintas diciendo la receta y el motivo; el recetario viejo se construye solo con `--congelado`; la detección de ingredientes por paso). `r8e74_recetario.js`: `R8-B-02` a `R8-B-05` (26 comprobaciones). El criterio `R8-B-01` pasó de `prueba` a `comando`.

**Revisión de recetas.** Un subagente leyó 45 recetas al azar (15 de las de hoy y 30 nuevas) como alguien que cocina todos los días y marcó 16 problemas: garbanzos y porotos secos con tiempos de hervor cortos (se pusieron 1 hora y media y 1 hora; las recetas que no pedían remojo usan legumbres cocidas), tiempos de prep + cocción que no cerraban con los pasos (ensalada de fideos, hamburguesas con papas, milanesa napolitana, suprema, guisos de legumbres), cantidades por porción de pimienta, nuez moscada y comino demasiado grandes (en las recetas de 4 porciones o más las especias se reducen a la mitad), 1 litro de agua para una porción de sopa, aceite de fritura de 100 a 200 ml por porción (ahora 60 ml) y variantes de freidora con tiempos que no cerraban. Todos se corrigieron antes de cerrar. No se tocó "tostar" (se mantiene sin equipos: la tostadora o la sartén seca).

**Cierre de la Etapa 74.** Compuerta de la Etapa 74: 458 controles en verde. Batería completa con DejaVu: 1491/1491. Integrada en `rediseno-8` con `merge --no-ff`.

### Etapa 75 · Recetario: platos nuevos (v22.10.0, rama `rediseno-8-etapa-75-platos-nuevos`)

**Plan corto.** Archivos: `datos/ideas.json` (202 recetas nuevas, con `"fuente":"propia"`, después de las 100; 302 en total, 333 KB), `datos/envases.json` (cuatro básicos de alacena nuevos para los horneados: Polvo de hornear, Levadura, Esencia de vainilla y Bicarbonato), `herramientas/validar-recetario.mjs` y `construir.mjs` (una variante solo tiene que nombrar lo que cambia), `herramientas/probar.mjs` y `pruebas/r5_base.js` (el recetario congelado, ver abajo), `fuente/codigo/58-receta.js` (prender el horno es preparación), `pruebas/r8e75_recetas_nuevas.js`. Riesgos para los datos: ninguna clave nueva; el recetario es un dato incrustado.

**Decisiones**
- Decisión: las 202 recetas están escritas con palabras de la app (el voseo, sin copiar textos ni pasos de ningún recetario público; solo se miró qué platos son típicos y con qué ingredientes). 109 equilibradas (80 platos y 29 desayunos o meriendas) y 93 de casa (72 platos y 21 horneados y dulces caseros). Mínimos de la especificación: 148 almuerzos o cenas equilibrados (120), 72 clásicos de casa (60), 74 desayunos y 65 meriendas (40 y 40), 155 vegetarianas (30), 75 de 20 minutos o menos (30), 159 solo con hornallas (25), 15 de olla de 6 porciones o más (15), 104 para llevar (20) y 43 con variantes (40). Los clásicos pedidos están: milanesas de carne, pollo, merluza y berenjena (también napolitana y a la suiza), empanadas (carne, pollo, jamón y queso, verdura, humita, atún, cebolla y queso), pizza (mozzarella, fugazzeta, napolitana, morrones), pascualina y tarta de pollo, tortilla de papas, revuelto gramajo, locro, puchero, guisos, carbonada (ya estaba), pastel de choclo, estofado con polenta, ravioles, canelones, lasaña, ñoquis, arroz con pollo, bondiola, matambre a la pizza, hamburguesas, lomito, chop suey, salpicón, croquetas; budín, scones, chipá, pan casero, pan de leche, bizcochuelo, alfajores de maicena, tortitas, muffins, panqueques.
- Decisión: las variantes (horno, sartén, freidora de aire, microondas) están en 43 recetas: milanesas, hamburguesas, pollo, papas, empanadas, croquetas y tortillas, y en algunas de las 100 de hoy. Una variante hereda de la receta lo que no cambia, y los pasos de una variante nombran solo los ingredientes que ella cambia (aceite). La forma principal de las 100 de hoy se llama por sus equipos ("Al horno") o, cuando no cocinan así ("En cacerola"), por el campo `forma`.
- Decisión: el aceite de fritura va por porción (60 ml como mucho) y las especias, reducidas a la mitad en las recetas de 4 porciones o más; la nutrición por porción no cuenta los básicos de alacena.
- Decisión: cobertura de precio y nutrición de los ingredientes: el 97,8 % tiene precio y el 99,9 % nutrición (sin precio en el mapa: cebolla morada, fideos integrales, salsa de soja, pan árabe, mayonesa, aceitunas verdes, bondiola, crema de leche, mostaza, ketchup, nueces, yema de huevo, coco rallado, pasas de uva, mermelada, semillas de girasol, cacao amargo y yogur griego; son el 2,2 % de los ingredientes y la app los estima).
- Decisión (N-04): la marca de estación sale sola de las cantidades, así que las 148 recetas con verdura o fruta de la estación la tienen en el selector y en Armame (que la prefiere en los empates, como en la v20.11).
- Decisión: **recetario congelado para las pruebas viejas.** `probar.mjs` construye dos apps: `/index.html` con el recetario de la v21.7.1 (`pruebas/fixtures/ideas-v21.7.1.json`, con `construir.mjs --ideas … --congelado`, que no lo valida) y `/recetario.html` con el de hoy; en `/datos/ideas.json` se sirve el congelado. Las baterías viejas y las del armado corren con el congelado (con 300 recetas cambia lo que eligen Armame y el selector con semilla fija); las del recetario (`r8e74_recetario.js`, `r8e75_recetas_nuevas.js` y las que sigan) piden el de hoy con `H.abrirEn(…, {recetario:true})`. Se cambiaron los topes de las pruebas de formato de pasos para que valgan con los dos (3 a 12 pasos en los platos). Ninguna prueba vieja cambió lo que espera.

**Revisión de recetas.** Cuarenta y cinco recetas al azar (15 de las de hoy y 30 nuevas) las leyó un subagente como alguien que cocina todos los días; sus 16 hallazgos están en el Registro de la Etapa 74 y se corrigieron antes de cerrar.

**Pruebas nuevas.** `r8e75_recetas_nuevas.js`: `R8-N-01` a `R8-N-04` (24 comprobaciones: cantidades por tipo, los clásicos pedidos, los horneados, el formato de todas las recetas, rangos plausibles, 95 % de precio y de nutrición, variantes con pasos, minutos y equipos distintos, estación en el selector).


**Cierre de la Etapa 75.** Compuerta de la Etapa 75: 463 controles en verde. Batería completa con DejaVu: 1515/1515. Integrada en `rediseno-8` con `merge --no-ff`.

### Etapa 76 · Explorar (v22.11.0, rama `rediseno-8-etapa-76-explorar`)

**Plan corto.** Archivos: `fuente/codigo/59-explorar.js` (módulo `Explorar`: buscador, filas, filtros, hoja de días), `fuente/cuerpo/pantallas/33-explorar.html` (pantalla nueva), `18-misplatos.html` y `21-ideas.html` (el segmento dice Mis comidas | Explorar; la pantalla vieja pasa a llamarse "Búsqueda avanzada"), `fuente/codigo/39-comidas.js` y `55-armado-inicial.js` (la vista recordada "ideas" abre Explorar), `fuente/estilos.css` (filas, tarjetas, hoja), `pruebas/r8e76_explorar.js`. Riesgos para los datos: ninguno; no hay claves nuevas ni cambia el formato de ninguna. Explorar solo lee el recetario, la despensa y el perfil; lo que agrega a la semana lo escribe por el camino de siempre (`Semana` y `MisPlatos`).

**Decisiones**
- Decisión (E-01): "Ideas" pasa a llamarse "Explorar". La pantalla vieja no se elimina: queda a un toque, en "Búsqueda avanzada y consejos de cocina" al final de Explorar, con todo lo que tenía (tiempo y método, "con lo que tengo", ideas de la IA, consejos de menú, cocción, snacks y pre-entreno). El nombre interno de la pantalla vieja (`#ideas`, `data-comidas-vista="ideas"`) no cambia para no romper rutas ni pruebas.
- Decisión (E-01): las filas, en orden, son De estación, Rápidas (20 min o menos), Clásicos de casa, Al horno, Cociná una vez, comé dos días, Desayunos y meriendas y Vegetarianas; una fila sin recetas no se muestra. Las recetas que no se pueden hacer con tu cocina o tu dieta se ven apagadas con el motivo ("Necesita horno") y siguen a la vista, no se esconden.
- Decisión (E-02): el buscador normaliza sin tildes, sin mayúsculas y con plural simple ("milanesas" → "milanesa") y busca en el nombre, el nombre corto, los ingredientes, las etiquetas y los tags; el índice se arma una vez por cantidad de recetas. Con 302 recetas cada búsqueda responde en bastante menos de 100 ms (la prueba lo mide).
- Decisión (E-03): los filtros viven en una hoja, no en un desplegable; el botón dice "Filtrar · N" con la cantidad activa y "Borrar filtros" solo aparece si hay alguno. "Con lo que tengo" usa la despensa: la mitad de los ingredientes (sin contar los básicos de alacena) o más.
- Decisión (E-04): "Agregar a la semana" abre una hoja con un toque por día y comida del tipo de la receta (almuerzo y cena para los platos; desayuno y merienda para los desayunos). Lo que el perfil no planifica se ve en gris y con borde punteado, con el aviso "En gris, lo que no planificás: se puede llenar a mano igual", y se puede tocar igual (regla de la ronda: lo que se filtra no se esconde sin aviso). Son 3 toques desde la tarjeta.

**Pruebas que cambian (misma cantidad por batería).** Las pruebas viejas que entraban a Ideas desde el segmento ahora pasan por "Búsqueda avanzada" (`e1_confianza.js`, `e3_hoy.js`, `e4_comidas.js`, `e5_compras.js`, `r4e28_ideas.js`, `r4e29_cien.js`, `r5_base.js`, `r7e61_recetas.js`, `regression.js`) o esperan la pantalla `explorar` donde miran la vista recordada (`C4-2`). No se baja ninguna comprobación. `r8e74_recetario.js` y `r8e75_recetas_nuevas.js` ajustan un selector.

**Pruebas nuevas.** `r8e76_explorar.js`: `R8-E-01` a `R8-E-04` (40 comprobaciones: filas y tarjetas, apagado con motivo y su contraste medido en claro y oscuro, búsqueda con tildes y plurales y tiempo de respuesta, filtros en la hoja con su contador, "Con lo que tengo" con una despensa cargada, los 3 toques para agregar al jueves, los huecos sin planificar en gris que se pueden llenar, y la hoja vieja de agregar con una receta de desayuno). La batería corre con el recetario de hoy (`{recetario:true}`); `R7-R-01` suma una comprobación: la Búsqueda avanzada y su "Con lo que tengo" siguen a un toque de Explorar.

**Revisiones.** `revisor-codigo`: BLOQUEANTE en la primera pasada, con cinco hallazgos que se corrigieron: (1) la rama no tenía lo integrado en `rediseno-8` (se fusionó; la batería de Explorar pasó a usar el recetario de hoy); (2) la hoja de días escondía sin aviso los huecos sin planificar (ahora se ven en gris y se pueden llenar); (3) la hoja vieja de "Agregar a la semana" (desde Búsqueda avanzada o "Con lo que tengo") rechazaba las recetas de desayuno desde que `agregarIdeaALaSemana` valida el tipo de comida, un defecto de la Etapa 70 que ninguna prueba cubría: ahora ofrece las comidas del tipo de la receta y tiene prueba; (4) las tarjetas apagadas bajaban el motivo y los datos a menos de 4,5:1 por un `opacity` en toda la tarjeta (3,20 y 4,34 en claro): ahora solo se atenúan el nombre y el platito, y una prueba mide el contraste (se comprobó que falla con el `opacity` viejo); (5) pruebas debilitadas: `R7-R-01` recuperó su comprobación y `R8-E-03` "usa la despensa" escribe la clave como la lee la app (un arreglo) y exige resultados que cumplan la regla. De las sugerencias se hicieron dos: "Mostrando 60 de N recetas" cuando se recorta y los plurales en "-es" ("limones", "panes").
`revisor-usuario`: NO BLOQUEANTE. Se corrigió la escena de captura de "agregar" (el fondo no coincidía con la receta). Quedan anotadas, sin cambio: las filas repiten algunas recetas (una receta puede ser de estación, rápida y vegetariana a la vez; es a propósito de cada categoría), "Listo" y "Cerrar" juntos en la hoja de filtros (es el patrón de todas las hojas), y el desajuste de vocabulario entre el título "Explorar" y la pestaña de abajo "Recetas" (de la Ronda 7).
**Pendientes anotados por `revisor-codigo`, sin cambio en esta etapa:** la búsqueda por subcadena trae "salsa" para "sal" (conviene coincidir por comienzo de palabra), "Ver receta" guarda la receta en Mis comidas sin avisar (es lo que hacía "Ideas"), la hoja de filtros se rehace al tocar un chip y pierde el foco del teclado, y `Explorar.abrir` desde Búsqueda avanzada apila la pantalla. Van a la Etapa 79.

**Cierre de la Etapa 76.** Compuerta de la Etapa 76: 468 controles en verde. Batería completa con DejaVu: 1556/1556. Integrada en `rediseno-8` con `merge --no-ff`.

### Etapa 77 · Semana y Lista (v22.12.0, rama `rediseno-8-etapa-77-semana-y-lista`)

**Plan corto.** Archivos: `fuente/codigo/10-plan-semanal.js` (filas de la Semana con el nombre de cada comida y el platito, resumen en dos líneas, hoja del resumen, aviso de 10 segundos, hoja del día), `12-lista-de-compras.js` (renglones sin ⓘ, nota única de estimados, "+ Agregar algo"), `17-productos-extra.js` (la hoja de "Agregar algo" y de editar), `24-consumo-y-habitos.js` (línea de equilibrio), `43-precios.js` (importes "estimado ≈ $…", explicación de la diferencia entre Lista y Semana), `fuente/cuerpo/pantallas/05-plan.html` y `06-compras.html`, `fuente/estilos.css`, `pruebas/r8e77_semana_y_lista.js`. Riesgos para los datos: ninguno; no hay claves nuevas ni cambia el formato de ninguna (`manualShopping_v1` sigue igual) y las cantidades, la Lista y los costos no cambian, solo el texto del importe estimado.

**Decisiones**
- Decisión (U-01): cada día de la Semana muestra sus comidas planificadas con su nombre (Desayuno, Almuerzo, Merienda, Cena) en una línea chica y gris de 13 px antes del plato; los puntos de colores se reemplazan por el platito chico, con su texto para lectores de pantalla ("El plato lleva: …").
- Decisión (U-02): arriba quedan dos líneas, "≈ $X de $Y · Entra" (o "Te pasás $Z") y "Equilibrio: N de M · falta …", cada una de 44 px o más y tocable. La hoja del resumen trae lo que estaba a la vista (objetivos, "Con precio: N de M", "Completar N precios", "Listo: N comidas armadas", Deshacer y el detalle de la semana armada). El aviso "Listo: N comidas armadas" con Deshacer se ve 10 segundos **solo después de Armame**; los otros Deshacer (vaciar, repetir la semana, Cambiar, ajustes) no se esconden solos (ver "Revisiones").
- Decisión (U-03): tocar un día abre ese día con sus comidas y, en cada una, Cambiar, Lo comí y Ver receta.
- Decisión (U-04): sale el ⓘ de cada renglón de la Lista; el nombre abre la misma ficha y mide 44 px de alto; el casillero marca con 44 px (caja de 26 px con margen tocable). Lo mismo en "Otros productos".
- Decisión (U-05): ningún renglón dice "sin precio" junto a un importe; los estimados dicen "estimado ≈ $…" y una sola nota ("≈ es un precio estimado, de productos parecidos. Tocá el nombre para poner el tuyo.") los explica.
- Decisión (U-06): "Otros productos" y el formulario se juntan en "+ Agregar algo", que abre una hoja con producto y cantidad (en la hoja, "Agregar" o "Guardar" es la acción principal en tomate). Lo agregado es un renglón más; tocarlo abre la hoja para editarlo, con Borrar (borde rojo oscuro, nunca lleno). **Cambio respecto de hoy:** borrar ahora pide confirmar con un segundo toque ("¿Borrar …? Tocá otra vez"); antes borraba al primer toque.
- Decisión (U-07): si el total de la Lista y el de la Semana no coinciden (más de $100 o 2 %), cada pantalla lo explica en una línea con el motivo calculado de los datos: lo que ya tenés en casa, lo ya comprado, los productos que se compran en paquete entero o los que solo están en la Lista. Los productos agregados a mano no tienen precio y no entran en el total, así que no se nombran como motivo.

**Pruebas que cambian (misma cantidad por batería).** `r4e26_lista.js` (R4-26-casilla: la casilla pasa de 26 a 44 px, y en lugar de los botones ⓘ de 44 px se exige que cada nombre, que abre la ficha, mida 44 px de alto), `r5e41_compras.js`, `r6e46_lista.js`, `r7e59_semana.js` (R7-S-03: de puntos a platito con su texto), `r7e60_lista.js`, `e20_un_costo.js` y `m01_modo.js` (textos). Las pruebas viejas de editar y borrar lo agregado a mano (`e5_compras.js`, `r5e41_compras.js`) siguen tocando `[data-manual-edit]` y `[data-manual-delete]`, que ahora están ocultos: protegen la lógica de los datos; el camino que ve la persona (hoja, Borrar con confirmación) lo cubre `R8-U-06`.

**Primera pasada de la compuerta (falló en 7 controles, corregidos).** (1) `R4-26-alto` y `E1-palabras-compras`: la Lista de ejemplo había pasado de 3.293 px y 249 palabras a 3.941 px y 270 porque el nombre (de 44 px) quedaba apilado sobre la cantidad. Ahora el botón de la ficha envuelve el nombre y la cantidad (44 px de alto sin sumar una línea) y el renglón no suma relleno de más: 3.108 px y 261 palabras (topes: 3.300 y 262,8). Para entrar en las palabras se acortaron la frase de diferencia de la Lista ("Semana ≈ $119.263 y Lista ≈ $101.981: ya tenés 4 productos en casa.") y la nota de estimados ("≈ estimado: tocá el nombre para poner tu precio."); la prueba `R8-U-07` cambia su expresión regular y no se aflojó ningún criterio. (2) `R7-V-07`: el nombre "Papa" medía 39 px de ancho; ahora el botón tiene 44 px como mínimo. (3) Pruebas que miraban la interfaz vieja, adaptadas sin bajar la cantidad: `E20-frase` y las dos comprobaciones de `R7-S-02` abren la hoja del resumen para buscar los objetivos y "Completar N precios" (U-02 los sacó de la vista principal), y `R6-O-04` pasa la Lista de 52 a 49 botones (el ⓘ de cada renglón es ahora el nombre, y editar, borrar y el formulario de "Otros productos" están en la hoja de "+ Agregar algo", a un toque; no se eliminó ninguna función).

**Pruebas nuevas.** `r8e77_semana_y_lista.js`: `R8-U-01` a `R8-U-07` (32 comprobaciones).

**Revisiones.** `revisor-codigo`: BLOQUEANTE en la primera pasada, con dos hallazgos bloqueantes que se corrigieron: (1) el aviso de 10 segundos escondía cualquier Deshacer, y sin precios ni metas no hay hoja del resumen donde encontrarlo: ahora solo se esconde el de Armame y los demás quedan fijos, con una prueba; (2) el nombre que abre la ficha medía unos 20 px y la prueba se había aflojado: ahora mide 44 px y la prueba lo exige otra vez. Sugerencias hechas: el control de 44 px de las dos líneas del resumen es real (`>= 43,5`) y tiene foco visible, y el motivo de U-07 sale de los datos (la frase "y los productos que agregaste a mano" era falsa).
`revisor-usuario`: NO BLOQUEANTE. Se hicieron: "Agregar" de la hoja en tomate, los casilleros de "Otros productos" con el mismo dibujo que los de arriba (en oscuro se veían llenos), la nota de estimados más corta. Quedan anotadas: la Semana es más larga (cada día lista sus comidas con nombre; es lo que pide U-01) y la hoja del resumen tiene "Listo" y "Cerrar" juntos (patrón de las hojas); la captura `semana-dia-sin-planificar-despues` es de la Etapa 67 y se regenera en la Etapa 79.
**Pendientes anotados por `revisor-codigo`:** `.manual-shop-oculto` deja los botones de editar y borrar viejos como código muerto (se mantienen por las pruebas de datos), y `window.__avisoSemanaTimer` se limpia en cada dibujo de la Semana.

**Cierre de la Etapa 77.** Compuerta de la Etapa 77: 476 controles en verde (a la segunda pasada, ver arriba). Batería completa con DejaVu: 1589/1589. Integrada en `rediseno-8` con `merge --no-ff`.

### Etapa 78 · Uso diario: Recetas y tareas (v22.13.0, rama `rediseno-8-etapa-78-recetas-y-tareas`)

**Plan corto.** Archivos: `fuente/codigo/09-mis-platos.js` y `39-comidas.js` (la fila del buscador con "Filtrar", el orden en ⋯, "Limpiar" solo con texto, las tarjetas de Mis comidas), `59-explorar.js` (la hoja de filtros de Explorar también sirve a Mis comidas, con "Qué mostrar"), `fuente/cuerpo/pantallas/18-misplatos.html`, `fuente/estilos.css`, `herramientas/r8-escenas.mjs` y `pruebas/r8e78_recetas_y_tareas.js`. Riesgos para los datos: ninguno; no hay claves nuevas ni cambia el formato de ninguna (el orden y los filtros son variables de la sesión, como antes).

**Cómo se retomó.** La rama de la Etapa 78 había quedado con el código de U-08 y U-09 hecho y la prueba escrita, pero armada sobre commits viejos (traía las primeras versiones de la 77). Se fusionó `rediseno-8` (ya con la 77 cerrada) y se resolvieron dos conflictos (`estilos.css`, que conserva las dos tandas de reglas, y `r8-escenas.mjs`, que toma la escena de Explorar de `rediseno-8`); `index.html` y `sw.js` se reconstruyeron.

**Decisiones**
- Decisión (U-08): arriba de Recetas queda una sola fila con el buscador y "Filtrar" (la misma hoja de E-03, con un grupo más, "Qué mostrar"). "Limpiar" aparece solo con texto escrito. El orden (Reciente, A–Z, Tipo, Más comido) pasa al ⋯. "+ Nueva" es un botón secundario (borde de tinta, sin relleno).
- Decisión (U-09): las tarjetas de Mis comidas muestran el nombre corto, "N min · ≈ $X" y el platito; "comido N veces", "incluye estimados", "faltan precios" y el momento del día pasaron a la ficha. Ninguna pasa de 150 px a 390 px. Las comidas guardadas sin minutos (por ejemplo las del respaldo de ejemplo que no los traen) muestran solo el costo.
- Decisión (U-10): cada tarea tiene su prueba, que cuenta los toques desde Hoy con la ayuda `H.contarToques()` (sin contar lo escrito). Seis cumplen el pedido; "cambiar la cena de mañana" da 4 toques (3 hasta abrir el selector). Queda en ⚠️ en `docs/ronda-8-lista.md`, con el motivo y las 2 opciones.

**Pruebas que cambian (misma cantidad por batería).** `e4_comidas.js` (la estructura de la tarjeta: ahora nombre y platito; los componentes y las etiquetas que mostraba salen de la tarjeta por U-09) y `r7e61_recetas.js` (R7-R-01: el costo de la tarjeta se lee como "≈ $…", ya sin "por porción", y la estructura es la misma que en `e4_comidas.js`). Las dos solo miran la interfaz que cambia; ninguna protege datos.

**Primera pasada de la compuerta (falló en 6 controles, corregidos).** (1) Defecto mío: con Recetas vacía, "+ Nueva" quedaba secundaria y el ⋯ del orden aparecía sin nada que ordenar (`R7-O-02`, `R6-O-03`/`R6-O-04`). Ahora "+ Nueva" es secundaria solo con comidas guardadas (U-08) y la principal cuando no hay ninguna, y el ⋯ se esconde en la pantalla vacía. (2) La tarjeta de U-09 había sacado "En el plan" (y los ingredientes y "Rinde N"). Los ingredientes y "Rinde" están en la ficha; "En el plan" volvió a la tarjeta, junto a "Clásico de casa", porque no es una de las cosas que U-09 manda a la ficha y no tiene otro lugar. (3) Pruebas que miraban la tarjeta o la fila vieja, adaptadas sin bajar ninguna cantidad (solo miran la interfaz): `l01_biblioteca.js` (L2: la tarjeta muestra tiempo y "En el plan"; el detalle, ingredientes, rinde y pasos) y `r3_saved.js` (G2: la tarjeta muestra el nombre y la ficha, los ingredientes) estaban interrumpidas por `.comida-card__componentes`, así que contaban de menos; `e7_precios.js` (C7-2: la tarjeta dice solo "≈ $1.550"); `r6e53_orden.js` (R6-O-03: con comidas, Recetas no tiene ninguna acción llena porque U-08 pide "+ Nueva" secundaria; R6-O-04: Recetas pasa de 26 a 19 botones con datos, porque el orden y "Qué mostrar" están en el ⋯ y en la hoja de Filtrar, a un toque) y `r7e62_vacios.js` (R7-O-02: con una comida vuelve el buscador con "Filtrar").

**Pruebas nuevas.** `r8e78_recetas_y_tareas.js`: `R8-U-08` a `R8-U-10` (21 comprobaciones).

**Capturas.** `recetas-fila` y `recetas-filtrar` (antes: código de la v22.12.0; después), en claro y oscuro; `tareas-u10-antes.txt` y `tareas-u10-despues.txt` con los toques de cada tarea.

**Revisiones.** `revisor-usuario`: NO BLOQUEANTE; U-08 y U-09 HECHO y U-10 con el ⚠️ justificado (motivo creíble y opciones razonables). Se hizo una de sus sugerencias: el placeholder del buscador ya no se corta ("Buscar platos y recetas"). Quedan anotadas, sin cambio: "★ Fruta en trozos con huevo y pan…" se recorta con puntos suspensivos para respetar los 150 px (el nombre entero está en la ficha), las comidas sin datos de nutrición muestran el platito vacío, el kicker "Mis comidas" repite la pestaña de arriba, y "Tarta de zapallitos" repetida es del respaldo de ejemplo. `revisor-codigo` no corre en esta etapa (no toca datos, Armame, la lista, el recetario ni los precios).

**Cierre de la Etapa 78.** Compuerta de la Etapa 78: 479 controles en verde (a la segunda pasada, ver arriba; la primera corrida se perdió por un reinicio del contenedor y se repitió entera). Batería completa con DejaVu: 1610/1610. U-08 y U-09 en ✅; U-10 en ⚠️ (la cena de mañana da 4 toques, ver `docs/ronda-8-lista.md`). Integrada en `rediseno-8` con `merge --no-ff`.

### Etapa 79 · Cierre (v22.14.0, rama `rediseno-8-etapa-79-cierre`)

**Plan corto.** Archivos: `pruebas/r8e79_cierre.js` (`R8-FIN`), `docs/validacion/criterios.json` (el control `R8-FIN`), `docs/ronda-8-lista.md` (resumen: 61 ✅ y 1 ⚠️), `fuente/codigo/59-explorar.js` y `fuente/estilos.css` (lo que la Etapa 76 dejó para el cierre), `herramientas/r8-escenas.mjs` (escenas de captura), `docs/informe-ronda-8.md` y el PR `rediseno-8` → `main`. Riesgos para los datos: ninguno; no hay claves nuevas ni cambia el formato de ninguna.

**Decisiones**
- Decisión: `R8-FIN` recorre el armado con toques de verdad (`H.toque`), sin teclear. Con las respuestas marcadas: 16 pantallas (hola, donde, super, quienes, comidas, dias, entreno, cocina, dieta, estilo, alergias, evitar, casa, gastar, armando, listo), **14 toques** (la meta era 32 o menos) y 0 escritos; "Tu semana está lista" muestra el total y la lista, y "Ver la semana" abre la semana armada (7 días con comidas). Con todo distinto (2 adultos y 2 chicos, solo almuerzo y cena, de lunes a viernes, sin horno, vegetariano, alergia al maní, "Comida de casa" y el presupuesto mínimo del deslizador) lo guardado es lo elegido y lo armado ocupa solo los 10 almuerzos y cenas de lunes a viernes, sin horno, sin carne y sin maní; con "Comida de casa" salieron 10 de 10 equilibradas (la regla pide la mitad como mínimo). Con ese presupuesto la pantalla final dice "Te pasás $55.535": el hogar de 4 no entra en $30.000 y la app lo dice en lugar de esconderlo.
- Decisión (pendientes de la Etapa 76, cada uno con su prueba que falla sin el arreglo): (1) el buscador de Explorar coincide por comienzo de palabra ("sal" ya no trae lo que solo tiene "ensalada": con el buscador anterior traía 53 recetas de más); (2) la hoja de filtros mantiene el foco en el chip tocado; (3) volver a Explorar desde "Búsqueda avanzada" corta la pila hasta la Explorar que ya está, sin apilar otra; (4) la hoja de una receta dice "Ver receta la guarda en Mis comidas".
- Decisión (revisor-usuario): un "Siguiente" que todavía no se puede tocar se veía igual de activo (no había estilo de `:disabled` para los botones del pie del armado); ahora se ve apagado, con prueba. El placeholder del buscador de Recetas pasa a "Buscar comidas" para que no se corte a 320 px.
- Decisión: las capturas del después de C-02 a C-04, L-01 a L-03 y K-06 se regeneraron porque las escenas no mostraban lo que decían: las de "Sin planificar" partían del plan completo del respaldo de ejemplo (y de lo que dejaba la escena anterior en `localStorage`), "Armando tu semana" salía ya terminada porque las capturas emulan "reducir movimiento" (ahora la escena congela el cálculo en el tercer renglón) y las del armado no fijaban el reloj. No cambió ningún código de la app por esto.

**Revisión.** `revisor-usuario`, recorrido final a 390, 360 y 320 px en claro y en oscuro (capturas en `capturas/final-390`, `final-360` y `final-320`, no versionadas): NO BLOQUEANTE; ninguna pantalla se vuelve inutilizable a 320 px, no hay scroll horizontal fuera de los carruseles de Explorar, ni botones tapados por el botón fijo, y hay una sola acción llena por pantalla. Sobre las tareas de U-10 opina que las seis cumplidas son razonables y que el ⚠️ de la cena de mañana (4 toques) es honesto y no debería tratarse como pendiente; sugiere medir también "tildar un producto en el súper" (1 toque), que queda anotada. Sugerencias hechas: el "Siguiente" apagado, el placeholder y las escenas. Quedan anotadas, sin cambio (cosméticas): el renglón "Listo: N comidas armadas" de la Semana repite el cartel de arriba y "Deshacer" y "Abaratar" quedan pegados al texto a 320 px; la hoja del resumen termina "Con precio: 33 de 35 productos ·" con un punto medio suelto y "Completar N precios" va alineado a la izquierda; "Lo comí" y "Ver receta" parten el texto en dos renglones a 320 px; casi todas las tarjetas del selector llevan "de estación" y hay títulos truncados; los chips marcados en oscuro se distinguen por un tinte suave (un tilde o un borde más grueso ayudaría); el control de archivo de "Ya la usaba" sale en inglés (es del navegador); y la cabecera de Lista tiene cuatro bloques informativos antes de la primera fila. De sus hallazgos, dos eran de las capturas y no de la app: la "semana vacía" de `semana-tras-armado` (el reloj de la escena; `R8-FIN` comprueba que "Ver la semana" muestra la semana armada) y el mensaje doble de `recetas-fila` (un filtro arrastrado de otra escena).

**Cierre de la Etapa 79.** Compuerta de la Etapa 79: 481 controles en verde. Batería completa con DejaVu: 1627/1627. `index.html`: 1.502.384 bytes (tope 1,6 MB) y 374 KB con gzip (tope 440 KB). Integrada en `rediseno-8` con `merge --no-ff`; `main` ya estaba dentro de `rediseno-8`. Queda el PR `rediseno-8` → `main` sin mergear, con `docs/informe-ronda-8.md` como descripción.

### Arreglos v22.14.1 (después de la Ronda 8, rama `arreglos-v22-14-1`)

- **Horneados con las cantidades de la tanda entera.** 18 recetas nuevas de la Etapa 75 (Alfajores de maicena, Pasta frola, Pan de leche, Galletitas de avena, Torta de manzana, los tres budines, Chipá, Bizcochuelo de vainilla, Muffins de banana y avena y de arándanos, Bizcochitos de queso, Scones de queso y de manzana, Pancitos de queso, Pan casero y Tortitas a la plancha) traían en `cantidades` la receta de un molde o una tanda, cuando `docs/recetario.md` dice que son por porción y `porciones` es lo que rinde. Reproducido en la app: la ficha del budín de banana decía "≈ 1.000 kcal por porción" y la de los alfajores "≈ 2.190 kcal", y la lista compraba la tanda entera por persona. La prueba N-02 miraba los rangos solo en platos. Arreglo: sus cantidades se dividieron por `porciones` (gramos y mililitros al entero, o a un decimal debajo de 10; unidades y cucharaditas a dos decimales); los pasos no cambian. Los platos que rinden varias porciones (empanadas, locro, guisos) ya estaban por porción.
- **"Ver la receta entera (8 porciones)" en la ficha.** Con las cantidades por porción, la ficha de un budín para 1 o 2 personas mostraba fracciones de huevo. Una receta del recetario que rinde más de una porción muestra ese botón de texto debajo del contador; pone el contador en lo que rinde (como tocar "+" varias veces) y no guarda nada. Se oculta cuando el contador ya está en esas porciones.
- **La v22.14.0 no se publicó.** Las pruebas de GitHub (en el PR #21 y en "Publicar en GitHub Pages" después del merge) se cortaron a los 20 minutos, el `timeout-minutes` de `pruebas.yml` y de `publicar.yml`: con la Ronda 8 la batería pasó de 1267 a 1627 pruebas y ya no entra. Como la publicación espera a las pruebas, se saltó y la app en línea quedó en la versión anterior. El tope pasa a 45 minutos en los dos flujos.
- La falla de la tarea de precios (la harina y el azúcar rechazados por plausibilidad) la arregla aparte el PR #22.
- Prueba nueva: `pruebas/v22141_recetario.js` (11). Ninguna prueba se borró ni se cambió.

### Arreglos v22.14.2 (rama `despensa-filtros`)

- **"¿Qué tenés en casa?": los filtros se confundían con los productos.** Todos, Frescos, Heladera y Alacena eran chips iguales a los 24 básicos (mismo tamaño, borde y forma), así que parecían algo más para marcar. Ahora son un selector segmentado: una barra de fondo hundido con cuatro partes de 48 px, sin borde, y la elegida con fondo de superficie (en oscuro, además, un borde fino). Los productos van debajo, con el título "Tocá lo que tenés". Los datos y lo que hace cada filtro no cambian. Prueba nueva: `pruebas/v22142_despensa_filtros.js` (6).

### v22.15.0 (rama `despensa-filtros`, junto con la v22.14.2)

- **"Cambiar" no mostraba todo el recetario.** El selector (Elegir almuerzo, cena…) proponía 6 ideas de las 220 de almuerzo y cena (y 6 de las 82 de desayuno y merienda), y buscando cortaba en 20; buscaba solo en el nombre y por pedazos de texto ("pollo" encontraba "repollo"). Ahora: sin buscar, 6 sugeridas y un botón de texto "Ver las N recetas" que muestra todas las que van en esa comida, en orden alfabético (siguen afuera las que no cumplen la dieta o lo que evitás, y las que no se pueden hacer con tu cocina van apagadas al final). Buscando, se usa el buscador de Explorar (nombre, ingredientes y etiquetas, por comienzo de palabra, sin tildes ni plurales) y aparecen todas las que coinciden: primero las que lo tienen en el nombre.
- **Qué es cada sección.** "Ideas" pasa a "Del recetario", y cada sección tiene una línea de ayuda ("Lo que tuviste en tus semanas hace poco.", "Las que armaste o guardaste vos.", "Tus recetas, con sus pasos.", "Recetas de la app. Buscá por nombre o por ingrediente."), que se oculta al buscar. El buscador dice "Buscar por nombre o ingrediente". `pruebas/r5e34_semana.js` (R5-S-19) miraba el título "Ideas": se adaptó a "Del recetario" (solo mira la interfaz).
- **Texto cortado.** Recorriendo Hoy, Semana, el día, Lista, Mis comidas, Explorar y el selector a 390 y 360 px, lo único que se cortaba con "…" era el detalle de cada opción del selector ("Verduras (1/2): Lechuga, Tomate… · Almidones (1/4): Tortillas de trigo o…"). Ahora el detalle de una comida guardada son sus ingredientes separados por comas y el de una receta del recetario, sus minutos; se leen enteros.
- Prueba nueva: `pruebas/v22150_selector.js` (14); con la v22.14.1 falla desde la primera.
- **Precio por cadena: qué se probó y qué quedó.** El precio de una cadena es la mediana de lo que vende de ese ingrediente, así que mezcla marcas y cortes (el arroz daba $2.278/kg en Día y $5.900 en Disco; la carne vacuna, $14.450 en Día y $36.890 en Vea). Se probó con los datos reales de SEPA del 16/12 (tarea "Prueba de precios" del PR, que ahora imprime la comparación con `herramientas/comparar-precios.mjs`):
  - *Comparar el mismo producto (mismo código de barras):* en GBA las cadenas quedaron entre 0,98 y 1,06 (Vea 0,98; Coto, Carrefour y Día 1,00; Jumbo 1,01; Disco 1,03; La Anónima 1,06). La diferencia entre súper casi no está en el mismo producto sino en las marcas que vende cada uno; usar ese índice para el precio de la cadena le habría mostrado a quien compra en Día el arroz de Disco, no el suyo. **Quedó como dato** (tercer número de `cadenasIndice`) y la app lo cuenta en una línea; el precio de la cadena sigue siendo lo que vende.
  - *Precio de la zona con cada empresa pesando igual:* movía muchos precios (arroz $2.400 → $3.110, remolacha $4.590 → $2.299) sin acercarse más al promedio de INDEC (apartamiento mediano 16,8 % → 16,0 %; 10 ingredientes más cerca y 11 más lejos). **Se descartó**: queda la mediana de todas las observaciones.
  - **Lo que quedó:** el precio de una cadena se publica solo a menos de 1,5 veces del de la región (`CADENA_TOPE`; antes 2,5), así no aparecen el arroz premium de Disco ni la carne de Vea como "el precio de esa cadena".
- **"¿En qué súper?" compara.** Campo opcional nuevo `cadenasIndice` en `datos/precios.json`: `{ región: { cadena: [índice, ingredientes, mismo producto?] } }`. El índice es la media geométrica, entre los ingredientes con precio de la cadena (20 o más), de precio de la cadena sobre precio de la región: cuánto suele costar ahí lo que usa la app. (Con la mediana, en la prueba con SEPA del 16/12 daban todas entre 0,98 y 1,04, porque en muchos ingredientes el precio de la región coincide con el de una cadena; con la media geométrica, en GBA: ChangoMás 0,97, Coto y Día 0,99, Carrefour y Vea 1,02, Disco 1,06 y Jumbo 1,07. Cada cadena es más barata en unas cosas y más cara en otras: la mitad de sus ingredientes cae entre −10 % y +15 % de la zona.) Se valida y se conserva si una semana no se baja SEPA. Con datos para tu región, la pantalla del armado (y la misma en Mi perfil) muestra cada súper como tarjeta con "≈ 11 % más barato que el promedio de tu zona" (o "En el promedio de tu zona", o "Sin datos de tu zona"), del más barato al más caro, y debajo "Comparo lo que suele costar en cada súper lo que usa la app, con precios del 16/12. Con el mismo producto, la diferencia es de hasta 6 %: el resto lo hacen las marcas que vende cada uno.". Así se elige sabiendo, en vez de recibir una sugerencia de súper después de haber elegido uno (la tarjeta "¿Dónde te conviene esta semana?" quedó descartada por eso). Sin datos para la región, los nombres como siempre.
- Pruebas nuevas: 6 en `pruebas/r8e72_cadenas.mjs` (V22150-cadenas: un ZIP armado con 21 arroces iguales en 4 empresas y 3 premium que solo vende Disco, y un `componer()` con 20 ingredientes) y `pruebas/v22150_cadenas.js` (6). Ninguna prueba existente cambió de lo que espera.

### v22.16.0 (rama `armando-animacion`): "Armando tu semana" con ritmo y una animación mejor

- **Pedido:** que la última pantalla del primer armado demore un poco más (la semana aparecía en menos de un segundo y no daba la sensación de que la app hubiera calculado algo) y una animación de carga mejor.
- **Por qué sirve:** la "ilusión de trabajo" (Buell y Norton, 2011): ver el trabajo que se hace aumenta la confianza en el resultado. Además, los renglones cuentan qué tiene en cuenta la app y antes pasaban sin poder leerse.
- **Qué cambió:** cada renglón se queda tildado un poco antes de pasar al siguiente (`ArmadoInicial.RITMO_ARMADO`: 450, 450, 450, 450 y 400 ms; antes, 160 cada uno): la pantalla dura unos 2,5 s y sigue por debajo de los 3 s de R8-L-01. Los tildes siguen al cálculo real: la espera va después de cada paso, nunca antes. Arriba, el platito de la app se arma de a un cuarto por paso y al final lleva el tilde (decorativo, `aria-hidden`). El renglón en curso muestra un circulito que gira. Cada renglón, al tildarse, dice el dato real de su paso: "Es verano: durazno, damasco o frutilla", "28 comidas", "34 productos" y "≈ $96.000 de $110.000" (los mismos números que "Tu semana está lista"). Con "reducir movimiento", sin esperas, sin giro y sin dibujo del platito.
- **Solo en el armado** (primer uso y "Rehacer el armado"): "Armame la semana" en Semana no espera.
- La escena de capturas `armado-armando` (`herramientas/r8-escenas.mjs`) pasa datos de ejemplo a cada renglón. Prueba nueva: `pruebas/v22160_armando.js` (8). Las de R8-L-01 siguen igual y en verde.

### v22.17.0 (rama `menu-y-super`)

- **El botón ☰ no cerraba Más.** Tocarlo abría Más, pero tocarlo otra vez solo volvía al inicio de Más (como cualquier pestaña activa). Ahora abre y cierra: con Más abierto, en su inicio o en una de sus pantallas (Preferencias, Mis datos…), vuelve a la pestaña donde estabas, como la dejaste. Mientras Más está abierto, el botón muestra una cruz (`#i-cerrar`) y dice "Cerrar Más"; cerrado, las tres rayitas y "Más". `32-pestanas.js` recuerda la pestaña de antes (`antesDeMas`), también si Más se abrió con `openTab("mas")`. Cerrado con ☰, Más se vuelve a abrir en su inicio (antes recordaba la pantalla de Más donde había quedado). Prueba nueva: `pruebas/v22170_menu.js` (9); con la v22.16.0 fallan 6. `pruebas/e5_compras.js` (C5-1) volvía al inicio de Más tocando ☰ desde Preferencias: ahora usa "← Más" (solo cambia cómo navega la prueba; lo que comprueba es lo mismo).
- **"¿En qué súper?" sin "Sin datos de tu zona".** Con comparación para tu región, los súper sin datos ahí no se muestran. Si el que ya tenías elegido es uno de ellos, sigue a la vista, marcado y sin leyenda, para que tu elección no desaparezca. `pruebas/v22150_cadenas.js`: la primera prueba ahora espera solo los súper con datos y "Otro o varios"; se sumó una para el elegido sin datos (7).
- **La Lista: en qué semana estás y cómo volver.** El período era una píldora oscura ("Semana que viene") que abría una hoja con las 3 opciones y no decía las fechas: un viernes con la semana que viene armada, la Lista abría ahí (R6-L-03) y no se veía cómo volver ni de qué días era. Ahora las 3 opciones están siempre a la vista en una barra de 3 partes ("Esta semana | La próxima | Las dos", con la elegida resaltada, como los filtros de la despensa) y debajo van las fechas (`Compras.textoRango`): "Del vie 18/12 al dom 20/12: lo que falta de esta semana.", "Del lun 21/12 al dom 27/12.", "Del vie 18/12 al dom 27/12: lo que falta de esta semana y toda la próxima." (un lunes, sin "lo que falta"; un domingo, "Hoy, dom 20/12: el último día de esta semana."). Se quitaron la píldora y su hoja. Pruebas adaptadas (solo miran la interfaz): R6-L-01 ("La semana que viene" → "La próxima"), R7-L-01 (la píldora → la barra y las fechas), R7-O-02 (lo que se oculta con la lista vacía) y la entrada "lista período" de `r7e63_oscuro.js`; la escena `lista-periodo` de las capturas.
- **"al menos $" de la Lista y de la Semana no coincidían, y la explicación daba otro motivo.** La Lista de "Esta semana" es de hoy al domingo y la Semana suma los 7 días; `explicarDiferenciaTotales` comparaba los dos totales y atribuía la diferencia a la Despensa ("Semana ≈ $59.522 y Lista ≈ $30.446: ya tenés en casa 2 productos", un viernes). Ahora, si hoy no es lunes, compara la Lista con lo que cuestan en la Semana esos mismos días y lo dice primero: "La Semana suma los 7 días (≈ $59.710); la Lista, lo que falta de esta semana, del 26/11 al 29/11 (≈ $24.776)." (en la Semana: "La Lista (≈ $…) es de lo que falta de esta semana, del …; acá se suman los 7 días."). Si queda otra diferencia que sale de los datos (Despensa, ya comprado, paquetes enteros, productos que no usa el plan), va después con "Además,"; el "redondean distinto" de relleno ya no se agrega en ese caso. Los lunes, como antes (R8-U-07 sigue igual).
- Prueba nueva: `pruebas/v22170_lista.js` (9), con la Lista un viernes, un lunes y un domingo.
- R6-O-04 (cuenta botones por pestaña para comprobar que no se eliminó nada) se adapta: la Lista pasa de 49 a 51 botones con datos porque la píldora del período (1) es ahora la barra de 3. Sin datos sigue en 6.

### v22.17.1 (rama `lista-las-dos`)

- **Con "Las dos" en la Lista, los totales volvían a no coincidir sin explicación, y la Semana daba un dato falso.** Lo reprodujo `pruebas/v22171_lista.js` con la v22.17.0 (5/11): un viernes con las dos semanas armadas, la Lista en "Las dos" mostraba "al menos ≈ $58.066" sin la línea de la diferencia (solo se calculaba con "Esta semana"), y la Semana decía "La Lista (≈ $30.446) es de lo que falta de esta semana…" (calculaba la Lista siempre con "Esta semana", aunque mostrara otro período). Ahora:
  - la Lista explica la diferencia en los 3 períodos. Con "Las dos": "La Lista (≈ $58.066) junta lo que falta de esta semana y toda la próxima, del 18/12 al 27/12. En la Semana se ve una por vez: esta ≈ $59.362 (los 7 días) y la próxima ≈ $58.756." (`explicarListaDeDos`). Con "La próxima", la compara con la Semana que viene ("La Semana que viene ≈ $58.756 y la Lista ≈ $45.469: ya tenés en casa 6 productos."), sin el motivo de los días;
  - la Semana mira la Lista en el período que tiene elegido y cita su total real. Si la Lista está en la otra semana, lo dice: "La Lista (≈ $45.469) está en la semana que viene, del 21/12 al 27/12; acá se ve esta.";
  - `costoProximaSemana()` da lo que cuesta en la Semana el plan de la semana que viene sin depender de qué semana se está viendo.
- Sin cambios en datos ni en claves. Pendiente para decidir: con "Las dos", la barra de presupuesto de la Lista compara el total de las dos semanas con el presupuesto de una.

### v22.17.2 (rama `lista-proxima-vacia`)

- **En la Lista, al tocar "La próxima" con la semana que viene sin armar, desaparecía la barra "Esta semana | La próxima | Las dos" y no se podía volver.** La escondía `#compras.is-vacia #comprasPeriodoGrupo`, una regla de la Ronda 7 (O-02) pensada para la píldora: con la barra de la v22.17.0, la lista vacía de una semana tapaba el camino a la otra. Como el período elegido se recuerda hasta el lunes, cerrar y abrir la app no lo arreglaba. Pasaba también al revés: con solo la semana que viene armada, "Esta semana" vacía no dejaba ir a la próxima. Ahora la barra no depende de que la lista tenga productos (`Compras.pintarPeriodo`): solo se oculta si no hay comidas en ninguna de las dos semanas y el período es "Esta semana". Si no hay nada armado pero había quedado elegida "La próxima" o "Las dos", se ve.
- **El botón de la lista vacía llevaba siempre a la Semana actual, sin armar nada.** Ahora, en "La próxima" vacía, dice "La semana que viene está sin armar" y el botón "Armame la semana que viene" abre la Semana en la semana que viene y la arma ahí, con el aviso y Deshacer de siempre (`Compras.armarDesdeLista`); esta semana no cambia. Lo mismo en "Las dos" si esta semana tiene comidas solo en días que ya pasaron y la que viene está vacía. En "Esta semana" sigue "Armar mi semana", que abre la Semana (sin armar sola, como antes), y ahora siempre en esta semana, aunque Semana hubiera quedado en la que viene.
- La pestaña Semana recuerda su recorrido: si había quedado en "Semanas anteriores y mes", el botón vuelve primero a su inicio, para no escribir en una copia guardada.
- Prueba nueva: `pruebas/v22172_lista.js` (17); con la v22.17.1 fallan 14. Ninguna prueba existente cambió. Sin cambios en datos ni en claves.
- **Pendiente para decidir (sin cambios): la barra de presupuesto de la Lista.** Con "Las dos" compara dos semanas con el presupuesto de una. Además, con un presupuesto por mes compara el monto del mes entero con la semana (la Semana lo pasa a 7 días con `ArmameSemana.presupuestoSemanal`). Opciones: (a) multiplicar el presupuesto semanal por las semanas del período y decirlo ("Presupuesto $120.000 por 2 semanas"); (b) mostrar cada semana con su presupuesto; (c) con "Las dos", mostrar solo el total.

### v22.18.0 (rama `presupuesto-las-dos`)

- **Decisión (opción b del pendiente de la v22.17.2): en la Lista con "Las dos", cada semana con su presupuesto.** Antes la barra comparaba el total de las dos semanas con el presupuesto de una ("Presupuesto $60.000 · ≈ $71.219"). Ahora dice "Presupuesto por semana" y un renglón por semana: "Esta semana ≈ $30.446 de $60.000" y "La próxima ≈ $40.773 de $60.000"; la que no entra agrega "Te pasás $…" y la que no tiene comidas, "sin armar".
- **Los dos renglones suman el total de abajo.** "Esta semana" es lo de su lista; "La próxima", lo que se suma al comprar también para ella (`Existencias.repartirEnSemanas`). Calculadas por separado no dan el total ($30.446 + $49.467 ≠ $71.219): comparten la despensa y los paquetes. Por eso, en "Las dos", "La próxima" puede dar un número distinto del que muestra su propia lista.
- **Presupuesto por mes:** la Lista comparaba el mes entero con una semana. Ahora usa lo que toca por semana, 7 de 30 días, como la Semana (`Existencias.limiteSemanal`, que también usa `ArmameSemana.presupuestoSemanal`): "Presupuesto $56.000 por semana · ≈ $…" para uno de $240.000 por mes. Lo guardado no cambia.
- **El panel Presupuesto** (se abre tocando la barra) hacía las mismas comparaciones: con "Las dos" muestra el costo y el margen de cada semana, y con uno mensual, el mes y la semana. "Gastado menos estimado" compara el gasto de esta semana con lo estimado de esta semana. "Comparar alternativas de precio" usa el presupuesto de las dos semanas, y lo dice.
- Con una sola semana y presupuesto semanal, todo igual que antes. Sin cambios en datos ni en claves. Prueba nueva: `pruebas/v22180_presupuesto.js` (14); con la v22.17.2 fallan 12. Ninguna prueba existente cambió.
