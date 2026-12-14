# Auditoría de consistencia del frontend

**Fecha:** 2026-12-13
**Rama:** `feat/agustin-frontend`
**Alcance:** estructura, componentes, páginas, navegación, estado, API, traducciones y configuración.

## Clasificación

- **Correcto:** cumplimiento comprobado o sin problema evidente.
- **Mejora recomendada:** coherencia o mantenibilidad que puede mejorar sin riesgo inmediato.
- **Problema que requiere corrección:** inconsistencia funcional o técnica concreta.
- **Dependencia externa pendiente:** requiere a Héctor, David, Leslie u una decisión externa.

## Hallazgos

### Correcto — Estructura base

- Existe una estructura coherente con `src/components`, `src/pages`, `src/i18n`, `src/styles` y `src/api.js`.
- `main.jsx` configura React 19, `HashRouter` y la hoja de estilos principal.
- `App.jsx` concentra preferencias globales, traducciones, navegación y encabezado.
- Las responsabilidades están razonablemente separadas:
  - `Header.jsx`: navegación y lectura.
  - `PatientPage.jsx`: asistente.
  - `MedicalPage.jsx`: panel médico.
  - `api.js`: integración y modo mock.
  - `Icon.jsx`: iconografía local.

### Correcto — Navegación

- `HashRouter` está correctamente configurado.
- `/paciente` y `/medico` están registrados en `Routes`.
- La ruta raíz redirige a `/paciente`.
- Las rutas inválidas redirigen al asistente.
- Los enlaces usan `NavLink` y mantienen estado activo.
- Las rutas coinciden con `#/paciente` y `#/medico`.

### Correcto — Hooks y estado

- React utiliza `useState`, `useEffect`, `useMemo`, `useRef` y `useContext` con responsabilidades claras.
- El contexto global contiene idioma, tamaño de letra, alto contraste y lectura.
- `PatientPage` conserva su estado local al avanzar y retroceder.
- `MedicalPage` separa carga, errores, selección y acción de aceptación.
- Los efectos hacen limpieza o protección contra actualización de componentes desmontados donde corresponde.

### Correcto — API y separación UI/Datos

- Las páginas llaman funciones exportadas por `src/api.js`.
- Los componentes no implementan fetch directamente, excepto la carga del catálogo de síntomas en `PatientPage`.
- El modo real y mock están separados dentro del adaptador API.
- Las rutas reales coinciden con las rutas acordadas.
- La capa mock usa `localStorage` y no mezcla silenciosamente datos reales y simulados.

### Correcto — Variables de entorno

- `VITE_API_URL` se lee en `api.js`.
- `VITE_USE_MOCK` controla explícitamente el modo mock.
- Existe `.env.example`.
- No se detectaron secretos ni archivos `.env` dentro del working tree revisado.

### Correcto — Traducciones

- Existe un catálogo completo en español y otro en inglés.
- Ambos catálogos tienen exactamente 93 claves.
- No faltan claves en ninguno de los dos idiomas.
- El idioma seleccionado actualiza `document.documentElement.lang`.
- Los nombres `Español` y `English` permanecen como nombres de idioma y no requieren traducción.

### Correcto — Dependencias

- Las dependencias instaladas se corresponden con el proyecto:
  - React.
  - React DOM.
  - React Router DOM.
  - Vite.
  - Plugin React.
  - ESLint.
- No se encontraron dependencias innecesarias claramente identificables.
- Las versiones están fijadas en `package.json` y acompañadas por `package-lock.json`.

### Correcto — Build y lint

- `npm run build`: correcto.
- `npm run lint`: correcto.
- No se encontraron errores del editor en los archivos fuente revisados.

### Mejora recomendada — Traducciones parcialmente accesibles

- `frontend/src/pages/MedicalPage.jsx` contiene `aria-label="Resumen"` fijo en español.
- Algunas traducciones nuevas de navegación están correctas, pero aún existe texto semántico fijo en el panel médico.
- Riesgo: si el usuario cambia a inglés, esta etiqueta ARIA puede anunciarse en español.

Corrección pequeña recomendada: agregar una clave `summary` a ambos catálogos y utilizarla en el `aria-label`.

### Mejora recomendada — Validación del estado almacenado

- `language`, `fontScale` y `highContrast` se leen directamente de `localStorage`.
- Los controles del frontend controlan esos valores, pero una modificación manual o datos antiguos podrían guardar valores inválidos.

Ejemplos:

- `fontScale` podría resultar `NaN`.
- `language` podría ser un valor distinto de `es` o `en`.
- `highContrast` requiere coincidencia exacta con `"true"`.

Corrección pequeña recomendada:

- Validar que `fontScale` esté dentro de los límites.
- Validar que `language` sea `es` o `en`.

### Mejora recomendada — Effects con dependencias semánticas

- `loadRequests` se define dentro de `MedicalPage` y se ejecuta desde `useEffect` sin una dependencia completa.
- La versión actual no usa React Hooks ESLint, por lo que el lint no detecta la omisión.
- El efecto puede conservar una referencia de `t` anterior si cambian las traducciones mientras el componente está montado.

Corrección recomendada:

- Encerrar la carga en `useCallback` o aceptar una función estable dentro del componente.
- Mantener las dependencias declaradas y probar el cambio de idioma durante carga.

### Mejora recomendada — Componentes extensos

