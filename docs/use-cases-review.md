# Revisión funcional de casos de uso

**Fecha:** 2026-12-13
**Archivo revisado:** `docs/casos-de-uso.md`
**Documentos comparados:** `docs/api.md`, `docs/data-model.md`, `README.md` y componentes frontend existentes.

## Resumen ejecutivo

Los casos de uso incorporados cubren funcionalmente las áreas principales del proyecto y mantienen una separación adecuada entre paciente, personal médico y sistema de priorización.

El documento contiene siete casos numerados, mientras la hoja de ruta solicita comprobar seis casos principales. El caso adicional CU-07 corresponde al cierre de solicitudes y no contradice directamente el alcance conocido, pero amplía el comportamiento médico más allá de la función implementada actualmente.

Hallazgos principales:

- Los seis casos solicitados sí tienen representación funcional en `docs/casos-de-uso.md`.
- La redacción es clara y utiliza lenguaje sencillo.
- Cita y trámite están diferenciados en alcance y ejemplos, pero no siempre se describen como flujos separados dentro de los casos.
- No todos los casos tienen una sección explícita de precondiciones.
- CU-01 se solapa parcialmente con CU-04, porque ambos incluyen el inicio y el envío del asistente.
- CU-02, CU-03 y CU-04 podrían presentarse como una secuencia completa de registro, consulta y envío, aunque CU-03 no está implementado actualmente en una interfaz del frontend.
- CU-07 incluye aceptar y cerrar solicitudes, pero la API documentada y el frontend actual se limitan a aceptar; cerrar permanece pendiente de confirmación.
- No se describen pruebas ni resultados visibles para todos los errores HTTP previstos.

No se detectaron contradicciones clínicas ni cambios inventados en las reglas; el documento mantiene correctamente el carácter demostrativo de la priorización.

## Cobertura de los seis casos requeridos

| Caso solicitado | Documento actual | Estado de cobertura | Observaciones |
|---|---|---|---|
| Paciente solicita una cita | CU-01 y CU-04 | COMPLETO EN ORGANIZACIÓN / PARCIAL EN ESPECIFICACIÓN | La cita se define como opción, pero no existe un flujo separado llamado explícitamente “solicitar una cita”. |
| Paciente inicia un trámite | CU-01 y CU-04 | COMPLETO EN ORGANIZACIÓN / PARCIAL EN ESPECIFICACIÓN | Se identifica `tramite`, pero no se describe un flujo independiente de datos o resultado. |
| Sistema calcula la prioridad | CU-05 | COMPLETO | Actor, flujo, categorías y límites están definidos. |
| Usuario consulta paciente por ID | CU-03 | COMPLETO EN DOCUMENTACIÓN / PARCIAL EN IMPLEMENTACIÓN | El caso está redactado, pero el frontend no tiene una interfaz disponible para consultar por ID. |
| Médico revisa la lista | CU-06 | COMPLETO | Actor, carga, ordenamiento, detalle y estado vacío están definidos. |
| Médico acepta una solicitud | CU-07 | COMPLETO PARA ACEPTAR / PARCIAL PARA ORGANIZACIÓN | Está dentro de un caso que también incorpora cierre de solicitudes. |

## Revisión por caso

### 1. Paciente solicita una cita

**Representación actual:** CU-01 y CU-04.

**Actor:** indicado como paciente.

**Precondiciones:**

- CU-01 no contiene una sección explícita de precondiciones.
- CU-04 sí indica que el paciente tiene `pacienteId` y completó los pasos requeridos.

**Flujo principal:** cubierto.

- El paciente abre el asistente.
- Elige idioma y accesibilidad.
- Selecciona tipo de solicitud.
- Completa y revisa.
- Confirma el envío.

**Flujos alternativos y errores:** cubiertos parcialmente.

- Campos incompletos.
- Datos inválidos.
- Paciente inexistente.
- Servicio no disponible.
- Alerta roja.

**Correspondencia con API:**

- `tipo`: `cita` coincide con `docs/api.md` y el frontend.
- `POST /pacientes` registra al paciente.
- `POST /solicitudes` crea la solicitud.
- La respuesta debería contener identificador, prioridad y mensaje según el contrato base.

**Correspondencia con frontend:**

- El paso 3 muestra “Cita médica”.
- El valor enviado a la API es `cita`.
- El asistente conserva los datos y permite revisar antes de enviar.

**Problema de organización:**

El flujo de cita no está aislado en un caso único. CU-01 describe el inicio general y CU-04 describe el envío de cita o trámite. Esto puede exigir la lectura de dos casos para entender una sola operación.

