# Auditoría funcional del frontend — MediConecta

**Fecha:** 2026-12-13
**Rama auditada:** `feat/agustin-frontend`
**Modo principal probado:** mock (`VITE_USE_MOCK=true`)
**Alcance:** asistente del paciente, panel médico, integración mock, accesibilidad, responsive y hoja de ruta.

## Resumen ejecutivo

El frontend cuenta con una implementación funcional del asistente y del panel médico en modo demostración. La navegación principal, el flujo de seis pasos, las preferencias de accesibilidad, el listado mock y la aceptación de solicitudes fueron probados.

Los principales bloqueos son externos al frontend actual:

- No existe `data/sintomas.json` ni una copia servible, por lo que el paso de síntomas está preparado pero no operativo.
- No existe una URL real ni una integración backend disponible para comprobar la API real.
- La prioridad mock es fija en `media` y no representa una evaluación clínica.
- El panel mock solo consulta solicitudes pendientes, por lo que no puede mantener un resumen real de solicitudes aceptadas.
- No existe todavía una interfaz para consultar un paciente por ID, aunque la API mock la implementa.

## Evidencias de la auditoría

Se realizaron las siguientes comprobaciones:

- Compilación: `npm run build` completada correctamente.
- Lint: `npm run lint` completado correctamente.
- Navegación probada: `#/paciente` y `#/medico`.
- Flujo completo probado con datos ficticios en modo mock.
- Solicitud creada y visible en el panel médico.
- Solicitud aceptada y eliminada del listado de pendientes.
- Modal abierto, cerrado con Escape y foco restaurado al elemento que lo abrió.
- Vista móvil probada con ancho de 390 px sin desbordamiento.
- Simulación de movimiento reducido: `scroll-behavior: auto`.
- Idioma dinámico comprobado en `<html lang>`.
- Informe Lighthouse previo disponible en `frontend/.lighthouse-audit.json`: puntaje de accesibilidad 100/100 y cero auditorías fallidas en la ruta de paciente.

## 1. Asistente del paciente

### Paso 1 — Idioma y accesibilidad

**Estado:** COMPLETO

- Permite español e inglés.
- Permite aumentar y disminuir el tamaño de letra.
- Permite activar y desactivar alto contraste.
- Actualiza `lang` en el documento.
- Las preferencias permanecen en `localStorage` durante la navegación.

Archivos:

- `frontend/src/pages/PatientPage.jsx`
- `frontend/src/App.jsx`
- `frontend/src/i18n/es.json`
- `frontend/src/i18n/en.json`
- `frontend/src/styles/main.css`

### Paso 2 — Datos del paciente

**Estado:** COMPLETO

- Solicita nombre ficticio, edad e idioma seleccionado.
- Incluye teléfono ficticio opcional.
- Valida nombre vacío.
- Valida edad entre 0 y 120.
- Valida el formato ficticio `555-0100` cuando se ingresa teléfono.
- Asocia errores a los campos mediante `aria-invalid` y `aria-describedby`.

Evidencia probada:

- Nombre vacío mostró el mensaje de validación.
- Edad `121` mostró el mensaje de rango válido.

Archivos:

- `frontend/src/pages/PatientPage.jsx`
- `frontend/src/api.js`

### Paso 3 — Tipo de solicitud

**Estado:** COMPLETO

- Diferencia claramente cita y trámite mediante tarjetas grandes.
- Solicita una sola decisión principal.
- Solicita un motivo.
- El motivo es obligatorio en la validación actual.
- El límite máximo es 300 caracteres.
- Los valores enviados son `cita` y `tramite`.

Archivos:

- `frontend/src/pages/PatientPage.jsx`
- `docs/api.md`

### Paso 4 — Síntomas

**Estado:** PENDIENTE / BLOQUEADO

- La integración intenta cargar `data/sintomas.json` desde la base de Vite.
- Si no existe el archivo muestra una pantalla clara indicando que el catálogo está pendiente.
- No se muestran síntomas inventados.
- El componente acepta una lista o un objeto con `sintomas`.
- Las opciones usarían `codigo`, `nombre` y opcionalmente `nombre_en`.

