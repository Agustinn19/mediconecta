# Modelo de datos — MediConecta

Este documento describe cómo representa el frontend a los pacientes y las solicitudes, y cómo esos datos se relacionan con el contrato de API. Describe el modelo acordado y las representaciones usadas por el frontend; no define una estructura física nueva de DynamoDB.

Todos los ejemplos utilizan datos ficticios.

## Alcance y estado

- Atributos confirmados por `docs/api.md`, el modelo existente y el código de frontend: identificadores, datos básicos del paciente, tipo, motivo, síntomas, prioridad, estado y fecha de creación.
- Campos pendientes: confirmar con David si `telefono`, `puntaje`, `creado`, el formato completo de listado y los campos de alerta están incluidos exactamente como se muestran aquí.
- Campos mock adicionales: `pacienteNombre` y `mensaje` existen en el modo de demostración, pero no están respaldados como atributos persistidos acordados.

## Entidad: Paciente

### Nombre

`Paciente`

### Descripción

Representa a una persona ficticia que utiliza el asistente para solicitar una cita o iniciar un trámite. Un paciente puede estar relacionado con una o varias solicitudes mediante `pacienteId`.

### Identificador

- `pacienteId`
- Tipo: texto.
- Estado: obligatorio para el registro persistido y para relacionar solicitudes.
- Formato acordado: `P-` más ocho caracteres.
- Ejemplo: `P-12345678`.

### Atributos

| Atributo | Tipo | Obligatorio | Uso y origen |
|---|---|---:|---|
| `pacienteId` | texto | Sí | Identificador devuelto por `POST /pacientes`. |
| `nombre` | texto | Sí | Recolectado en el paso 2 del asistente. |
| `edad` | entero | Sí | Entre 0 y 120 según `docs/api.md`. |
| `idioma` | texto | Sí | `es` o `en`; seleccionado en el paso 1 y persistido en preferencias del navegador. |
| `telefono` | texto | PENDIENTE DE CONFIRMACIÓN CON DAVID | Campo opcional en el formulario actual. Debe usar formato ficticio como `555-0100`. |
| `creado` | texto con formato de fecha | PENDIENTE DE CONFIRMACIÓN CON DAVID | Atributo persistido previsto en el modelo. El frontend no lo requiere para el flujo del paciente. |

### Ejemplo ficticio

