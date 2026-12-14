# Auditoría de entregables de Héctor

**Fecha:** 2026-12-13
**Rama:** `feat/agustin-frontend`
**Estado inicial:** working tree limpio, sin cambios locales pendientes.
**Alcance:** casos de uso, catálogo de síntomas, preguntas del asistente, reglas de prioridad y datos de prueba.

## Resumen ejecutivo

De los entregables solicitados, solo se incorporó una versión ampliada de `docs/casos-de-uso.md`. Los archivos de datos, preguntas, reglas, pruebas, pacientes ficticios, casos de prueba y guion de video no existen en la rama actual.

Esto deja bloqueada la integración completa del paso 4 de síntomas y el modo real de priorización. La aplicación frontend conserva una integración preparada pero no puede operar con síntomas reales todavía.

## Archivos encontrados

| Archivo | Estado | Resultado |
|---|---|---|
| `docs/casos-de-uso.md` | ENCONTRADO | Actualizado y ampliado con siete casos de uso y criterios de aceptación. |
| `data/sintomas.json` | AUSENTE | No existe en `data/` ni en el frontend. |
| `data/preguntas_asistente.json` | AUSENTE | No existe. |
| `backend/triage/triage.py` | AUSENTE | No existe; solo existe el README del módulo. |
| Tests de reglas de prioridad | AUSENTES | No hay archivos `.py`, carpetas de tests ni pruebas relacionadas. |
| `data/pacientes_ficticios.json` | AUSENTE | No existe. |
| `data/casos_prueba.csv` | AUSENTE | No existe. |
| `scripts/evaluar_reglas.py` | AUSENTE | No existe. |
| `docs/guion-video.md` | AUSENTE | No existe. |

## Detalle de archivos encontrados

### docs/casos-de-uso.md

Estado: encontrado y útil para frontend.

Contiene:

- Actor paciente.
- Actor personal médico.
- Actor sistema de priorización.
- Siete casos de uso numerados CU-01 a CU-07.
- Alcance común del MVP.
- Errores y alternativas.
- Criterios de aceptación.
- Exclusiones del MVP.

Correspondencia principal con el frontend:

- CU-01: coincide con el asistente de seis pasos.
- CU-02: coincide con el registro ficticio.
- CU-03: coincide parcialmente con la función prevista de consulta por ID, que aún no tiene interfaz propia.
- CU-04: coincide con revisión y envío.
- CU-05: coincide con la devolución backend de prioridad, puntaje, alertas y mensaje.
- CU-06: coincide con el listado médico.
- CU-07: coincide parcialmente con aceptar solicitudes y contiene el estado `cerrada`, que el frontend aún no ofrece como acción completa.

Problemas detectados:

- El documento es amplio y útil, pero no reemplaza la estructura JSON de las preguntas.
- El documento menciona reglas y puntajes sin incluir una definición técnica de los resultados.
- CU-07 amplía el comportamiento a `cerrada`, mientras el panel actual solo permite aceptar.

## Catálogo de síntomas

### Existencia y estructura

- `data/sintomas.json`: no existe.
- No existe copia en `frontend/public/data/sintomas.json`.
- No existe otro archivo JSON de síntomas.

Resultado:

- JSON válido: no evaluable porque no existe archivo.
- Cantidad de síntomas: 0 entregados actualmente.
- Duplicados: no evaluables.
- Códigos: no disponibles.
- Nombres en español: no disponibles.
- Nombres en inglés: no disponibles.
- Pesos: no disponibles.
- Indicadores de alerta: no disponibles.

### Integración preparada en el frontend

`frontend/src/pages/PatientPage.jsx` intenta cargar:

- `/data/sintomas.json`.
- Una lista directa.
- O un objeto con propiedad `sintomas`.

También espera:

- `codigo` para identificar cada opción.
- `nombre` para español.
- `nombre_en` opcional para inglés.

Estas propiedades ya están preparadas por el frontend, pero no pueden considerarse confirmadas hasta recibir el catálogo oficial.

