# Guía de uso · Cuadrantes de puestos

Guía rápida para hacer los cuadrantes semanales. Está pensada para consultarla a saltos: busca el apartado que necesites.

---

## 1. Qué es y qué hace

- Es una aplicación para preparar la cobertura semanal de los puestos (cajas, pedidos web, exposición…).
- Propone un cuadrante completo respetando las reglas que tú has validado.
- Te deja corregirlo a mano y te avisa al momento si algo no cuadra.
- Se adapta a imprevistos: bajas, ausencias, personal nuevo, puestos cerrados.
- Copia el resultado para pegarlo en Excel.

### Dónde se guardan los datos

- Los datos se guardan **solo en este navegador y en este ordenador (o móvil)**. No se envía nada a ningún sitio.
- Si cambias de ordenador, de navegador o borras los datos del navegador, **los datos no te acompañan**.
- Por eso conviene hacer una **copia de seguridad** con regularidad (por ejemplo, cada viernes):
  1. Entra en **Datos**.
  2. Pulsa **Generar copia de seguridad**.
  3. Pulsa **Copiar al portapapeles**.
  4. Pega ese texto en un lugar seguro (un correo a ti misma, un bloc de notas…).
- Para recuperarla: en **Datos**, pega el texto en «Texto de la copia» y pulsa **Importar**. Sustituye todo lo que hubiera.

---

## En un minuto

En **Cuadrante** hay una tarjeta, **Pasos para hacer esta semana**, que dice qué toca y cómo va cada paso:

1. **Importa el horario** (página Horarios: elige el Excel).
2. **Apunta quién falta** (Incidencias).
3. Pulsa **Generar semana**, luego **Empezar** y **Aplicar**.
4. **Revisa los avisos** y cambia lo que quieras tocando el hueco.
5. **Imprime** o copia a Excel.

Si te equivocas, pulsa **Deshacer**. Mientras veas la banda **Datos de ejemplo**, las personas son inventadas y puedes probar sin miedo.

---

## 2. Primer día: comprobar lo básico

Arriba verás las secciones: Cuadrante, Personas, Puestos, Reglas, Rotación, Incidencias, Horarios y Datos.

### Puestos

- Revisa que estén todas las áreas y puestos, con sus plazas y sus horarios (franjas).
- Comprueba el **corte mañana/tarde** (arriba de la lista).
- Si algún puesto solo existe en unas fechas, mira la vigencia (apartado 4.7).

### Personas

- Cada persona aparece con su código (EMP-01, EMP-02…).
- Revisa el **equipo** (mañana, tarde o ambos), las **habilitaciones** y las **restricciones**.
- Las personas inactivas no se tienen en cuenta.

### Reglas

- Al principio las reglas vienen como **«Pendiente de validar»**: son lo que se ha observado en tu Excel, pero aún no las has confirmado.
- Abre cada regla de la lista, léela y ajústala si hace falta.
- Si estás de acuerdo, pulsa **Validar**. Si no la quieres, **Descartar regla**.
- Aunque estén pendientes, **ya se aplican**: no hace falta validarlas todas el primer día.
- Si estás de acuerdo con todas, pulsa **Validar todas**.
- Las reglas **obligatorias** no admiten excepciones. Las **preferibles** se intentan cumplir según su prioridad: alta, media o baja.

---

## 3. La semana normal, paso a paso

### Pasos

1. Importa el horario que te han pasado en la página **Horarios**. Si lo guardas y pulsas **Ir a la semana**, ya estarás en el Cuadrante de esa semana.
2. Abre **Cuadrante** y elige la semana con **Semana anterior**, **Esta semana**, **Semana siguiente** o, en **Más**, «Ir a la semana de».
3. Pulsa **Generar semana** (más abajo, los modos).
4. Revisa el resultado y pulsa **Aplicar**.
5. Mira el semáforo y corrige lo que haga falta.
6. Imprime o copia a Excel (apartado 6).

### Importar el horario de la plantilla

El horario dice quién trabaja cada día y a qué horas; el cuadrante reparte después a esas personas entre los puestos. Si una semana no tiene horario, la aplicación puede asignar a cualquiera a cualquier hora (el Cuadrante te lo recuerda con un aviso y un botón **Importar horario**).

