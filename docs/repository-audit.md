# Auditoría integral del repositorio — MediConecta

**Fecha:** 2026-12-13
**Rama local:** `feat/agustin-frontend`
**Rama remota:** `origin/feat/agustin-frontend`
**Estado:** auditoría de solo lectura y validaciones locales

## 1. Resumen ejecutivo

MediConecta cuenta con un frontend React + Vite funcional en modo mock, documentación amplia y una suite de pruebas automatizadas. El repositorio no está preparado todavía para integración real completa con AWS: faltan el backend, el catálogo de síntomas, los datos ficticios compartidos, la infraestructura local y los workflows activos.

Estado general:

- Frontend: avanzado y demostrable sin backend real.
- Pruebas: 23 aprobadas en 3 archivos.
- Build y lint: correctos.
- Documentación: abundante, pero hay documentos que contienen resultados desactualizados.
- Contrato API: documentado parcialmente, con puntos pendientes de David.
- Backend: ausente.
- Datos de Héctor: ausentes.
- Infraestructura y DevOps: pendientes.
- Seguridad: no se encontraron secretos o archivos sensibles versionados; la revisión manual de GitHub/AWS sigue pendiente.

## 2. Estructura actual

```text
mediconecta/
├── .github/
│   └── workflows/
├── backend/
│   └── triage/
├── data/
├── docs/
├── frontend/
│   └── src/
├── infra/
├── scripts/
├── README.md
└── .gitignore
```

### Archivos principales presentes

- `.gitignore`.
- `README.md`.
- `frontend/package.json`.
- `frontend/package-lock.json`.
- `frontend/vite.config.js`.
- `frontend/index.html`.
- `frontend/src/`.
- `frontend/src/test/`.
- Documentación API, modelo, casos de uso y auditorías.
- README reservados para backend, datos, infraestructura, scripts y workflows.

## 3. Comparación con la estructura objetivo

| Área | Estado | Evidencia |
|---|---|---|
| `frontend/` | COMPLETO | React/Vite, páginas, API, estilos, i18n y pruebas. |
| `backend/triage/` | PARCIAL | Solo README y `.gitkeep`; falta `triage.py` y código backend. |
| `data/` | PENDIENTE | Solo README; faltan JSON y CSV acordados. |
| `infra/` | PENDIENTE | Solo README y `.gitkeep`; no hay Docker. |
| `scripts/` | PENDIENTE | Solo README y `.gitkeep`; faltan scripts. |
| `docs/` | COMPLETO/PARCIAL | Muchos documentos útiles, pero algunos están desactualizados. |
| `.github/workflows/` | PENDIENTE | Solo README y `.gitkeep`; no hay workflows activos. |
| `README.md` | COMPLETO como base | Describe visión y estado, pero el desarrollo local aún no está cerrado. |

No se detectaron entregables ubicados fuera de su responsabilidad evidente, excepto los reportes Lighthouse dentro de `frontend/`, que son artefactos locales y podrían no necesitar versionarse.

## 4. Estado de Git

### Rama y remoto

- Rama local activa: `feat/agustin-frontend`.
- Rama principal local: `main`.
- Remoto: `origin` apunta a `https://github.com/Agustinn19/mediconecta.git`.
- Local y remoto de `feat/agustin-frontend` están alineados en `9e03c28`.
- Main remoto local apunta a `6accfc6`.

### Commits visibles

- `6accfc6` — estructura inicial.
- `abd5e65` — casos de uso de Héctor.
- `0a6cff3` — avances frontend y documentación de Agustín.
- `9e03c28` — merge de casos de uso en la rama frontend.

### Contribuciones visibles por autor

- Agustín: estructura inicial y avances frontend/documentación.
- Héctor: commit visible de casos de uso.
- David: sin commits o entregables visibles locales.
- Leslie: sin commits o entregables visibles locales.

Las contribuciones históricas quedan limitadas a la evidencia local disponible. Los permisos, revisiones y configuración de GitHub no pueden verificarse completamente desde el entorno local.

### Cambios pendientes

La rama tiene cambios locales no staged y archivos nuevos, principalmente frontend, documentación y reportes Lighthouse.

No existen cambios staged ni eliminaciones evidentes.

## 5. Seguridad y `.gitignore`

`.gitignore` cubre:

- `node_modules/`.
- `dist/`.
- `.vite/`.
- `__pycache__/` y `*.pyc`.
- `.venv/` y `venv/`.
- `.env`, `.env.*`, excepto `.env.example`.
- `.aws/`.
- Claves `.pem` y `.key`.
- Archivos ZIP y `function.zip`.

### Recomendaciones de seguridad

Agregar explícitamente si se desea versionar menos artefactos locales:

- `coverage/`.
- `htmlcov/`.
- `*.log`.
- Reportes Lighthouse locales si no se consideran documentación oficial.
- Archivos temporales de pruebas.

### Exposición detectada

- Solo existe `frontend/.env.example` con una URL de ejemplo.
- No se encontraron claves AWS, tokens, credenciales, archivos PEM o `.env` reales.
- No se encontraron datos personales reales en los archivos inspeccionados.

La revisión de secretos de GitHub, AWS, historial completo y permisos requiere acceso a GitHub/AWS y no puede verificarse desde el entorno local.

## 6. Auditoría de documentación

| Documento | Existe | Estado | Observaciones |
|---|---|---|---|
| `README.md` | Sí | PARCIAL | Describe el proyecto correctamente, pero el desarrollo local sigue incompleto. |
| `docs/api.md` | Sí | PARCIAL | Contrato base útil, muchos detalles pendientes de David. |
| `docs/data-model.md` | Sí | PARCIAL | Modelo representativo; contiene dependencias pendientes. |
| `docs/casos-de-uso.md` | Sí | ACTUALIZADO | Ampliado por Héctor; tiene siete casos y criterios. |
| `docs/frontend-testing.md` | Sí | DESACTUALIZADO | Conserva resultados anteriores de 9 pruebas; la suite actual tiene 23. |
| `docs/mock-e2e-review.md` | Sí | ACTUALIZADO | Documenta flujo mock y limitaciones. |
| `docs/hector-deliverables-review.md` | Sí | ACTUALIZADO | Deja claros los entregables inexistentes de Héctor. |
| `docs/use-cases-review.md` | Sí | ACTUALIZADO | Identifica solapamientos y pendientes. |
| `docs/medical-panel-refresh.md` | Sí | PARCIAL/DESACTUALIZADO | Menciona ausencia de Vitest aunque Vitest ya existe. |
| `docs/frontend-consistency-review.md` | Sí | PARCIAL/DESACTUALIZADO | Contiene 93 claves i18n; actualmente existen más claves. |

### Contradicciones detectadas

- El panel solo implementa aceptar, mientras CU-07 menciona aceptar y cerrar.
- El mock fija prioridad `media`, pero no representa reglas reales.
- Los documentos mezclan campos confirmados y pendientes sin separar cada sección de forma uniforme.
- `docs/frontend-testing.md` y `docs/medical-panel-refresh.md` conservan información anterior.
- `frontend-consistency-review` conserva conteos de traducciones anteriores.

## 7. Entregables por integrante

### Agustín

| Entregable | Estado | Evidencia |
|---|---|---|
| Repositorio público | COMPLETO | Rama remota y remoto configurado. |
| README | COMPLETO COMO BASE | Existe y describe visión/MVP. |
| Contratos API/modelo | PARCIAL | Documentados, con preguntas pendientes. |
| Casos de uso con Héctor | COMPLETO/PARCIAL | Casos actualizados presentes; revisión pendiente de equipo. |
| Frontend React/Vite | COMPLETO | Implementado y compilable. |
| Integración frontend | PARCIAL | Mock completo; API real pendiente. |
| Amplify/publicación | PENDIENTE | No hay evidencia de despliegue ni configuración. |
| Entrega final | PENDIENTE | Requiere integración completa. |

### David

| Entregable | Estado | Evidencia |
|---|---|---|
| Backend Python | PENDIENTE | No existen archivos Python. |
| Lambda | PENDIENTE | No hay código ni configuración local. |
| API Gateway | PENDIENTE | No hay despliegue ni definición local. |
| DynamoDB | PENDIENTE | No hay implementación. |
| CORS | PENDIENTE | No confirmado. |
| Presupuesto AWS | NO VERIFICABLE | Requiere acceso a AWS. |
| URL pública API | PENDIENTE | No existe URL real confirmada. |
| Script carga datos | PENDIENTE | No existe. |

### Héctor

