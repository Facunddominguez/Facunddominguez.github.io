# Diseño de la Ronda 8: el armado en 3 minutos

Esta es la especificación del armado de la Ronda 8 (copiada del plan en la Etapa 65). Es la referencia de las capturas y de las pruebas `R8-*` del armado; sigue el sistema visual de `docs/diseno-ronda-7.md` (una sola acción principal en tomate por pantalla, objetivos de 44 px o más, claro y oscuro con 4,5:1). El código está en `fuente/codigo/54-perfil.js` (la clave `miPlatoFacil_perfil_v1`) y `fuente/codigo/55-armado-inicial.js` (el recorrido); los estilos, al final de `fuente/estilos.css`.

## Cómo está armado (decisiones de la Etapa 65)

- **Una sola pantalla de la app (`#bienvenida`)** que cambia de contenido; mientras está abierta el cuerpo lleva la clase `armando`, que oculta el encabezado y las pestañas. Las respuestas viven en `ArmadoInicial.b` (en memoria) y las pantallas se registran con `ArmadoInicial.registrar({...})`; el orden lo fija `ArmadoInicial.ORDEN`.
- **Qué se escribe y cuándo:** nada hasta entrar en "Armando tu semana". Ahí se escribe todo junto (`guardar`), se arma la semana con Armame (completa los huecos vacíos; lo que ya había no se toca) y se pasa a "Tu semana está lista". Volver atrás desde "Tu semana está lista" devuelve todas las claves `miPlatoFacil_*` a como estaban antes (una foto tomada justo antes de escribir) y conserva lo elegido.
- **Cada pantalla trae una respuesta marcada:** la que ya hay en la app (si la persona rehace el armado) o, si es la primera vez, la de siempre (4 comidas, 7 días, hornallas, horno y microondas, equilibrada).
- **Saltar por ahora** avanza sin cambiar nada de esa pantalla.

## Especificación del armado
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
