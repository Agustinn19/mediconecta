# Preparación para integración Frontend + Backend AWS

**Fecha:** 2026-12-13
**Estado:** inspección técnica sin integración real

## 1. Arquitectura actual

El frontend está construido con React, Vite y JavaScript. La navegación utiliza `HashRouter`.

```text
Paciente / Médico
        │
        ▼
React (PatientPage / MedicalPage)
        │
        ▼
frontend/src/api.js
        │
        ├── Modo mock: localStorage
        └── Modo real: fetch + VITE_API_URL
```

La capa `api.js` separa mock y API real mediante `VITE_USE_MOCK`.

Configuración prevista:

- `VITE_API_URL`: URL base de API Gateway.
- `VITE_USE_MOCK=true`: modo mock.
- `VITE_USE_MOCK=false`: modo API real.

El archivo actual usa `https://tu-api.example.com` como ejemplo en `.env.example`; no representa una URL real ni debe utilizarse en producción.

## 2. Estado de los endpoints

### GET `/salud`

**Estado del frontend:** preparado, pero no consumido por una pantalla.

- Método: `GET`.
- Ruta: `/salud`.
- Parámetros: ninguno.
- Request: sin cuerpo.
- Response mock: `{ "ok": true }`.
- Response real esperada por el frontend: cualquier cuerpo JSON válido; para éxito no requiere propiedades específicas.
- Errores: timeout, red o respuesta HTTP no exitosa.

**Riesgo:** bajo. No hay bloqueo funcional, pero no existe verificación visual de disponibilidad al iniciar.

### POST `/pacientes`

**Estado del frontend:** preparado en modo mock y real.

Consumidor:

- `registrarPaciente(datos)` desde `PatientPage.jsx`.

Request real enviado:

