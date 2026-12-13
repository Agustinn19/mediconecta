# Casos de uso — MediConecta

Documento inicial para acordar el comportamiento entre frontend, backend y reglas de prioridad.

## Actores

- **Paciente / usuario común:** necesita solicitar una cita o iniciar un trámite.
- **Médico:** revisa las solicitudes recibidas y acepta aquellas que correspondan.

## Casos de uso del MVP

### CU-01 — Pedir una cita
El paciente completa el asistente de seis pasos, revisa sus respuestas y envía una solicitud de cita. El sistema devuelve un identificador, una prioridad y un mensaje simple.

### CU-02 — Iniciar un trámite
El paciente completa el asistente y selecciona la opción de trámite. El sistema registra la solicitud y devuelve su identificador y el resultado de la priorización.

### CU-03 — Calcular prioridad
El sistema evalúa los síntomas y la edad mediante reglas transparentes. Devuelve prioridad, puntaje, alertas y un mensaje en lenguaje simple. Las reglas son demostrativas y no tienen validación clínica.

### CU-04 — Consultar paciente por ID
El sistema busca un paciente por su identificador. Si existe, devuelve sus datos permitidos para el flujo; si no existe, responde con un error claro.

### CU-05 — Médico revisa la lista
El médico consulta las solicitudes pendientes. La lista se presenta ordenada por prioridad y fecha.

### CU-06 — Médico acepta una solicitud
El médico selecciona una solicitud pendiente y la cambia al estado `aceptada`.

## Consideraciones

- Los datos utilizados son completamente ficticios.
- La interfaz debe ofrecer español e inglés y opciones de accesibilidad.
- La aplicación ofrece orientación general y no reemplaza a un médico.