El horario que da la empresa es una tabla sin cabecera: una fila por persona con su **número de empleado**, su **nombre** y **una columna por cada día del año**, desde el 1 de enero. También vale con códigos como `A1234B` o `EMP-07`, sin la columna del nombre, o con solo una semana (siete columnas).

1. Abre la página **Horarios**.
2. Elige el archivo en **Archivo del horario** (.xlsx o .csv): se lee solo y puedes ir al punto 4. Si prefieres pegarlo, abre **O pegarlo desde Excel**, copia en Excel con Ctrl+C todas las filas de las personas, con su número y nombre y todos los días, y pégalas en «Pega aquí el horario copiado de Excel».
3. Pulsa **Leer horario**. Verás en una frase lo detectado («6 personas · 365 días, del 01/01/2026 al 31/12/2026 · 51 semanas completas»). Si la tabla no trae fechas, comprueba el **Primer día de la tabla** (si el número de columnas de días es el de un año entero de este año, se propone el 1 de enero; si no, la aplicación te dice cuántas columnas ha contado y te pide el primer día); al cambiarlo se vuelve a leer. Si pegas otro texto, el primer día se vuelve a pedir.
4. En **Semanas a guardar**, elige «Desde la semana del» y «hasta la semana del». Por defecto sale desde la semana actual hasta la última semana completa. Las semanas que la tabla solo cubre en parte (al principio y al final del año) no se pueden guardar.
5. Revisa la **vista previa** de una semana (puedes cambiar de semana): cada persona y día con su turno, «No trabaja (V)» si la casilla solo trae un código, y «Cerrado» si nadie tiene nada ese día.
6. Lee los **avisos**: los códigos sin horas («Códigos sin horario: L (412), V (96)…») significan que esos días no trabaja; no se guarda el motivo. «Nadie trabaja esos días (columna vacía para todos): 01/01, 06/01, 25/12…» marca los días sin abrir. Si una fila tiene más o menos días que las demás («La fila de 10000009 tiene 200 días y las demás 365»), los días que faltan no se dan por libres: esa persona no figura en esas semanas.
   - **Crear cierres para los días sin nadie** (marcada por defecto): al guardar, cierra todos los puestos activos en esos días, dentro de las semanas elegidas.
7. Si hay personas nuevas, aparece «Se crearán N personas». El nombre no se guarda; marca «Guardar el nombre como alias (solo en este navegador)» solo si no usas la clave privada y quieres verlo, elige las áreas en las que quedan habilitadas (todas, por defecto) y pulsa **Crear las N personas**. El equipo (mañana, tarde o ambos) de cada persona nueva se deduce de sus horas: mañana si casi todos sus tramos empiezan antes del corte de mañana y tarde, tarde si casi todos empiezan después, y ambos si mezcla. Con horario de la plantilla en la semana, la regla «Respetar equipo» no se aplica a quien figura en él: su turno ya dice cuándo trabaja.
8. Si hay personas activas que no figuran en ninguna de las semanas a guardar (por ejemplo, las de ejemplo EMP-xx), aparece **Desactivar las N personas que no figuran en el horario**. Pide confirmación, no borra a nadie y se deshace con un solo paso.
9. Pulsa **Guardar el horario de N semanas**. Se te explicará el efecto (semanas nuevas y reemplazadas, asignaciones que quedan fuera de turno, personas activas que no figuran…) y confirmas. Si hay una hora mal escrita en esas semanas, se muestra y no deja guardar hasta que la corrijas en Excel y vuelvas a pegar.
10. Pulsa **Ir a la semana del…** para abrir el Cuadrante en la primera semana guardada.

**Qué se puede escribir en cada casilla**

