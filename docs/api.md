# Contrato de API — MediConecta

Este contrato es compartido por frontend y backend. No modificar rutas, nombres de campos ni formatos de respuesta sin avisar al equipo y acordar el cambio.

## Formato de errores

Todos los errores utilizan esta estructura:

```json
{
  "error": "CODIGO_EN_MAYUSCULAS",
  "mensaje": "Explicación breve en lenguaje simple."
}
```

## Endpoints

| Método | Ruta | Propósito | Respuesta exitosa | Errores previstos |
|---|---|---|---|---|
| GET | `/salud` | Comprobar que la API está disponible | `200` | — |
| POST | `/pacientes` | Registrar paciente ficticio | `201` con `pacienteId` | `400 DATOS_INVALIDOS` |
| GET | `/pacientes/{id}` | Obtener paciente por ID | `200` con nombre, edad, idioma y síntomas | `404 PACIENTE_NO_ENCONTRADO` |
| POST | `/solicitudes` | Crear cita o trámite | `201` con `solicitudId`, prioridad, puntaje y mensaje | `400 DATOS_INVALIDOS`, `404 PACIENTE_NO_ENCONTRADO` |
| GET | `/solicitudes?estado=pendiente` | Listar solicitudes para el médico, ordenadas por prioridad y fecha | `200` con lista | — |
| PATCH | `/solicitudes/{id}` | Cambiar estado a aceptada o cerrada | `200` | `400`, `404 SOLICITUD_NO_ENCONTRADA` |

## Valores y validaciones

- `tipo`: `cita` o `tramite`.
- `prioridad`: `alta`, `media` o `baja`.
- `estado`: `pendiente`, `aceptada` o `cerrada`.
- `idioma`: `es` o `en`.
- `edad`: entero entre 0 y 120.
- `motivo`: máximo 300 caracteres.
- `sintomas`: lista de códigos definidos en `data/sintomas.json`.

## Ejemplos de referencia

### GET `/salud`

```json
{
  "ok": true
}
```

### POST `/pacientes`

Entrada:

```json
{
  "nombre": "Paciente Demo",
  "edad": 35,
  "idioma": "es",
  "telefono": "555-0100"
}
```

Salida esperada: `201` con `pacienteId`.

### GET `/pacientes/{id}` — no encontrado

```json
{
  "error": "PACIENTE_NO_ENCONTRADO",
  "mensaje": "No encontramos a esa persona."
}
```

> Todos los ejemplos deben utilizar información ficticia. No introducir datos reales.
