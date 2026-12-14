# Pruebas automatizadas del frontend

**Fecha:** 2026-12-13
**Rama:** `feat/agustin-frontend`

## Dependencias agregadas

Dependencias de desarrollo:

- `vitest`: ejecutor de pruebas compatible con Vite.
- `jsdom`: entorno DOM para pruebas de componentes React.
- `@testing-library/react`: renderizado y consultas por comportamiento.
- `@testing-library/user-event`: interacción simulada por teclado y clic.
- `@testing-library/jest-dom`: comparadores accesibles como `toBeInTheDocument`.

No se agregaron frameworks de navegador, mocks visuales ni librerías clínicas.

## Archivos creados y modificados

### Creados

- `frontend/src/test/setup.js`
- `frontend/src/test/App.test.jsx`
- `docs/frontend-testing.md`

### Modificados

- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/vite.config.js`
- `frontend/src/pages/PatientPage.jsx`
- Archivos modificados previamente en el frontend que ya tenían correcciones locales.

La corrección de edad vacía en `PatientPage.jsx` fue necesaria porque la suite detectó que `Number('')` producía `0` y podía considerarse una edad válida.

## Configuración

Vitest utiliza:

- Entorno `jsdom`.
- Archivo setup `src/test/setup.js`.
- CSS habilitado.
- Comandos:
  - `npm test`
  - `npm run test:run`

## Pruebas implementadas

### Asistente del paciente

1. Renderizado del paso inicial.
2. Presencia y nombres accesibles de idioma, tamaño de letra y alto contraste.
3. Validación de nombre y edad obligatorios.
4. Navegación atrás y conservación de datos.
5. Revisión antes de enviar.
6. Envío mock de trámite y creación de solicitud.

### Panel médico

1. Renderizado de una solicitud pendiente.
2. Visualización textual de prioridad.
3. Estado vacío sin solicitudes.
4. Aceptación mock y eliminación del listado pendiente.
5. Apertura y cierre del detalle con Escape.
6. Refresco automático después de 10 segundos con temporizadores controlados.
7. Limpieza del intervalo al desmontar.

## Resultado real

- `npm run test:run`: **9 pruebas aprobadas**, 1 archivo aprobado.
- `npm run lint`: correcto.
- `npm run build`: correcto.
- Claves i18n verificadas previamente: 94 español y 94 inglés.

## Limitaciones pendientes

- No existe una prueba real contra AWS o API Gateway.
- No se prueba el catálogo oficial porque todavía no existe `data/sintomas.json`.
- No se prueban reglas clínicas reales porque no son responsabilidad del frontend ni se entregaron a la rama.
- No se prueban respuestas reales de David sin URL y contrato confirmado.
- No se incorporaron pruebas con navegador real ni lector de pantalla.
- Las pruebas mock cubren el comportamiento actual, no reemplazan pruebas de integración backend.

## Estado Git observado

```text
## feat/agustin-frontend...origin/feat/agustin-frontend
 M frontend/package-lock.json
 M frontend/package.json
 M frontend/src/App.jsx
 M frontend/src/api.js
 M frontend/src/i18n/en.json
 M frontend/src/i18n/es.json
 M frontend/src/pages/MedicalPage.jsx
 M frontend/src/pages/PatientPage.jsx
 M frontend/vite.config.js
?? docs/frontend-consistency-review.md
?? docs/hector-deliverables-review.md
?? docs/medical-panel-refresh.md
?? docs/use-cases-review.md
?? frontend/src/test/
```

No se realizaron commits ni pushes.