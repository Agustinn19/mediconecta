# Frontend

Aplicación React + Vite para MediConecta.

## Ejecutar

```bash
npm install
npm run dev
```

La aplicación estará disponible mediante Vite. Las rutas son HashRouter:

- `#/paciente`
- `#/medico`

## Configuración

Copia `.env.example` a `.env` y configurá:

- `VITE_API_URL`: URL base acordada para la API.
- `VITE_USE_MOCK=true`: activa datos simulados locales.

El modo mock mantiene pacientes y solicitudes en `localStorage`; no se mezcla con el modo real.

## Catálogo de síntomas

La fuente oficial acordada es `data/sintomas.json`. El componente buscará una copia servible en `public/data/sintomas.json` y no mostrará síntomas inventados si el archivo no está disponible.

Antes de producción, Héctor debe agregar el catálogo oficial y verificar que la copia usada por frontend coincida con la fuente compartida. El catálogo debe conservar el formato acordado y las propiedades `codigo`, `nombre` y, si corresponde, `nombre_en`.

## Integración

- Capa de API: `src/api.js`.
- Rutas acordadas: contrato definido en `../docs/api.md`.
- Textos: `src/i18n/es.json` y `src/i18n/en.json`.
- Persistencia mock: `localStorage`.