No se deben asumir otros campos como `peso` o `alerta` dentro de la interfaz actual. El frontend no debe leer ni calcular esos valores sin confirmar su estructura.

## Preguntas del asistente

### Existencia

- `data/preguntas_asistente.json`: no existe.

No se pudieron comprobar:

- Los seis pasos en JSON.
- Textos oficiales en español e inglés.
- Longitud de preguntas.
- Claridad según lenguaje simple.
- Correspondencia exacta con etiquetas del frontend.

### Correspondencia con el asistente actual

El frontend sí implementa seis pasos:

1. Idioma y accesibilidad.
2. Datos del paciente.
3. Tipo de solicitud.
4. Síntomas.
5. Revisión.
6. Confirmación.

Correspondencia actual:

- El paso 1 coincide parcialmente con idioma, tamaño de letra y alto contraste.
- El paso 2 coincide con nombre, edad y teléfono ficticio; el documento de casos no exige explícitamente teléfono por cada paso.
- El paso 3 coincide con cita y trámite.
- El paso 4 está preparado pero bloqueado por el catálogo ausente.
- El paso 5 coincide con revisión.
- El paso 6 coincide con confirmación.

Falta incorporar preguntas oficiales para cada paso o confirmar que los textos actuales son los definitivos.

## Reglas de prioridad

### Entregable

- `backend/triage/triage.py`: ausente.
- Tests: ausentes.
- `scripts/evaluar_reglas.py`: ausente.
- `data/casos_prueba.csv`: ausente.

### Contrato de implementación previsto

El README de `backend/triage/` indica que `evaluar(sintomas, edad)` debería devolver:

- `prioridad`
- `puntaje`
- `alertas`
- `mensaje`

Este contrato coincide con CU-05 y con la posibilidad que el frontend tiene de mostrar prioridad, puntaje, alertas y mensaje.

### Estado de las reglas

No fue posible revisar reglas o pruebas porque no existen archivos para auditar.

No se detectó ninguna lógica clínica implementada en el frontend. Esto es correcto: el frontend conserva prioridad y puntaje recibidos sin calcularlos.

### Regla mock actual

El modo mock asigna actualmente:

- Prioridad `media`.
- Sin puntaje.
- Mensaje `Tu solicitud fue registrada.`.

Esta prioridad es demostrativa y no representa el resultado que debe aportar el módulo de Héctor.

## Datos ficticios

- `data/pacientes_ficticios.json`: ausente.
- `data/casos_prueba.csv`: ausente.

No hay datos ficticios compartidos para probar el flujo, además de los ejemplos que el frontend usa internamente.

## Guion de video

- `docs/guion-video.md`: ausente.

No afecta directamente al frontend ni a la integración técnica, pero sí limita la preparación del video y de la demostración.

## Diferencias con el frontend

### Diferencias ya identificadas

1. El frontend tiene los seis pasos, pero las preguntas no provienen de un catálogo JSON.
2. El frontend no usa todavía el catálogo oficial porque no existe.
3. El frontend espera `codigo`, `nombre` y `nombre_en`; estos campos requieren confirmación con Héctor.
4. El frontend envía `sintomas` como una lista de códigos.
5. El frontend no calcula ni duplica las reglas de prioridad.
6. El frontend puede mostrar `puntaje` si lo devuelve el backend, pero el modo mock no lo genera.
7. El frontend puede mostrar una alerta roja mediante `alertaRoja`, pero el contrato exacto no está confirmado por Héctor ni David.
8. El panel médico muestra el estado `aceptada`, pero el caso CU-07 incluye `cerrada` sin una interfaz actual para esa acción.
9. El frontend solo consulta solicitudes pendientes, mientras el caso de uso describe aceptar o cerrar solicitudes.
10. El documento de casos exige que las preguntas de los errores no borren la información ya ingresada. El frontend conserva el estado al retroceder y muestra errores sin borrar respuestas.

