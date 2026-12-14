import { beforeEach, describe, expect, it, vi } from 'vitest'

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
  }
}

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  vi.restoreAllMocks()
})

async function loadApi(mode = 'false', url = 'https://api.example.test') {
  vi.stubEnv('VITE_USE_MOCK', mode)
  vi.stubEnv('VITE_API_URL', url)
  return import('../api.js')
}

describe('capa API real simulada', () => {
  it('usa GET /salud y valida una respuesta JSON', async () => {
    const api = await loadApi('false', 'https://api.example.test/')
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }))

    await expect(api.getHealth()).resolves.toEqual({ ok: true })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.example.test/salud',
      expect.objectContaining({ method: 'GET', signal: expect.any(AbortSignal) }),
    )
  })

  it('envía POST /pacientes con el cuerpo acordado', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(201, { pacienteId: 'P-12345678' }))

    await expect(api.registrarPaciente({
      nombre: 'Paciente Demo',
      edad: 35,
      idioma: 'es',
      telefono: '555-0100',
    })).resolves.toEqual({ pacienteId: 'P-12345678' })

    const [, options] = globalThis.fetch.mock.calls[0]
    expect(globalThis.fetch).toHaveBeenCalledWith('https://api.example.test/pacientes', expect.any(Object))
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({
      nombre: 'Paciente Demo',
      edad: 35,
      idioma: 'es',
      telefono: '555-0100',
    })
  })

  it('consulta GET /pacientes/{id} y maneja 404', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce(jsonResponse(200, {
        pacienteId: 'P-12345678',
        nombre: 'Paciente Demo',
        edad: 35,
        idioma: 'es',
        telefono: '555-0100',
      }))
      .mockResolvedValueOnce(jsonResponse(404, {
        error: 'PACIENTE_NO_ENCONTRADO',
        mensaje: 'No encontramos a esa persona.',
      }))

    await expect(api.consultarPaciente('P-12345678')).resolves.toMatchObject({
      pacienteId: 'P-12345678',
      nombre: 'Paciente Demo',
    })
    await expect(api.consultarPaciente('P-NOFIND01')).rejects.toMatchObject({
      code: 'PACIENTE_NO_ENCONTRADO',
      status: 404,
    })
  })

  it('envía POST /solicitudes con los campos acordados', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(201, {
      solicitudId: 'S-12345678',
      prioridad: 'alta',
      puntaje: 10,
      mensaje: 'Tu solicitud fue registrada.',
    }))

    await expect(api.crearSolicitud({
      pacienteId: 'P-12345678',
      tipo: 'cita',
      motivo: 'Consulta ficticia',
      sintomas: [],
    })).resolves.toEqual({
      solicitudId: 'S-12345678',
      prioridad: 'alta',
      puntaje: 10,
      mensaje: 'Tu solicitud fue registrada.',
    })

    const [, options] = globalThis.fetch.mock.calls[0]
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({
      pacienteId: 'P-12345678',
      tipo: 'cita',
      motivo: 'Consulta ficticia',
      sintomas: [],
    })
  })

  it('consulta GET /solicitudes pendiente y normaliza una lista directa', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(200, [{
      solicitudId: 'S-12345678',
      pacienteId: 'P-12345678',
      tipo: 'cita',
      motivo: 'Consulta ficticia',
      sintomas: [],
      prioridad: 'media',
      puntaje: 5,
      estado: 'pendiente',
      creado: '2026-12-13T12:00:00.000Z',
    }]))

    const result = await api.consultarSolicitudesPendientes()
    expect(result).toHaveLength(1)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.example.test/solicitudes?estado=pendiente',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('normaliza una respuesta pendiente envuelta en solicitudes', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(200, {
      solicitudes: [{
        solicitudId: 'S-87654321',
        pacienteId: 'P-87654321',
        tipo: 'tramite',
        motivo: 'Trámite ficticio',
        sintomas: [],
        prioridad: 'baja',
        estado: 'pendiente',
        creado: '2026-12-13T12:00:00.000Z',
      }],
    }))

    const result = await api.consultarSolicitudesPendientes()
    expect(result).toHaveLength(1)
    expect(result[0].solicitudId).toBe('S-87654321')
  })

  it('envía PATCH /solicitudes/{id} para aceptar', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(200, {
      solicitudId: 'S-12345678',
      estado: 'aceptada',
    }))

    await expect(api.aceptarSolicitud('S-12345678')).resolves.toEqual({
      solicitudId: 'S-12345678',
      estado: 'aceptada',
    })

    const [, options] = globalThis.fetch.mock.calls[0]
    expect(globalThis.fetch.mock.calls[0][0]).toBe('https://api.example.test/solicitudes/S-12345678')
    expect(options.method).toBe('PATCH')
    expect(JSON.parse(options.body)).toEqual({ estado: 'aceptada' })
  })

  it('rechaza una URL real ausente sin recurrir al mock', async () => {
    const api = await loadApi('false', '')
    globalThis.fetch = vi.fn()

    await expect(api.getHealth()).rejects.toMatchObject({
      code: 'CONFIGURACION_INVALIDA',
    })
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('normaliza errores HTTP y JSON inválido', async () => {
    const api = await loadApi()

    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse(400, {
      error: 'DATOS_INVALIDOS',
      mensaje: 'Revisá los datos enviados.',
    }))
    await expect(api.getHealth()).rejects.toMatchObject({
      code: 'DATOS_INVALIDOS',
      status: 400,
    })

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: 200,
      status: 200,
      text: async () => '{json-invalido',
    })
    await expect(api.getHealth()).rejects.toMatchObject({
      code: 'ERROR_SERVICIO',
    })
  })

  it('normaliza errores de red', async () => {
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(api.getHealth()).rejects.toMatchObject({
      code: 'ERROR_CONEXION',
    })
  })

  it('normaliza timeout mediante AbortController', async () => {
    vi.useFakeTimers()
    const api = await loadApi()
    globalThis.fetch = vi.fn().mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => {
        reject(new DOMException('Aborted', 'AbortError'))
      })
    }))

    const promise = api.getHealth()
    const rejection = expect(promise).rejects.toMatchObject({ code: 'TIEMPO_AGOTADO', status: 408 })
    await vi.advanceTimersByTimeAsync(10000)

    await rejection
    vi.useRealTimers()
  })
})

describe('capa API mock', () => {
  it('mantiene las operaciones mock sin usar fetch', async () => {
    const api = await loadApi('true', '')
    globalThis.fetch = vi.fn()

    await expect(api.getHealth()).resolves.toEqual({ ok: true })

    const paciente = await api.registrarPaciente({
      nombre: 'Paciente Mock',
      edad: 35,
      idioma: 'es',
      telefono: '555-0100',
    })
    expect(paciente.pacienteId).toMatch(/^P-[A-Z0-9]{8}$/)

    const solicitud = await api.crearSolicitud({
      pacienteId: paciente.pacienteId,
      pacienteNombre: 'Paciente Mock',
      tipo: 'cita',
      motivo: 'Consulta mock',
      sintomas: [],
    })
    expect(solicitud.solicitudId).toMatch(/^S-[A-Z0-9]{8}$/)

    await expect(api.consultarSolicitudesPendientes()).resolves.toHaveLength(1)
    await expect(api.aceptarSolicitud(solicitud.solicitudId)).resolves.toMatchObject({
      estado: 'aceptada',
    })
    await expect(api.consultarSolicitudesPendientes()).resolves.toHaveLength(0)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })
})
