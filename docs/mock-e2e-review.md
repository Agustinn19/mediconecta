# Auditoría integral mock del MVP

**Fecha:** 2026-12-13
**Rama:** `feat/agustin-frontend`
**Modo:** `VITE_USE_MOCK=true`

## Flujo probado

El recorrido comprobado fue:

1. Abrir `#/paciente`.
2. Completar idioma y accesibilidad.
3. Registrar o consultar datos ficticios del paciente.
4. Elegir cita o trámite.
5. Completar motivo y revisar.
6. Enviar la solicitud mock.
7. Navegar a `#/medico`.
8. Encontrar la solicitud.
9. Abrir detalles.
10. Aceptar la solicitud.
11. Confirmar que desaparece de pendientes.
12. Recargar el panel y comprobar que no vuelve a aparecer como pendiente.

## Evidencia real

### Automatizada

La suite Vitest ejecutada contiene pruebas para:

- Renderizado del asistente.
- Validaciones y navegación por teclado.
- Consulta mock de paciente.
- Datos persistidos en `localStorage`.
- Solicitudes pendientes y vacías.
- Aceptación mock.
- Refresco automático.
- Dos solicitudes coexistiendo.
- Doble clic sin duplicados.
- Aceptación persistida después de recargar.
- Errores de lectura y escritura de almacenamiento.

Resultado:

- **3 archivos de pruebas aprobados**.
- **23 pruebas aprobadas**.
- **0 pruebas fallidas**.

### Navegación en navegador

Se realizó una prueba funcional real con el navegador compartido:

- Se creó un paciente ficticio llamado `Paciente E2E`.
- Se creó una cita ficticia con motivo `Consulta ficticia integral`.
- La solicitud apareció en `#/medico`.
- El detalle mostró el motivo original.
- La solicitud fue aceptada.
- El panel mostró el estado vacío después de aceptar.
- Después de recargar, siguió mostrando la lista vacía.
- El almacenamiento conserva `estado: "aceptada"`.

## Casos aprobados

- Inicio del asistente.
- Selección de español e inglés.
- Preferencias de accesibilidad.
- Datos ficticios.
- Consulta mock por identificador.
- Cita y trámite.
- Revisión antes del envío.
- Confirmación mock.
- Persistencia entre rutas.
- Persistencia después de recargar.
- Panel médico con solicitud creada.
- Detalle de solicitud.
- Aceptación mock.
- Estado aceptado conservado.
- Solicitudes pendientes y aceptadas separadas por estado.
- Dos solicitudes coexistentes.
- Doble clic sin duplicación.
- Error de almacenamiento inválido.
- Error al escribir almacenamiento.

## Defectos encontrados y corregidos

### Lectura inválida de almacenamiento

Antes:

- Un JSON inválido podía provocar una excepción no traducida o estados inconsistentes.

Corrección:

- `readMock` transforma errores de JSON en `ApiError` con código `ERROR_ALMACENAMIENTO` y mensaje comprensible.

### Escritura inválida de almacenamiento

Antes:

- Fallos de `localStorage.setItem` podían propagarse como errores técnicos.

Corrección:

- `writeMock` transforma el fallo en `ApiError` con mensaje sencillo.

### Bloqueo de envíos y consultas

Antes:

- Podían existir llamadas rápidas duplicadas antes de actualizar el estado React.

Corrección:

- Se mantienen referencias de bloqueo para consulta de paciente y envío de solicitud.

### Aceptación persistida

Antes:

- La aceptación dependía del almacenamiento mock pero no tenía una prueba integral de recarga.

Corrección comprobada:

- La solicitud cambia a `aceptada`.
- El filtro pendiente la excluye.
- Recargar mantiene el estado aceptado.

## Casos no cubiertos

- API real AWS.
- Catálogo real de síntomas aún pendiente.
- Reglas reales de prioridad y puntaje.
- Respuesta real de eventos y timestamps.
- Escenarios de autenticación o permisos.
- Actualización real de aceptadas desde un endpoint adicional.

## Limitaciones conocidas

- La prioridad mock es fija en `media` y no representa una regla clínica.
- El listado mock solo devuelve solicitudes pendientes.
- El contador de aceptadas no representa todas las solicitudes aceptadas reales hasta que David defina otro listado o contador.
- El flujo de consulta por ID depende de datos existentes en `localStorage` y no de pacientes ficticios compartidos desde archivos JSON.
- La información aceptada persiste en el navegador solo mientras no se borre `localStorage`.

## Validaciones finales

- `npm run test:run`: 23 aprobadas, 0 fallidas.
- `npm run lint`: correcto.
- `npm run build`: correcto.
- Evidencia manual en navegador: flujo paciente-médico aceptado comprobado.

## Estado Git

Los cambios pertenecen al frontend mock y a la documentación de pruebas. No se realizaron commits ni pushes.

## Resultado final

El MVP puede demostrarse sin backend real mediante el modo mock.

Comprobado:

- Un paciente crea una solicitud.
- La solicitud sobrevive navegación y recarga.
- El médico la encuentra.
- El médico abre detalles.
- El médico acepta la solicitud.
- El estado aceptado persiste y la solicitud deja de mostrarse como pendiente.

No se confirmó la equivalencia con el backend real, que debe esperar las respuestas finales de David.