```json
{
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

Observaciones:

- `telefono` se incluye solo si tiene valor.
- `edad` es entero enviado como número.
- `idioma` utiliza `es` o `en`.

Response esperada:

```json
{
  "pacienteId": "P-12345678"
}
```

El frontend utiliza `pacienteId` para crear la solicitud.

Pendiente:

- Confirmar si `telefono` es obligatorio.
- Confirmar la respuesta exacta y campos adicionales.
- Confirmar HTTP `201` y errores `400 DATOS_INVALIDOS`.

### GET `/pacientes/{id}`

**Estado del frontend:** implementado en `api.js` y utilizado por el paso de consulta del asistente.

- Método: `GET`.
- Parámetro: `id` en ruta.
- Codificación: `encodeURIComponent(id)`.
- Validación frontend: campo vacío y formato `P-` más ocho caracteres.

Response esperada:

- `pacienteId`.
- `nombre`.
- `edad`.
- `idioma`.
- `telefono` opcional según contrato pendiente.

Pendiente:

- Confirmar si la respuesta incluye `creado` o síntomas.
- Confirmar el formato exacto del identificador.
- Confirmar si el backend genera IDs de exactamente ocho caracteres alfanuméricos.

### POST `/solicitudes`

**Estado del frontend:** preparado en mock y real.

Request real enviado:

```json
{
  "pacienteId": "P-12345678",
  "tipo": "cita",
  "motivo": "Consulta general ficticia",
  "sintomas": []
}
```

Campos utilizados:

- `pacienteId`.
- `tipo`: `cita` o `tramite`.
- `motivo`: máximo 300 caracteres.
- `sintomas`: lista de códigos.

El frontend no envía `pacienteNombre`, `prioridad`, `puntaje` o `estado` a la API real. Esos campos solo existen como presentación mock.

Response esperada:

```json
{
  "solicitudId": "S-12345678",
  "prioridad": "alta",
  "puntaje": 10,
  "mensaje": "Tu solicitud fue registrada."
}
```

El frontend:

- Muestra `solicitudId`.
- Muestra `prioridad` si existe.
- Muestra `puntaje` si existe.
- Muestra `mensaje` si existe.
- No calcula prioridad ni puntaje.

Pendiente:

- Confirmar si `motivo` y `sintomas` son obligatorios.
- Confirmar si `sintomas` puede ser una lista vacía.
- Confirmar si `puntaje` siempre existe.
- Confirmar nombres exactos de alertas.

### GET `/solicitudes?estado=pendiente`

**Estado del frontend:** preparado con tolerancia temporal de formatos.

El frontend acepta:

- Lista directa.
- Objeto con `solicitudes`.
- Objeto con `items`.

Esta tolerancia no debe permanecer indefinidamente como sustituto de un contrato confirmado.

El panel usa:

- `solicitudId`.
- `pacienteId`.
- `pacienteNombre`, `nombre` o `pacienteId` como nombre visible.
- `tipo`.
- `motivo`.
- `sintomas`.
- `prioridad`.
- `puntaje` opcional.
- `estado`.
- `creado`.

Pendiente:

- Confirmar si la respuesta es lista directa u objeto.
- Confirmar si incluye nombre del paciente o si frontend debe consultar por ID.
- Confirmar formato de `creado`.
- Confirmar si el listado incluye motivo y síntomas.

### PATCH `/solicitudes/{id}`

**Estado del frontend:** preparado para aceptar solicitudes.

Request real enviado:

```json
{
  "estado": "aceptada"
}
```

Pendiente:

- Confirmar respuesta exacta.
- Confirmar si `cerrada` también será soportada.
- Confirmar si el backend devuelve el objeto completo o solamente identificador y estado.

## 3. Manejo HTTP y errores

La capa real implementa:

- Timeout de 10 segundos.
- `AbortController`.
- `Content-Type: application/json`.
- Lectura de respuesta como texto.
- Parseo JSON controlado.
- `mensaje` preferido ante errores HTTP.
- Código `error` como respaldo.
- Mensaje de conexión en red fallida.
- Mensaje de timeout específico.

Formatos previstos:

```json
{
  "error": "CODIGO_DEL_ERROR",
  "mensaje": "Explicación sencilla del problema."
}
```

El frontend incluye códigos locales como:

- `ERROR_CONEXION`.
- `TIEMPO_AGOTADO`.
- `ERROR_SERVICIO`.
- `ERROR_ALMACENAMIENTO`.
- `PACIENTE_NO_ENCONTRADO`.
- `SOLICITUD_NO_ENCONTRADA`.

## 4. Separación mock / API real

El cambio entre modos es exclusivamente por `VITE_USE_MOCK`.

Correcto:

- Mock no llama endpoints reales.
- Pacientes se guardan en `mediconecta_mock_pacientes`.
- Solicitudes se guardan en `mediconecta_mock_solicitudes`.
- API real usa `VITE_API_URL`.

Riesgo:

- La prioridad mock es `media` fija.
- El mock incluye `pacienteNombre` y `mensaje`, campos no confirmados como persistidos.
- El modo mock no genera puntaje real.

Esto debe mantenerse explícitamente como demostración y no conectarse a reglas clínicas frontend.

## 5. Requisitos para AWS / API Gateway

David necesita proporcionar:

- URL base HTTPS.
- Confirmación de CORS para el dominio Amplify y el entorno local.
- Respuesta exacta de cada endpoint.
- Códigos HTTP definitivos.
- Formato exacto de errores.
- Confirmación de JSON recibido en cada POST.
- Confirmación de respuesta directa o envolvente en `/solicitudes`.
- Confirmación de `puntaje`, `mensaje`, `alertas` y `alertaRoja`.
- Confirmación de estado cerrado si se implementará.
- Confirmación de formato de fechas.

El frontend requiere:

- Configurar `VITE_API_URL` con la URL real sin barra final.
- Configurar `VITE_USE_MOCK=false`.
- Permitir CORS desde el origen de Amplify.
- Permitir encabezado `Content-Type: application/json`.
- Mantener el timeout de 10 segundos o ajustarlo coordinadamente.
- Verificar que las rutas coincidan exactamente con `/salud`, `/pacientes`, `/solicitudes` y `/solicitudes/{id}`.

No se requiere agregar credenciales al navegador si API Gateway permite acceso público para el MVP. Si se incorpora autenticación, no debe implementarse aquí sin acuerdo técnico.

## 6. Escenarios de integración

### 1. Usuario crea solicitud

Estado: preparado parcialmente.

Correcto:

- Valida datos.
- Registra paciente primero.
- Crea solicitud con campos acordados.
- Bloquea envíos duplicados.
- Maneja carga y errores.

Pendiente:

- Confirmar estructura real de respuestas.
- Confirmar obligatoriedad de síntomas y motivo.
- Confirmar prioridad, puntaje y alertas.

### 2. Médico consulta pendientes

Estado: preparado parcialmente.

Correcto:

- Consulta en carga inicial y cada 10 segundos.
- Conserva datos anteriores si falla.
- Evita consultas simultáneas.
- Protege respuestas antiguas y desmontaje.

Pendiente:

- Confirmar forma exacta de la respuesta.
- Confirmar nombre del paciente.
- Confirmar formato de fecha y prioridad.

### 3. Médico abre detalle

Estado: preparado.

Correcto:

- Usa datos del objeto recibido.
- Abre diálogo accesible.
- Muestra tipo, prioridad, estado, fecha, motivo y síntomas cuando existen.

Pendiente:

- Confirmar si el listado incluye motivo y síntomas completos.

### 4. Médico acepta solicitud

Estado: preparado en mock y real a nivel código.

Correcto:

- Envía PATCH al ID codificado.
- Reconsulta el listado.
- Conserva estado mock.

Pendiente:

- Confirmar respuesta exacta.
- Confirmar si el estado cerrado existe y cómo se mostraría.

### 5. Usuario actualiza o consulta datos

Estado: preparado parcialmente.

Correcto:

- Consulta por ID implementada.
- Datos rellenados en el formulario.
- Datos recuperados usados para solicitud.

Pendiente:

- Confirmar estructura y campos devueltos.
- Confirmar formato definitivo del identificador.

### 6. Backend devuelve error

Estado: preparado.

Correcto:

- `mensaje` se muestra al usuario.
- Se conserva el formato de error acordado.
- 404 de paciente y solicitud tienen manejo específico donde corresponde.

Pendiente:

- Confirmar códigos exactos y HTTP status.

### 7. Backend no disponible

Estado: preparado.

Correcto:

- Timeout de 10 segundos.
- Mensaje de conexión.
- Mensaje de timeout.
- Conservación de datos previos en el panel médico.

### 8. Respuesta con estructura diferente

Estado: riesgo medio.

La API real puede diferir si:

- La respuesta de solicitudes no es lista directa ni usa `solicitudes`/`items`.
- La respuesta usa otros nombres de prioridad o fecha.
- El paciente no devuelve los campos esperados.
- El PATCH devuelve otro formato.

El frontend no tiene validación de esquema completo. David debe entregar fixtures o ejemplos acordados antes de integrar.

## 7. Riesgos

### CRÍTICO

- URL real no disponible.
- CORS no confirmado.
- Backend no presente en el repositorio.
- Contratos exactos de respuesta no confirmados.

### ALTO

- Respuesta de `/solicitudes` con estructura distinta.
- Falta de nombre del paciente en el listado.
- Falta de confirmación de `puntaje`, `alertas` y fecha.
- Diferencia entre modo mock y API real en campos adicionales.

### MEDIO

- `motivo` y `sintomas` pueden tener obligatoriedad distinta.
- `telefono` no confirmado como obligatorio.
- Identificador podría diferir del formato asumido.
- `cerrada` no tiene UI final acordada.

### BAJO

- Dependencia temporal de tolerancia `solicitudes`/`items`.
- Falta interfaz para consultar salud periódicamente.
- Mensajes locales podrían requerir sincronización con backend.

## 8. Dependencias pendientes de David

- URL base real.
- CORS para Amplify y local.
- Confirmación de todos los códigos HTTP.
- Respuesta exacta de `/salud`.
- Respuesta exacta de registro de paciente.
- Respuesta exacta de consulta de paciente.
- Respuesta exacta de creación de solicitud.
- Respuesta exacta del listado.
- Respuesta exacta del PATCH.
- Confirmación de `pacienteNombre`, `puntaje`, `alertas`, `alertaRoja`, `creado` y mensajes.
- Ejemplos reales con datos ficticios.

## 9. Tareas responsables del frontend e integración

- Configurar VITE_API_URL real.
- Cambiar VITE_USE_MOCK a false para pruebas reales.
- Verificar CORS desde navegador.
- Ejecutar pruebas contra entorno real sin modificar contratos.
- Reducir tolerancias temporales de formas de respuesta una vez confirmado el contrato.
- Añadir pruebas de integración HTTP controladas.
- Añadir pruebas de errores HTTP reales.
- Mantener modo mock independiente.
- Verificar aceptación y refresco con API real.
- Documentar variables de entorno y despliegue Amplify.

## 10. Criterios de integración exitosa

La integración puede considerarse exitosa cuando:

- `/salud` responde y se demuestra disponible.
- POST pacientes registra y devuelve `pacienteId` acordado.
- GET paciente devuelve los campos confirmados.
- POST solicitudes crea una solicitud pendiente real.
- El panel muestra la nueva solicitud sin mezclar datos mock.
- El panel acepta la solicitud mediante PATCH.
- La solicitud deja de aparecer pendiente después de aceptar.
- Los errores muestran `mensaje` sencillo.
- El modo mock sigue funcionando separado del modo real.
- CORS permite navegador local y Amplify.
- Las pruebas existentes siguen pasando.

## Conclusión

El frontend está **parcialmente listo** para integración real.

Está preparado en estructura, rutas, timeout, errores, mocks, formularios y panel. Los bloqueos principales son externos: URL real, CORS, respuestas exactas y confirmación del contrato por David. La integración no debe marcarse como exitosa hasta probar al menos los seis endpoints y los errores principales contra API Gateway real.