- Una hora de entrada y de salida: `15:20 22:10` (separadas por espacios, como lo da la empresa), `10:00-15:45`, `10-15:45`, `10.00 a 15.45`, `10h-15:45h`.
- Dos tramos seguidos: `08:30 14:00 17:00 21:00`.
- Turno partido: `10-14 y 17-21`, `10:00-14:00 / 17:00-21:00` o `10-14, 17-21`.
- Una letra de turno: `M` (mañana) o `T` (tarde), también `mañana` o `tarde`; `M+T` junta los dos. Solo se entienden si marcas **Usar letras de turno** antes de pulsar Leer horario; si no, son códigos sin horas (ese día no trabaja).
- Libra: casilla vacía, `L`, `V`, `libre`, `libranza`, `permiso`, `descanso`, `descanso semanal`, `fiesta`, `-`, y cualquier texto que empiece por `baja` o `vac` (`Baja médica`, `Vac.`, `vacaciones`). No se guarda el texto ni el motivo.
- Las horas pueden llevar segundos (`10:00:00-15:45:00`). Una casilla de Excel con varios tramos en líneas distintas (Alt+Intro) se entiende como turno partido.
- Cualquier otro texto sin horas (`E`, `B`, `V7R`, `VKS`…) significa que ese día no trabaja y se resume en los avisos. Una hora mal escrita (`15:2O 22:10`, `25:00 26:00`) se marca como error; códigos como `V6H` no lo son. Solo bloquean el guardado las horas mal escritas de personas que existen o se van a crear, y de la última fila de cada código.

Las letras se pueden cambiar o ampliar en **Turnos por letra** (letra, nombre y horas de cada turno, con **Añadir turno**). Esos ajustes solo valen mientras no cierres esa sección.

Si la primera fila es una cabecera de fechas o de nombres de día (Lun, Mar…), las columnas se reconocen por ella; si no hay cabecera, las columnas de días son consecutivas desde el primer día de la tabla (con siete o menos, de lunes a domingo). Si un código sale repetido, vale la última fila.

**Ver, corregir y quitar horarios guardados.** Más abajo, **Semanas con horario** lista cada semana con sus personas y horas. **Ver y editar** abre una rejilla con una casilla por persona y día, con los mismos formatos de arriba; **Guardar cambios** los aplica y **Descartar cambios** los olvida. **Quitar** borra el horario de esa semana (con confirmación y se puede deshacer).

**Qué cambia en el Cuadrante.** Cada persona solo se asigna dentro de su turno; quien no figura en el horario no trabaja esa semana. En la vista **Por persona** ves el turno de cada día, y el resumen **Por persona** muestra las horas de turno junto a las asignadas.

### Los tres modos de Generar semana

- **Partir de la semana tipo y cubrir huecos afectados.** Copia tu semana tipo y solo rehace lo que ya no encaja (ausencias, cierres). **Es el recomendado** cuando ya tienes semanas tipo.
- **Completar huecos sin tocar lo asignado.** Respeta todo lo que ya está puesto y rellena lo vacío. Úsalo después de retoques manuales.
- **Generar desde cero (respeta candados).** Empieza con la semana vacía, salvo lo que tenga candado. Úsalo la primera vez o si quieres rehacerlo todo.

Pulsa **Empezar**. Verás una barra de progreso. Al terminar aparece el resumen: cobertura, huecos sin cubrir y avisos.

- **Aplicar** pone el resultado en la semana.
- **Descartar** lo tira sin cambiar nada.
- **Probar otra variante** da otra propuesta distinta.

### El semáforo

Siempre va con texto, no solo con color:

- **Verde: «Todo correcto».** No hay nada que corregir.
- **Ámbar: «Solo preferencias sin cumplir».** Es válido, pero hay cosas mejorables.
- **Rojo: «incumplimientos obligatorios».** Hay algo que no se puede aceptar, como un solape o una persona de baja.

Pulsa **Ver incumplimientos** para ir a la lista. Cada aviso dice la persona, el día y la hora. Puedes filtrar por **Todos**, **Obligatorios** o **Preferencias**.

### Corregir a mano

1. Pulsa una casilla de la rejilla.
2. Se abre el editor del hueco. En «Persona» verás quién puede ir. Las que tienen un «no permitido» o un «preferible» llevan el motivo entre paréntesis.
3. Elige a la persona y pulsa **Asignar**.
4. **Quitar** deja el hueco vacío.
5. Si el hueco es parte de un bloque, marca **Aplicar a todo el bloque** para cambiar todo el bloque a la vez.
6. Pulsa **Cerrar** al terminar.

