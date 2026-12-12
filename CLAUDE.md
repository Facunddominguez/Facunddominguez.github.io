# Mi Plato Fácil

App web progresiva (PWA) de un solo archivo, sin frameworks ni dependencias. Textos en español rioplatense, con voseo.

El plan del rediseño y el Registro están en docs/plan-rediseno.md.

## Comandos

- Construir: `node herramientas/construir.mjs` (genera `index.html` y `sw.js`; nunca se editan a mano).
- Verificar que estén al día: `node herramientas/construir.mjs --verificar`.
- Pruebas: `node herramientas/probar.mjs` (Chrome sin ventana; `--suites a.js,b.js` para correr algunas, `--json <archivo>` para el detalle, `--navegador <ruta>` si no encuentra Chrome).
- Capturas y medidas a 390×844: `node herramientas/capturas.mjs [--salida capturas/x] [--vistas hoy,semana] [--estados vacio,normal,todo] [--temas claro,oscuro]` (quedan en `capturas/`, ignorada por git).
- Validar una etapa: `node herramientas/validar-etapa.mjs N` → tiene que terminar en "VALIDACIÓN ETAPA N: OK". Con `--actualizar-linea-base` sube los conteos de la línea base (nunca los baja).

## Dónde está cada cosa

- `fuente/` es lo único que se edita: HTML por pantalla en `fuente/cuerpo/pantallas/`, código en `fuente/codigo/NN-*.js` (se une en orden numérico), estilos en `fuente/estilos.css`, versión en `fuente/version.json`.
- Datos del usuario: solo en `localStorage`, claves `miPlatoFacil_*`. Respaldo y restauración en `fuente/codigo/18-respaldo-completo.js`.
- `pruebas/`: baterías listadas en `pruebas/suites.json`; respaldo de ejemplo en `pruebas/fixtures/respaldo-v14.9.94.json` (no se modifica).
- `datos/`: archivos que generan las tareas de GitHub Actions y `construir.mjs` incrusta (nutrición; precios desde la Etapa 7).
- `docs/validacion/`: `criterios.json` (un control por cada "Hecho cuando") y `linea-base.json` (pruebas, claves y medidas de la v14.9.94).

- Desde la v16.7 las funciones de cada archivo de `fuente/codigo/` viven en un objeto de módulo declarado al principio del archivo (`var Compras={…}`, se llaman `Compras.nombre()`); quedan globales las que usa el arranque (ver el Registro, Etapa 18). `herramientas/contar-globales.mjs` cuenta las globales.

## Reglas (resumen; el texto completo está en el plan)

1. Nunca trabajar, hacer push ni merge en `main`. Cada etapa va en su rama y entra a `rediseno` solo con la compuerta en verde. Sin force push, `reset --hard` ni reescribir historia.
2. Datos: no renombrar ni borrar claves `miPlatoFacil_*` ni cambiar su formato de forma incompatible. Lo nuevo va en claves `miPlatoFacil_<nombre>_v1`; una migración lee lo viejo, escribe lo nuevo, se puede correr dos veces y no borra lo viejo. Todo dato nuevo entra al respaldo (como opcional) y los respaldos viejos se siguen restaurando.
3. Ninguna función avanzada se elimina: se integra (salvo las que nombra la lista de la Ronda 5, ver abajo).
4. Al cerrar cada etapa: construir, todas las pruebas en verde y subir `fuente/version.json` (15.0.0 en la Etapa 1, después 15.1.0, 15.2.0…).
5. Pruebas: si una prueba protege datos o lógica, el código nuevo la cumple; si solo mira la interfaz vieja, se adapta en el mismo commit y se explica en el Registro. Nunca se borra una sin reemplazo ni baja la cantidad.
6. Sin dependencias nuevas ni llamadas a internet en la app (salvo la IA que ya existe). Los datos externos se bajan en GitHub Actions y se incrustan al construir.
7. Sistema de diseño (final de `fuente/estilos.css` y `pruebas/d01_diseno.js`): verde para acciones, rojo para borrar, objetivos de 44 px, tema claro y oscuro.
8. Reproducir antes de arreglar. Lo que el plan no decide: la opción más simple para el usuario y más fácil de revertir, anotada en el Registro.