### Información que el frontend todavía no utiliza

- Peso de cada síntoma.
- Indicador de alerta de cada síntoma.
- Catálogo completo de códigos oficiales.
- Traducciones oficiales de síntomas.
- Preguntas oficiales de los seis pasos.
- Datos ficticios compartidos.
- Puntaje real.
- Lista oficial de alertas.
- Mensaje oficial asociado a cada prioridad.

## Comparación de datos esperados por componentes

### PatientPage

Estado local actual:

- `nombre`: texto.
- `edad`: entero entre 0 y 120.
- `telefono`: texto ficticio opcional.
- `tipo`: `cita` o `tramite`.
- `motivo`: texto, máximo 300 caracteres.
- `sintomas`: lista de códigos.

El componente espera además recibir resultados:

- `solicitudId`.
- `prioridad`.
- `puntaje` opcional.
- `mensaje` opcional.
- `alertaRoja` opcional.

### MedicalPage

El componente espera:

- `pacienteNombre` o `nombre` o `pacienteId`.
- `tipo`.
- `prioridad`.
- `creado`.
- `estado`.
- `motivo` opcional.
- `sintomas` opcional.
- `alertaRoja` opcional.

Estas estructuras no están respaldadas por entregables reales de datos o reglas todavía disponibles.

## Problemas detectados

1. El entregable principal de datos no existe.
2. El módulo de prioridad no existe.
3. No existen pruebas unitarias ni casos de prueba ejecutables.
4. No existe script de evaluación.
5. No existe catálogo de pacientes ficticios.
6. El frontend muestra el paso de síntomas como pendiente.
7. El modo mock utiliza una prioridad fija que puede confundirse con el resultado real.
8. No existe confirmación formal de los campos `peso`, `alerta`, `alertas` o `alertaRoja`.
9. La estructura exacta de `preguntas_asistente.json` no está definida para integración.
10. El guion de video no está disponible.

## Tareas que corresponden a frontend

- Integrar `data/sintomas.json` cuando exista.
- Colocar una copia servible en `frontend/public/data/` solo si se confirma como parte del proceso de distribución.
- Adaptar el renderizado de síntomas sin calcular pesos ni reglas.
- Mostrar nombres oficiales en español o inglés.
- Incorporar las preguntas oficiales si el formato acordado lo permite.
- Mantener el comportamiento de volver atrás y conservar datos.
- Mostrar prioridad, puntaje, alertas y mensaje tal como los devuelva el backend.
- Mantener el mock claramente separado de la integración real.
- Mostrar texto no solo color para prioridades y alertas.
- Preparar el cierre de solicitudes si David confirma el contrato.

## Tareas que deben coordinarse con Héctor

- Entregar `data/sintomas.json` con estructura confirmada.
- Confirmar campos: código, nombre ES, nombre EN, peso y alerta.
- Confirmar si el catálogo es una lista directa o contiene una propiedad principal.
- Entregar `preguntas_asistente.json` con seis pasos y textos oficiales.
- Confirmar el formato exacto de las preguntas y opciones.
- Entregar `backend/triage/triage.py`.
- Confirmar el formato completo de `evaluar(sintomas, edad)`.
- Definir cómo se representan las alertas.
- Confirmar si existe una propiedad `alertaRoja` o una lista `alertas`.
- Entregar datos ficticios y casos de prueba compatibles.
- Entregar el script de evaluación.
- Coordinar mensajes simples de prioridad y emergencias.

## Coordinación adicional

Además de Héctor, se requiere coordinación con David para confirmar que el backend recibe los códigos oficiales del catálogo y devuelve exactamente los mismos nombres de campos documentados.

## Conclusión

La única entrega funcional identificada de Héctor en la rama actual es la ampliación de `docs/casos-de-uso.md`. Los datos, preguntas, catálogo, módulo de prioridad, pruebas y script de evaluación todavía no existen.

La auditoría no modificó archivos ni lógica. No se realizaron commits, merges ni pushes.