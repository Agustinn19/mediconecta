# Contrato de API — MediConecta

Este documento describe el contrato acordado entre frontend y backend. Las rutas y nombres existentes no deben modificarse sin coordinación entre los integrantes.

## Estado de esta documentación

- **Confirmado:** rutas, métodos y formato general de errores definidos en el contrato base.
- **En revisión:** cuerpos exactos de algunas respuestas, estructuras completas de las solicitudes y cuerpo del PATCH.
- **PENDIENTE DE CONFIRMACIÓN CON DAVID:** cualquier detalle señalado explícitamente en este documento.

Todos los ejemplos utilizan datos ficticios.

## Base URL

El frontend lee `VITE_API_URL` y elimina una barra final si existe. Las rutas se agregan a esa URL base.

Con `VITE_USE_MOCK=true`, el frontend no realiza llamadas HTTP y utiliza `localStorage`. La configuración real debe establecer `VITE_USE_MOCK=false` y una URL proporcionada por David.

## Formato de errores

Todos los errores deben seguir esta estructura:

```json
{
  "error": "CODIGO_DEL_ERROR",
  "mensaje": "Explicación sencilla del problema."
}
```

## Manejo común en el frontend

- Se enviará `Content-Type: application/json`.
- Las solicitudes reales tendrán un timeout de 10 segundos.
- Las respuestas se leerán como texto y se interpretarán como JSON.
- Los errores HTTP mostrarán `mensaje`; si no existe, se usará un mensaje sencillo de respaldo.
- Si no llega una respuesta válida o falla la conexión, el frontend mostrará un error comprensible.
- El frontend no calcula prioridades clínicas.

---

## 1. Comprobar disponibilidad

**Método:** `GET`

**Ruta:** `/salud`

**Descripción:** Comprueba que la API está disponible.

### Parámetros

No utiliza parámetros de ruta, query parameters ni cuerpo.

### Ejemplo de respuesta exitosa

Código HTTP esperado: `200`

```json
{
  "ok": true
}
```

### Respuesta en modo mock

El frontend devuelve:

```json
{
  "ok": true
}
```

### Posibles errores

- Error de conexión: el frontend lo transforma en `ERROR_CONEXION`.
- Timeout: el frontend lo transforma en `TIEMPO_AGOTADO`.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si `/salud` devuelve exactamente `{ "ok": true }` y si existen respuestas alternativas.

---

## 2. Registrar paciente ficticio

**Método:** `POST`

**Ruta:** `/pacientes`

**Descripción:** Registra un paciente ficticio y devuelve su identificador.

### Parámetros

No utiliza parámetros de ruta ni query parameters.

Campos de entrada respaldados por el contrato y el modelo:

| Campo | Tipo | Obligatorio | Observaciones |
|---|---|---:|---|
| `nombre` | texto | Sí | Nombre ficticio |
| `edad` | entero | Sí | Entre 0 y 120 |
| `idioma` | texto | Sí | `es` o `en` |
| `telefono` | texto | PENDIENTE | Ficticio, formato utilizado por el proyecto: `555-0100` a `555-0199` |

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si `telefono` es obligatorio o opcional en la implementación real.

### Ejemplo de entrada

