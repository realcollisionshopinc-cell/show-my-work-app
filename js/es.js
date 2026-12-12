/* Show My Work - Spanish (Español).
   One phrase per line:  English | Español
   To change a translation, edit the right side. Keep the left side exactly as the app writes it.
   Rules at the bottom handle phrases with numbers or names in them. */
(function () {
  'use strict';
  const I = window.SMWi18n;
  if (!I) return;

  /* ---------- Main screens, tabs and common buttons ---------- */
  I.add(`
Today | Hoy
Tools | Herramientas
Jobs | Trabajos
Calendar | Calendario
Report | Informe
Main | Principal
Settings | Ajustes
Back | Atrás
← Back | ← Atrás
Close | Cerrar
Undo | Deshacer
Delete | Eliminar
Edit | Editar
Duplicate | Duplicar
Hide | Ocultar
Save | Guardar
Cancel | Cancelar
Open | Abrir
Done | Listo
More | Más
Share | Compartir
Search | Buscar
Language | Idioma
LANGUAGE | IDIOMA
Yes | Sí
No | No
Not now | Ahora no
Add | Agregar
Create | Crear
Remove | Quitar
Rename | Cambiar nombre
Move up | Subir
Move down | Bajar
Pin to top | Fijar arriba
Unpin from top | Quitar de arriba
Bring back | Recuperar
Brought back. | Recuperado.
Removed. | Quitado.
Saved. | Guardado.
Made a copy. | Copia hecha.
Copy | Copiar
Copy this text | Copiar este texto
Copy as text | Copiar como texto
Copy as spreadsheet text | Copiar como texto de hoja de cálculo
Share or copy | Compartir o copiar
Optional | Opcional
Details (optional) | Detalles (opcional)
Notes | Notas
Notes: | Notas:
Note: | Nota:
Note | Nota
My notes | Mis notas
Name | Nombre
Title | Título
Date | Fecha
Time | Tiempo
Job | Trabajo
Which job? | ¿Qué trabajo?
Pick a job | Elige un trabajo
Not in a job | Sin trabajo
no job | sin trabajo
Everything saves by itself. | Todo se guarda solo.
Everything you type here is saved as you go. | Todo lo que escribes aquí se guarda mientras escribes.
You can undo a delete for 10 seconds. | Puedes deshacer un borrado durante 10 segundos.
You can undo for 10 seconds. | Puedes deshacer durante 10 segundos.
Show My Work is a helper. Check results before any safety-critical use. | Show My Work es una ayuda. Revisa los resultados antes de cualquier uso crítico para la seguridad.
Made with Show My Work. Check results before any safety-critical use. | Hecho con Show My Work. Revisa los resultados antes de cualquier uso crítico para la seguridad.
That page does not exist. | Esa página no existe.
Not found | No encontrado
Coming in stage | Llega en la etapa
Go to Tools | Ir a Herramientas
Nothing matches. | Nada coincide.
Nothing saved. | Nada guardado.
Unknown choice. | Opción desconocida.
Light or dark | Claro u oscuro
Match my phone | Igual que mi teléfono
Light | Claro
Dark | Oscuro
LOOK | ASPECTO
PRECISION (significant figures) | PRECISIÓN (cifras significativas)
Precision | Precisión
Answers never round in the middle of a calculation. This only changes how many figures are shown. | Las respuestas nunca se redondean a mitad del cálculo. Esto solo cambia cuántas cifras se muestran.
How many significant figures to show. The math always keeps full precision. | Cuántas cifras significativas mostrar. Las cuentas siempre usan la precisión completa.
Hidden items | Elementos ocultos
Built-in items you hid. Bring any of them back with one tap. | Elementos de la app que ocultaste. Recupera cualquiera con un toque.
Nothing is hidden. | No hay nada oculto.
YOUR DATA | TUS DATOS
Everything stays on this device. Nothing is sent anywhere. | Todo se queda en este dispositivo. No se envía nada a ningún lado.
This browser is not letting the app save. Private browsing can do this. | Este navegador no deja que la app guarde. La navegación privada puede causar esto.
Built-in items are never destroyed. Hidden ones are in Settings → Hidden items. | Los elementos de la app nunca se destruyen. Los ocultos están en Ajustes → Elementos ocultos.
Edit (saves your own copy) | Editar (guarda tu propia copia)
Saved as your own copy. The original is in Hidden items. | Guardado como tu propia copia. El original está en Elementos ocultos.
This is a built-in item. Your changes are saved as your own copy, and the original goes to Hidden items, where you can bring it back. | Este es un elemento de la app. Tus cambios se guardan como tu propia copia, y el original pasa a Elementos ocultos, donde puedes recuperarlo.
Formula | Fórmula
Table | Tabla
Converter | Convertidor
Checklist | Lista de verificación
Template | Plantilla
Reminder type | Tipo de recordatorio
Part | Pieza
`);

  /* ---------- Tools ---------- */
  I.add(`
Search jobs, formulas, tables, parts | Busca trabajos, fórmulas, tablas, piezas
Unit converter | Convertidor de unidades
Pressure, torque, flow, wire gauge | Presión, torque, caudal, calibre de cable
Formula sheet | Hoja de fórmulas
Calculator under each one | Calculadora en cada una
Specs and tables | Especificaciones y tablas
Bolt torque, wire size, fits | Torque de pernos, calibre de cable, ajustes
Saved calculations | Cálculos guardados
Parts and BOM | Piezas y lista de materiales
Part numbers, prices, totals | Números de pieza, precios, totales
Where to buy | Dónde comprar
Materials and sources | Materiales y proveedores
Make my own | Crear el mío
Not here? Type the equation and it builds the calculator. | ¿No está aquí? Escribe la ecuación y la app arma la calculadora.
My own | Lo mío
Built by me | Hecho por mí
Made by me | Hecho por mí
Nothing of your own yet. Tap Make my own. | Todavía no tienes nada propio. Toca Crear el mío.
Formulas | Fórmulas
Tables | Tablas
Search formulas | Buscar fórmulas
Groups | Grupos
All | Todas
Add formula | Agregar fórmula
No formulas match. Try another word, or tap Add formula. | Ninguna fórmula coincide. Prueba otra palabra o toca Agregar fórmula.
No formulas here yet. Tap Add formula. | Todavía no hay fórmulas aquí. Toca Agregar fórmula.
Open the calculator | Abrir la calculadora
PINNED | FIJADAS
PINNED · | FIJADAS ·
matching row | fila que coincide
matching rows | filas que coinciden
Nothing found for | No se encontró nada para
Try another word, or tap Make my own. | Prueba otra palabra o toca Crear el mío.
Solve for | Despejar
Solve for… | Despejar…
Show answer in | Mostrar la respuesta en
ANSWER | RESPUESTA
Answer | Respuesta
STEPS | PASOS
Steps | Pasos
FORMULA | FÓRMULA
Formula: | Fórmula:
NUMBERS ENTERED | NÚMEROS INGRESADOS
Numbers entered | Números ingresados
Change to SI units | Pasar a unidades SI
Put in the numbers | Poner los números
Work it out | Resolver
Fill in the numbers first. | Primero llena los números.
Can't work this out yet. | Todavía no se puede resolver.
Can't divide by zero. | No se puede dividir entre cero.
The answer is not a real number. Check the inputs. | La respuesta no es un número real. Revisa los datos.
This formula has a problem and can't be worked out. Tap ⋯ to edit it. | Esta fórmula tiene un problema y no se puede resolver. Toca ⋯ para editarla.
Plus or minus | Más o menos
Delete last digit | Borrar el último dígito
+ Calculate | + Calcular
Calculate | Calcular
Save calculation | Guardar cálculo
Save to a job | Guardar en un trabajo
Save to job | Guardar en el trabajo
Put in a job | Poner en un trabajo
Saved calculation | Cálculo guardado
Saved. Find it in Tools → Saved calculations. | Guardado. Lo encuentras en Herramientas → Cálculos guardados.
No saved calculations yet. Open a formula and tap Save calculation. | Todavía no hay cálculos guardados. Abre una fórmula y toca Guardar cálculo.
No saved calculations yet. Open a formula and tap Save to a job. | Todavía no hay cálculos guardados. Abre una fórmula y toca Guardar en un trabajo.
Each one keeps the formula, your numbers, the units, the steps and the answer. | Cada uno guarda la fórmula, tus números, las unidades, los pasos y la respuesta.
That saved calculation is not here anymore. | Ese cálculo guardado ya no está.
That formula is not here anymore. | Esa fórmula ya no está.
That table is not here anymore. | Esa tabla ya no está.
That item is not here anymore. | Ese elemento ya no está.
Last saved | Lo último guardado
What to convert | Qué convertir
From | De
To | A
Swap | Intercambiar
Swap units | Intercambiar unidades
☆ Add to favorites | ☆ Agregar a favoritos
★ Favorite | ★ Favorito
Added to favorites. | Agregado a favoritos.
Removed from favorites. | Quitado de favoritos.
Favorites | Favoritos
Converters | Convertidores
Tap ⋯ to hide, move or pin a converter. | Toca ⋯ para ocultar, mover o fijar un convertidor.
All converters are hidden. Bring them back in Settings → Hidden items. | Todos los convertidores están ocultos. Recupéralos en Ajustes → Elementos ocultos.
Same unit, nothing to change. | Misma unidad, nada que cambiar.
Type a size, then pick the units above. | Escribe una medida y luego elige las unidades de arriba.
nearest standard size | medida estándar más cercana
Not a wire size: | No es un calibre de cable:
Search this table | Buscar en esta tabla
No rows match. Try another word. | Ninguna fila coincide. Prueba otra palabra.
Where the numbers come from | De dónde salen los números
No source given. | No se indicó la fuente.
Every table says where its numbers come from. Numbers marked | Cada tabla dice de dónde salen sus números. Los números marcados
are not from a standard. | no vienen de una norma.
typical | típico
(typical) | (típico)
Typical, not from a standard. | Típico, no viene de una norma.
Not from a standard | No viene de una norma
Pick the color bands | Elige las bandas de color
Digits: | Dígitos:
Multiplier: | Multiplicador:
Tolerance: | Tolerancia:
Band 1 (digit) | Banda 1 (dígito)
Band 2 (digit) | Banda 2 (dígito)
Band 3 (multiplier) | Banda 3 (multiplicador)
Band 4 (tolerance) | Banda 4 (tolerancia)
Insert a math sign | Insertar un signo
Rearrange for | Despejar para
Change to | Pasar a
No answer for | Sin respuesta para
`);

  /* ---------- Make my own ---------- */
  I.add(`
What to make | Qué hacer
Make my own conversion | Crear mi conversión
Build my calculator | Armar mi calculadora
Build my checklist | Armar mi lista
Build my conversion | Armar mi conversión
Build my reminder type | Armar mi tipo de recordatorio
Build my table | Armar mi tabla
Built. It is saved with the others. | Listo. Se guardó con los demás.
Give it a name. | Ponle un nombre.
VARIABLES (what you type in) | VARIABLES (lo que escribes)
name, e.g. V | nombre, p. ej. V
all variables are used | se usan todas las variables
The equation is a plain physics formula. | La ecuación es una fórmula física normal.
My equation already has its conversion numbers. | Mi ecuación ya trae sus números de conversión.
Use my numbers as typed. | Usar mis números tal como los escribo.
Numbers will be used exactly as you type them. | Los números se usarán tal como los escribes.
With these units, converting to SI first gives a different answer than using your numbers as typed. | Con estas unidades, pasar a SI primero da otra respuesta que usar tus números tal como los escribes.
I don't know the unit | No sé la unidad
No unit | Sin unidad
a mix of units | una mezcla de unidades
How many "to" in one "from" | Cuántos "a" hay en un "de"
Type how many "to" are in one "from". | Escribe cuántos "a" hay en un "de".
Type the "from" unit. | Escribe la unidad "de".
Type the "to" unit. | Escribe la unidad "a".
The two units need different names. | Las dos unidades necesitan nombres distintos.
The factor is not a number. | El factor no es un número.
The offset is not a number. | El desplazamiento no es un número.
The factor can't be 0 (it would divide by zero going back). | El factor no puede ser 0 (dividiría entre cero al regresar).
Add after multiplying (offset) | Sumar después de multiplicar (desplazamiento)
Add at least one column name. | Agrega al menos un nombre de columna.
Add at least one item, one per line. | Agrega al menos un elemento, uno por línea.
one per line | uno por línea
one row per line, commas between values | una fila por línea, comas entre valores
separate with commas | separa con comas
Say where the numbers come from, or tick "Not from a standard". | Di de dónde salen los números o marca "No viene de una norma".
Not from a standard: mark every number | No viene de una norma: marcar cada número
Math only: + − × ÷ ^ ( ) sqrt sin cos tan ln log exp pi. sin, cos and tan use degrees. | Solo matemáticas: + − × ÷ ^ ( ) sqrt sin cos tan ln log exp pi. sin, cos y tan usan grados.
Convert units for me. | Convierte las unidades por mí.
Or start from | O empieza desde
START FROM A TYPE (optional) | EMPEZAR DESDE UN TIPO (opcional)
e.g. Electrical power | p. ej. Potencia eléctrica
e.g. volts | p. ej. volts
e.g. Shop hose sizes | p. ej. Medidas de mangueras del taller
e.g. Size, OD (in), Max psi | p. ej. Medida, DE (in), psi máx.
e.g. Maker catalog, page 12 | p. ej. Catálogo del fabricante, página 12
e.g. ft³ | p. ej. ft³
e.g. Pump start-up | p. ej. Arranque de bomba
e.g. Torque wrench calibration | p. ej. Calibración de llave de torque
It always divides by zero. Check the equation. | Siempre divide entre cero. Revisa la ecuación.
appears more than once, so the app finds it by trying values until both sides are equal. | aparece más de una vez, así que la app lo encuentra probando valores hasta que los dos lados sean iguales.
is on both sides of the equation. | está en los dos lados de la ecuación.
is the result, so it can't also be a variable. | es el resultado, así que no puede ser también una variable.
in your variables but not used in the equation. | en tus variables pero no se usa en la ecuación.
only a label. Numbers are used exactly as you type them. | solo una etiqueta. Los números se usan tal como los escribes.
works with these numbers. Check the inputs. | funciona con estos números. Revisa los datos.
`);

  /* ---------- Today, jobs, timer, tasks, checklists, photos ---------- */
  I.add(`
Due today and soon | Vence hoy y pronto
Nothing due in the next week. | Nada vence en la próxima semana.
Nothing needs you right now. | Nada te necesita ahora mismo.
New job | Nuevo trabajo
Add reminder | Agregar recordatorio
+ Add reminder | + Agregar recordatorio
Daily update | Resumen del día
Convert units | Convertir unidades
Done for now | Listo por ahora
Alerts | Alertas
Open jobs | Trabajos abiertos
Past jobs | Trabajos pasados
On hold | En pausa
Finished | Terminado
No jobs yet. Tap New job. | Todavía no hay trabajos. Toca Nuevo trabajo.
No open jobs yet. | Todavía no hay trabajos abiertos.
No open jobs. Make a job first. | No hay trabajos abiertos. Primero crea un trabajo.
No past jobs yet. | Todavía no hay trabajos pasados.
New job name | Nombre del trabajo nuevo
e.g. Pier 4 inspection | p. ej. Inspección del muelle 4
Client or location | Cliente o lugar
Start date | Fecha de inicio
Only the name is needed. You can fill in the rest later. | Solo hace falta el nombre. Lo demás lo puedes llenar después.
More (optional) · Client, date, notes | Más (opcional) · Cliente, fecha, notas
Start from a template | Empezar desde una plantilla
Same as a past job | Igual que un trabajo pasado
Copies its checklists, tasks, reminders and parts (not its time or photos) | Copia sus listas, tareas, recordatorios y piezas (no su tiempo ni sus fotos)
Create and start timer | Crear y empezar el cronómetro
Type a name for the job. | Escribe un nombre para el trabajo.
A job needs a name. The old name is kept until you type one. | Un trabajo necesita nombre. Se queda el nombre anterior hasta que escribas uno.
That job is not here anymore. | Ese trabajo ya no está.
Anything about this job | Lo que sea de este trabajo
Edit name, client, date | Editar nombre, cliente, fecha
More for this job | Más de este trabajo
Save as template | Guardar como plantilla
Saved as a template. Rename it here. | Guardado como plantilla. Cámbiale el nombre aquí.
Start a new job like this one | Empezar un trabajo nuevo como este
Deleting removes its time, tasks, reminders and photos. You can undo for 10 seconds. Its saved calculations stay in Saved calculations. | Al eliminarlo se quitan su tiempo, tareas, recordatorios y fotos. Puedes deshacer durante 10 segundos. Sus cálculos guardados se quedan en Cálculos guardados.
Put on hold | Poner en pausa
Mark finished | Marcar como terminado
Reopen | Reabrir
Time this job | Cronometrar este trabajo
Start timer | Empezar cronómetro
Stop timer | Parar cronómetro
Stop | Parar
Timer | Cronómetro
Time entries | Registros de tiempo
Add time by hand | Agregar tiempo a mano
Added 1 hour. Change the times to match. | Se agregó 1 hora. Cambia las horas para que coincidan.
No time yet. Tap Start timer on the job, or Add time by hand. | Todavía no hay tiempo. Toca Empezar cronómetro en el trabajo o Agregar tiempo a mano.
No time has been counted yet. | Todavía no se ha contado tiempo.
Only one timer at a time | Solo un cronómetro a la vez
Stop it and start this one | Pararlo y empezar este
Stop the timer on this job first. | Primero para el cronómetro de este trabajo.
Timer is still running. | El cronómetro sigue corriendo.
Is your timer still on? | ¿Tu cronómetro sigue encendido?
Your timer was still running | Tu cronómetro seguía corriendo
When did you stop? | ¿Cuándo paraste?
Stop when I was last here | Parar cuando estuve aquí por última vez
Stop now | Parar ahora
Pick a time | Elegir una hora
Keep it running | Dejarlo corriendo
Stop at this time | Parar a esta hora
No time is counted until you choose. | No se cuenta tiempo hasta que elijas.
This timer is waiting for your choice. | Este cronómetro espera tu decisión.
Timer needs your choice | El cronómetro necesita tu decisión
There is nothing to choose for this timer. | No hay nada que elegir para este cronómetro.
waiting for your choice | esperando tu decisión
Waiting for a choice, not counted | Esperando una decisión, no se cuenta
on hold for a choice | en espera de una decisión
needs your choice | necesita tu decisión
Still running. Stop the timer to set the end. | Sigue corriendo. Para el cronómetro para fijar el final.
Needs review | Por revisar
Needs review. | Por revisar.
needs review | por revisar
Looks right | Está bien
Marked as reviewed. | Marcado como revisado.
Some of this time is marked Needs review. | Parte de este tiempo está marcado Por revisar.
Safety limit (hours) | Límite de seguridad (horas)
A timer left this long without opening the app is marked Needs review. At least 1. | Un cronómetro que se deja así de tiempo sin abrir la app se marca Por revisar. Mínimo 1.
Turn on the "Is your timer still on?" reminder | Activar el aviso "¿Tu cronómetro sigue encendido?"
Turn off the "Is your timer still on?" reminder | Desactivar el aviso "¿Tu cronómetro sigue encendido?"
Phone notifications only work where the browser allows them, and on iPhone they usually won't. The check when you come back to the app always works. | Los avisos del teléfono solo funcionan donde el navegador lo permite, y en iPhone casi nunca. La revisión al volver a la app siempre funciona.
Pick a date and time. | Elige fecha y hora.
That time is in the future. Not saved yet. | Esa hora está en el futuro. Todavía no se guardó.
The end has to be after the start. Not saved yet. | El final tiene que ser después del inicio. Todavía no se guardó.
That time entry is not here anymore. | Ese registro de tiempo ya no está.
That entry is not here anymore. | Ese registro ya no está.
Delete this entry | Eliminar este registro
Start | Inicio
End | Fin
What you did | Lo que hiciste
Tasks | Tareas
Task | Tarea
+ Add task | + Agregar tarea
Add task | Agregar tarea
No tasks yet. Tap Add task. | Todavía no hay tareas. Toca Agregar tarea.
No tasks. Add one below. | No hay tareas. Agrega una abajo.
All tasks are done. | Todas las tareas están hechas.
What is it? | ¿Qué es?
e.g. Send photos to the client | p. ej. Enviar fotos al cliente
e.g. Send report | p. ej. Enviar informe
Deadline | Fecha límite
No deadline | Sin fecha límite
Priority | Prioridad
High | Alta
Normal | Normal
Low | Baja
Repeat | Repetir
Never | Nunca
Only the task name is needed. Tasks with deadlines show on the Calendar and on Today. | Solo hace falta el nombre de la tarea. Las tareas con fecha límite salen en el Calendario y en Hoy.
More (optional) · Time, notes, priority, repeat | Más (opcional) · Hora, notas, prioridad, repetir
Type what the task is. | Escribe qué es la tarea.
A task needs a name. The old one is kept until you type one. | Una tarea necesita nombre. Se queda el anterior hasta que escribas uno.
Pick a job for this task. | Elige un trabajo para esta tarea.
Pick a deadline so the app knows when to repeat. | Elige una fecha límite para que la app sepa cuándo repetir.
That task is not here anymore. | Esa tarea ya no está.
Move to another job | Mover a otro trabajo
Move to which job? | ¿A qué trabajo moverlo?
Complete | Completar
Ignore | Ignorar
Ignored | Ignorado
Checklists | Listas de verificación
+ Add checklist | + Agregar lista
Add checklist | Agregar lista
Add a checklist | Agregar una lista
No checklists yet. | Todavía no hay listas.
No checklists yet. Tap Add checklist. | Todavía no hay listas. Toca Agregar lista.
No checklists. Tap Add checklist. | No hay listas. Toca Agregar lista.
No checklists. Tap Make a checklist. | No hay listas. Toca Hacer una lista.
Make a checklist | Hacer una lista
Make a new reusable checklist | Hacer una lista nueva reutilizable
Save as a reusable checklist | Guardar como lista reutilizable
Edit items and name | Editar elementos y nombre
No items. Tap ⋯ to add some. | No hay elementos. Toca ⋯ para agregar algunos.
Unchecked all. | Todo desmarcado.
Uncheck all | Desmarcar todo
That checklist is not here anymore. | Esa lista ya no está.
Checklists and job templates | Listas y plantillas de trabajo
Checklists and templates | Listas y plantillas
Templates | Plantillas
No templates yet. | Todavía no hay plantillas.
No templates yet. Open a job, tap ⋯ and Save as template. | Todavía no hay plantillas. Abre un trabajo, toca ⋯ y Guardar como plantilla.
No templates. Open a job, tap ⋯ and Save as template. | No hay plantillas. Abre un trabajo, toca ⋯ y Guardar como plantilla.
Make a template | Hacer una plantilla
Start a job from this template | Empezar un trabajo desde esta plantilla
That template is not here anymore. | Esa plantilla ya no está.
after the job starts | después de que empieza el trabajo
On the start day | El día de inicio
Photos | Fotos
Add photo | Agregar foto
No photos yet. Tap Add photo. | Todavía no hay fotos. Toca Agregar foto.
Photo with measurement lines | Foto con líneas de medida
What this photo shows | Lo que muestra esta foto
Photos are made smaller to save space, and kept only on this phone. | Las fotos se hacen más pequeñas para ahorrar espacio y se guardan solo en este teléfono.
A photo could not be saved. | No se pudo guardar una foto.
The photo could not be saved. | No se pudo guardar la foto.
The picture could not be opened. | No se pudo abrir la imagen.
This picture could not be opened. | No se pudo abrir esta imagen.
The picture is missing from this phone. | La imagen no está en este teléfono.
(The picture is missing from this phone.) | (La imagen no está en este teléfono.)
Picture missing | Falta la imagen
That photo is not here anymore. | Esa foto ya no está.
Photo deleted. | Foto eliminada.
Photo removed. | Foto quitada.
Drag on the photo to draw a line. Tap a line to pick it. | Arrastra sobre la foto para dibujar una línea. Toca una línea para elegirla.
Tap a line to pick it. | Toca una línea para elegirla.
Label this line | Ponle nombre a esta línea
e.g. Plate width | p. ej. Ancho de la placa
Use as scale | Usar como escala
Set scale | Fijar escala
Remove the scale | Quitar la escala
How long is the picked line in real life? All other lines are measured from it. | ¿Cuánto mide en la realidad la línea elegida? Todas las demás se miden a partir de ella.
Type a length bigger than 0. | Escribe un largo mayor que 0.
No scale yet. Draw a line along something you know the length of, then tap Set scale. | Todavía no hay escala. Dibuja una línea sobre algo cuyo largo conozcas y toca Fijar escala.
No scale set, so lines are shown without lengths. | No hay escala, así que las líneas se muestran sin largo.
Scale set from a line: | Escala fijada con una línea:
(scale) | (escala)
Delete line | Eliminar línea
Lines | Líneas
Line | Línea
Length | Largo
Photo notes | Notas de fotos
`);

  /* ---------- Parts, BOM, Where to buy ---------- */
  I.add(`
Parts and materials | Piezas y materiales
Part or material | Pieza o material
Add a part | Agregar una pieza
Add a part or material | Agregar una pieza o material
New part | Pieza nueva
New part or material | Pieza o material nuevo
New part (add it to Where to buy) | Pieza nueva (se agrega a Dónde comprar)
No parts yet. Tap Add a part. | Todavía no hay piezas. Toca Agregar una pieza.
No parts saved yet. Tap New part. | Todavía no hay piezas guardadas. Toca Pieza nueva.
Each job keeps its own parts list. The parts come from Where to buy, so they are typed once. | Cada trabajo tiene su propia lista de piezas. Las piezas vienen de Dónde comprar, así que se escriben una sola vez.
Nothing here yet. Add the parts and materials you buy, and where you get them. | Todavía no hay nada. Agrega las piezas y materiales que compras y dónde los consigues.
Search any word: name, store, part number… | Busca cualquier palabra: nombre, tienda, número de pieza…
Search where to buy | Buscar dónde comprar
Search your parts | Buscar tus piezas
Search materials and sources | Buscar materiales y proveedores
Filter by tag | Filtrar por etiqueta
Nothing matches. Try another word or tag. | Nada coincide. Prueba otra palabra o etiqueta.
Sort | Ordenar
By name | Por nombre
Last bought | Última compra
Store | Tienda
Price | Precio
Part number | Número de pieza
Quantity | Cantidad
Qty | Cant.
Each | C/u
Unit | Unidad
Tags | Etiquetas
Link | Enlace
Phone | Teléfono
Description | Descripción
e.g. 3/8" stainless bolts | p. ej. Pernos inoxidables de 3/8"
e.g. bags | p. ej. bolsas
e.g. Bags of concrete | p. ej. Bolsas de concreto
e.g. Fastenal | p. ej. Fastenal
e.g. fasteners, stainless | p. ej. sujetadores, inoxidable
More (optional) · Store, price, part number… | Más (opcional) · Tienda, precio, número de pieza…
Everything saves by itself. One entry is used by every job that lists it. | Todo se guarda solo. Un mismo registro lo usan todos los trabajos que lo incluyen.
Open store page | Abrir la página de la tienda
Call | Llamar
Need to buy | Por comprar
Add to Need to buy | Agregar a Por comprar
✓ On the Need to buy list | ✓ En la lista Por comprar
The list is empty. Open a part and tap Add to Need to buy. | La lista está vacía. Abre una pieza y toca Agregar a Por comprar.
Removed from the list. | Quitado de la lista.
Log it (today) | Registrarlo (hoy)
Bought | Comprado
Add to a job | Agregar a un trabajo
Add to a job's parts list | Agregar a la lista de piezas de un trabajo
Add to which job? | ¿A qué trabajo agregarlo?
Remove from this job | Quitar de este trabajo
Add and add another | Agregar y agregar otra
Copied. Paste it into a message or email. | Copiado. Pégalo en un mensaje o correo.
Copied. Paste it into a message or note. | Copiado. Pégalo en un mensaje o nota.
Copied. Paste it into a spreadsheet. | Copiado. Pégalo en una hoja de cálculo.
Paste it into Excel, Numbers or Google Sheets and the columns line up. | Pégalo en Excel, Numbers o Google Sheets y las columnas quedan alineadas.
Press and hold, then Select All and Copy. | Mantén presionado y luego Seleccionar todo y Copiar.
Sharing is not available here, so it was copied instead. | Aquí no se puede compartir, así que se copió.
(part removed) | (pieza quitada)
Total | Total
`);

  /* ---------- Calendar and reminders ---------- */
  I.add(`
Reminders | Recordatorios
Reminder | Recordatorio
New reminder | Nuevo recordatorio
Reminder types | Tipos de recordatorio
No reminders yet. Tap Add reminder. | Todavía no hay recordatorios. Toca Agregar recordatorio.
No reminders. Add one below. | No hay recordatorios. Agrega uno abajo.
No reminders for this job. | No hay recordatorios para este trabajo.
No reminder types. Tap Make a reminder type. | No hay tipos de recordatorio. Toca Hacer un tipo de recordatorio.
Make a reminder type | Hacer un tipo de recordatorio
Tap one to start a reminder with its name, notes and repeat filled in. | Toca uno para empezar un recordatorio con su nombre, notas y repetición ya llenos.
Use reminders for calibrations, inspections, certifications, deadlines and tool upkeep. Tasks with deadlines show here too. | Usa recordatorios para calibraciones, inspecciones, certificaciones, fechas límite y mantenimiento de herramientas. Las tareas con fecha límite también salen aquí.
The bell on Today and the banner always show what is due. | La campana en Hoy y el aviso siempre muestran lo que vence.
Nothing on this day. | Nada este día.
Type what the reminder is for. | Escribe para qué es el recordatorio.
A reminder needs a title. The old one is kept until you type one. | Un recordatorio necesita título. Se queda el anterior hasta que escribas uno.
A title is needed. | Hace falta un título.
Pick a date. | Elige una fecha.
Pick a date. The old date is kept. | Elige una fecha. Se queda la fecha anterior.
e.g. Recheck torque | p. ej. Volver a revisar el torque
More (optional) · Job, how it repeats | Más (opcional) · Trabajo, cómo se repite
Does not repeat | No se repite
does not repeat | no se repite
Days, weeks, months or years | Días, semanas, meses o años
days | días
weeks | semanas
months | meses
years | años
Every… | Cada…
Every | Cada
"Every" needs a whole number, 1 or more. | "Cada" necesita un número entero, 1 o más.
COUNT THE NEXT ONE FROM | CONTAR EL SIGUIENTE DESDE
The day I complete it | El día que lo complete
The day I complete it. | El día que lo complete.
the day you complete it | el día que lo completes
The due date | La fecha de vencimiento
The due date. | La fecha de vencimiento.
the due date | la fecha de vencimiento
Good for calibrations and service. | Bueno para calibraciones y servicio.
Good for fixed deadlines, like the 15th of each month. | Bueno para fechas fijas, como el día 15 de cada mes.
The repeat on a built-in type is only a starting point. Use what the maker, the code or your company asks for. | La repetición de un tipo de la app es solo un punto de partida. Usa lo que pida el fabricante, la norma o tu empresa.
Add to my phone's calendar | Agregar al calendario de mi teléfono
Open the file to add it to your calendar. It alerts at 9 AM on the day. | Abre el archivo para agregarlo a tu calendario. Avisa a las 9 AM ese día.
That reminder is not here anymore. | Ese recordatorio ya no está.
Turn on phone notifications for reminders | Activar avisos del teléfono para recordatorios
Turn off phone notifications for reminders | Desactivar avisos del teléfono para recordatorios
Notifications are not allowed in this browser. | Este navegador no permite avisos.
Notifications are not available here. | Aquí no hay avisos.
This browser won't show notifications. | Este navegador no muestra avisos.
This browser won't show reminder notifications. | Este navegador no muestra avisos de recordatorios.
REMINDERS | RECORDATORIOS
Notifications only come while the app is open or in the background, and only where the browser allows them. iPhone may not show them at all. For an alert you can count on, open a reminder and tap | Los avisos solo llegan con la app abierta o en segundo plano, y solo donde el navegador lo permite. Puede que el iPhone no los muestre nunca. Para un aviso seguro, abre un recordatorio y toca
Calibration | Calibración
Inspection | Inspección
Equipment inspection | Inspección de equipo
Maintenance | Mantenimiento
Certification renewal | Renovación de certificación
Calibrate or send to the lab. Keep the certificate. | Calibrar o mandar al laboratorio. Guardar el certificado.
Inspect and write down what you found. | Inspeccionar y anotar lo que encontraste.
Service the tool or equipment. | Dar servicio a la herramienta o equipo.
Renew before it runs out. | Renovar antes de que venza.
Today | Hoy
Tomorrow | Mañana
Yesterday | Ayer
Day before | Día anterior
Day after | Día siguiente
Previous month | Mes anterior
Next month | Mes siguiente
Due today | Vence hoy
Due tomorrow | Vence mañana
Due: | Vence:
is due today | vence hoy
things are due | cosas vencen
OVERDUE | ATRASADO
TODAY | HOY
SOON | PRONTO
LATER | DESPUÉS
DONE | HECHO
IGNORED | IGNORADO
No date | Sin fecha
`);

  /* ---------- Daily update and leave-a-note ---------- */
  I.add(`
What you did today | Lo que hiciste hoy
What you did that day | Lo que hiciste ese día
edited by you | editado por ti
written from your data | escrito con tus datos
Edit the text | Editar el texto
Done editing | Terminar de editar
Write it again from my data | Escribirlo de nuevo con mis datos
Written again from your data. | Escrito de nuevo con tus datos.
Your saved data for this day changed after you edited the text. | Tus datos guardados de este día cambiaron después de que editaste el texto.
Anything else about the day | Cualquier otra cosa del día
Past days | Días pasados
Add to report | Agregar al informe
Written only from what you saved in the app. It never adds work that isn't there. Everything saves by itself. | Escrito solo con lo que guardaste en la app. Nunca agrega trabajo que no existe. Todo se guarda solo.
Every day with something saved is listed here. | Aquí sale cada día con algo guardado.
Edited | Editado
Has notes | Tiene notas
Nothing was logged in the app on this day. | No se registró nada en la app este día.
Nothing for this job was logged in the app on this day. | No se registró nada de este trabajo en la app este día.
YOUR DAILY UPDATE IS READY | TU RESUMEN DEL DÍA ESTÁ LISTO
Your daily update is ready | Tu resumen del día está listo
See it | Verlo
What do you have to finish when you come back? | ¿Qué tienes que terminar cuando regreses?
e.g. Finish the beam check and send photos to the client | p. ej. Terminar la revisión de la viga y mandar fotos al cliente
Save note | Guardar nota
Skip | Omitir
Your note is kept. | Tu nota se guardó.
Saved. You will see it first next time. | Guardado. Lo verás primero la próxima vez.
Your note from last time | Tu nota de la vez pasada
Done, clear it | Listo, borrarla
Keep it for now | Dejarla por ahora
Note cleared. | Nota borrada.
Turn this pop-up off in Settings. | Desactiva esta ventana en Ajustes.
LEAVE-A-NOTE | DEJAR UNA NOTA
When you switch away from the app, ask "What do you have to finish when you come back?" | Cuando sales de la app, preguntar "¿Qué tienes que terminar cuando regreses?"
A website can't always tell when it is being closed, especially on iPhone. So it asks when the app goes to the background (at most every 30 minutes) or when you tap Done for now, and your last note is always shown when you come back. | Una página web no siempre sabe cuándo la cierras, sobre todo en iPhone. Por eso pregunta cuando la app pasa a segundo plano (como mucho cada 30 minutos) o cuando tocas Listo por ahora, y tu última nota siempre se muestra al volver.
On | Sí
Off | No
Notes | Notas
Daily updates | Resúmenes del día
Cleared | Borrada
`);

  /* ---------- Report ---------- */
  I.add(`
Build report | Hacer informe
Pick a job. You tick what to include, put it in order, and make one PDF that shows your work. | Elige un trabajo. Marcas lo que quieres incluir, lo ordenas y haces un PDF que muestra tu trabajo.
No jobs yet. Make a job first, then build its report here. | Todavía no hay trabajos. Primero crea un trabajo y luego haz su informe aquí.
tick what to include | marca lo que quieres incluir
Job: | Trabajo:
Formula, inputs, steps, answer | Fórmula, datos, pasos, respuesta
Checklist results | Resultados de las listas
Photos with measurements | Fotos con medidas
Choose photos | Elegir fotos
tap Choose | toca Elegir
In report | En el informe
Left out | Fuera
Completed tasks | Tareas completadas
Time logged | Tiempo registrado
Calendar items | Elementos del calendario
Job notes | Notas del trabajo
Drag ↕ to change the order. | Arrastra ↕ para cambiar el orden.
Report title | Título del informe
Prepared by | Preparado por
Your name | Tu nombre
More (optional) · Page size | Más (opcional) · Tamaño de página
Page size | Tamaño de página
US Letter | Carta (EE. UU.)
Preview report | Ver informe
Preview | Vista previa
Photos are made smaller so the PDF stays quick on older phones. | Las fotos se hacen más pequeñas para que el PDF funcione rápido en teléfonos viejos.
Tick at least one thing to include. | Marca al menos una cosa para incluir.
Nothing is saved in this job yet. Save calculations, tick checklists, add photos or log time, then come back. | Todavía no hay nada guardado en este trabajo. Guarda cálculos, marca listas, agrega fotos o registra tiempo, y regresa.
Making the pages… | Haciendo las páginas…
Save PDF | Guardar PDF
Check every page below before you save or share it. To change something, go Back. | Revisa cada página antes de guardarla o compartirla. Para cambiar algo, ve Atrás.
Sharing files is not available here, so the PDF was saved instead. | Aquí no se pueden compartir archivos, así que el PDF se guardó.
Daily update added to the report. | Resumen del día agregado al informe.
Add to which job's report? | ¿Al informe de qué trabajo?
Contents | Contenido
Client or location | Cliente o lugar
Item | Elemento
Result | Resultado
When | Cuándo
✓ Done | ✓ Hecho
Not done | No hecho
Completed | Completado
Hours | Horas
Still running | Sigue corriendo
Waiting for a choice, not counted | Esperando una decisión, no se cuenta
Line total | Total de la línea
Status | Estado
Written for this job from the saved data of each day, with your notes from that day. | Escrito para este trabajo con los datos guardados de cada día, con tus notas de ese día.
Saved | Guardado
`);

  /* ---------- Words used after a number: "3 photos", "6 of 14 done" ---------- */
  I.add(`
item | elemento
items | elementos
photo | foto
photos | fotos
line | línea
lines | líneas
row | fila
rows | filas
saved | guardados
done | hechos
day | día
days late | días de retraso
day late | día de retraso
hours | horas
hour | hora
minutes | minutos
task | tarea
tasks | tareas
tasks done | tareas hechas
reminder | recordatorio
reminders | recordatorios
page | página
pages | páginas
section | sección
sections | secciones
thing | cosa
things | cosas
thing saved | cosa guardada
things saved | cosas guardadas
part | pieza
parts | piezas
overdue | atrasados
checklists | listas
template | plantilla
templates | plantillas
calculation | cálculo
calculations | cálculos
open | abiertos
`);

  /* ---------- Formula groups, formulas and what each letter means ---------- */
  I.add(`
Stress and strength | Esfuerzo y resistencia
Beams and sections | Vigas y secciones
Torque and power | Torque y potencia
Fasteners | Sujetadores
Gears and pulleys | Engranes y poleas
Fluids | Fluidos
Heat | Calor
Electrical | Eléctrico
Energy and motion | Energía y movimiento
General | General
Normal stress | Esfuerzo normal
Shear stress | Esfuerzo cortante
Strain | Deformación unitaria
Hooke's law | Ley de Hooke
Factor of safety | Factor de seguridad
Bending stress | Esfuerzo de flexión
Second moment of area | Segundo momento de área
Second moment of area, rectangle | Segundo momento de área, rectángulo
Second moment of area, round bar | Segundo momento de área, barra redonda
Polar moment of area, solid round | Momento polar de área, redondo macizo
Beam deflection, simply supported, center load | Deflexión de viga, simplemente apoyada, carga al centro
Beam deflection, simply supported, even load | Deflexión de viga, simplemente apoyada, carga uniforme
Beam deflection, cantilever, end load | Deflexión de viga, en voladizo, carga en el extremo
Torque | Torque
Shaft power | Potencia del eje
Torsional shear stress | Esfuerzo cortante por torsión
Bolt tightening torque | Torque de apriete de pernos
Gear ratio | Relación de engranes
Gear output speed | Velocidad de salida del engrane
Pulley speed | Velocidad de poleas
Flow in a pipe | Caudal en una tubería
Reynolds number | Número de Reynolds
Pipe friction loss (Darcy–Weisbach) | Pérdida por fricción en tubería (Darcy–Weisbach)
Hydraulic cylinder force | Fuerza de cilindro hidráulico
Heat conduction | Conducción de calor
Heat convection | Convección de calor
Thermal expansion | Dilatación térmica
Ohm's law | Ley de Ohm
Electrical power | Potencia eléctrica
Voltage divider | Divisor de voltaje
LED resistor | Resistencia para LED
Resistor color code | Código de colores de resistencias
4-band color code | Código de 4 bandas
Kinetic energy | Energía cinética
Potential energy | Energía potencial
Work | Trabajo
Concrete volume (slab) | Volumen de concreto (losa)
Average tension or compression stress on a cross-section. | Esfuerzo promedio de tensión o compresión en una sección.
Average shear stress, for example on a pin or bolt (use the area of each shear plane). | Esfuerzo cortante promedio, por ejemplo en un pasador o perno (usa el área de cada plano de corte).
Strain has no unit. 0.001 strain is 1000 microstrain. | La deformación unitaria no tiene unidad. 0.001 equivale a 1000 microdeformaciones.
Only valid below the yield point. Steel E is about 200 GPa (29,000 ksi). | Solo vale por debajo del punto de fluencia. El E del acero es unos 200 GPa (29,000 ksi).
Above 1 means the stress is below yield. Your code or spec sets the minimum. | Más de 1 significa que el esfuerzo está por debajo de la fluencia. Tu norma o especificación fija el mínimo.
Largest stress is at the outer edge. For a symmetric section, c is half the depth. | El esfuerzo mayor está en el borde exterior. En una sección simétrica, c es la mitad del peralte.
About the centroid, bending about the axis parallel to the width. | Respecto al centroide, flexión sobre el eje paralelo al ancho.
Solid round section about its centroid. | Sección redonda maciza respecto a su centroide.
Solid round shaft. | Eje redondo macizo.
Single point load at mid-span, pinned at both ends. Elastic, small deflections. | Una carga puntual a la mitad del claro, articulada en los dos extremos. Elástica, deflexiones pequeñas.
Load spread evenly along the whole span, pinned at both ends. | Carga repartida en todo el claro, articulada en los dos extremos.
Fixed at one end, point load at the free end. | Empotrada en un extremo, carga puntual en el extremo libre.
Force at right angles to the lever arm. | Fuerza perpendicular al brazo de palanca.
Same as hp = lbf·ft × rpm ÷ 5252 and kW = N·m × rpm ÷ 9549. The units are handled for you. | Igual que hp = lbf·ft × rpm ÷ 5252 y kW = N·m × rpm ÷ 9549. La app maneja las unidades.
Round shafts. For a solid shaft J = π d⁴ / 32 (see the next formula). | Ejes redondos. Para un eje macizo J = π d⁴ / 32 (ver la siguiente fórmula).
Short-form torque equation. K is a typical value and changes a lot with finish and lube. Follow the maker's torque spec when there is one. | Ecuación corta de torque. K es un valor típico y cambia mucho con el acabado y la lubricación. Sigue el torque del fabricante cuando exista.
Simple gear pair. | Par de engranes simple.
A ratio above 1 slows the output down and multiplies torque. | Una relación mayor que 1 reduce la velocidad de salida y multiplica el torque.
No load on the output. | Sin carga en la salida.
Belt drive, ignoring belt slip. | Transmisión por banda, sin contar el resbalamiento.
Flow = area × average speed. Use the inside diameter. | Caudal = área × velocidad promedio. Usa el diámetro interior.
Below about 2300 the flow is usually smooth (laminar). Above about 4000 it is turbulent. Defaults are water at 20 °C. | Por debajo de unos 2300 el flujo suele ser suave (laminar). Por encima de unos 4000 es turbulento. Los valores iniciales son de agua a 20 °C.
f depends on the Reynolds number and pipe roughness (Moody chart). Laminar flow: f = 64 ÷ Re. | f depende del número de Reynolds y de la rugosidad del tubo (diagrama de Moody). Flujo laminar: f = 64 ÷ Re.
Theoretical push force (no friction). For pull, use the bore area minus the rod area. | Fuerza teórica de empuje (sin fricción). Para jalar, usa el área del cilindro menos el área del vástago.
Steady heat flow through a flat wall. | Flujo de calor constante a través de una pared plana.
Newton's law of cooling. | Ley de enfriamiento de Newton.
Steel is about 12 µm/(m·°C). See the Material properties table. | El acero tiene unos 12 µm/(m·°C). Ver la tabla Propiedades de materiales.
DC, or AC with a resistive load (power factor 1). | CD, o CA con carga resistiva (factor de potencia 1).
Pick the next standard resistor value up. Typical red LED Vf is about 2 V; check the datasheet. | Elige el siguiente valor estándar hacia arriba. Un LED rojo típico tiene Vf de unos 2 V; revisa la hoja de datos.
4-band code (IEC 60062): two digits, multiplier, tolerance. | Código de 4 bandas (IEC 60062): dos dígitos, multiplicador, tolerancia.
Energy of a moving mass. | Energía de una masa en movimiento.
Energy gained by lifting a mass. Standard gravity is 9.80665 m/s². | Energía que gana una masa al subirla. La gravedad estándar es 9.80665 m/s².
Force in the direction of motion. | Fuerza en la dirección del movimiento.
Order extra for waste and uneven ground (often 5 to 10 percent). | Pide de más por desperdicio y terreno disparejo (muchas veces del 5 al 10 por ciento).
Solve for any one of the three. | Despeja cualquiera de las tres.
Force spread over an area. | Fuerza repartida sobre un área.
stress | esfuerzo
force | fuerza
area | área
shear stress | esfuerzo cortante
shear force | fuerza cortante
area in shear | área en corte
strain | deformación unitaria
change in length | cambio de largo
original length | largo original
elastic modulus | módulo de elasticidad
factor of safety | factor de seguridad
yield strength | resistencia a la fluencia
working stress | esfuerzo de trabajo
bending stress | esfuerzo de flexión
bending moment | momento flector
distance from neutral axis to edge | distancia del eje neutro al borde
second moment of area | segundo momento de área
width | ancho
height (in the bending direction) | alto (en la dirección de la flexión)
height | altura
diameter | diámetro
polar moment of area | momento polar de área
deflection at center | deflexión al centro
deflection at free end | deflexión en el extremo libre
load at center | carga al centro
load at free end | carga en el extremo libre
load per length | carga por largo
span | claro
torque | torque
lever arm (radius) | brazo de palanca (radio)
power | potencia
shaft speed | velocidad del eje
shear stress at outer surface | esfuerzo cortante en la superficie exterior
outer radius | radio exterior
tightening torque | torque de apriete
nut factor (about 0.2 dry, 0.15 oiled) | factor de tuerca (unos 0.2 en seco, 0.15 con aceite)
nominal bolt diameter | diámetro nominal del perno
clamp load (preload) | carga de apriete (precarga)
gear ratio | relación de engranes
teeth on driven gear | dientes del engrane conducido
teeth on driving gear | dientes del engrane motriz
input speed | velocidad de entrada
output speed | velocidad de salida
driving pulley diameter | diámetro de la polea motriz
driving pulley speed | velocidad de la polea motriz
driven pulley diameter | diámetro de la polea conducida
driven pulley speed | velocidad de la polea conducida
flow rate | caudal
average flow speed | velocidad promedio del flujo
Reynolds number | número de Reynolds
fluid density | densidad del fluido
dynamic viscosity | viscosidad dinámica
pipe inside diameter | diámetro interior del tubo
pressure drop | caída de presión
Darcy friction factor | factor de fricción de Darcy
pipe length | largo del tubo
push force | fuerza de empuje
pressure | presión
bore diameter | diámetro del cilindro
heat flow | flujo de calor
thermal conductivity | conductividad térmica
thickness | espesor
temperature difference | diferencia de temperatura
heat transfer coefficient | coeficiente de transferencia de calor
surface area | área de superficie
surface to fluid temperature difference | diferencia de temperatura entre superficie y fluido
expansion coefficient | coeficiente de dilatación
temperature change | cambio de temperatura
length | largo
voltage | voltaje
current | corriente
resistance | resistencia
input voltage | voltaje de entrada
output voltage | voltaje de salida
top resistor | resistencia de arriba
bottom resistor | resistencia de abajo
supply voltage | voltaje de alimentación
LED forward voltage | voltaje directo del LED
LED current | corriente del LED
series resistor | resistencia en serie
kinetic energy | energía cinética
potential energy | energía potencial
mass | masa
speed | velocidad
gravity | gravedad
work | trabajo
distance moved | distancia recorrida
concrete volume | volumen de concreto
`);

  /* ---------- Converter groups, units and spec tables ---------- */
  I.add(`
Pressure / stress | Presión / esfuerzo
Torque / moment | Torque / momento
Flow (volume per time) | Caudal (volumen por tiempo)
Energy / work | Energía / trabajo
Viscosity (dynamic) | Viscosidad (dinámica)
Wire gauge | Calibre de cable
Length | Largo
Area | Área
Volume | Volumen
Mass | Masa
Force | Fuerza
Pressure | Presión
Power | Potencia
Speed | Velocidad
Rotational speed | Velocidad de giro
Temperature | Temperatura
Temperature change | Cambio de temperatura
Density | Densidad
Acceleration | Aceleración
Time | Tiempo
Voltage | Voltaje
Current | Corriente
Resistance | Resistencia
Heat transfer coefficient | Coeficiente de transferencia de calor
Thermal conductivity | Conductividad térmica
pounds per square inch | libras por pulgada cuadrada
inches of water | pulgadas de agua
inches of mercury | pulgadas de mercurio
feet per minute | pies por minuto
feet per second | pies por segundo
meters per second | metros por segundo
miles per hour | millas por hora
radians per second | radianes por segundo
foot pound force | pie libra fuerza
tons of refrigeration | toneladas de refrigeración
yards of concrete | yardas de concreto
ton (refrig.) | ton (refrig.)
Bolt torque, metric (property classes) | Torque de pernos, métrico (clases de propiedad)
Bolt torque, inch (SAE grades) | Torque de pernos, en pulgadas (grados SAE)
Fastener sizes, metric | Medidas de sujetadores, métricas
Fastener sizes, inch | Medidas de sujetadores, en pulgadas
Wire size and ampacity (copper) | Calibre y ampacidad de cable (cobre)
Pipe sizes (NPS, schedule 40 and 80) | Medidas de tubería (NPS, cédula 40 y 80)
Fits and tolerances (ISO 286) | Ajustes y tolerancias (ISO 286)
Material properties | Propiedades de materiales
Materials | Materiales
Machining | Maquinado
Piping | Tubería
Size | Medida
Class | Clase
Grade | Grado
Material | Material
Size × pitch | Medida × paso
Pitch (mm) | Paso (mm)
Stress area (mm²) | Área de esfuerzo (mm²)
Stress area (in²) | Área de esfuerzo (in²)
Proof load (kN) | Carga de prueba (kN)
Proof load (lbf) | Carga de prueba (lbf)
Clamp load (kN) | Carga de apriete (kN)
Clamp load (lbf) | Carga de apriete (lbf)
Torque dry (N·m) | Torque en seco (N·m)
Torque oiled (N·m) | Torque con aceite (N·m)
Torque dry (lbf·ft) | Torque en seco (lbf·ft)
Torque oiled (lbf·ft) | Torque con aceite (lbf·ft)
Tap drill (mm) | Broca para machuelo (mm)
Wrench (mm) | Llave (mm)
Wrench (in) | Llave (in)
UNC threads/in | Hilos/in UNC
UNF threads/in | Hilos/in UNF
UNC tap drill | Broca para machuelo UNC
UNF tap drill | Broca para machuelo UNF
Size (AWG) | Calibre (AWG)
Size (in) | Medida (in)
Size (mm) | Medida (mm)
Area (mm²) | Área (mm²)
OD (in) | DE (in)
OD (mm) | DE (mm)
Sch 40 wall (in) | Pared céd. 40 (in)
Sch 80 wall (in) | Pared céd. 80 (in)
Sch 40 ID (in) | DI céd. 40 (in)
Sch 80 ID (in) | DI céd. 80 (in)
Sch 40 ID (mm) | DI céd. 40 (mm)
Sch 80 ID (mm) | DI céd. 80 (mm)
Hole H7 (µm) | Agujero H7 (µm)
Shaft g6 | Eje g6
Shaft h6 | Eje h6
Shaft k6 | Eje k6
Shaft p6 | Eje p6
Shaft s6 | Eje s6
Density (kg/m³) | Densidad (kg/m³)
E (GPa) | E (GPa)
Yield (MPa) | Fluencia (MPa)
Expansion (µm/(m·°C)) | Dilatación (µm/(m·°C))
Conductivity (W/(m·K)) | Conductividad (W/(m·K))
Carbon steel (A36) | Acero al carbón (A36)
Stainless steel 304 | Acero inoxidable 304
Aluminum 6061-T6 | Aluminio 6061-T6
Copper (C110) | Cobre (C110)
Brass (C360) | Latón (C360)
Gray cast iron | Hierro fundido gris
Titanium Ti-6Al-4V | Titanio Ti-6Al-4V
Concrete (normal weight) | Concreto (peso normal)
none (brittle) | ninguna (frágil)
none (use f'c) | ninguna (usar f'c)
Handbook values (for example ASM handbooks and maker data sheets). | Valores de manual (por ejemplo, manuales ASM y hojas de datos del fabricante).
All values are typical, not from a standard. Real values change with grade, heat treatment and temperature. Use the material certificate for design. | Todos los valores son típicos, no vienen de una norma. Los valores reales cambian con el grado, el tratamiento térmico y la temperatura. Usa el certificado del material para diseñar.
Tap drills give about 75% thread. They are common shop practice, not from a standard. | Las brocas para machuelo dan cerca de 75% de rosca. Es práctica común de taller, no viene de una norma.
Tap drill = diameter − pitch (about 75% thread). Common shop practice, not from a standard. | Broca para machuelo = diámetro − paso (cerca de 75% de rosca). Práctica común de taller, no viene de una norma.
Clamp load is 75% of proof load and torque uses T = K × D × F with K = 0.20 (dry) or 0.15 (oiled). These are typical shop practice, not from a standard. Use the maker's torque spec when there is one. | La carga de apriete es el 75% de la carga de prueba y el torque usa T = K × D × F con K = 0.20 (en seco) o 0.15 (con aceite). Es práctica típica de taller, no viene de una norma. Usa el torque del fabricante cuando exista.
Clamp load is 75% of proof load and torque uses T = K × d × F with K = 0.20 (dry) or 0.15 (oiled). Typical practice, not from a standard. | La carga de apriete es el 75% de la carga de prueba y el torque usa T = K × d × F con K = 0.20 (en seco) o 0.15 (con aceite). Práctica típica, no viene de una norma.
Stress areas and proof stresses: ISO 898-1 (8.8: 580 MPa to M16, 600 MPa above; 10.9: 830 MPa; 12.9: 970 MPa). | Áreas de esfuerzo y esfuerzos de prueba: ISO 898-1 (8.8: 580 MPa hasta M16, 600 MPa arriba; 10.9: 830 MPa; 12.9: 970 MPa).
Stress areas: ASME B1.1. Proof strengths: SAE J429 (Grade 2: 55 ksi to 3/4 in, 33 ksi above; Grade 5: 85 ksi to 1 in, 74 ksi above; Grade 8: 120 ksi). | Áreas de esfuerzo: ASME B1.1. Resistencias de prueba: SAE J429 (Grado 2: 55 ksi hasta 3/4 in, 33 ksi arriba; Grado 5: 85 ksi hasta 1 in, 74 ksi arriba; Grado 8: 120 ksi).
Coarse pitch: ISO 261. Hex bolt wrench size: ISO 4014 / ISO 4017. | Paso grueso: ISO 261. Medida de llave para perno hexagonal: ISO 4014 / ISO 4017.
Threads per inch: ASME B1.1. Hex bolt wrench size: ASME B18.2.1. | Hilos por pulgada: ASME B1.1. Medida de llave para perno hexagonal: ASME B18.2.1.
NEC (NFPA 70) Table 310.16: copper, not more than 3 current-carrying conductors in a raceway or cable, 30 °C ambient. Area from ASTM B258 (AWG formula). Small wire is also limited by NEC 240.4(D): 14 AWG 15 A, 12 AWG 20 A, 10 AWG 30 A breaker. Always check your local code and terminal ratings. | NEC (NFPA 70) Tabla 310.16: cobre, no más de 3 conductores con corriente en una canalización o cable, 30 °C de ambiente. Área según ASTM B258 (fórmula AWG). El cable delgado también está limitado por NEC 240.4(D): 14 AWG 15 A, 12 AWG 20 A, 10 AWG interruptor de 30 A. Revisa siempre tu norma local y los valores de las terminales.
ASME B36.10M (welded and seamless steel pipe). Inside diameter = OD − 2 × wall. Millimeters are converted (1 in = 25.4 mm). | ASME B36.10M (tubo de acero soldado y sin costura). Diámetro interior = DE − 2 × pared. Los milímetros se convierten (1 in = 25.4 mm).
ISO 286-2 (same values as ANSI B4.2). Limits in micrometers (µm). Hole H7 with shafts g6 (sliding), h6 (locational clearance), k6 (transition), p6 (press), s6 (medium drive). | ISO 286-2 (mismos valores que ANSI B4.2). Límites en micrómetros (µm). Agujero H7 con ejes g6 (deslizante), h6 (holgura de posición), k6 (transición), p6 (a presión), s6 (apriete medio).
over 3 to 6 | más de 3 hasta 6
over 6 to 10 | más de 6 hasta 10
over 10 to 18 | más de 10 hasta 18
over 18 to 30 | más de 18 hasta 30
over 30 to 50 | más de 30 hasta 50
over 50 to 65 | más de 50 hasta 65
over 65 to 80 | más de 65 hasta 80
over 80 to 100 | más de 80 hasta 100
over 100 to 120 | más de 100 hasta 120
`);

  /* ---------- Built-in checklists and job templates ---------- */
  I.add(`
Site arrival | Llegada al sitio
Signed in at the site office | Me registré en la oficina del sitio
PPE on | EPP puesto
Hazards and permits checked | Riesgos y permisos revisados
Photos of the site on arrival | Fotos del sitio al llegar
Inspection basics | Básicos de inspección
Drawings and specs on hand | Planos y especificaciones a la mano
Measuring tools checked and in calibration | Herramientas de medición revisadas y calibradas
Readings written down | Lecturas anotadas
Defects photographed and marked | Defectos fotografiados y marcados
Findings explained to the client | Hallazgos explicados al cliente
Before leaving site | Antes de salir del sitio
Tools and materials collected | Herramientas y materiales recogidos
Work area clean and safe | Área de trabajo limpia y segura
Photos of finished work | Fotos del trabajo terminado
Client or site contact told | Se avisó al cliente o contacto del sitio
Signed out | Registré mi salida
Site inspection | Inspección de sitio
Write up findings | Redactar los hallazgos
Send report to client | Enviar el informe al cliente
Follow-up: check the findings were fixed | Seguimiento: revisar que se corrigieron los hallazgos
`);

  /* ---------- Phrases with numbers or names in them ---------- */
  const K = s => I.keep(s);
  const plural = (n, one, many) => n + ' ' + (Number(n) === 1 ? one : many);
  const units = { day: 'día', days: 'días', week: 'semana', weeks: 'semanas', month: 'mes', months: 'meses', year: 'año', years: 'años' };
  const R = (re, fn) => I.rule(re, fn);

  R(/^(\d+)\. ([\s\S]+)$/, (m, n, rest) => n + '. ' + K(rest));
  R(/^(\d+) days? late$/, (m, n) => plural(n, 'día de retraso', 'días de retraso'));
  R(/^Late since (.+)$/, (m, t) => 'Atrasado desde las ' + t);
  R(/^Due today at (.+)$/, (m, t) => 'Vence hoy a las ' + t);
  R(/^Due tomorrow, ([^,]+?)(?: at (.+))?$/, (m, d, t) => 'Vence mañana, ' + d + (t ? ' a las ' + t : ''));
  R(/^Due in (\d+) days$/, (m, n) => 'Vence en ' + n + ' días');
  R(/^Due (.+?) \(in (\d+) days\)$/, (m, d, n) => 'Vence el ' + d + ' (en ' + n + ' días)');
  R(/^Due (.+?), (\d{4})$/, (m, d, y) => 'Vence el ' + d + ' de ' + y);
  R(/^Due (.+?) at (.+)$/, (m, d, t) => 'Vence el ' + d + ' a las ' + t);
  R(/^Due ((?:\d|lunes|martes|miércoles|jueves|viernes|sábado|domingo).*)$/, (m, d) => 'Vence el ' + d);
  R(/^Done (\d{1,2} \S+)$/, (m, d) => 'Hecho el ' + d);
  R(/^Every (\d+) (days|weeks|months|years)$/, (m, n, u) => 'Cada ' + n + ' ' + units[u]);
  R(/^Every (day|week|month|year)$/, (m, u) => ({ day: 'Cada día', week: 'Cada semana', month: 'Cada mes', year: 'Cada año' })[u]);
  R(/^Repeats every (.+)$/, (m, r) => 'Se repite cada ' + r.replace(/\b(days?|weeks?|months?|years?)\b/g, w => units[w] || w));
  R(/^(\d+) of (\d+) ([\s\S]+)$/, (m, a, b, rest) => a + ' de ' + b + ' ' + K(rest));
  R(/^([\s\S]+) \(copy\)$/, (m, n) => K(n) + ' (copia)');
  R(/^([\s\S]+) \(task\)$/, (m, n) => K(n) + ' (tarea)');
  R(/^([\s\S]+) \(reminder(?:, ([^)]+))?\)$/, (m, n, r) => K(n) + ' (recordatorio' + (r ? ', ' + K(r.charAt(0).toUpperCase() + r.slice(1)).toLowerCase() : '') + ')');
  R(/^Saved to ([\s\S]+)\.$/, (m, n) => 'Guardado en ' + n + '.');
  R(/^Moved to ([\s\S]+)\.$/, (m, n) => 'Movido a ' + n + '.');
  R(/^Deleted: ([\s\S]+?)\.?$/, (m, n) => 'Eliminado: ' + K(n) + '.');
  R(/^Hidden: ([\s\S]+?)\.?$/, (m, n) => 'Oculto: ' + K(n) + '.');
  R(/^Made a copy: ([\s\S]+?)\.?$/, (m, n) => 'Copia hecha: ' + K(n) + '.');
  R(/^Added: ([\s\S]+)$/, (m, n) => 'Agregado: ' + K(n));
  R(/^Added ([\s\S]+)\.$/, (m, n) => 'Se agregó ' + K(n) + '.');
  R(/^Removed ([\s\S]+)\.$/, (m, n) => 'Se quitó ' + n + '.');
  R(/^Done: ([\s\S]+)$/, (m, n) => 'Hecho: ' + K(n));
  R(/^Ignored: ([\s\S]+)$/, (m, n) => 'Ignorado: ' + K(n));
  R(/^Saved: ([\s\S]+)$/, (m, n) => 'Guardado: ' + K(n));
  R(/^Stopped\. ([\s\S]+)$/, (m, n) => 'Parado. ' + K(n));
  R(/^Timer started on ([\s\S]+)\.$/, (m, n) => 'Cronómetro iniciado en ' + n + '.');
  R(/^Timer on ([\s\S]+)$/, (m, n) => 'Cronómetro en ' + n);
  R(/^Time on ([\s\S]+)$/, (m, n) => 'Tiempo en ' + n);
  R(/^Taken out of ([\s\S]+)\.$/, (m, n) => 'Se sacó de ' + n + '.');
  R(/^Take out of ([\s\S]+)$/, (m, n) => 'Sacar de ' + n);
  R(/^Buy again: ([\s\S]+)$/, (m, n) => 'Volver a comprar: ' + n);
  R(/^Last bought ([\s\S]+)$/, (m, n) => 'Última compra: ' + n);
  R(/^Logged\. Last price paid: ([\s\S]+)$/, (m, n) => 'Registrado. Último precio pagado: ' + n);
  R(/^Already listed\. Quantity is now ([\s\S]+)$/, (m, n) => 'Ya estaba en la lista. Ahora la cantidad es ' + n);
  R(/^On hold since ([\s\S]+)$/, (m, d) => 'En pausa desde el ' + d);
  R(/^Finished ((?:\d)[\s\S]*)$/, (m, d) => 'Terminado el ' + d);
  R(/^Left ([\s\S]+)$/, (m, w) => 'Dejada ' + w);
  R(/^today at ([\s\S]+)$/, (m, t) => 'hoy a las ' + t);
  R(/^yesterday at ([\s\S]+)$/, (m, t) => 'ayer a las ' + t);
  R(/^([\s\S]+?) at (\d{1,2}:\d{2}[\s\S]*)$/, (m, d, t) => K(d) + ' a las ' + t);
  R(/^Saved ((?:\d)[\s\S]*)$/, (m, d) => 'Guardado el ' + d);
  R(/^Photo (\d+)$/, (m, n) => 'Foto ' + n);
  R(/^Line (\d+)$/, (m, n) => 'Línea ' + n);
  R(/^Page (\d+) of (\d+)$/, (m, a, b) => 'Página ' + a + ' de ' + b);
  R(/^Making page (\d+) of (\d+)…$/, (m, a, b) => 'Haciendo la página ' + a + ' de ' + b + '…');
  R(/^Getting photo (\d+) of (\d+)…$/, (m, a, b) => 'Cargando la foto ' + a + ' de ' + b + '…');
  R(/^(\d+) pages?, about ([\s\S]+)\.$/, (m, n, s) => plural(n, 'página', 'páginas') + ', aprox. ' + s + '.');
  R(/^(\d+) sections?\. Every calculation shows the formula, the numbers entered, the steps and the answer\.$/, (m, n) => plural(n, 'sección', 'secciones') + '. Cada cálculo muestra la fórmula, los números ingresados, los pasos y la respuesta.');
  R(/^(\d+) things? saved$/, (m, n) => plural(n, 'cosa guardada', 'cosas guardadas'));
  R(/^(\d+) parts? (?:has|have) no price and (?:is|are) not in the total\.$/, (m, n) => Number(n) === 1 ? '1 pieza no tiene precio y no está en el total.' : n + ' piezas no tienen precio y no están en el total.');
  R(/^Steps are rounded to (\d+) significant figures for display\. The answer uses full precision\.$/, (m, n) => 'Los pasos se redondean a ' + n + ' cifras significativas al mostrarlos. La respuesta usa la precisión completa.');
  R(/^Scale: one line was set to ([\s\S]+?)\. Other lengths are measured from it on the photo, so they are estimates\.$/, (m, v) => 'Escala: una línea se fijó en ' + v + '. Los otros largos se miden con ella en la foto, así que son estimados.');
  R(/^Also ([\s\S]+)$/, (m, v) => 'También ' + v);
  R(/^Total ([\s\S]+)$/, (m, v) => 'Total ' + v);
  R(/^(\d+) lines?$/, (m, n) => plural(n, 'línea', 'líneas'));
  R(/^(\d+) photos?$/, (m, n) => plural(n, 'foto', 'fotos'));
  R(/^(\d+) items?$/, (m, n) => plural(n, 'elemento', 'elementos'));
  R(/^(\d+) rows?$/, (m, n) => plural(n, 'fila', 'filas'));
  R(/^(\d+) matching rows?$/, (m, n) => plural(n, 'fila coincide', 'filas coinciden'));
  R(/^(\d+) reminders? and deadlines?$/, (m, n) => plural(n, 'recordatorio y fecha límite', 'recordatorios y fechas límite'));
  R(/^(\d+) days?$/, (m, n) => plural(n, 'día', 'días'));
  R(/^under 1 min$/, () => 'menos de 1 min');
  R(/^Under 1 minute$/, () => 'Menos de 1 minuto');
  R(/^(\d+) minutes$/, (m, n) => n + ' minutos');
  R(/^1 hour$/, () => '1 hora');
  R(/^([\d.,]+) hours$/, (m, n) => n + ' horas');
  R(/^Coming in stage (\d+)\.$/, (m, n) => 'Llega en la etapa ' + n + '.');
  R(/^Nothing found for "([\s\S]*)"\. Try another word, or tap Make my own\.$/, (m, q) => 'No se encontró nada para "' + q + '". Prueba otra palabra o toca Crear el mío.');
  R(/^More for ([\s\S]+)$/, (m, n) => 'Más de ' + K(n));
  R(/^Move ([\s\S]+)\. Drag, or use the up and down arrow keys\.$/, (m, n) => 'Mover ' + K(n) + '. Arrastra o usa las flechas arriba y abajo.');
  R(/^Include ([\s\S]+)$/, (m, n) => 'Incluir ' + K(n));
  R(/^Page (\d+)$/, (m, n) => 'Página ' + n);
  R(/^Saved ([\d.,]+) (\S+)$/, (m, n) => n + ' guardados');
  R(/^Daily update, ([\s\S]+)$/, (m, d) => 'Resumen del día, ' + d);
  R(/^([\s\S]+) 1 starts on a ([\s\S]+)$/, (m, mo, wd) => 'El 1 de ' + mo + ' es ' + wd);
  R(/^([\s\S]+?), (\d+) items?(?:, (\d+) overdue)?$/, (m, d, n, o) => d + ', ' + plural(n, 'elemento', 'elementos') + (o ? ', ' + o + ' atrasado' + (o === '1' ? '' : 's') : ''));
  R(/^Hidden items \((\d+)\)$/, (m, n) => 'Elementos ocultos (' + n + ')');
  /* ---------- Stage 6: install help, backup and import ---------- */
  I.add(`
Put Show My Work on your phone or computer | Pon Show My Work en tu teléfono o computadora
Phone or computer | Teléfono o computadora
Computer | Computadora
Tap Share | Toca Compartir
Tap Add to Home Screen | Toca Agregar a pantalla de inicio
Tap Add | Toca Agregar
Tap the three-dot menu | Toca el menú de tres puntos
Tap Add to Home screen | Toca Agregar a la pantalla principal
Then open it from the new icon. It works offline, and your phone keeps its data. | Luego ábrela desde el ícono nuevo. Funciona sin señal y tu teléfono guarda sus datos.
Click the install icon at the right end of the address bar | Haz clic en el ícono de instalar al final de la barra de direcciones
Click Install | Haz clic en Instalar
Install now | Instalar ahora
Safari on a Mac: File, then Add to Dock. | Safari en Mac: Archivo y luego Agregar al Dock.
You can open this again any time in Settings → Install help. | Puedes volver a abrir esto cuando quieras en Ajustes → Ayuda para instalar.
Show My Work is already installed on this device. | Show My Work ya está instalada en este dispositivo.
Installed. Open it from your apps. | Instalada. Ábrela desde tus apps.
Install help | Ayuda para instalar
Save a backup file | Guardar un archivo de respaldo
Share the backup | Compartir el respaldo
Import a backup | Importar un respaldo
Last backup | Último respaldo
No backup yet. | Todavía no hay respaldo.
today | hoy
A backup is one file with all your jobs, calculations, parts, reminders, notes and photos. Keep it somewhere safe, like iCloud Drive, or email it to yourself. Use Import on a new phone. | Un respaldo es un solo archivo con todos tus trabajos, cálculos, piezas, recordatorios, notas y fotos. Guárdalo en un lugar seguro, como iCloud Drive, o mándatelo por correo. Usa Importar en un teléfono nuevo.
On iPhone, add the app to your Home Screen (Safari → Share → Add to Home Screen) so Safari does not clear its data. | En iPhone, agrega la app a tu pantalla de inicio (Safari → Compartir → Agregar a pantalla de inicio) para que Safari no borre sus datos.
Making the backup file… | Haciendo el archivo de respaldo…
Backup saved | Respaldo guardado
On iPhone it is in the Files app, in Downloads. Keep a copy in iCloud Drive or email it to yourself. | En iPhone está en la app Archivos, en Descargas. Guarda una copia en iCloud Drive o mándatela por correo.
The backup could not be made. Try again. | No se pudo hacer el respaldo. Inténtalo otra vez.
Show My Work backup | Respaldo de Show My Work
Sharing files is not available here, so the backup was saved instead. | Aquí no se pueden compartir archivos, así que el respaldo se guardó.
That file is too big to be a backup from this app. | Ese archivo es demasiado grande para ser un respaldo de esta app.
This is not a Show My Work backup file. | Este no es un archivo de respaldo de Show My Work.
This backup was made by a newer version of the app. Update the app, then try again. | Este respaldo se hizo con una versión más nueva de la app. Actualiza la app e inténtalo otra vez.
This backup file is damaged: it has no saved data. | Este archivo de respaldo está dañado: no tiene datos guardados.
This backup file is damaged: some lists are not lists. | Este archivo de respaldo está dañado: algunas listas no son listas.
Import this backup? | ¿Importar este respaldo?
Made on | Hecho el
It has | Contiene
Some pictures in the file are damaged and will be skipped. | Algunas imágenes del archivo están dañadas y se omitirán.
Importing replaces everything on this phone with the backup. To keep what is here now, save a backup of this phone first. | Importar reemplaza todo lo que hay en este teléfono con el respaldo. Para conservar lo que hay ahora, primero guarda un respaldo de este teléfono.
Back up this phone first | Primero respaldar este teléfono
Replace with this backup | Reemplazar con este respaldo
Importing… | Importando…
Backup imported | Respaldo importado
The backup could not be imported. Nothing was changed. The phone may be out of space. | No se pudo importar el respaldo. No se cambió nada. Puede que el teléfono no tenga espacio.
Your last backup was over a month ago. | Tu último respaldo fue hace más de un mes.
You have not saved a backup yet. | Todavía no has guardado un respaldo.
Phones can be lost or reset. A backup file keeps your work safe. | Los teléfonos se pierden o se reinician. Un archivo de respaldo protege tu trabajo.
Back up now | Respaldar ahora
job | trabajo
jobs | trabajos
saved calculation | cálculo guardado
saved calculations | cálculos guardados
`);
  I.rule(/^(\d+) days? ago$/, (m, n) => 'hace ' + n + (n === '1' ? ' día' : ' días'));
  /* ---------- Found by opening every screen in Spanish ---------- */
  I.add(`
Built-in | De la app
Edit list | Editar lista
FROM | DE
TO | A
From unit | Unidad de origen
To unit | Unidad de destino
Add table | Agregar tabla
JOB | TRABAJO
Move | Mover
Leave-a-note | Dejar una nota
Job name | Nombre del trabajo
Create job | Crear trabajo
time entry | registro de tiempo
time entries | registros de tiempo
To do | Por hacer
Edit job | Editar trabajo
Job templates | Plantillas de trabajo
PRIORITY | PRIORIDAD
Edit task | Editar tarea
Delete task | Eliminar tarea
Time entry | Registro de tiempo
Measure photo | Medir foto
Not yet | Todavía no
PHOTO | FOTO
part line | línea de piezas
part lines | líneas de piezas
One less | Uno menos
One more | Uno más
TOTAL | TOTAL
All reminders | Todos los recordatorios
REPEAT | REPETIR
Save reminder | Guardar recordatorio
Delete reminder | Eliminar recordatorio
Add variable | Agregar variable
Result name | Nombre del resultado
Only for scales like °F = °C × 1.8 + 32 | Solo para escalas como °F = °C × 1.8 + 32
Items | Elementos
Valves open | Válvulas abiertas
Guards on | Guardas puestas
Rotation checked | Rotación revisada
How many | Cuántos
Count the next one from | Contar el siguiente desde
Scroll sideways for more columns. | Desliza de lado para ver más columnas.
Choose never, or every number of days, weeks, months or years. When you complete it, the next one is scheduled for you. | Elige nunca, o cada cierto número de días, semanas, meses o años. Cuando lo completes, el siguiente se programa solo.
Show My Work needs JavaScript turned on. | Show My Work necesita JavaScript activado.
`);
  I.rule(/^Unit for (.+)$/, (m, v) => 'Unidad de ' + v);
  I.rule(/^Make (.+) negative or positive$/, (m, v) => 'Hacer ' + v + ' negativo o positivo');
  I.rule(/^Type (.+) to see the answer\.$/, (m, v) => 'Escribe ' + v.replace(/ and /g, ' y ') + ' para ver la respuesta.');
  I.rule(/^Mark (.+) complete$/, (m, n) => 'Marcar ' + I.keep(n) + ' como completada');
  I.rule(/^(\d+) of (\d+)$/, (m, a, b) => a + ' de ' + b);
  I.rule(/^([\s\S]+) \((\d+)\)$/, (m, n, c) => { const r = I.keep(n); return r === n ? null : r + ' (' + c + ')'; });
  I.rule(/^Parts total (.+)$/, (m, v) => 'Total de piezas ' + v);
  I.rule(/^Alerts: (\d+)$/, (m, n) => 'Alertas: ' + n);
  I.add(`
Delete job | Eliminar trabajo
Delete photo | Eliminar foto
Result unit | Unidad del resultado
`);
  I.add(`
FINDING | CALCULANDO
Precision: | Precisión:
Wire size | Calibre de cable
TIMER | CRONÓMETRO
A template | Una plantilla
New template | Plantilla nueva
Change | Cambiar
optional | opcional
Counts as | Cuenta como
Label | Etiqueta
NEED | POR COMPRAR
LAST BOUGHT | ÚLTIMA COMPRA
Buy again | Volver a comprar
Address | Dirección
Usual quantity | Cantidad habitual
Sunday | domingo
Monday | lunes
Tuesday | martes
Wednesday | miércoles
Thursday | jueves
Friday | viernes
Saturday | sábado
Conversion | Conversión
Spec table | Tabla de especificaciones
Equation | Ecuación
Group | Grupo
Columns | Columnas
commas between | comas entre
Rows | Filas
SOURCE | FUENTE
Filter | Filtro
Change photo | Cambiar foto
Remove photo | Quitar foto
`);
  I.rule(/^Diameter = (.+)$/, (m, v) => 'Diámetro = ' + v);
  I.rule(/^Area = (.+)$/, (m, v) => 'Área = ' + v);
  I.rule(/^\(([^()]+(?:\([^()]*\))?)\)$/, (m, v) => { const r = I.keep(v); return r === v ? null : '(' + r + ')'; });
  I.rule(/^Variable (\d+)$/, (m, n) => 'Variable ' + n);
  I.rule(/^Remove variable (\d+)$/, (m, n) => 'Quitar variable ' + n);
  I.rule(/^Insert (.+)$/, (m, v) => 'Insertar ' + v);
  I.rule(/^Class (\S+)$/, (m, v) => 'Clase ' + v);
  I.rule(/^Photo of (.+)$/, (m, v) => 'Foto de ' + v);
  I.add(`
ACTIVE | ACTIVO
`);
  I.rule(/^Started (.+)$/, (m, d) => 'Empezó el ' + d);
  I.rule(/^from (.+)$/, (m, n) => 'desde ' + I.keep(n));
  I.rule(/^Change to (.+)$/, (m, u) => 'Pasar a ' + u);
  I.rule(/^Rearrange for (.+)$/, (m, v) => 'Despejar ' + v);
  I.rule(/^Solve for (.+)$/, (m, v) => 'Despejar ' + v);
  I.rule(/^No answer for (.+)$/, (m, v) => 'Sin respuesta para ' + v);
  /* ---------- Messages from the math engine and Make my own checks ---------- */
  I.add(`
Check | Comprobar
no unit | sin unidad
The equation ends too early. Something is missing at the end. | La ecuación termina antes de tiempo. Falta algo al final.
A closing bracket ")" is missing. | Falta un paréntesis de cierre ")".
There is an extra closing bracket ")". | Sobra un paréntesis de cierre ")".
The equation is empty. | La ecuación está vacía.
Use only one = sign. | Usa un solo signo =.
Type only a number or sum here, without "=". | Escribe aquí solo un número o una suma, sin "=".
Can't take the square root of a negative number. | No se puede sacar la raíz cuadrada de un número negativo.
Unknown part in the equation. | Parte desconocida en la ecuación.
Type the equation, like P = V × I. | Escribe la ecuación, como P = V × I.
Add the result name, or start the equation with it, like P = V × I. | Agrega el nombre del resultado o empieza la ecuación con él, como P = V × I.
Start the equation with the result on its own, like P = V × I. | Empieza la ecuación con el resultado solo, como P = V × I.
Numbers will be used exactly as you type them. | Los números se usarán tal como los escribes.
They match. | Coinciden.
`);
  const y = s => s.replace(/ and /g, ' y ');
  I.rule(/^Left side = (\S+), right side = (\S+)\. They match\.$/, (m, a, b) => 'Lado izquierdo = ' + a + ', lado derecho = ' + b + '. Coinciden.');
  I.rule(/^(\S+) appears more than once, so the app finds it by trying values until both sides are equal\.$/, (m, v) => v + ' aparece más de una vez, así que la app lo encuentra probando valores hasta que los dos lados sean iguales.');
  I.rule(/^No answer for (\S+) works with these numbers\. Check the inputs\.$/, (m, v) => 'Ninguna respuesta para ' + v + ' funciona con estos números. Revisa los datos.');
  I.rule(/^There is a stray dot near "(.*)"\.$/, (m, v) => 'Hay un punto suelto cerca de "' + v + '".');
  I.rule(/^I can't use the sign "(.*)"\. Use only \+ - × ÷ \^ \( \) and numbers\.$/, (m, v) => 'No puedo usar el signo "' + v + '". Usa solo + - × ÷ ^ ( ) y números.');
  I.rule(/^A bracket is missing after (.+)\($/, (m, v) => 'Falta un paréntesis después de ' + v + '(.');
  I.rule(/^A bracket is missing after (.+)\(\.$/, (m, v) => 'Falta un paréntesis después de ' + v + '(.');
  I.rule(/^Something is off near "(.*)"\. Check the signs\.$/, (m, v) => 'Algo está mal cerca de "' + v + '". Revisa los signos.');
  I.rule(/^There is no number for (.+)\.$/, (m, v) => 'No hay número para ' + v + '.');
  I.rule(/^Can't take (\S+) of zero or a negative number\.$/, (m, v) => 'No se puede sacar ' + v + ' de cero o de un número negativo.');
  I.rule(/^(\S+) can't use that number\.$/, (m, v) => v + ' no puede usar ese número.');
  I.rule(/^This divides by zero: (.+) is 0\.$/, (m, v) => 'Esto divide entre cero: ' + v + ' es 0.');
  I.rule(/^This power can't be worked out \((.+)\)\.$/, (m, v) => 'Esta potencia no se puede calcular (' + v + ').');
  I.rule(/^(\S+)\( \) needs a plain number inside, but it gets a value with units\.$/, (m, v) => v + '( ) necesita un número sin unidades adentro, pero recibe un valor con unidades.');
  I.rule(/^You add or subtract things with different units in "(.+)"\.$/, (m, v) => 'Sumas o restas cosas con unidades distintas en "' + v + '".');
  I.rule(/^A power can't have units in "(.+)"\.$/, (m, v) => 'Una potencia no puede tener unidades en "' + v + '".');
  I.rule(/^Only a fixed number can be the power of a value with units \("(.+)"\)\.$/, (m, v) => 'Solo un número fijo puede ser la potencia de un valor con unidades ("' + v + '").');
  I.rule(/^"(.*)" is not a number\.$/, (m, v) => '"' + v + '" no es un número.');
  I.rule(/^The equation starts with "(.+) =", but the result is named (.+)\. Make them the same\.$/, (m, a, b) => 'La ecuación empieza con "' + a + ' =", pero el resultado se llama ' + b + '. Ponles el mismo nombre.');
  I.rule(/^"(.+)" is a math word\. Pick another name\.$/, (m, v) => '"' + v + '" es una palabra de matemáticas. Elige otro nombre.');
  I.rule(/^(\S+) is on both sides of the equation\.$/, (m, v) => v + ' está en los dos lados de la ecuación.');
  I.rule(/^There are two variables named (.+)\.$/, (m, v) => 'Hay dos variables llamadas ' + v + '.');
  I.rule(/^(\S+) is the result, so it can't also be a variable\.$/, (m, v) => v + ' es el resultado, así que no puede ser también una variable.');
  I.rule(/^Variable "(.*)" can only have letters, numbers and _ \(no spaces\)\.$/, (m, v) => 'La variable "' + v + '" solo puede tener letras, números y _ (sin espacios).');
  I.rule(/^(.+) (?:is|are) in the equation but not in your variables\. Add (?:it|them), or fix the spelling\.$/, (m, v) => y(v) + ' está en la ecuación pero no en tus variables. Agrégalo o corrige cómo se escribe.');
  I.rule(/^(.+) (?:is|are) in your variables but not used in the equation\.$/, (m, v) => y(v) + ' está en tus variables pero no se usa en la ecuación.');
  I.rule(/^It always divides by zero\. Check the equation\.$/, () => 'Siempre divide entre cero. Revisa la ecuación.');
  I.rule(/^I don't know the units? (.+), so (?:it is|they are) only a label\. Numbers are used exactly as you type them\.$/, (m, v) => 'No conozco la unidad ' + y(v) + ', así que es solo una etiqueta. Los números se usan tal como los escribes.');
  I.rule(/^The units don't match: the right side works out to (.+), but (.+) is (.+)\. Numbers will be used exactly as you type them\.$/, (m, a, b, c) => 'Las unidades no coinciden: el lado derecho da ' + a + ', pero ' + b + ' es ' + I.keep(c.charAt(0).toUpperCase() + c.slice(1)).toLowerCase() + '. Los números se usarán tal como los escribes.');
  I.rule(/^Unknown unit (.+)$/, (m, v) => 'Unidad desconocida ' + v);
  I.rule(/^Unknown wire unit (.+)$/, (m, v) => 'Unidad de cable desconocida ' + v);
  I.rule(/^Not a wire size: (.+)$/, (m, v) => 'No es un calibre de cable: ' + v);
})();
