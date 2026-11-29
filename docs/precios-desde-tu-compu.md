# Precios automáticos desde tu compu (sin costo)

Desde el 17/11/2026 el portal de SEPA y la API de Precios Claros rechazan a los servidores de GitHub (403). Desde una conexión común en Argentina responden bien. La solución gratuita es que la tarea semanal "Actualizar precios (SEPA e INDEC)" corra en tu compu: GitHub le manda el trabajo y tu compu lo hace. Se configura una sola vez (unos 10 minutos). Después, cada martes a las 20:23, si la compu está prendida, los precios se actualizan y la app se publica sola.

## Qué necesitás
- Una compu con Windows (sirve también Mac o Linux; los pasos son parecidos) que suela estar prendida los martes a la noche.
- **Node.js** (versión LTS, de https://nodejs.org) y **Git** (de https://git-scm.com). Aceptá las opciones que vienen marcadas.

## 1. Instalar el "runner" de GitHub en tu compu
1. En GitHub, entrá al repositorio → **Settings** → **Actions** → **Runners** → **New self-hosted runner** → elegí **Windows** y **x64**.
2. Abrí **PowerShell como administrador** (clic derecho → "Ejecutar como administrador") y pegá, uno por uno, los comandos que muestra esa página (crean la carpeta `C:\actions-runner`, bajan el programa y lo configuran con un código que vence en una hora).
3. Cuando `config.cmd` pregunte:
   - nombre del grupo, nombre del runner, etiquetas y carpeta de trabajo: **Enter** (deja lo que propone);
   - **"Would you like to run the runner as service? (Y/N)"**: respondé **Y**. Así arranca solo cada vez que prendés la compu.
4. En **Settings → Actions → Runners** tiene que aparecer tu compu con el punto verde ("Idle").

## 2. Decirle a la tarea que use tu compu
En **Settings → Secrets and variables → Actions → pestaña Variables → New repository variable**, creá dos:
- `PRECIOS_RUNNER` con el valor `self-hosted`
- `PRECIOS_FUENTE` con el valor `preciosclaros` (consulta producto por producto, sin bajar el archivo de cientos de MB)

Para volver a los servidores de GitHub, borrá `PRECIOS_RUNNER`.

## 3. Probarlo
**Actions → Actualizar precios (SEPA e INDEC) → Run workflow**. En unos 10 a 15 minutos tiene que quedar en verde, con un commit "Precios actualizados con SEPA e INDEC". En la app, Compras dice la fecha nueva y desaparece el aviso de precios viejos.

## Bueno saber
- Si el martes la compu está apagada, GitHub espera hasta 24 horas a que se prenda; si no, la tarea falla y te llega un mail. La podés correr a mano cuando quieras desde Actions.
- El runner solo corre las tareas de este repositorio. Como el repositorio es público, dejá en **Settings → Actions → General → "Fork pull request workflows from outside collaborators"** la opción **"Require approval for all outside collaborators"**: así ningún cambio de un desconocido corre en tu compu sin que lo apruebes.
- Para desinstalarlo: en PowerShell como administrador, dentro de `C:\actions-runner`, `./config.cmd remove` (pide un código de la misma página de Runners).
