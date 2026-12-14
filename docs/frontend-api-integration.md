# Integración Frontend + API REST

**Fecha:** 2026-12-13
**Estado:** integración simulada preparada; AWS real pendiente

## Arquitectura

La aplicación separa interfaz, integración y datos mock mediante `frontend/src/api.js`.

```text
React / Vitest
      |
      v
PatientPage / MedicalPage
      |
      v
api.js
      |
      +--> modo mock: localStorage
      |
      +--> modo real: fetch + VITE_API_URL
```

Los componentes no realizan `fetch` directamente para operaciones de API. Esta lógica se concentra en `api.js`.

## Variables de entorno

Archivo de ejemplo: `frontend/.env.example`.

```env
VITE_USE_MOCK=true
VITE_API_URL=
```

### Desarrollo mock

```env
VITE_USE_MOCK=true
VITE_API_URL=
```

En este modo:

- No se requieren datos AWS.
- Pacientes se guardan en `mediconecta_mock_pacientes`.
- Solicitudes se guardan en `mediconecta_mock_solicitudes`.
- No se ejecuta `fetch` real.

### API real

```env
VITE_USE_MOCK=false
VITE_API_URL=https://la-url-entregada.example
```

No se debe usar una URL ficticia como producción. Cuando falta `VITE_API_URL`, el frontend devuelve `CONFIGURACION_INVALIDA` y no recurre al mock.

## Funciones disponibles

- `getHealth()`.
- `registrarPaciente(datos)`.
- `consultarPaciente(id)`.
- `crearSolicitud(datos)`.
- `consultarSolicitudesPendientes()`.
- `aceptarSolicitud(id)`.

Todas usan la misma normalización de modo y errores.

## Endpoints

### GET `/salud`

Método: `GET`.

Respuesta exitosa esperada: HTTP `200` con JSON válido.

### POST `/pacientes`

Método: `POST`.

Request:

```json
{
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

Respuesta esperada:

```json
{
  "pacienteId": "P-12345678"
}
```

### GET `/pacientes/{id}`

Método: `GET`.

Respuesta esperada:

```json
{
  "pacienteId": "P-12345678",
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

Paciente inexistente:

```json
{
  "error": "PACIENTE_NO_ENCONTRADO",
  "mensaje": "No encontramos a esa persona."
}
```

### POST `/solicitudes`

Método: `POST`.

Request:

```json
{
  "pacienteId": "P-12345678",
  "tipo": "cita",
  "motivo": "Consulta ficticia",
  "sintomas": []
}
```

Respuesta esperada:

```json
{
  "solicitudId": "S-12345678",
  "prioridad": "alta",
  "puntaje": 10,
  "mensaje": "Tu solicitud fue registrada."
}
```

### GET `/solicitudes?estado=pendiente`

Método: `GET`.

La capa acepta una lista directa y, temporalmente, objetos con `solicitudes` o `items` hasta confirmar el formato definitivo con David.

Campos utilizados por el panel:

- `solicitudId`.
- `pacienteId`.
- `tipo`.
- `motivo`.
- `sintomas`.
- `prioridad`.
- `puntaje`.
- `estado`.
- `creado`.

### PATCH `/solicitudes/{id}`

Método: `PATCH`.

Request:

```json
{
  "estado": "aceptada"
}
```

El frontend contempla `pendiente`, `aceptada` y `cerrada` según el contrato compartido, pero la acción actual implementada es aceptar.

## Manejo de errores

Todos los errores HTTP se normalizan como `ApiError`:

- `mensaje`: texto comprensible.
- `code`: código de error.
- `status`: código HTTP.

Formato backend esperado:

```json
{
  "error": "CODIGO_DEL_ERROR",
  "mensaje": "Explicación sencilla del problema."
}
```

La capa también contempla:

- `CONFIGURACION_INVALIDA`.
- `DATOS_INVALIDOS`.
- `RESPUESTA_INVALIDA`.
- `ERROR_SERVICIO`.
- `ERROR_CONEXION`.
- `TIEMPO_AGOTADO`.
- `ERROR_ALMACENAMIENTO`.
- `PACIENTE_NO_ENCONTRADO`.
- `SOLICITUD_NO_ENCONTRADA`.

## Timeout y respuestas inesperadas

- Timeout real: 10 segundos mediante `AbortController`.
- JSON inválido: se transforma en `ERROR_SERVICIO`.
- Respuesta vacía: se maneja como respuesta inesperada según el endpoint.
- Respuesta de prioridad inválida: se rechaza como `RESPUESTA_INVALIDA`.
- Respuesta de estado inválida: se rechaza como `RESPUESTA_INVALIDA`.
- Respuesta de listado con forma desconocida: se rechaza como `RESPUESTA_INVALIDA`.

## Pruebas

Ejecutar desde `frontend`:

```bash
npm run test:run
```

Cobertura creada:

- URL real ausente.
- Separación mock/API real.
- Métodos HTTP.
- Rutas.
- Cuerpos JSON.
- Respuestas exitosas.
- Errores HTTP.
- Errores de red.
- Timeout.
- JSON inválido.
- Respuesta pendiente directa y envuelta.
- GET /salud.
- POST /pacientes.
- GET /pacientes/{id}.
- POST /solicitudes.
- GET /solicitudes?estado=pendiente.
- PATCH /solicitudes/{id}.

La integración simulada no significa integración real con AWS.

## Pendientes para AWS

David debe entregar:

- URL pública final.
- Confirmación CORS.
- Respuesta exacta de cada endpoint.
- Códigos HTTP definitivos.
- Formato exacto de listado.
- Confirmación de `pacienteNombre` o flujo alternativo.
- Confirmación de `puntaje`, `mensaje`, `alertas` y fecha.
- Confirmación del PATCH cerrado o aceptado.

## Preparación para Amplify

Posteriormente se deberá:

1. Configurar `VITE_API_URL` en variables de build.
2. Configurar `VITE_USE_MOCK=false`.
3. Confirmar CORS para el dominio de Amplify y entorno local.
4. Ejecutar pruebas de integración contra API Gateway real.
5. Mantener el modo mock disponible para demostraciones y desarrollo.