Estado real: no existe `data/sintomas.json` ni `frontend/public/data/sintomas.json`.

Acción necesaria: obtener el catálogo oficial de Héctor y conservarlo sincronizado.

Archivos:

- `frontend/src/pages/PatientPage.jsx`
- `frontend/README.md`
- `docs/data-model.md`

### Paso 5 — Revisión

**Estado:** COMPLETO

- Resume nombre, edad, idioma, teléfono, tipo, motivo y síntomas.
- Permite volver atrás.
- Muestra el aviso de orientación general.
- Conserva los datos al retroceder.

Evidencia probada:

- Los datos de nombre, teléfono y motivo permanecieron presentes al navegar entre pasos.

Archivos:

- `frontend/src/pages/PatientPage.jsx`

### Paso 6 — Confirmación

**Estado:** COMPLETO EN MODO MOCK

- Muestra identificador de solicitud.
- Muestra prioridad simulada.
- Muestra mensaje simple.
- Permite volver a revisión.
- Permite reiniciar.
- Muestra el aviso responsable.

Evidencia probada:

- Se creó un identificador ficticio como `S-JBNKA4E7`.
- Se mostró prioridad `Media`.
- Se mostró `Tu solicitud fue registrada.`.
- Se indicó que las reglas clínicas reales no se aplican en modo demostración.

Archivos:

- `frontend/src/pages/PatientPage.jsx`
- `frontend/src/api.js`

### Puntaje

**Estado:** PARCIAL

- El asistente muestra puntaje únicamente si la respuesta lo contiene.
- El modo mock no genera puntaje.
- No se inventa ninguna regla ni valor clínico.

Pendiente: confirmar con David el formato y presencia real de `puntaje`.

### Alerta roja

**Estado:** PARCIAL

- El frontend contempla `alertaRoja` y muestra el mensaje de emergencias.
- También contempla `alertaRoja` en el detalle médico.
- No está confirmado en el contrato actual cuál propiedad de respuesta utiliza el backend.

Pendiente: confirmar con David el nombre exacto y estructura de la alerta.

## 2. Panel médico

### Carga de solicitudes

**Estado:** COMPLETO EN MOCK / BLOQUEADO EN REAL

- Consulta `consultarSolicitudesPendientes()` al cargar.
- Permite actualizar manualmente.
- Carga la lista mock desde `localStorage`.
- Respeta la estructura acordada de un listado directamente o adapta temporalmente `solicitudes` e `items`.

Pendiente real: URL de API y contrato exacto de la respuesta.

Archivos:

- `frontend/src/pages/MedicalPage.jsx`
- `frontend/src/api.js`

### Visualización de prioridad

**Estado:** COMPLETO EN PRESENTACIÓN / PARCIAL EN DATOS

- Prioridad visible en texto y también mediante color.
- Alto, medio y bajo están traducidos parcialmente.
- Ordena visualmente alta, media y baja.
- No calcula prioridad desde síntomas o edad.

Pendiente: resultado real devuelto por David/Héctor.

Archivo:

- `frontend/src/pages/MedicalPage.jsx`

### Información disponible

**Estado:** PARCIAL

La tarjeta muestra:

- Nombre del paciente si existe `pacienteNombre`, `nombre` o `pacienteId`.
- Tipo.
- Prioridad.
- Fecha si existe `creado`.
- Estado.

El detalle muestra:

- Tipo.
- Prioridad.
- Estado.
- Fecha.
- Motivo.
- Síntomas.
- Identificador.

Pendiente real:

- Confirmar si el listado incluye nombre del paciente.
- Confirmar si `creado` tiene formato compatible.
- Confirmar si el listado incluye motivo y síntomas.
- Confirmar si el objeto contiene `alertaRoja`.

### Detalle

**Estado:** COMPLETO

- Abre un diálogo modal.
- Tiene título accesible.
- Se puede cerrar con botón o Escape.
- Encierra el foco dentro del modal.
- Restaura el foco al cerrar.

Evidencia: el botón de cierre recibió el foco al abrir y Escape cerró el modal.