```json
{
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

El frontend en modo real actualmente envía los campos que recibe de `registrarPaciente`, incluidos solamente `nombre`, `edad`, `idioma` y `telefono` cuando tiene un valor.

### Ejemplo de respuesta exitosa

Código HTTP esperado: `201`

```json
{
  "pacienteId": "P-12345678"
}
```

El formato completo del identificador es `P-` más ocho caracteres.

### Posibles errores

- `400 DATOS_INVALIDOS`
- Error de conexión o timeout según el manejo común.

### Interpretación del frontend

El frontend toma `pacienteId` de la respuesta y lo utiliza al crear la solicitud.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar la respuesta exacta de éxito y si puede incluir campos adicionales.

---

## 3. Consultar paciente por identificador

**Método:** `GET`

**Ruta:** `/pacientes/{id}`

**Descripción:** Obtiene los datos permitidos de un paciente por su identificador.

### Parámetros

| Parámetro | Ubicación | Ejemplo | Observaciones |
|---|---|---|---|
| `id` | Ruta | `P-12345678` | Se codifica con `encodeURIComponent` |

No utiliza cuerpo.

### Ejemplo de respuesta exitosa

Código HTTP esperado: `200`

```json
{
  "pacienteId": "P-12345678",
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si la respuesta incluye `creado`, `síntomas` u otros campos. El contrato existente solo identifica nombre, edad, idioma y síntomas como datos permitidos en el flujo.

### Posible error

Código HTTP: `404`

```json
{
  "error": "PACIENTE_NO_ENCONTRADO",
  "mensaje": "No encontramos a esa persona."
}
```

El frontend ya implementa el endpoint en la capa API y muestra el mensaje recibido o un texto sencillo de respaldo.

---

## 4. Crear solicitud

**Método:** `POST`

**Ruta:** `/solicitudes`

**Descripción:** Crea una solicitud de cita o trámite y devuelve su resultado de priorización.

### Parámetros

No utiliza parámetros de ruta ni query parameters.

Campos enviados actualmente por el frontend real:

| Campo | Tipo | Obligatorio | Observaciones |
|---|---|---:|---|
| `pacienteId` | texto | Sí | Identificador devuelto por `POST /pacientes` |
| `tipo` | texto | Sí | `cita` o `tramite` |
| `motivo` | texto | Sí | Máximo 300 caracteres |
| `sintomas` | lista de textos | Sí según implementación actual | Códigos definidos en `data/sintomas.json` |

### Ejemplo de entrada respaldado por el código actual

```json
{
  "pacienteId": "P-12345678",
  "tipo": "cita",
  "motivo": "Consulta general ficticia",
  "sintomas": []
}
```

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si `sintomas` puede enviarse vacío y si `motivo` es obligatorio para ambos tipos de solicitud.

### Ejemplo de respuesta exitosa documentado

Código HTTP esperado: `201`

```json
{
  "solicitudId": "S-12345678",
  "prioridad": "alta",
  "puntaje": 10,
  "mensaje": "Tu solicitud fue registrada."
}
```

El identificador completo tiene formato `S-` más ocho caracteres.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si `puntaje` siempre se devuelve, si `mensaje` puede ser distinto o si `alertas`/`alertaRoja` también se incluye.

### Interpretación del frontend

- `solicitudId` se muestra como identificador.
- `prioridad` se muestra como texto y se utiliza para estilos.
- `puntaje` se muestra solamente si la respuesta lo contiene.
- `mensaje` se muestra en lenguaje sencillo cuando existe.
- El frontend no calcula prioridad ni puntaje.

### Posibles errores

- `400 DATOS_INVALIDOS`
- `404 PACIENTE_NO_ENCONTRADO`
- Otros errores que utilicen el formato acordado.

### Comportamiento del modo mock

Cuando `VITE_USE_MOCK=true`, el frontend no llama al backend:

- Genera `pacienteId` y `solicitudId` ficticios.
- Conserva pacientes y solicitudes en `localStorage`.
- Devuelve `solicitudId`, una prioridad demostrativa `media` y el mensaje `Tu solicitud fue registrada.`.
- No devuelve ni calcula puntaje clínico.
- La prioridad mock no representa una evaluación clínica.

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** reemplazar o acordar qué respuesta exacta utiliza el frontend cuando el backend real esté disponible.

---

## 5. Consultar solicitudes pendientes

**Método:** `GET`

**Ruta:** `/solicitudes?estado=pendiente`

**Descripción:** Lista las solicitudes pendientes para el panel médico, ordenadas por prioridad y fecha según el contrato acordado.

### Parámetros

| Parámetro | Ubicación | Ejemplo | Observaciones |
|---|---|---|---|
| `estado` | Query | `pendiente` | Valor fijo definido por el contrato |

No utiliza cuerpo.

### Ejemplo de respuesta exitosa

Código HTTP esperado: `200`

```json
{
  "solicitudes": []
}
```

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si la respuesta exitosa es directamente una lista, un objeto con `solicitudes`, `items`, u otra propiedad acordada. La implementación frontend acepta temporalmente una lista directa y los contenedores `solicitudes` e `items` para facilitar la integración, pero esto no sustituye la confirmación del contrato.

### Campos esperados de cada solicitud

El modelo de datos y el frontend esperan los siguientes atributos cuando estén disponibles:

- `solicitudId`
- `pacienteId`
- `tipo`
- `motivo`
- `sintomas`
- `prioridad`
- `puntaje`
- `estado`
- `creado`

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si el listado incluye `pacienteNombre` o si el frontend debe obtener el nombre mediante `GET /pacientes/{id}`.

### Posibles errores

No hay errores adicionales definidos en el contrato base.

Cualquier respuesta de error debe utilizar el formato acordado.

### Interpretación del frontend

- Lee una lista directa o reconoce temporalmente `solicitudes` e `items`.
- Ordena visualmente por prioridad: alta, media y baja.
- Utiliza `creado` para desempatar solicitudes mediante fecha.
- Respeta la prioridad entregada por el backend.
- No calcula prioridades ni puntajes.

### Comportamiento del modo mock

Devuelve las solicitudes almacenadas cuyo `estado` sea `pendiente`.

---

## 6. Cambiar estado de una solicitud

**Método:** `PATCH`

**Ruta:** `/solicitudes/{id}`

**Descripción:** Cambia el estado de una solicitud pendiente. El frontend actualmente utiliza la aceptación por parte del personal médico.

### Parámetros

| Parámetro | Ubicación | Ejemplo | Observaciones |
|---|---|---|---|
| `id` | Ruta | `S-12345678` | Se codifica con `encodeURIComponent` |

### Cuerpo enviado por el frontend

```json
{
  "estado": "aceptada"
}
```

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar si el backend acepta exactamente `{ "estado": "aceptada" }` y si también admite `{ "estado": "cerrada" }`.

### Ejemplo de respuesta exitosa

Código HTTP esperado: `200`

```json
{
  "solicitudId": "S-12345678",
  "estado": "aceptada"
}
```

**PENDIENTE DE CONFIRMACIÓN CON DAVID:** confirmar la respuesta exacta de éxito, incluidos los campos que devuelve.

### Posibles errores

- `400 DATOS_INVALIDOS` o error `400` definido por el backend.
- `404 SOLICITUD_NO_ENCONTRADA`
- Otro error con el formato acordado.

### Interpretación del frontend

El frontend considera exitosa la respuesta y actualiza o vuelve a consultar el listado. En modo mock reemplaza el estado `pendiente` por `aceptada` en `localStorage`.

---

## Valores compartidos

Los valores respaldados por la documentación y el modelo son:

- `tipo`: `cita` o `tramite`.
- `prioridad`: `alta`, `media` o `baja`.
- `estado`: `pendiente`, `aceptada` o `cerrada`.
- `idioma`: `es` o `en`.
- `edad`: entero entre 0 y 120.
- `motivo`: máximo 300 caracteres.
- `sintomas`: lista de códigos definidos en `data/sintomas.json`.

## Protección de datos

- Utilizar exclusivamente datos ficticios.
- No enviar datos personales reales ni información clínica identificable.
- Los teléfonos de demostración deben utilizar formatos ficticios como `555-0100` a `555-0199`.
- La prioridad y las reglas son demostrativas y no tienen validación clínica.