| Entregable | Estado | Evidencia |
|---|---|---|
| `data/sintomas.json` | PENDIENTE | No existe. |
| `data/preguntas_asistente.json` | PENDIENTE | No existe. |
| `backend/triage/triage.py` | PENDIENTE | Solo README. |
| Pruebas reglas | PENDIENTE | No existe infraestructura ni archivos. |
| `data/pacientes_ficticios.json` | PENDIENTE | No existe. |
| `data/casos_prueba.csv` | PENDIENTE | No existe. |
| `docs/guion-video.md` | PENDIENTE | No existe. |

### Leslie

| Entregable | Estado | Evidencia |
|---|---|---|
| Docker Compose | PENDIENTE | Solo README local. |
| Dockerfile | PENDIENTE | No existe. |
| CI | PENDIENTE | Solo README de workflows. |
| Seguridad | PARCIAL/NO VERIFICABLE | `.gitignore` básico y auditorías locales; falta revisión externa. |
| Dependabot | PENDIENTE | No hay configuración. |
| Pruebas humo | PENDIENTE | No hay scripts o workflow. |
| QA | PARCIAL | Pruebas frontend existen; faltan integración y QA externo. |
| Video final | PENDIENTE | No existe evidencia local. |

## 8. Auditoría de contratos

Contrato acordado:

- `GET /salud`.
- `POST /pacientes`.
- `GET /pacientes/{id}`.
- `POST /solicitudes`.
- `GET /solicitudes?estado=pendiente`.
- `PATCH /solicitudes/{id}`.

Estado:

- Las rutas coinciden en `docs/api.md` y `frontend/src/api.js`.
- Los códigos HTTP están parcialmente documentados.
- El formato general de errores coincide.
- `telefono` no está confirmado como obligatorio u opcional.
- La forma exacta de respuestas de paciente y solicitud no está confirmada.
- `puntaje`, `mensaje`, `alertas` y posibles nombres de alerta no están confirmados.
- La estructura exacta del listado pendiente no está confirmada.
- El cuerpo PATCH está implementado como `{ "estado": "aceptada" }`, pendiente de confirmación de David.
- No se encontraron cambios de contrato realizados por el frontend que contradigan las rutas originales.

## 9. Problemas críticos

1. No existe backend ni API real.
2. No existe catálogo oficial de síntomas.
3. No existe módulo de prioridad ni pruebas clínicas demostrativas.
4. No existe infraestructura Docker o AWS local.
5. No existen workflows de CI activos.
6. No existe script de carga de datos.
7. El README afirma una arquitectura futura pero no ofrece guía local completa.
8. Algunos documentos registran resultados anteriores y deben actualizarse.
9. El contrato real sigue pendiente de confirmación.
10. La rama contiene cambios locales no staged y reportes Lighthouse que podrían no ser artefactos deseados.

## 10. Próximos pasos recomendados

Prioridad 1:

- Confirmar contrato real y URL pública con David.
- Entregar catálogo y preguntas con Héctor.
- Entregar módulo de prioridad y pruebas con Héctor.

Prioridad 2:

- Incorporar backend y API real sin modificar rutas acordadas.
- Crear datos ficticios compartidos.
- Integrar el frontend con la API real manteniendo el mock separado.

Prioridad 3:

- Crear Docker Compose, Dockerfile y scripts de operación.
- Incorporar CI, dependabot y pruebas de humo.
- Documentar despliegue Amplify.

Prioridad 4:

- Actualizar documentos que registran resultados anteriores.
- Decidir si los reportes Lighthouse deben versionarse.
- Agregar una política de formato de archivos y reportes locales.

## 11. Resultado de validaciones

- `npm run test:run`: 23 pruebas aprobadas, 0 fallidas.
- `npm run lint`: correcto.
- `npm run build`: correcto.

## 12. Responsabilidad personal y reclamaciones

### Tareas personales actuales

- Mantener frontend React/Vite.
- Mantener modo mock y pruebas frontend.
- Mantener documentación frontend y auditorías.
- Integrar API una vez esté confirmada.
- Mantener README y rama responsable.

### Reclamos recomendados

- David: backend, API, DynamoDB, CORS, URL pública y carga de datos.
- Héctor: catálogo, preguntas, reglas, pruebas y datos ficticios.
- Leslie: Docker, CI, seguridad, QA, pruebas humo y video.

## Conclusión

El repositorio está preparado para continuar desarrollo frontend y demostración mock, pero no está preparado para integración real completa.

Los principales bloqueadores son externos al frontend: falta el backend de David, el catálogo y reglas de Héctor, y la infraestructura/QA de Leslie.