Archivo:

- `frontend/src/pages/MedicalPage.jsx`

### Acción aceptar

**Estado:** COMPLETO EN MOCK / PENDIENTE EN REAL

- Llama a `aceptarSolicitud(id)`.
- Envía `PATCH /solicitudes/{id}` con `{ "estado": "aceptada" }` en modo real.
- Actualiza `estado` a `aceptada` en modo mock.
- Recarga el listado después de aceptar.

Pendiente: confirmar el cuerpo y la respuesta exacta con David.

Archivo:

- `frontend/src/api.js`

### Listas vacías

**Estado:** COMPLETO

- Muestra `No hay solicitudes pendientes.`.
- Indica carga mediante `role="status"`.
- Actualiza los contadores después de cargar.

Evidencia probada: después de aceptar la solicitud, el panel mostró la lista vacía.

### Manejo de errores

**Estado:** PARCIAL

- Muestra errores con `role="alert"`.
- Implementa timeout de 10 segundos.
- Implementa errores de conexión.
- Interpreta mensajes acordados `mensaje`.
- En modo mock muestra errores si falta la solicitud.

Problemas detectados:

- Una respuesta real con JSON inválido puede terminar transformada en error de conexión, en vez de un mensaje específico de formato inválido.
- No existe una interfaz real probada para errores HTTP concretos.

Archivos:

- `frontend/src/api.js`
- `frontend/src/pages/MedicalPage.jsx`

### Resumen aceptadas y totales

**Estado:** PARCIAL

- Pendientes cuenta sobre la respuesta cargada.
- Aceptadas siempre será cero en el flujo real mientras solo se consulte `/solicitudes?estado=pendiente`.
- Total representa las solicitudes cargadas, no necesariamente todas las solicitudes persistidas.

Pendiente: confirmar si habrá un listado adicional para aceptadas o cerradas.

## 3. Accesibilidad

### Idiomas

**Estado:** COMPLETO

- Español e inglés implementados en los catálogos principales.
- `<html lang>` cambia con el idioma seleccionado.
- El encabezado y la navegación están traducidos.
- SpeechSynthesis utiliza `es-ES` o `en-US` según la preferencia.

Pendiente manual: voz y pronunciación reales dependen de las voces instaladas en el dispositivo.

### Navegación por teclado

**Estado:** COMPLETO EN FLUJOS PRINCIPALES

- Controles son nativos `button`, `input` y `textarea`.
- Las tarjetas usan radios o checkboxes reales.
- El modal usa navegación encerrada y Escape.
- Hay enlace “saltar al contenido”.
- El foco se dirige a títulos al cambiar de paso.

Pendiente manual: recorrido completo con un lector de pantalla real.

### Foco visible

**Estado:** COMPLETO

- Foco amarillo de 3 px definido globalmente.
- Foco reforzado en el interruptor de alto contraste.
- Foco restaurado al cerrar el modal.

### Etiquetas y formularios

**Estado:** COMPLETO

- Nombre, edad y teléfono tienen etiquetas visibles.
- Motivo tiene etiqueta visible.
- Los radios de idioma y solicitud están dentro de grupos con leyenda.
- Los errores están asociados con `aria-describedby` y `aria-invalid`.

### ARIA y estados

**Estado:** COMPLETO / PARCIAL

- Progreso anunciado mediante `aria-live`.
- Barra de progreso nombrada y con texto descriptivo.
- Confirmación anunciada como `status`.
- Errores anunciados como `alert`.
- Modal con `role="dialog"`, nombre y `aria-modal`.
- Carga anunciada como `status`.
- Botón de lectura tiene `aria-pressed`.

Pendiente manual: validar el idioma específico anunciado por lectores reales.

### Tamaño de letra

**Estado:** COMPLETO

- Controles A− y A+ ajustan escala entre 0.85 y 1.45.
- Preferencia persistida en `localStorage`.

### Alto contraste

**Estado:** COMPLETO EN IMPLEMENTACIÓN / REQUIERE VALIDACIÓN VISUAL

