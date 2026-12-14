# MediConecta

Asistente web accesible para facilitar solicitudes de citas y trámites de salud mediante orientación paso a paso, priorización transparente y gestión médica.

**Hackathon:** AWS Desde Cero · Reto 3: Impacto Social  
**Estado:** MVP en desarrollo

## Problema

Muchas personas encuentran barreras para completar trámites o solicitar citas de salud por internet, por ejemplo por idioma, poca experiencia digital, baja visión o conectividad limitada.

## Solución

MediConecta guía al paciente paso a paso, utiliza lenguaje simple, calcula una prioridad mediante reglas transparentes y deja la solicitud disponible en un panel para el personal médico.

## Alcance del MVP

- Asistente de seis pasos, en español e inglés.
- Ajuste de tamaño de letra, alto contraste y lectura en voz alta.
- Consulta de paciente por ID, con mensaje claro si no existe.
- Creación de solicitudes de cita o trámite con prioridad alta, media o baja.
- Panel médico con solicitudes ordenadas por prioridad y opción de aceptar.
- Datos completamente ficticios.
- Aviso visible: la herramienta ofrece orientación general y no reemplaza a un profesional médico.

## Arquitectura prevista

```text
Navegador (React) → AWS Amplify Hosting
        │ HTTPS
        ▼
API Gateway (HTTP API) → AWS Lambda (Python) → DynamoDB
```

Amazon Bedrock queda como funcionalidad opcional, fuera del MVP obligatorio.

## Estructura

```text
mediconecta/
├── frontend/                 # React + Vite
├── backend/
│   └── triage/               # Reglas de prioridad
├── data/                     # Datos ficticios y catálogos fuente
├── infra/                    # Docker y configuración local
├── scripts/                  # Seed, smoke tests y evaluación
├── docs/                     # API, datos y casos de uso
├── .github/workflows/        # CI y seguridad
└── README.md
```

## Desarrollo local

La guía de ejecución local se completará cuando estén incorporados el frontend y el entorno de backend.

## Contrato e información del proyecto

- [Contrato de API](docs/api.md)
- [Modelo de datos](docs/data-model.md)
- [Casos de uso](docs/casos-de-uso.md)

## Seguridad y uso responsable

- No incorporar datos personales reales ni información clínica identificable.
- No subir archivos `.env`, credenciales, claves privadas ni identificadores sensibles de cuentas.
- Las reglas de prioridad son demostrativas y no tienen validación clínica.
- Ante una alerta roja, la aplicación debe indicar que se contacte al número de emergencias del país correspondiente.

## Equipo y colaboración

El equipo trabaja con ramas `feat/<nombre>-<tema>` y pull requests pequeños. Cada integrante debe contribuir desde su propia cuenta de GitHub para que sus aportes queden registrados. El responsable del repositorio revisa y realiza los merges a `main`.

## Estado de implementación

Este repositorio contiene la estructura inicial y la documentación base. Las funcionalidades se irán incorporando mediante issues y pull requests.

## Despliegue en AWS Amplify

El frontend puede compilarse desde el directorio `frontend` con `npm ci` y `npm run build`. La configuración del monorepo para Amplify se encuentra en `amplify.yml`.

Antes de producción, configurá en Amplify:

- `VITE_USE_MOCK=false`
- `VITE_API_URL` con la URL base real entregada por David

Para instrucciones completas y pendientes de publicación, consultá [docs/amplify-deployment.md](docs/amplify-deployment.md).