**Mover o intercambiar.** En el ordenador, arrastra una casilla hasta otra. En el móvil, toca la casilla, pulsa **Mover o intercambiar** y toca el destino (puedes cambiar de día). Si el destino está ocupado, las dos personas se intercambian. Los bloques se mueven enteros y lo que tiene candado no se mueve. Los avisos se actualizan al momento.

### Candados

- Dentro del editor, **Bloquear** pone un candado a esa asignación.
- El generador **no toca** lo que tiene candado.
- Una asignación bloqueada no se puede cambiar ni quitar hasta que pulses **Desbloquear**.
- Úsalos para fijar lo que ya está acordado antes de volver a generar.

### Comidas

- Debajo de cada día hay un apartado **Comidas**.
- Pulsa **Añadir comida**, elige a la persona, la hora («Desde» y «Hasta») y pulsa **Añadir**.
- Cada comida se puede bloquear o quitar.
- Una comida sin turno ese día se marca como «Comida sin turno».

### Vistas del cuadrante

- El número junto a cada área son sus huecos sin cubrir.
- Hay una pestaña por área y una pestaña **Por persona**: elige a una persona y verás su semana.
- Debajo del cuadrante, el panel de validación tiene los resúmenes **Por persona** (horas, días, desviación) y **Cobertura por puesto**.

### Deshacer y rehacer

- Arriba a la derecha: **Deshacer** y **Rehacer**. También valen Ctrl+Z y Ctrl+Y.
- Al pasar el ratón sobre el botón verás qué acción deshará.
- **Vaciar semana** (en **Más**) quita las asignaciones de la semana (puedes respetar los candados) y también se puede deshacer.

---

## 4. Recetas rápidas para imprevistos

### 4.1 Alguien se pone mala hoy

1. Ve a **Incidencias** y pulsa **Nueva ausencia**.
2. Elige la persona (por ejemplo, EMP-07). «Desde» y «Hasta» son hoy; deja marcado **Todo el día**.
3. Guarda. Verás cuántas asignaciones afecta.
4. Pulsa **Ir a la semana y recubrir**: se abre el Cuadrante y el generador busca sustituto solo para esos huecos.
5. Revisa el resumen, pulsa **Aplicar** y mira el semáforo.

Si prefieres hacerlo antes a mano, pulsa **Quitar las afectadas** y rellena tú.

### 4.2 Baja de varias semanas

1. En **Incidencias**, **Nueva ausencia**.
2. Pon «Desde» el primer día y «Hasta (inclusive)» el último previsto.
3. Guarda y pulsa **Quitar las afectadas** (un solo paso de deshacer).
4. Recubre semana a semana con **Ir a la semana y recubrir**.
5. Si la baja se alarga, **Editar** la incidencia y cambia «Hasta».

### 4.3 Ausencia solo unas horas

1. **Nueva ausencia**, elige la persona y el día.
2. Desmarca **Todo el día** y rellena «Desde la hora» y la hora final.
3. Guarda: solo se afectan las asignaciones que se solapan con ese tramo.
4. **Ir a la semana y recubrir** y pulsa **Aplicar**.

### 4.4 Persona nueva o de campaña (alta y baja)

1. En **Personas**, pulsa **Añadir persona**.
2. Pon su código (EMP-30, por ejemplo), el equipo y las habilitaciones.
3. Rellena **Alta** con su primer día y, si ya lo sabes, **Baja** con el último.
4. Pulsa **Guardar cambios**.
5. Genera la semana en modo «Completar huecos» para que la tenga en cuenta.

### 4.5 Alguien deja la empresa

1. En **Personas**, abre su ficha.
2. Pon su fecha de **Baja**.
3. **Guardar cambios** (la aplicación te explica el efecto antes de aplicar).
4. Recubre las semanas afectadas.

Mejor no borrar a la persona: si la desactivas o le pones fecha de baja, conservas el historial. **Borrar** solo si fue un error.

### 4.6 Caja nueva

1. En **Puestos**, busca el área y pulsa **Añadir puesto**.
2. Pon el nombre (Caja 3), las plazas y los días.
3. Define el horario (franjas). Si la tienes parecida a otra, usa **Duplicar puesto**.
4. **Guardar cambios**.
5. Genera la semana en modo «Completar huecos».

