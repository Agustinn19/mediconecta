# Casos de uso — MediConecta

Este documento define el comportamiento funcional del MVP para que el equipo pueda implementar y probar los mismos flujos. Las rutas, los campos y los estados de la API se detallan en [api.md](./api.md); la estructura de almacenamiento está en [data-model.md](./data-model.md).

## Objetivo

Permitir que una persona solicite una cita o inicie un trámite de atención con orientación sencilla y accesible, y que el personal médico revise y gestione las solicitudes desde un panel.

MediConecta facilita la gestión administrativa. No diagnostica, no recomienda tratamientos ni reemplaza la atención de un profesional.

## Actores

- **Paciente / usuario:** inicia una solicitud y proporciona la información necesaria. No necesita conocimientos médicos ni tecnológicos.
- **Personal médico:** consulta las solicitudes y actualiza su estado.
- **Sistema de priorización:** aplica reglas demostrativas a los síntomas y la edad proporcionados; no es un profesional ni determina un diagnóstico.

## Alcance y reglas comunes del MVP

- El flujo del paciente se presenta como un asistente guiado de seis pasos.
- La interfaz debe estar disponible en español e inglés, permitir aumentar el tamaño del texto, activar alto contraste y ofrecer lectura en voz alta.
- Se utilizan exclusivamente datos ficticios. No se deben ingresar ni publicar datos reales de pacientes.
- El paciente puede solicitar una `cita` o iniciar un `tramite`.
- Cada solicitud válida recibe un identificador, un estado inicial `pendiente` y una prioridad `alta`, `media` o `baja`.
- El panel médico muestra solicitudes ordenadas por prioridad y fecha.
- Los mensajes deben ser breves y claros; los errores no deben borrar la información ya ingresada mientras el usuario corrige el formulario.
- Si las reglas detectan una alerta roja, se indica que el usuario contacte al servicio de emergencias de su país. La aplicación no debe retrasar esa indicación con pasos administrativos.

## Casos de uso del MVP

### CU-01 — Iniciar una solicitud de atención

**Actor principal:** paciente.
**Objetivo:** comenzar el flujo para pedir una cita o iniciar un trámite.

**Flujo principal:**

1. El paciente abre la vista de solicitud.
2. Elige español o inglés y, si lo necesita, activa las opciones de accesibilidad disponibles.
3. Selecciona si necesita una cita o un trámite.
4. El sistema inicia el asistente de seis pasos y muestra el progreso.
5. El paciente puede avanzar, volver a un paso anterior y revisar lo ingresado antes de enviar.

**Resultado esperado:** el paciente puede completar el flujo sin perder sus respuestas al navegar entre pasos.

**Alternativas y errores:**

- Si un paso contiene datos incompletos o inválidos, el sistema identifica el campo y explica cómo corregirlo.
- Si el paciente cambia el idioma, las etiquetas y los mensajes de la interfaz se muestran en el idioma seleccionado.

### CU-02 — Registrar un paciente de demostración

**Actor principal:** paciente.
**Objetivo:** crear el registro ficticio que se asociará a una solicitud.

**Precondiciones:** el paciente está completando el flujo de solicitud.

**Flujo principal:**

1. El paciente proporciona los datos solicitados por el formulario.
2. El sistema valida los campos requeridos y sus formatos.
3. El sistema registra el paciente y devuelve un `pacienteId`.
4. El flujo conserva ese identificador para asociar la solicitud.

**Resultado esperado:** se crea un registro de demostración y se devuelve un identificador que puede usarse en las operaciones siguientes.

**Alternativas y errores:**

- Si faltan datos o no cumplen las validaciones, el registro no se crea y se muestra un error claro.
- Si ocurre un error al guardar, se informa que el registro no se completó; no se presenta como exitoso.

**Privacidad:** los datos de ejemplo deben ser inventados. No usar nombres, teléfonos ni información de salud de personas reales.

### CU-03 — Consultar un paciente por identificador

**Actor principal:** paciente.
**Objetivo:** comprobar si existe un registro de demostración antes de continuar.

**Flujo principal:**

1. El paciente introduce su identificador.
2. El sistema valida el formato y busca el registro.
3. Si existe, muestra únicamente los datos permitidos para continuar el flujo.

**Alternativas y errores:**

- Si el identificador tiene un formato inválido, se indica cómo corregirlo.
- Si no existe, se informa claramente que no se encontró el registro y se ofrece continuar mediante el registro de demostración, sin crear un paciente automáticamente.
- Si la consulta falla por un error del servicio, se explica que no se pudo completar y se permite reintentar.

### CU-04 — Revisar y enviar una solicitud

**Actor principal:** paciente.
**Objetivo:** enviar una solicitud completa de cita o trámite.