- Activa variables blanco/negro y bordes mayores.
- No depende únicamente de color para prioridad o estado.

Pendiente manual: comprobar colores reales con texto, botones y estados hover en diferentes pantallas.

### prefers-reduced-motion

**Estado:** COMPLETO

- Existe media query `@media (prefers-reduced-motion: reduce)`.
- En simulación, `scroll-behavior` quedó en `auto`.
- Las transiciones se reducen prácticamente a cero.

### Zoom al 200%

**Estado:** PARCIAL

- No se detectó desbordamiento horizontal en una vista móvil de 390 px.
- Una simulación CSS de zoom 200% mostró scroll horizontal en el documento completo.
- Esta comprobación no reemplaza una prueba manual con zoom real del navegador.

Pendiente manual:

- Zoom real a 200% en Chrome/Edge.
- Revisión de 400% si el objetivo QA lo requiere.
- Verificar que no haya controles fuera de pantalla ni solapamiento al zoom.

### SpeechSynthesis

**Estado:** COMPLETO EN IMPLEMENTACIÓN

- Lee el texto visible de `<main>`.
- Cancela una lectura anterior al iniciar una nueva.
- Cancela la lectura al cambiar idioma.
- Usa el idioma seleccionado.

Pendiente manual: disponibilidad y calidad de voces según sistema operativo/navegador.

## 4. Tabla de hoja de ruta