## Ronda 5 (Etapas 33 a 44): cambios de reglas

El plan y la lista de 79 pedidos están en la sección "Ronda 5" de `docs/plan-rediseno.md`; el control ítem por ítem, en `docs/ronda-5-lista.md`. Durante esta ronda valen estas reglas, que pisan a las de arriba donde chocan:

- **Se pueden eliminar funciones, pero solo las que nombra la lista:** Historial de cambios, Buscar en mis recetas, Todas las preparaciones, Calcular para otras recetas, Cambiar comidas de una semana guardada, Con tu app de IA y los Deshacer de H-01, R-05, K-01 y K-16. Lo que esas funciones tenían guardado **no se borra**: sus claves `miPlatoFacil_*` quedan, entran al respaldo y se restauran igual. Solo se deja de mostrar.
- **Sin listas desplegables** (`<details>` o equivalentes) en toda la app, salvo cuatro excepciones: "Consultar nutrientes" (Fuentes de datos), "Publicación e instalación" (Cómo funciona), "Comparar alternativas de precio" (dentro de Presupuesto) y el "Ver detalle" del aviso de la semana armada. Un control lo verifica en todas las pantallas.
- **"Lo comí" reemplaza a "Lo cociné"** en toda la app. Los registros viejos de cocinado se siguen leyendo y cuentan como "Lo comí".
- **IA solo con clave:** sin clave de Gemini guardada no aparece ningún botón ni sección de IA, salvo Más → Asistente de IA para cargarla.
- Ramas: integración `rediseno-5` desde `main`; cada etapa en `rediseno-5-etapa-N-tema`; sin tags. Versión 19.0.0 en la Etapa 33, después 19.1.0, 19.2.0… Registro en la sección "Registro de la Ronda 5" del plan.
- Cada ítem tiene un control `R5-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R5-<ID> `; `validar-etapa.mjs N` exige que los ítems de la etapa N estén en ✅ en `docs/ronda-5-lista.md`. Capturas por ítem: `node herramientas/capturas.mjs --r5 antes|despues [--ids S-11,S-12]` (van a `docs/capturas-ronda-5/`).
- Antes de cerrar cada etapa, la batería completa también se corre con DejaVu como única tipografía (la del runner de GitHub): `FONTCONFIG_FILE=$PWD/herramientas/fuentes-dejavu.conf node herramientas/probar.mjs`.

## Ronda 6 (Etapas 45 a 55): que sirva en la semana real

El plan y la lista de 51 pedidos están en la sección "Ronda 6" de `docs/plan-rediseno.md`; el control ítem por ítem, en `docs/ronda-6-lista.md`. Valen las reglas de la Ronda 5 (sin listas desplegables salvo las cuatro excepciones, también en las pantallas nuevas: modo cocina, revisión del ticket, Para mañana; "Lo comí" en toda la app; IA solo con clave) y estas, que pisan a las de arriba donde chocan:

- **No se elimina ninguna función.** Se ordena, se mueve o se integra.
- **Datos:** cada clave nueva se llama `miPlatoFacil_<nombre>_v1`, entra al respaldo como opcional y se restaura; un respaldo viejo sin esas claves se restaura igual. Ninguna clave existente cambia de formato: `miPlatoFacil_hogar_v1` sigue aceptando solo `personas`. Sin configurar nada nuevo, cantidades, lista y costos dan exactamente lo mismo que en la v19.10.5 (lo comprueba una prueba con `pruebas/fixtures/respaldo-v14.9.94.json`).
- **Sin dependencias nuevas ni llamadas a internet en la app,** salvo Gemini (la IA que ya existe). La Screen Wake Lock y los temporizadores son del navegador.
- Ramas: integración `rediseno-6` desde `main`; cada etapa en `rediseno-6-etapa-N-tema`; sin tags. Versión 20.0.0 en la Etapa 45, después 20.1.0, 20.2.0… Registro en la sección "Registro de la Ronda 6" del plan.
- Cada ítem tiene un control `R6-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R6-<ID> ` (los de la tarea de precios, P-01 a P-03, se corren con `node pruebas/r6e45_precios.mjs R6-P-01`). `validar-etapa.mjs N` exige que los ítems de la etapa N estén en ✅ en `docs/ronda-6-lista.md` (o en ⚠️ con motivo y 2 opciones). Capturas por ítem: `node herramientas/capturas.mjs --r6 antes|despues [--ids P-04] [--raiz <copia con el código de antes>]` (van a `docs/capturas-ronda-6/`; las escenas están en `herramientas/r6-escenas.mjs`); `node herramientas/marcar-items-r6.mjs N` llena la lista con las capturas.
- Las pruebas que dependen del día (lista por período, Para mañana, Armame, antigüedad de precios) fijan la fecha: `R6H().fijarFecha("2026-11-26")` en `pruebas/r6_base.js`, o `armarFijo` en `pruebas/e20_un_costo.js`.
- Antes de cerrar cada etapa, la batería completa también se corre con DejaVu: `FONTCONFIG_FILE=$PWD/herramientas/fuentes-dejavu.conf node herramientas/probar.mjs`.

## Ronda 7 (Etapas 56 a 64): rediseño "Recetario de barrio"

El plan y la lista de 37 pedidos están en la sección "Ronda 7" de `docs/plan-rediseno.md`; la especificación visual (colores, letra, formas, cada pantalla), en `docs/diseno-ronda-7.md`; el control ítem por ítem, en `docs/ronda-7-lista.md`. Cambia cómo se ve y cómo se usa la app, sin cambiar lo que hace. Valen las reglas de la Ronda 5 (sin listas desplegables salvo las cuatro excepciones, también en lo nuevo; "Lo comí" en toda la app; IA solo con clave) y estas, que pisan a las de arriba donde chocan:

- **No se elimina ninguna función.** Lo que deja la vista principal pasa a ⋯, a una hoja o a Más, a un toque.
- **La regla 7 cambia:** la acción principal es tomate (#C8442B, texto blanco), una sola llena por pantalla; las secundarias van con borde de tinta y las terciarias como texto. Borrar es rojo oscuro (#9F1D1D), siempre con borde y nunca lleno. Siguen los objetivos de 44 px y el tema claro y oscuro. `pruebas/d01_diseno.js` lo mide en todas las pantallas.
- **Colores solo como variables** (`--papel`, `--superficie`, `--tinta`, `--accion`…): los dos únicos lugares donde aparece un color son los bloques `:root` y `[data-theme="dark"]` del principio de `fuente/estilos.css`. Nombres anteriores (`--green`, `--bg`…) quedan como alias.
- **Datos:** ninguna clave `miPlatoFacil_*` cambia. Lo nuevo de la interfaz va en claves `miPlatoFacil_<nombre>_v1`, opcionales en el respaldo.
- **Tipografía sin internet:** Fraunces (licencia OFL, `fuente/fuentes/`) para títulos y nombres de comida, en woff2 latino, incrustada en `index.html` al construir. No es una dependencia. El cuerpo usa la letra del sistema. Topes de `index.html`: 1,2 MB y 340 KB con gzip.
- **Emojis fuera de botones, pestañas y títulos:** los reemplazan los íconos de trazo de `fuente/iconos.json` (`Iconos.svg("nombre")` o `<svg class="ico"><use href="#i-nombre"/></svg>`). Los emojis que escribió el usuario en sus comidas se respetan. El platito (`Platito.svg(comida)`) es el anillo de 4 grupos.
- Rutas viejas: `openTab("compras")`, `openTab("miscomidas")` y `openTab("mas")` siguen andando (llevan a Lista, Recetas y la pantalla Más).
- Ramas: integración `rediseno-7` desde `main`; cada etapa en `rediseno-7-etapa-N-tema`; sin tags. Versión 21.0.0 en la Etapa 56, después 21.1.0, 21.2.0… Registro en la sección "Registro de la Ronda 7" del plan.
- Cada ítem tiene un control `R7-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R7-<ID> ` que mira la pantalla (colores calculados, tamaños, textos visibles, contraste medido). `validar-etapa.mjs N` exige que los ítems de la etapa N estén en ✅ en `docs/ronda-7-lista.md` (o en ⚠️ con motivo y 2 opciones). Capturas por ítem: `node herramientas/capturas.mjs --r7 antes|despues [--ids H-01] [--raiz <copia con el código de antes>] [--salida docs/capturas-ronda-7]` (las escenas están en `herramientas/r7-escenas.mjs`); `node herramientas/marcar-items-r7.mjs N` llena la lista con las capturas.
- Las pruebas que dependen del día fijan la fecha (`R6H().fijarFecha("2026-11-26")`). La batería completa tarda unos 15 minutos: durante una etapa se corren las baterías de la etapa (`--suites`) y la completa, con la tipografía del entorno y con DejaVu, solo antes de cerrar.

## Ronda 8 (Etapas 65 a 79): armado en 3 minutos, recetario y uso diario

El plan y la lista de 62 pedidos están en la sección "Ronda 8" de `docs/plan-rediseno.md`; la especificación del armado, en `docs/diseno-ronda-8.md`; la del recetario, en `docs/recetario.md` (desde la Etapa 74); el control ítem por ítem, en `docs/ronda-8-lista.md`. Valen las reglas de las Rondas 5 a 7 (sin listas desplegables salvo las cuatro excepciones, también en lo nuevo; "Lo comí" en toda la app; IA solo con clave; el sistema visual de `docs/diseno-ronda-7.md`: una sola acción principal en tomate por pantalla, 44 px, claro y oscuro con 4,5:1) y estas, que pisan a las de arriba donde chocan:

- **No se elimina ninguna función.** Lo que sale de la vista pasa a otro lugar a un toque: la explicación del plato a Más → Cómo funciona; elegir ideas al selector de comida; el orden de Recetas y el detalle de la Semana a ⋯ o a una hoja.
- **Lo que se filtra no se borra ni se esconde sin aviso:** una comida o un día no planificado se ve "Sin planificar" y se puede llenar a mano; una receta que no se puede hacer con tu cocina o tu dieta se ve apagada con el motivo ("Necesita horno").
- **Datos:** dos claves nuevas, `miPlatoFacil_perfil_v1` (`{"v":1,"comidas":[…],"dias":[…],"dobles":false,"equipos":[…],"estilo":"equilibrada","cadena":null}`, validada al leer por `Perfil.validPerfil`, opcional en el respaldo) y `miPlatoFacil_variantes_v1` (`{"v":1,"elegidas":{"<receta>":"<variante>"}}`, opcional en el respaldo). Ninguna clave existente cambia de formato; todo lo demás va en las claves que ya existen. Sin `perfil_v1`, la app hace lo de hoy: las 4 comidas, los 7 días, todos los equipos y solo recetas equilibradas en Armame y Sugerime.
- **Nada se guarda hasta el final del armado.** Salir a la mitad no escribe ninguna clave; volver atrás conserva lo elegido.
- **El recetario es propio.** Cada receta se escribe con palabras de la app; los recetarios públicos solo sirven para decidir qué platos son típicos y con qué ingredientes. No se copian textos, pasos, fotos ni autores. Cada receta nueva lleva `"fuente":"propia"`. Sin fotos.
- **Las 100 ideas de la v21.7.1 conservan su `text` y su orden** (las nuevas van después). Las pruebas viejas que dependen de qué receta se elige (semilla fija o posición) corren con el catálogo congelado `pruebas/fixtures/ideas-v21.7.1.json`; nunca se cambia lo que esperan.
- **Tamaño:** topes de `index.html` de 1,6 MB y 440 KB con gzip, solo por el recetario.
- **Sin internet:** los nombres de los súper son texto, sin logos; los precios por cadena salen de SEPA en la herramienta de precios y se incrustan al construir.
- **Salud:** sin metas de calorías; la nutrición por porción dice "orientativo"; alergias dice "La app no verifica alérgenos: revisá siempre las etiquetas." "Clásico de casa" no se presenta como malo.
- Ramas: integración `rediseno-8` desde `main`; cada etapa en `rediseno-8-etapa-N-tema`; sin tags. Versión 22.0.0 en la Etapa 65, después 22.1.0, 22.2.0… Registro en la sección "Registro de la Ronda 8" del plan.
- Cada ítem tiene un control `R8-<ID>` en `docs/validacion/criterios.json` y una prueba cuyo nombre empieza con `R8-<ID> ` (ayudas en `pruebas/r8_base.js`: `R8H()`). `validar-etapa.mjs N` exige que los ítems de la etapa N estén en ✅ en `docs/ronda-8-lista.md` (o en ⚠️ con motivo y 2 opciones); en la Etapa 79, los 62. Capturas por ítem: `node herramientas/capturas.mjs --r8 antes|despues [--ids M-01] [--raiz <copia con el código de antes>]` (las escenas están en `herramientas/r8-escenas.mjs`); `node herramientas/marcar-items-r8.mjs N` llena la lista con las capturas.
- Las pruebas que dependen del día fijan la fecha (`R6H().fijarFecha("2026-11-26")`). Durante una etapa se corren sus baterías (`--suites`); la completa, con la tipografía del entorno y con DejaVu, solo antes de cerrar.

## Ciclo de cada etapa (modo autónomo)

1. `git switch -c rediseno-etapa-N-tema rediseno` (no `rediseno/…`: git no deja tener a la vez la rama `rediseno` y ramas debajo de ese nombre).
2. Plan corto en el Registro: archivos, riesgos para los datos y pruebas que cambian. `revisor-codigo` lo critica antes de tocar código.
3. Implementación con commits chicos.
4. `node herramientas/validar-etapa.mjs N` hasta "VALIDACIÓN ETAPA N: OK".
5. `revisor-codigo` (diff contra `rediseno`) y `revisor-usuario` (capturas antes y después) responden BLOQUEANTE o NO BLOQUEANTE. Lo bloqueante se corrige y se vuelve al paso 4; lo demás va al Registro.
6. `git merge --no-ff` en `rediseno`, tag `etapa-N-ok`, push de `rediseno` y del tag; línea base, Registro y PR borrador al día.
7. Si fallan las pruebas del PR en GitHub, la etapa siguiente empieza arreglando eso. Después se sigue sin esperar.

## Condiciones de parada

- Tres intentos completos fallidos en una etapa: la rama queda con push y sin merge, y el Registro dice "⛔ PARADA" con el diagnóstico y 2 o 3 opciones.
- Parar sin hacer el cambio si hiciera falta borrar datos de usuarios, cambiar su formato sin una migración segura, o tocar `main`, permisos, configuración de GitHub, secretos o cuentas.
- Lo externo que falte va a "Pendientes para vos" en el Registro y se sigue.

## Vocabulario

Comida (todo lo guardado), Receta (comida con preparación), Semana, Lista, Despensa, Lo comí, Lo cociné.

## Notas del entorno

- En Windows: clonar con `git clone -c core.longpaths=true`. `.gitattributes` fuerza saltos de línea LF; sin eso, `--verificar` falla en un clon de Windows.
- El PR `rediseno` → `main` se maneja con `gh api` (REST). Las pruebas de GitHub corren en cada push a una rama con PR abierto (`.github/workflows/pruebas.yml`); publicar solo corre en `main`.