### 4.7 Temporada alta: una caja solo unas fechas (vigencia)

1. Crea el puesto como en la receta anterior.
2. En su ficha busca el grupo **Vigencia (para puestos de temporada)**.
3. Rellena **Existe desde** y **Existe hasta** con las fechas de la campaña.
4. Si dejas las dos vacías, el puesto existe **siempre**. Si dejas solo una, no hay límite por ese lado.
5. **Guardar cambios**. Fuera de esas fechas el puesto no aparece ni hace falta cubrirlo.

### 4.8 Cerrar un puesto unos días

1. En **Incidencias**, pulsa **Nuevo cierre de puesto**.
2. Elige el puesto, «Desde» y «Hasta (inclusive)».
3. Guarda y pulsa **Quitar las afectadas**.
4. En el Cuadrante verás «Puesto cerrado este día».

### 4.9 Cubrir otra zona

1. En **Puestos**, pulsa **Añadir área** (nombre, planta, color, icono).
2. Dentro del área, **Añadir puesto** con sus franjas.
3. En **Personas**, abre la ficha de quien podrá ir y marca la zona en **Habilitaciones**. Guarda.
4. Si el puesto lo exige, marca **Requiere habilitación**.
5. Verás la nueva pestaña de área en el Cuadrante.

---

## 5. Rotación y semanas tipo

### Qué son

- Tus semanas se repiten en ciclo: semana A, semana B, etc.
- Una **semana tipo** es un cuadrante base que guardas para cada semana del ciclo.
- Así, al generar, la aplicación parte de la semana tipo que toca.

### Configurar el ciclo

1. Entra en **Rotación**.
2. Indica las «Semanas del ciclo» (1 significa que no hay rotación).
3. En «Lunes de la semana A» pon un lunes que sea la primera semana del ciclo.
4. Cambia las etiquetas si quieres. Pulsa **Guardar cambios**.
5. El calendario de las próximas semanas te dice cuál es A y cuál B.

### Guardar una semana buena como semana tipo

1. Deja la semana bien en el Cuadrante.
2. Ve a **Rotación**, apartado **Guardar una semana como semana tipo**.
3. Elige la semana con **Semana anterior** y **Semana siguiente**.
4. En «Guardar como semana del ciclo» elige A, B…, ponle nombre y pulsa **Guardar semana tipo**.
5. Se avisa de lo que reemplazará.

### Usarla después

- En el Cuadrante, pulsa **Generar semana** y elige **Partir de la semana tipo y cubrir huecos afectados**.
- Si no hay semana tipo para esa letra, ese modo aparece desactivado.

### Patrones por persona

- Sirven para quien cambia de equipo o libra días distintos según la semana.
- En «Patrones por persona» pulsa **Añadir patrón**, elige a la persona y, por cada semana del ciclo, indica el equipo y los **días libres**.
- **Editar** y **Quitar** los modifican.

---

## 6. Imprimir y pasar a Excel

**Imprimir:** pulsa **Imprimir**, elige un área, todas las áreas (una hoja por área) o por persona, y pulsa **Imprimir o guardar PDF**. Sale en A4 apaisado, con nombres si los estás viendo en pantalla.

**Excel:**

1. En el Cuadrante, pulsa **Copiar para Excel**.
2. Elige el formato:
   - **Por área**: una tabla por área (elige el «Área» y la disposición: días en columnas o franjas en columnas).
   - **Por persona**: el horario semanal de cada persona.
   - **Listado completo**: una fila por asignación, como una base de datos.
3. La casilla **Exportar sin alias** viene marcada: sale solo el código. Desmárcala si quieres ver también el alias.
4. Mira la vista previa y pulsa **Copiar**.
5. En Excel, haz clic en una celda y pulsa **Ctrl+V**.

Si no sale nada, la semana está vacía en ese formato.

---

## 7. En el móvil

