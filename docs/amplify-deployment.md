# Publicación de MediConecta en AWS Amplify Hosting

**Fecha:** 2026-12-13
**Estado:** preparación local completa; publicación AWS pendiente

## Arquitectura de publicación

```text
GitHub (rama main)
        │
        ▼
AWS Amplify Hosting
        │  monorepo appRoot: frontend
        ▼
Vite build / dist
        │
        ▼
Sitio público HTTPS
        │
        ▼
API Gateway (URL entregada por David)
```

El frontend utiliza HashRouter. Las rutas `#/paciente` y `#/medico` no requieren reescritura a `index.html` de nivel HTTP; se mantienen como fragmentos de la URL.

## Configuración incluida

Archivo: `amplify.yml` en la raíz del repositorio.

```yaml
version: 1
applications:
  - appRoot: frontend
    frontend:
      phases:
        preBuild:
          commands:
            - npm ci
        build:
          commands:
            - npm run build
      artifacts:
        baseDirectory: dist
        files:
          - '**/*'
      cache:
        paths:
          - node_modules/**/*
```

Esta configuración corresponde a la estructura monorepo donde el paquete Node está dentro de `frontend`.

## Variables de entorno

La aplicación usa:

- `VITE_USE_MOCK=false` en producción real.
- `VITE_API_URL` con la URL base entregada por David.

Para demostración local:

```env
VITE_USE_MOCK=true
VITE_API_URL=
```

No cargar una URL ficticia en producción. El código muestra un error claro si el modo real no tiene `VITE_API_URL` configurada y no recurre al mock.

## Instalación y compilación

Dentro de `frontend`:

```bash
npm ci
npm run build
```

Salida:

```text
frontend/dist/
```

En Amplify:

- Root directory: `frontend` o `appRoot: frontend` en el archivo incluido.
- Build command: `npm ci && npm run build`.
- Output directory: `dist`.
- Caché: `node_modules/**/*`.

## Conexión con GitHub

Cuando exista una aplicación Amplify o acceso autorizado:

1. Conectar el repositorio GitHub `Agustinn19/mediconecta`.
2. Seleccionar rama `main` para publicación.
3. Confirmar que la detección de monorepo utilice `amplify.yml`.
4. Configurar `VITE_USE_MOCK=false`.
5. Configurar `VITE_API_URL` con la URL real de API Gateway.
6. Iniciar el despliegue.

No se debe desplegar desde `feat/agustin-frontend` como rama principal sin una decisión explícita del responsable del repositorio.

## Verificación de un despliegue

Después de desplegar:

1. Abrir la URL HTTPS entregada por Amplify.
2. Verificar `#/paciente`.
3. Verificar `#/medico`.
4. Comprobar que no aparezca el indicador de modo mock.
5. Ejecutar una consulta a `/salud`.
6. Crear un paciente ficticio real.
7. Crear una solicitud ficticia real.
8. Verificar que aparezca en el panel médico.
9. Aceptar la solicitud.
10. Comprobar CORS y errores en la consola del navegador.

No presentar una URL o despliegue como exitoso hasta realizar estas comprobaciones.

## Logs de compilación

En Amplify Hosting:

1. Abrir la aplicación.
2. Elegir la rama `main`.
3. Abrir el último job.
4. Revisar preBuild, build y artifacts.
5. Confirmar que `npm ci` encontró `package-lock.json`.
6. Confirmar que `npm run build` generó `dist`.

## Actualización de API Gateway

Cuando David entregue la URL:

1. Actualizar `VITE_API_URL` en variables de entorno de Amplify.
2. Confirmar CORS para el dominio de Amplify y el entorno local.
3. Mantener `VITE_USE_MOCK=false`.
4. Volver a desplegar la rama `main`.
5. Ejecutar las verificaciones de producción indicadas arriba.

No publicar una URL ficticia o `localhost`.

## Re-despliegue

Por cambios de frontend:

1. Incorporar los cambios en `main` mediante el flujo acordado.
2. Esperar el job automático de Amplify o iniciar uno manual.
3. Verificar logs y artefactos.
4. Verificar las rutas HashRouter y el modo real.

## Mock y producción

- Mock: `VITE_USE_MOCK=true`; no usa API real ni requiere URL AWS.
- Producción: `VITE_USE_MOCK=false`; requiere `VITE_API_URL` y no recurre al mock.

## Problemas habituales

- `VITE_API_URL` vacío: el modo real devuelve `CONFIGURACION_INVALIDA`.
- CORS bloqueado: el navegador rechaza la respuesta antes de mostrar datos.
- Variables no visibles: recordar que Vite incorpora `VITE_*` en el build.
- Ruta de monorepo incorrecta: confirmar `appRoot: frontend`.
- Dependencias desalineadas: mantener `package.json` y `package-lock.json` sincronizados.
- Ruta HashRouter: no requiere un rewrite para `#/paciente` o `#/medico`.

## Estado AWS comprobado

AWS CLI no está instalado en el entorno actual. Por eso no pudo verificarse:

- Identidad AWS.
- Región efectiva.
- Aplicaciones Amplify existentes.
- Permisos de consola o CLI.
- Existencia de una aplicación MediConecta.

Este resultado no autoriza a crear recursos ni publicar sin acceso confirmado.

## Estado pendiente

Pendiente de David:

- URL pública real de API Gateway.
- Confirmación CORS.
- Respuestas reales de los seis endpoints.

Pendiente de Agustín:

- Conectar GitHub a Amplify si existe acceso.
- Configurar variables reales al recibirlas.
- Verificar despliegue en HTTPS.

Pendiente de Leslie, si corresponde:

- Configuración GitHub Actions complementaria.
- Seguridad y revisión final.