| Requisito | Estado | Archivo | Evidencia | Acción recomendada |
|---|---|---|---|---|
| Aplicación React/Vite funcional | COMPLETO | `frontend/package.json`, `vite.config.js` | Build ejecutado correctamente | Mantener versiones fijadas |
| HashRouter paciente y médico | COMPLETO | `frontend/src/main.jsx`, `App.jsx` | Ambas rutas probadas | Sin cambios inmediatos |
| Asistente de seis pasos | COMPLETO | `PatientPage.jsx` | Pasos 1–6 presentes | Validar catálogo y respuestas reales |
| Avanzar y retroceder | COMPLETO | `PatientPage.jsx` | Navegación probada en todos los pasos disponibles | Mantener disponibilidad de volver |
| Conservar datos al retroceder | COMPLETO | `PatientPage.jsx` | Nombre, edad, teléfono y motivo conservados | Agregar pruebas automáticas |
| Validación de campos | COMPLETO | `PatientPage.jsx` | Nombre, edad, tipo y motivo validados | Añadir pruebas negativas adicionales |
| Cancelar y reiniciar | COMPLETO | `PatientPage.jsx` | Reinicio disponible y cancelación limpia el estado | Confirmar UX esperada |
| Revisar antes de confirmar | COMPLETO | `PatientPage.jsx` | Paso 5 implementado | Sin cambios inmediatos |
| Cita y trámite diferenciados | COMPLETO | `PatientPage.jsx` | Radios distintos con `cita` y `tramite` | Coordinación futura con contratos |
| Identificador de solicitud | COMPLETO | `PatientPage.jsx`, `api.js` | Identificador mock mostrado | Confirmar formato real con David |
| Prioridad devuelta por backend | PARCIAL | `api.js`, `PatientPage.jsx` | Mock muestra `media` fijo; real depende de respuesta | David y Héctor deben validar |
| Puntaje opcional | PARCIAL | `PatientPage.jsx`, `api.js` | Se muestra si existe; mock no devuelve | Confirmar respuesta de David |
| Mensaje de confirmación | COMPLETO EN MOCK / PARCIAL REAL | `api.js`, `PatientPage.jsx` | Mock muestra mensaje | Confirmar formato de mensaje |
| Catálogo oficial de síntomas | PENDIENTE / BLOQUEADO | `data/sintomas.json`, `PatientPage.jsx` | Se muestra dependencia; no hay archivo | Héctor debe agregar el catálogo |
| Consulta paciente por ID | PARCIAL | `api.js` | Endpoint implementado, sin interfaz | Definir UI si corresponde al MVP |
| Panel médico | COMPLETO EN MOCK | `MedicalPage.jsx`, `api.js` | Listado y resumen probados | Integrar respuesta real |
| Solicitudes pendientes | COMPLETO EN MOCK | `MedicalPage.jsx` | Carga y lista vacía probadas | David debe confirmar respuesta |
| Orden por prioridad y fecha | COMPLETO EN PRESENTACIÓN | `MedicalPage.jsx` | Ordenador implementado | Confirmar campos `prioridad` y `creado` |
| Información con prioridad texto + color | COMPLETO | `MedicalPage.jsx`, `main.css` | Texto visible junto al marcador | Mantener texto visible |
| Detalle de solicitud | COMPLETO | `MedicalPage.jsx` | Modal probado | Agregar pruebas automáticas |
| Acción aceptar | COMPLETO EN MOCK / PENDIENTE REAL | `api.js`, `MedicalPage.jsx` | Mock probado | Confirmar contrato PATCH |
| Actualizar después de aceptar | COMPLETO EN MOCK | `MedicalPage.jsx`, `api.js` | Recarga el listado y muestra vacío | Confirmar contador aceptadas |
| Resumen aceptadas | PARCIAL | `MedicalPage.jsx` | Aceptadas no se conserva en el listado pendiente | Definir contrato o endpoint adicional |
| Manejo de listas vacías | COMPLETO | `MedicalPage.jsx` | Mensaje probado | Sin cambios inmediatos |
| Manejo de errores | PARCIAL | `api.js`, `MedicalPage.jsx` | Timeout y errores mock implementados | Mejorar respuesta JSON inválida |
| Español e inglés | COMPLETO | `i18n/*.json` | Catálogos principales completos | Validar cualquier nuevo texto |
| Tamaño de letra | COMPLETO | `PatientPage.jsx`, `App.jsx` | Controles probados | Sin cambios inmediatos |
| Alto contraste | COMPLETO EN IMPLEMENTACIÓN | `main.css`, `PatientPage.jsx` | Clase aplicada | Validación visual manual |
| Lectura en voz alta | COMPLETO EN IMPLEMENTACIÓN | `App.jsx`, `Header.jsx` | SpeechSynthesis implementado | Revisar voces de dispositivos |
| Navegación por teclado | COMPLETO EN FLUJOS PRINCIPALES | Componentes principales | Controles nativos y modal probados | Prueba manual con lector |
| Foco visible | COMPLETO | `main.css` | Estilos globales aplicados | Sin cambios inmediatos |
| ARIA | COMPLETO EN IMPLEMENTACIÓN | Páginas y componentes | Lighthouse previo cero fallos | Mantener al agregar UI |
| prefers-reduced-motion | COMPLETO | `main.css` | Media query probada | Sin cambios inmediatos |
| Diseño 200% zoom | PARCIAL | `main.css` | No desbordamiento móvil; CSS zoom simulado muestra scroll | Prueba manual real requerida |
| Diseño responsive móvil | COMPLETO | `main.css` | 390 px sin desbordamiento | Continuar pruebas en otros dispositivos |
| Aviso responsable | COMPLETO | `i18n/*.json`, `PatientPage.jsx` | Texto visible en español e inglés | Mantener visible |
| Alerta roja | PARCIAL | `PatientPage.jsx`, `MedicalPage.jsx` | UI preparada para `alertaRoja` | David debe confirmar campo real |
| Modo mock sin AWS | COMPLETO | `api.js` | Flujo completo probado | Sin cambios inmediatos |
| Integración API real | BLOQUEADO | `api.js`, `.env.example` | Falta URL real y backend disponible | David debe entregar entorno |
| Amplify | PENDIENTE | `vite.config.js`, estructura Vite | Build produce `dist/` | Leslie/David deben coordinar despliegue |

## 5. Problemas encontrados

### Prioridad alta

1. Falta el catálogo oficial de síntomas.
2. Falta la API real y la URL acordada.
3. El modo mock fija la prioridad en `media`.
4. El resumen aceptadas no puede actualizarse con el endpoint actual.
5. El listado real no confirma si incluye nombre, motivo, síntomas o fecha.

### Prioridad media