**Precondiciones:** el paciente cuenta con un `pacienteId` válido y completó los pasos requeridos del asistente.

**Flujo principal:**

1. El paciente indica el motivo y selecciona los síntomas aplicables según las opciones disponibles.
2. El paciente revisa el resumen de sus respuestas.
3. El sistema valida los datos y verifica que el paciente exista.
4. El paciente confirma el envío.
5. El sistema registra la solicitud con estado `pendiente`, calcula la prioridad y devuelve el `solicitudId`, la prioridad y un mensaje explicativo.
6. La interfaz confirma el envío y muestra el identificador para referencia.

**Alternativas y errores:**

- Si faltan campos requeridos, el sistema señala cuáles debe completar y no envía la solicitud.
- Si no existe el `pacienteId`, el sistema informa el problema y no crea una solicitud huérfana.
- Si el servicio no está disponible o rechaza los datos, el sistema explica que no se confirmó el envío y permite reintentar sin perder las respuestas.
- Si el resultado incluye una alerta roja, la indicación de contactar emergencias se presenta de forma visible e inmediata.

### CU-05 — Calcular y explicar la prioridad

**Actor principal:** sistema de priorización.
**Objetivo:** asignar una categoría demostrativa para ordenar solicitudes y comunicar el resultado.

**Flujo principal:**

1. Al recibir una solicitud válida, el sistema evalúa los síntomas seleccionados y la edad registrada usando las reglas acordadas.
2. El sistema devuelve prioridad, puntaje, alertas y un mensaje en lenguaje sencillo.
3. La solicitud queda disponible para el panel médico con ese resultado.

**Reglas y límites:**

- Las categorías permitidas son `alta`, `media` y `baja`.
- Las reglas deben ser transparentes, reproducibles y probadas con casos de ejemplo.
- El puntaje y la categoría son orientativos para la demostración; no son una evaluación clínica ni sustituyen el criterio médico.
- Una alerta de emergencia no debe presentarse como una cita rutinaria ni como un diagnóstico.

### CU-06 — Revisar solicitudes en el panel médico

**Actor principal:** personal médico.
**Objetivo:** consultar las solicitudes pendientes para su revisión.

**Flujo principal:**

1. El personal médico abre la vista del panel.
2. El sistema consulta las solicitudes con estado `pendiente`.
3. El panel muestra cada solicitud con su identificador, tipo, motivo, prioridad, fecha y la información necesaria para revisarla.
4. Las solicitudes se ordenan primero por prioridad y después por fecha, según el criterio definido por el equipo.
5. El personal médico abre una solicitud para revisar su información.

**Alternativas y errores:**

- Si no hay solicitudes pendientes, el panel muestra un estado vacío informativo.
- Si ocurre un error al cargar la lista, el panel informa que no pudo obtener los datos y permite reintentar.

### CU-07 — Actualizar el estado de una solicitud

**Actor principal:** personal médico.
**Objetivo:** registrar la decisión administrativa sobre una solicitud revisada.

**Flujo principal:**

1. El personal médico selecciona una solicitud y el estado que corresponde: `aceptada` o `cerrada`.
2. El sistema valida la solicitud y el nuevo estado.
3. El sistema guarda el cambio y confirma el resultado.
4. El panel refleja el estado actualizado.

**Alternativas y errores:**

- Si la solicitud no existe, se informa que no pudo encontrarse.
- Si el estado no es válido, no se modifica la solicitud y se explica el error.
- Si falla el guardado, el panel conserva el estado anterior y permite reintentar.

## Criterios de aceptación del MVP

- Se puede completar un flujo guiado de seis pasos en español y en inglés.
- Las opciones de accesibilidad previstas están disponibles durante el flujo.
- Se puede registrar un paciente ficticio, consultarlo por identificador y recibir un mensaje claro cuando no existe.
- Una solicitud válida queda asociada a un paciente, recibe identificador, estado inicial y prioridad.
- Una solicitud inválida no se guarda y la interfaz señala cómo corregirla.
- El personal médico puede consultar solicitudes pendientes ordenadas por prioridad y fecha, y actualizar su estado.
- La interfaz deja claro que la herramienta no diagnostica ni reemplaza a un profesional.
- Las pruebas y demostraciones utilizan únicamente datos ficticios.

## Fuera del alcance del MVP

- Seguimiento de solicitudes por parte del paciente después del envío: la API actual no define una consulta de solicitud individual.
- Notificaciones por WhatsApp, correo u otros canales.
- Integración con sistemas o historias clínicas reales.
- Autenticación y autorización de pacientes y personal médico.
- Diagnóstico, recomendaciones de tratamiento o validación clínica de las reglas.

Hasta que se defina autenticación, el panel y los datos deben tratarse como una demostración con información ficticia, no como un sistema listo para operar con pacientes reales.