```json
{
  "pacienteId": "P-12345678",
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

### Relaciones

- Una solicitud contiene `pacienteId`.
- El identificador permite consultar al paciente mediante `GET /pacientes/{id}`.
- El frontend no confirma que el listado de solicitudes incluya los datos completos del paciente.

### Representación del frontend

La página `PatientPage` mantiene temporalmente estos datos durante el asistente:

- `nombre`: obligatorio.
- `edad`: obligatorio y válido entre 0 y 120.
- `telefono`: opcional y validado como número ficticio del rango definido por el proyecto.
- `idioma`: tomado de la configuración seleccionada por el usuario.

`POST /pacientes` recibe el registro ficticio. En modo mock, la respuesta contiene `pacienteId`; el objeto mock completo también guarda `nombre`, `edad`, `idioma` y `telefono`.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:**

- Confirmar si `telefono` es obligatorio o opcional en el backend.
- Confirmar si `POST /pacientes` devuelve únicamente `pacienteId`.
- Confirmar si `GET /pacientes/{id}` incluye `creado` o campos adicionales.
- Confirmar si la API devuelve un atributo `sintomas` en el paciente.

## Entidad: Solicitud

### Nombre

`Solicitud`

### Descripción

Representa una cita médica o un trámite iniciado por un paciente. Se crea mediante `POST /solicitudes`, se consulta para el panel médico y puede cambiar a `aceptada` mediante `PATCH /solicitudes/{id}`.

### Identificador

- `solicitudId`
- Tipo: texto.
- Estado: obligatorio en las respuestas persistidas y para relacionar operaciones.
- Formato acordado: `S-` más ocho caracteres.
- Ejemplo: `S-12345678`.

### Atributos

| Atributo | Tipo | Obligatorio | Uso y origen |
|---|---|---:|---|
| `solicitudId` | texto | Sí | Devuelto al crear la solicitud y usado por el panel médico. |
| `pacienteId` | texto | Sí | Identificador del paciente relacionado. |
| `tipo` | texto | Sí | `cita` o `tramite`. |
| `motivo` | texto | Sí según la implementación actual del frontend | Texto ingresado por el paciente, máximo 300 caracteres. |
| `sintomas` | lista de códigos de texto | PENDIENTE DE CONFIRMACIÓN CON DAVID | Códigos definidos por `data/sintomas.json`; el frontend puede enviar una lista vacía. |
| `prioridad` | texto | Sí en respuestas y datos mostrados | `alta`, `media` o `baja`; debe llegar desde el backend. |
| `puntaje` | número | PENDIENTE DE CONFIRMACIÓN CON DAVID | El frontend lo muestra solo si la respuesta lo incluye. No calcula ni inventa puntajes. |
| `estado` | texto | Sí | `pendiente`, `aceptada` o `cerrada`. |
| `creado` | texto con formato de fecha | PENDIENTE DE CONFIRMACIÓN CON DAVID | Utilizado por el panel para mostrar fecha y desempatar prioridad. |
| `mensaje` | texto | PENDIENTE DE CONFIRMACIÓN CON DAVID | Mensaje simple devuelto al confirmar; existe como respuesta mock. |

### Ejemplo ficticio respaldado por el contrato

```json
{
  "solicitudId": "S-12345678",
  "pacienteId": "P-12345678",
  "tipo": "cita",
  "motivo": "Consulta general ficticia",
  "sintomas": [],
  "prioridad": "media",
  "estado": "pendiente",
  "creado": "2026-12-13T12:00:00.000Z"
}
```

Este ejemplo no demuestra que `creado` tenga ese formato exacto en la API real. El frontend lo interpreta como texto o fecha compatible; David debe confirmar el formato.

### Estados posibles

| Estado | Significado en el frontend |
|---|---|
| `pendiente` | Aparece en el listado y puede ser aceptada. |
| `aceptada` | Ya fue aceptada por el panel médico. |
| `cerrada` | Valor permitido por el contrato, pero el frontend actual no ofrece una acción específica para cerrarla. |

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si el PATCH debe aceptar `cerrada` y si la API devuelve solicitudes cerradas en algún listado futuro.

### Relaciones

- `pacienteId` relaciona la solicitud con un paciente.
- `solicitudId` permite aceptar o cerrar la solicitud mediante el PATCH.
- `tipo`, `motivo` y `sintomas` describen la solicitud ingresada.
- `prioridad`, `puntaje` y `mensaje` describen el resultado generado por el backend.

## Datos enviados al crear una solicitud

El frontend real envía actualmente esta representación a `POST /solicitudes`:

```json
{
  "pacienteId": "P-12345678",
  "tipo": "cita",
  "motivo": "Consulta general ficticia",
  "sintomas": []
}
```

Campos incluidos:

- `pacienteId`: obligatorio.
- `tipo`: obligatorio y limitado a `cita` o `tramite`.
- `motivo`: obligatorio en la validación actual del asistente y limitado a 300 caracteres.
- `sintomas`: lista de códigos; puede quedar vacía mientras no exista el catálogo oficial.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si `motivo` y `sintomas` son obligatorios para todas las solicitudes o si pueden omitirse o enviarse como valores vacíos.

## Datos mostrados en el panel médico

`MedicalPage` utiliza los siguientes atributos cuando están disponibles:

| Campo mostrado | Atributo esperado | Obligatorio visual | Comportamiento si falta |
|---|---|---:|---|
| Nombre del paciente | `pacienteNombre`, `nombre` o `pacienteId` | PENDIENTE | Usa `pacienteId` o el texto “Paciente” como respaldo. |
| Tipo de solicitud | `tipo` | Sí en la solicitud | Se interpreta como cita si no es `tramite`. |
| Prioridad | `prioridad` | Sí | Muestra “No disponible” si falta. |
| Fecha | `creado` | PENDIENTE | Muestra “No disponible”. |
| Estado | `estado` | Sí | Muestra “Pendiente” si no es `aceptada`. |
| Identificador | `solicitudId` | Sí | Se usa como clave y se muestra en el detalle. |
| Motivo | `motivo` | PENDIENTE | Muestra “No disponible”. |
| Síntomas | `sintomas` | PENDIENTE | Muestra “No se seleccionaron síntomas”. |
| Puntaje | `puntaje` | Opcional | No se muestra en el listado actual. |

El panel respeta la prioridad entregada por el backend y no calcula reglas clínicas. Ordena las solicitudes visualmente con este rango:

1. Alta.
2. Media.
3. Baja.

## Campos adicionales exclusivos de presentación mock

Los siguientes campos existen solamente en `frontend/src/api.js` para mantener el flujo simulado y no están respaldados como atributos acordados:

| Campo mock | Uso |
|---|---|
| `pacienteNombre` | Permite mostrar el nombre en el listado médico. |
| `mensaje` | Permite mostrar la confirmación después de crear la solicitud. |

Estos datos no deben asumirse como parte del contrato real sin confirmar con David. Para integrar el backend real, el frontend debería consultar el nombre del paciente o recibirlo explícitamente en una respuesta acordada.

## Estados de interfaz que no pertenecen al modelo

Los siguientes datos pertenecen a preferencias locales de la interfaz y no son atributos de Paciente ni Solicitud:

- `idioma`, persistido como preferencia de navegador.
- `fontScale`, tamaño de letra seleccionado.
- `highContrast`, preferencia de alto contraste.

Estos valores pueden convivir con el atributo `idioma` del paciente, pero no forman parte de una solicitud persistida.

## Fuente de síntomas

La fuente oficial acordada será `data/sintomas.json`.

El frontend prepara una integración con una propiedad `codigo` y etiquetas `nombre` y `nombre_en` si están disponibles. Esto es una adaptación de presentación basada en el estado actual del catálogo pendiente y no significa que esas propiedades hayan sido inventadas como atributos clínicos.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar que el backend utiliza exactamente los mismos códigos de `data/sintomas.json` y que no existe una estructura distinta en las respuestas.

## Reglas compartidas

- Utilizar exclusivamente datos ficticios.
- `tipo`: `cita` o `tramite`.
- `prioridad`: `alta`, `media` o `baja`.
- `estado`: `pendiente`, `aceptada` o `cerrada`.
- `idioma`: `es` o `en`.
- `edad`: entero entre 0 y 120.
- `motivo`: máximo 300 caracteres.
- `sintomas`: lista de códigos definidos en `data/sintomas.json`.
- Los teléfonos deben usar formatos ficticios como `555-0100` a `555-0199`.