- Funciona todo, pero es más cómodo en ordenador para editar.
- Las secciones se desplazan de lado en la barra de arriba.
- El cuadrante enseña **un día cada vez**: cámbialo con los botones Lun, Mar, Mié… Un punto naranja avisa de huecos sin cubrir.
- Al tocar una persona, un puesto o una regla se abre su ficha a pantalla completa. Vuelve con **Volver a la lista**.
- Los datos del móvil son distintos de los del ordenador. Usa la copia de seguridad para pasar de uno a otro.

---

## 8. Privacidad

- Los datos de la app llevan **solo códigos**. Los nombres salen de tu clave privada, que se queda en tu dispositivo.
- El **alias** es opcional. Solo vive en este navegador. Si lo escribes, usa algo que solo tú entiendas.
- En la copia de seguridad, marca **Exportar sin alias** si no quieres que viaje.
- En las **notas** de restricciones e incidencias **nunca escribas motivos** (salud, familia, permisos…). Solo lo necesario para planificar: «no puede los jueves».
- Nada sale del navegador: la aplicación no usa Internet.

### Ver nombres en vez de códigos (clave privada)

1. Ten un Excel con una columna «Código» y otra «Nombre». Puede llevar también «Nombre corto» (para las casillas) y «Variantes» (otras formas de escribirlo).
2. En **Datos**, tarjeta **Nombres de la plantilla**, elige ese archivo. Se lee en tu dispositivo y no se envía a ningún sitio.
3. Si el móvil o el ordenador es tuyo, marca **Recordar la clave en este dispositivo**. En uno compartido no la marques: se olvida al cerrar la página.
4. Arriba, **Ver códigos** y **Ver nombres** cambian lo que se ve en pantalla.

- **Copiar para Excel** te deja elegir: con nombres para el equipo, o solo códigos para soporte o una IA.
- **Poner nombres a un Excel con códigos** descarga una copia de ese Excel con los nombres puestos.
- Al pegar el horario en **Horarios**, cada fila se reconoce por el nombre y se guarda con su código. Si alguien no está en la clave, la app te avisa.
- La copia de seguridad no incluye la clave. En otro dispositivo, carga la copia y después la clave.
- **Olvidar la clave** la borra de ese dispositivo.

---

## 9. Preguntas frecuentes

**¿Por qué el semáforo está rojo?**
Hay algo obligatorio sin cumplir. Pulsa **Ver incumplimientos** y sigue el primer aviso.

**El generador deja huecos sin cubrir. ¿Es un fallo?**
No. Si nadie puede ir, lo deja vacío y te explica por qué en «Huecos sin cubrir» (y «Por qué no puede cada persona»). Puedes relajar una restricción o asignarlo a mano.

**¿Puedo volver atrás tras generar?**
Sí. Antes de pulsar **Aplicar**, usa **Descartar**. Después, **Deshacer**.

**No me deja asignar a alguien.**
En el editor, esa persona aparece con «no permitido» y el motivo. Elige otra o cambia la restricción en Personas.

**¿Qué diferencia hay entre «obligatoria» y «preferible»?**
Obligatoria: nunca se incumple. Preferible: se intenta, pero puede no cumplirse.

**¿Qué pasa si cierro el navegador?**
Nada: los datos siguen guardados en ese navegador.

**¿Dónde veo las horas de cada persona?**
Debajo del cuadrante, en el resumen **Por persona**.

**Cambié un horario y han desaparecido asignaciones.**
Aparecen en «Asignaciones fuera del horario». Pulsa **Quitar** o corrige el horario.

---

## 10. Si algo va mal

- **Me he equivocado:** pulsa **Deshacer** (o Ctrl+Z) tantas veces como haga falta.
- **Sale un aviso rojo «No se están guardando los cambios»:** el navegador no deja guardar. Ve a **Datos**, genera la copia de seguridad y guárdala ya.
- **Los datos parecen perdidos:** comprueba que usas el mismo navegador y ordenador de siempre. Si tienes una copia, impórtala en **Datos**.
- **Aparece «Datos no legibles»:** pulsa **Copiar datos no legibles** y envíalos a quien te dé soporte. No se borran.
- **Quiero practicar sin miedo:** en **Datos**, **Cargar datos de ejemplo** carga una planta ficticia (sustituye lo actual, así que haz antes una copia).
