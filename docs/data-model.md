# Modelo de datos — MediConecta

La persistencia prevista utiliza dos tablas de DynamoDB con capacidad bajo demanda.

## Tabla `Pacientes`

- Clave primaria: `pacienteId` (texto, formato `P-` más 8 caracteres).
- Atributos:
  - `nombre`
  - `edad`
  - `idioma`
  - `telefono`
  - `creado`

## Tabla `Solicitudes`

- Clave primaria: `solicitudId` (texto, formato `S-` más 8 caracteres).
- Atributos:
  - `pacienteId`
  - `tipo`
  - `motivo`
  - `sintomas`
  - `prioridad`
  - `puntaje`
  - `estado`
  - `creado`

## Reglas de datos

- Utilizar exclusivamente datos ficticios.
- Para teléfonos de demostración, utilizar formatos ficticios como `555-0100` a `555-0199`.
- `tipo`: `cita` o `tramite`.
- `prioridad`: `alta`, `media` o `baja`.
- `estado`: `pendiente`, `aceptada` o `cerrada`.
- `idioma`: `es` o `en`.

## Fuente de síntomas

La fuente única de los síntomas será `data/sintomas.json`. Las copias que necesiten backend y frontend deberán sincronizarse antes de cada despliegue y el CI comprobará que coincidan.