**Corrección propuesta sin modificar el documento:**

Crear una sección específica para cita dentro de CU-04 o renombrar/particionar CU-01 y CU-04. No se debe incorporar contenido nuevo: únicamente separar o aclarar qué parte corresponde a cita y qué parte a trámite.

### 2. Paciente inicia un trámite

**Representación actual:** CU-01 y CU-04.

**Actor:** indicado como paciente.

**Precondiciones:**

- No existe una sección específica para trámite dentro de CU-01 o CU-04.
- CU-04 sí exige `pacienteId` válido y completar los pasos requeridos.

**Flujo principal:** cubierto implícitamente.

- El paciente selecciona trámite.
- Completa el asistente.
- Revisa.
- Confirma.

**Flujos alternativos y errores:** cubiertos de forma común con la cita.

**Correspondencia con API:**

- `tipo`: `tramite` coincide con el contrato y el frontend.
- Los mismos endpoints son utilizados para registrar al paciente y crear la solicitud.

**Correspondencia con frontend:**

- El paso 3 muestra “Trámite”.
- El valor enviado a la API es `tramite`.
- El flujo evita diferencias técnicas entre ambos tipos.

**Problema de organización:**

El documento nunca describe qué diferencia concreta tiene un trámite frente a una cita además del valor `tramite` y la selección de opción.

No hay contradicción, porque el alcance acordado no define campos adicionales. La corrección debería consistir en explicitar que ambos usan el mismo flujo y que el único dato diferencial confirmado es `tipo`, sin agregar campos clínicos o administrativos no acordados.

### 3. Sistema calcula la prioridad

**Representación actual:** CU-05.

**Actor:** sistema de priorización.

**Precondiciones:** no tiene una sección explícita, pero el texto indica que recibe una solicitud válida.

**Flujo principal:** completo.

1. Evalúa síntomas y edad.
2. Devuelve prioridad, puntaje, alertas y mensaje.
3. Deja la solicitud disponible para el panel.

**Alternativas y errores:**

- No incluye errores específicos para síntomas inválidos.
- No incluye respuesta ante reglas no disponibles.
- No incluye cómo se comporta el sistema si faltan datos.

Esto no contradice la API, pero deja algunos escenarios no especificados. La prioridad, el puntaje y las alertas son campos asociados al backend y no deben desarrollarse desde el frontend.

**Correspondencia con API:**

- `POST /solicitudes` debe devolver prioridad y puede devolver puntaje y mensaje.
- Las alertas están citadas en el caso, pero el nombre exacto de la propiedad no está confirmado en la API actual.

**Correspondencia con frontend:**

- El frontend no calcula prioridad ni puntaje.
- La prioridad mock es fija en `media` y no se presenta como clínica.
- El puntaje se muestra si llega en la respuesta.
- `alertaRoja` está contemplada como posible respuesta, pero no está confirmado por David.

**Problema claro:**

El caso describe `alertas`, mientras el frontend contempla específicamente `alertaRoja`. Esta diferencia debe aclararse sin cambiar el contrato hasta confirmar con David y Héctor.

### 4. Usuario consulta un paciente por ID

**Representación actual:** CU-03.

**Actor:** paciente.

**Precondiciones:** no están declaradas explícitamente.

**Flujo principal:** completo.

- El usuario introduce el identificador.
- El sistema valida y busca.
- Devuelve los datos permitidos si existe.

**Alternativas y errores:**

- Formato inválido.
- Paciente inexistente.
- Error del servicio.
- Permite continuar mediante el registro de demostración sin crear automáticamente.

**Correspondencia con API:**

- Existe `GET /pacientes/{id}`.
- Existe `404 PACIENTE_NO_ENCONTRADO`.
- La ruta espera el identificador como parámetro.

**Correspondencia con frontend:**

- La capa API implementa la consulta mock y real.
- No existe una interfaz paciente visible para ingresar un identificador.
- La consulta no forma parte del asistente actual.

**Problema potencial:**

El caso indica que se ofrece continuar mediante el registro de demostración. La documentación no define cómo debe realizarse esa transición ni qué datos se conservan. Esta decisión no está implementada y no debe inventarse sin confirmar.

**Corrección propuesta sin modificar el documento:**

Agregar una precondición explícita y una descripción neutral de que el usuario puede volver al registro de demostración sin crear automáticamente un nuevo paciente. No agregar una pantalla ni comportamiento nuevo en la misma edición.

### 5. Médico revisa la lista de solicitudes

**Representación actual:** CU-06.

**Actor:** personal médico.

**Precondiciones:** no están explícitas, pero pueden inferirse:

