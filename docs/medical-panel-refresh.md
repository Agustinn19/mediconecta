# Refresco automático del panel médico

**Fecha:** 2026-12-13
**Rama:** `feat/agustin-frontend`
**Modo probado:** modo mock mediante `VITE_USE_MOCK=true`

## Comportamiento implementado

El panel médico reutiliza `consultarSolicitudesPendientes()` de `frontend/src/api.js`.

### Consulta inicial

Al montar `MedicalPage`, se realiza una consulta inicial en modo normal.

- En la primera carga, puede mostrarse el estado de carga.
- Si no existe una carga anterior, la interfaz mantiene su comportamiento inicial existente.
- La consulta inicial no crea intervalos adicionales.

### Consulta periódica

Después de montar el panel, se crea un único intervalo de 10 segundos.

Cada intervalo reutiliza `consultarSolicitudesPendientes()` sin modificar el contrato, las rutas ni los campos.

### Limpieza

Al desmontar el componente:

- Se limpia el intervalo.
- Se marca el componente como desmontado.
- Se invalida cualquier respuesta que todavía esté pendiente.
- Se libera el bloqueo de consultas simultáneas.

Esto evita actualizaciones después de salir de `#/medico`.

### Consultas simultáneas

Se utiliza una referencia `inFlightRef` para impedir que una consulta manual, periódica o posterior a una aceptación vuelva a iniciar otra consulta mientras una consulta anterior siga activa.

### Respuestas antiguas

Cada consulta recibe un identificador secuencial.

Solo la respuesta correspondiente a la consulta más reciente puede:

- Actualizar la lista.
- Mostrar errores.
- Cambiar el estado de carga.

Las respuestas antiguas se ignoran.

### Conservación de datos

Las consultas periódicas se realizan en modo de segundo plano.

- Mantienen visible la lista anterior.
- No reemplazan la lista por una pantalla de carga completa.
- Conservan los datos si una actualización falla.

### Manejo de errores

Si falla una consulta:

- Se conserva la lista anterior.
- Se muestra un mensaje mediante `role="alert"`.
- El panel permite recuperarse en el siguiente intervalo.
- No se modifica el contrato de errores acordado.

### Reinicio de consultas

Una respuesta exitosa limpia el error anterior.

Cuando el servicio vuelve a responder, el panel recuperará su estado normal en el siguiente intervalo o después de una actualización manual.

### Actualización manual

El botón “Actualizar” sigue disponible y reutiliza la misma función de consulta.

La actualización manual también respeta:

- El bloqueo contra consultas simultáneas.
- Los datos anteriores.
- Las respuestas antiguas.
- La limpieza al desmontar.

### Compatibilidad con aceptar

Después de aceptar una solicitud:

- Se mantiene la llamada existente a `aceptarSolicitud`.
- Se actualiza el modo mock y se vuelve a consultar.
- Si una consulta ya está activa, no se inicia otra simultánea.
- La siguiente consulta periódica recuperará el estado actualizado.

No se modificaron las rutas, el cuerpo PATCH ni las reglas de prioridad.

## Implementación técnica

Archivo principal modificado:

- `frontend/src/pages/MedicalPage.jsx`

Referencias incorporadas:

- `inFlightRef`: evita consultas simultáneas.
- `latestRequestRef`: evita que respuestas antiguas sobrescriban respuestas nuevas.
- `mountedRef`: evita actualizaciones después del desmontaje.
- `hasLoadedRef`: distingue carga inicial y actualizaciones en segundo plano.

No fue necesario agregar dependencias ni modificar `frontend/src/api.js`.

## Infraestructura de pruebas

Se revisaron:

- `frontend/package.json`.
- Archivos de configuración de testing.
- Archivos de pruebas existentes.

No existe Vitest, Jest, Cypress, Playwright como dependencia ni infraestructura de pruebas unitarias incluida en el proyecto.

Por eso no se agregaron temporizadores controlados ni nuevas dependencias.

## Pruebas realizadas

### Build y lint

- `npm run lint`: correcto.
- `npm run build`: correcto.

### Consulta inicial

Comprobada al ingresar a `#/medico`.

El panel ejecutó la consulta mediante `consultarSolicitudesPendientes()` y mostró el estado mock disponible.

### Consulta periódica

Comprobada durante 10 segundos con el navegador.

Instrumentación temporal:

- Existió un intervalo activo de 10 segundos.
- Después de salir de `#/medico`, el intervalo activo quedó en cero.
- React Strict Mode creó temporalmente dos registros de intervalo durante el montaje y limpió uno, dejando un intervalo activo final.

### Limpieza

Comprobado al navegar desde `#/medico` hacia `#/paciente`.

El contador de intervalos activos llegó a cero y se invocó la limpieza correspondiente.

### Ausencia de intervalos duplicados

Comprobado en la navegación probada:

- Durante la permanencia en el panel quedó un intervalo activo de 10 segundos.
- No quedó un segundo intervalo activo simultáneo.
- La cantidad temporal creada durante Strict Mode fue seguida por su limpieza.

### Datos mock y aceptación

Comprobado con una solicitud ficticia:

- La solicitud apareció pendiente.
- El botón aceptó la solicitud.
- `localStorage` cambió el estado a `aceptada`.
- El panel mostró el estado vacío de solicitudes pendientes.

### Conservación de datos

El comportamiento implementado conserva la lista durante consultas periódicas porque no ejecuta el estado de carga completo en modo de segundo plano.

Una prueba automatizada de fallo real no pudo ejecutarse en modo mock sin modificar el entorno o agregar una infraestructura de pruebas. El manejo quedó implementado en el componente y será compatible con las respuestas de `api.js`.

## Archivos modificados

- `frontend/src/pages/MedicalPage.jsx`
- `docs/medical-panel-refresh.md`

## Problemas pendientes

- No existe infraestructura Vitest/Jest para pruebas temporizadas reproducibles.
- No existe contrato real disponible para forzar y verificar errores HTTP controlados.
- No está confirmado el formato completo de respuesta del listado real.
- No está confirmado si habrá una fuente adicional de solicitudes aceptadas.
- No se incorporó una prueba automática del intervalo a la suite del proyecto.

## Conclusión

El panel médico realiza una consulta inicial y actualiza las solicitudes pendientes cada 10 segundos.

El intervalo se limpia al salir del panel, evita consultas simultáneas y protege contra respuestas obsoletas o actualizaciones después del desmontaje.

Las consultas periódicas conservan los datos visibles y mantienen el estado de aceptación existente.