1. La respuesta JSON inválida se transforma en error de conexión.
2. No existe interfaz real para consultar pacientes por ID.
3. No hay prueba automatizada del flujo completo.
4. La UI acepta varias representaciones de respuesta del listado sin contrato confirmado.

### Prioridad baja o revisión manual

1. Verificar contraste real en alto contraste.
2. Verificar zoom real del navegador al 200%.
3. Verificar lectura con voces reales.
4. Verificar orden de lectura con un lector de pantalla real.

## 6. Resultados de comprobaciones

### Compilación y lint

- `npm run build`: correcto.
- `npm run lint`: correcto.
- No se encontraron errores del editor en los archivos principales revisados.

### Lighthouse

- Lighthouse 13.8.0 ejecutado previamente sobre `#/paciente`.
- Puntaje de accesibilidad: 100/100.
- Audits fallidos: cero.
- Reporte guardado en `frontend/.lighthouse-audit.json`.

El puntaje automatizado no reemplaza pruebas manuales con teclado y lector de pantalla.

### Flujo mock

Se comprobó:

- Avance a los seis pasos.
- Validación de nombre y edad.
- Conservación de datos al regresar.
- Creación de solicitud.
- Visualización de identificador y prioridad.
- Visualización en el panel médico.
- Apertura del detalle.
- Cierre con Escape.
- Acción aceptar.
- Actualización a lista vacía.

### Responsive y zoom

- 390 px: sin desbordamiento horizontal.
- 300 px: sin desbordamiento horizontal en prueba normal.
- `prefers-reduced-motion: reduce`: `scroll-behavior` pasó a `auto`.
- Simulación CSS de zoom 200%: presentó scroll horizontal; debe revisarse manualmente con zoom real.

## 7. Tareas que puedo resolver sin depender de terceros

Las siguientes tareas corresponden principalmente al frontend actual:

- Agregar pruebas automatizadas del asistente.
- Agregar pruebas automatizadas del panel mock.
- Mejorar el manejo de respuestas JSON inválidas.
- Crear una interfaz para consultar paciente por ID una vez definido si pertenece al MVP.
- Mejorar la separación visual y semántica de estados aceptada/cerrada.
- Mejorar textos y traducciones pendientes.
- Revisar navegación y foco en todos los estados.
- Agregar pruebas de responsive y alto contraste.
- Mantener documentación frontend actualizada.
- Preparar configuración de Amplify sin desplazar responsabilidades de Leslie/David.

## 8. Tareas que requieren coordinación

### David

- URL real de API.
- Respuesta exacta de `POST /pacientes`.
- Respuesta exacta de `GET /pacientes/{id}`.
- Respuesta exacta de `POST /solicitudes`.
- Respuesta exacta de `GET /solicitudes?estado=pendiente`.
- Cuerpo y respuesta exacta de `PATCH /solicitudes/{id}`.
- Confirmar `puntaje`, `mensaje`, `alertas` y `alertaRoja`.
- Confirmar si existe un listado de aceptadas o cerradas.
- Confirmar CORS y entorno de integración.

### Héctor

- Archivo oficial `data/sintomas.json`.
- Códigos y nombres oficiales.
- Traducciones oficiales de síntomas.
- Sincronización con backend.
- Reglas clínicas demostrativas que deban mostrar prioridad y puntaje.
- Mensajes oficiales asociados a prioridades y alertas.

### Leslie

- Criterios automatizados de QA.
- Navegadores y dispositivos objetivo.
- Pruebas manuales de lector de pantalla.
- Workflows para build, lint y Lighthouse.
- Revisión de despliegue AWS Amplify.
- Seguridad y variables de entorno.

## 9. Conclusión

El frontend tiene una base funcional y accesible para el MVP, especialmente en modo mock. Las rutas principales, el asistente, la navegación, las preferencias de accesibilidad, la revisión y el panel médico se encuentran implementados.

La integración real, la selección de síntomas y las prioridades reales continúan bloqueadas por datos y contratos que deben proporcionar David y Héctor. Ningún hallazgo de esta auditoría modificó código ni contrato.