- La vista médica está disponible.
- El sistema puede consultar la API.

**Flujo principal:** completo.

- El médico abre el panel.
- Consulta solicitudes pendientes.
- Visualiza identificador, tipo, motivo, prioridad, fecha e información necesaria.
- Ordena por prioridad y fecha.
- Abre el detalle.

**Alternativas y errores:**

- Lista vacía.
- Error al cargar.
- Permite reintentar.

**Correspondencia con API:**

- `GET /solicitudes?estado=pendiente` coincide.
- El contrato acordado contempla estado pendiente.
- La estructura exacta de cada solicitud permanece pendiente de confirmación.

**Correspondencia con frontend:**

- El panel carga solicitudes.
- Ordena por prioridad y luego por fecha.
- Muestra detalle, prioridad y estado.
- Maneja lista vacía y errores.

**Problema potencial:**

El caso exige mostrar motivo e información necesaria. El frontend también tiene la dependencia de nombre del paciente, que no está confirmada en el objeto del listado real.

No existe contradicción directa, pero hay una dependencia de integración que debe mantenerse como pendiente.

### 6. Médico acepta una solicitud

**Representación actual:** CU-07.

**Actor:** personal médico.

**Precondiciones:** no están explícitas. El caso implica que la solicitud fue revisada y existe.

**Flujo principal:** cubierto para aceptar y cerrar.

- Seleccionar solicitud.
- Elegir estado.
- Validar.
- Guardar.
- Reflejar el estado.

**Alternativas y errores:**

- Solicitud inexistente.
- Estado inválido.
- Error de guardado.

**Correspondencia con API:**

- `PATCH /solicitudes/{id}` permite cambiar estado.
- El frontend utiliza el cuerpo `{ "estado": "aceptada" }`.
- La API documentada permite `aceptada` y `cerrada` como valores posibles.

**Correspondencia con frontend:**

- Implementa aceptar.
- No implementa cerrar.
- Recarga el listado después de aceptar.
- Actualiza el estado mock a `aceptada`.

**Problema de organización:**

CU-07 reúne aceptar y cerrar. Para la hoja de ruta solicitada, aceptar debería tener un caso claramente nombrado y separado de cerrar. El cierre debe mantenerse como extensión o pendiente hasta confirmar el contrato real.

## Contradicciones detectadas

### Contradicción leve: aceptación y cierre

- `docs/casos-de-uso.md` incluye aceptar y cerrar en CU-07.
- `docs/api.md` define que el PATCH puede cambiar estado, pero el frontend actual solo ofrece aceptar.
- No es una contradicción técnica si cerrar es funcionalidad futura, pero la redacción no aclara que cierre es fuera de la implementación actual.

### Contradicción leve: prioridad y regla de cálculo

- Los casos indican que el backend calcula prioridad, puntaje y alertas.
- El frontend no calcula esos valores.
- No existe contradicción; el documento coincide con la arquitectura.

### Posible contradicción documental: consulta de paciente

- CU-03 dice que el paciente introduce su identificador.
- El flujo actual implementado registra al paciente y continúa sin una pantalla de consulta por ID.
- No contradice el contrato, pero el caso no está implementado en el frontend actual.

### Posible contradicción sobre lista cerrada

- CU-06 describe solicitudes pendientes.
- CU-07 describe cerrar solicitudes.
- El panel actual no permite ver aceptadas ni cerradas de forma persistente.
- Esto es una diferencia de alcance más que una contradicción: debe mantenerse claramente como comportamiento futuro o pendiente.

## Casos duplicados o solapados

### Solapamiento CU-01 y CU-04

- CU-01 inicia el asistente.
- CU-04 revisa y envía la solicitud.

Ambos son necesarios para describir inicio y envío, pero se solapan en seleccionar tipo, avanzar y revisar.

Acción recomendada:

- Mantener CU-01 como inicio/acceso.
- Mantener CU-04 como envío completo.
- Evitar repetir selección de idioma y opciones en ambos casos cuando se redacte una versión más específica.

### Solapamiento CU-06 y CU-07

- CU-06 revisa solicitudes.
- CU-07 las actualiza.

No son duplicados: tienen actores iguales, pero objetivos distintos.

Acción recomendada:

- Mantener revisión y actualización como casos separados.
- Dentro de CU-07, separar claramente aceptar de cerrar.

## Errores y organización faltantes

### Precondiciones

Los siguientes casos deben tener una sección explícita de precondiciones:

- CU-01.
- CU-03.
- CU-05.
- CU-06.
- CU-07.