- `PatientPage.jsx` concentra seis pasos, validaciones, carga del catálogo, envío y confirmación.
- `MedicalPage.jsx` concentra carga, resumen, listado, ordenamiento, detalle y gestión de foco.

Esto no es duplicación ni un problema funcional, pero reduce la mantenibilidad.

Corrección futura recomendada:

- Extraer componentes pequeños de revisión, confirmación y modal si el proyecto continúa creciendo.
- No realizar esta separación todavía si fuera a sustituir componentes probados sin necesidad.

### Problema que requiere corrección — Respuesta JSON inválida

- En `frontend/src/api.js`, una respuesta con texto que no puede interpretarse como JSON crea un `Error` normal.
- Ese error cae por el camino general y se transforma en `ERROR_CONEXION`.
- Esto confunde respuestas de servicio válidas con problemas de conectividad.

Corrección pequeña incluida en esta auditoría: convertir ese caso a `ApiError` con `ERROR_SERVICIO` y un mensaje sencillo específico.

### Problema que requiere corrección — Respuesta mock de prioridad

- `api.js` asigna `prioridad: "media"` en el modo mock.
- Es una presentación simulada fija y no proviene de reglas clínicas reales.

Este comportamiento ya está identificado como demostrativo, pero puede confundirse con una prioridad real si no se conserva el aviso mock.

Acción: mantener visible el modo de demostración y la nota de que no se aplican reglas reales. No calcular prioridad desde síntomas o edad en el frontend.

Estado: requiere coordinación con Héctor y David, no es una corrección local autónoma.

### Dependencia externa pendiente — Catálogo de síntomas

- `PatientPage` admite listas directas o objetos con `sintomas`.
- Espera `codigo`, `nombre` y opcionalmente `nombre_en`.
- No existe `data/sintomas.json` ni una copia servible en `frontend/public/data/`.
- El frontend muestra correctamente el estado pendiente sin inventar síntomas.

Dependencias:

- Héctor debe entregar y confirmar el catálogo.
- David debe confirmar que backend usa los mismos códigos.

### Dependencia externa pendiente — Contratos reales

- `api.js` incluye adaptaciones temporales para varias formas de respuesta de solicitudes.
- El contrato exacto de listado, alertas y respuestas de PATCH todavía contiene puntos pendientes.
- Estas adaptaciones ayudan a tolerar integración, pero no deben quedarse indefinidamente como comportamiento ambiguo.

Dependencia: David debe confirmar las respuestas reales sin alterar el contrato acordado.

### Dependencia externa pendiente — Resumen de aceptadas

- `MedicalPage` calcula aceptadas solo a partir de las solicitudes recibidas.
- `GET /solicitudes?estado=pendiente` no devuelve solicitudes aceptadas.
- El conteo puede ser incorrecto o siempre cero en modo real.

Dependencia: David debe confirmar si existe un listado adicional o un conteo acordado.

## Problemas de duplicación

No se detectaron componentes duplicados ni llamadas a API duplicadas dentro de un mismo componente.

Sí existe un posible crecimiento innecesario si se agregan más pantallas antes de extraer:

- Modal de detalle.
- Estado de carga.
- Tarjetas de resumen.
- Presentación de prioridad.

Estas extractaciones son futuras y no son necesarias ahora.

## Compatibilidad de carpetas

La estructura coincide con el diseño previsto:

- `src/components/`: componentes compartidos.
- `src/pages/`: vistas principales.
- `src/i18n/`: traducciones.
- `src/styles/`: CSS.
- `src/api.js`: integración.
- `src/App.jsx`: composición global.
- `src/main.jsx`: arranque.

No existe una carpeta `data/` dentro de `frontend/src/`, aunque el usuario pidió auditar una posible estructura prevista. El catálogo oficial aún pertenece a `data/` en la raíz y no fue incorporado a `frontend/public/`.

## Variables de entorno

Configuración actual:

- `VITE_API_URL=https://tu-api.example.com`
- `VITE_USE_MOCK=true`

Observaciones:

- La URL es claramente una muestra y no debe usarse como producción.
- El modo mock está habilitado por defecto, lo que es apropiado para el repositorio actual sin backend real.
- El frontend no mezcla silenciosamente mock y API real.

## Correcciones pequeñas aplicadas

Se corrigieron únicamente problemas locales evidentes:

- Las respuestas con JSON inválido ahora usan `ApiError` y se muestran como error de servicio, no como error de conexión.
- La etiqueta ARIA del resumen médico usa la traducción `t.summary` en español e inglés.
- El idioma persistido se valida antes de usarlo.
- El tamaño de letra persistido se valida dentro del rango admitido por la interfaz.

No se modificaron rutas, contratos, backend, catálogo clínico ni reglas de prioridad.

## Validación final

- Claves i18n: 94 en español y 94 en inglés, sin diferencias.
- `npm run lint`: correcto.
- `npm run build`: correcto.
- Rutas HashRouter probadas en paciente y médico.
- No se encontraron errores nuevos en los archivos corregidos.

## Conclusión

El frontend está organizado de forma coherente y compila correctamente. Los principales problemas no son estructurales sino dependencias externas y detalles de robustez:

- Catálogo oficial pendiente.
- Contratos reales pendientes.
- Respuestas mock demarcadas.
- Traducción semántica accesible parcialmente fija.
- Manejo mejorable de estado persistido.
- JSON inválido convertido incorrectamente en error de conexión.

Se realizaron correcciones pequeñas únicamente sobre consistencia local y no se modificaron contratos ni lógica clínica.