CU-02 y CU-04 ya tienen precondiciones implícitas o explícitas.

### Flujo alternativo

Faltan detalles específicos en:

- CU-03 para identificador vacío o con formato inválido.
- CU-05 para síntomas o edad inválidos.
- CU-06 para reintentos y errores de red.
- CU-07 para solicitud inexistente y estado inválido ya están incluidos.

### Diferenciación cita y trámite

El documento reconoce ambos valores, pero no describe qué ocurre cuando el usuario selecciona cada uno.

Corrección propuesta sin contenido nuevo:

- Declarar explícitamente que ambos usan el mismo flujo técnico.
- Indicar que `tipo=cita` representa cita médica y `tipo=tramite` representa trámite.
- Mantener cualquier diferencia adicional únicamente si David confirme campos específicos.

## Correspondencia con la hoja de ruta

| Requisito de hoja de ruta | Representación en casos de uso | Estado |
|---|---|---|
| Asistente de seis pasos | Alcance común y CU-01/CU-04 | Cubierto |
| Español e inglés | Alcance común y CU-01 | Cubierto |
| Accesibilidad | Alcance común y CU-01 | Cubierto |
| Datos ficticios | Alcance común y CU-02 | Cubierto |
| Cita y trámite | Alcance común y CU-01/CU-04 | Cubierto parcialmente en organización |
| Consulta paciente por ID | CU-03 | Cubierto documentalmente |
| Prioridad, puntaje y alertas | CU-05 | Cubierto documentalmente |
| Solicitudes pendientes | CU-06 | Cubierto |
| Aceptar solicitud | CU-07 | Cubierto |
| Alerta roja | Alcance común y CU-04/CU-05 | Cubierto |
| No diagnóstico clínico | Alcance común y CU-05 | Cubierto |

## Correcciones de organización o redacción propuestas

Estas correcciones no modificarían comportamientos ni reglas:

1. Agregar una sección explícita de precondiciones a cada caso principal.
2. Nombrar CU-07 como actualización de estado y separar aceptar de cerrar en subsecciones.
3. Aclarar que la consulta por ID ofrece datos permitidos y no crea pacientes automáticamente.
4. Aclarar que el único diferencial confirmado entre cita y trámite es el valor `tipo`.
5. Separar el cálculo de prioridad de la creación de la solicitud sin cambiar el flujo acordado.
6. Mantener `alertaRoja` o `alertas` como pendiente hasta confirmar con David y Héctor.
7. Indicar en CU-07 que cerrar es una capacidad adicional pendiente si el frontend todavía no dispone de la acción.
8. Evitar que CU-01 repita todos los pasos detallados de CU-04; mantenerlo como inicio del asistente.
9. Revisar que el campo `motivo` sea obligatorio o opcional según lo confirme David.
10. Usar de forma consistente el nombre `tramite` sin acento en la documentación técnica, manteniendo “Trámite” como texto visible.

## No se detectaron

- Reglas clínicas inventadas.
- Campos técnicos nuevos añadidos al contrato.
- Síntomas o pesos inventados.
- Alteraciones de los valores `alta`, `media` y `baja`.
- Contradicciones entre español e inglés dentro de los casos.
- Casos completamente duplicados con el mismo flujo y objetivo.

## Resumen de calidad

| Criterio | Estado |
|---|---|
| Actor definido | COMPLETO |
| Precondiciones | PARCIAL |
| Flujo principal | COMPLETO |
| Alternativas | COMPLETO EN LA MAYORÍA |
| Errores | PARCIAL |
| Diferencia cita/trámite | PARCIAL EN ORGANIZACIÓN |
| Diferencia usuario/médico | COMPLETO |
| Casos duplicados | SOLAPAMIENTO LEVE |
| Contradicciones con API/modelo | NINGUNA CLARA, SOLO PENDIENTES DE CONFIRMACIÓN |
| Correspondencia con frontend | ALTA, CON PARTES SIN UI |

## Conclusión

El trabajo de casos de uso de Héctor está bien organizado en su conjunto y refleja los objetivos principales del MVP. Los casos principales existen y están alineados con la documentación técnica y la implementación frontend.

Las mejoras necesarias son principalmente organizativas:

- Agregar precondiciones explícitas.
- Separar mejor inicio, envío y actualización.
- Identificar explícitamente que cerrar no está implementado todavía.
- Precisar cuáles partes dependen de David y Héctor.
- Mantener separados los casos de cita y trámite solo si se decide documentación adicional, sin inventar campos o comportamientos.

No se propone modificar `docs/casos-de-uso.md` hasta informar y acordar las correcciones anteriores.