const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const USE_MOCK = String(import.meta.env.VITE_USE_MOCK || 'true').toLowerCase() === 'true'

const mockStore = {
  pacientesKey: 'mediconecta_mock_pacientes',
  solicitudesKey: 'mediconecta_mock_solicitudes',
}

function readMock(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch {
    return fallback
  }
}

function writeMock(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function mockId(prefix) {
  const random = Math.random().toString(36).slice(2, 10).toUpperCase()
  return `${prefix}-${random.padEnd(8, '0').slice(0, 8)}`
}

async function request(path, options = {}) {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
    })

    let body = null
    const text = await response.text()
    if (text) {
      try {
        body = JSON.parse(text)
      } catch {
        throw new Error('La respuesta del servicio no tiene un formato válido.')
      }
    }

    if (!response.ok) {
      throw new ApiError(
        body?.mensaje || 'No pudimos completar la solicitud.',
        body?.error || 'ERROR_SERVICIO',
        response.status,
      )
    }

    return body
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('La conexión tardó demasiado. Intentá nuevamente.', 'TIEMPO_AGOTADO', 408)
    }
    if (error instanceof ApiError) throw error
    throw new ApiError('No pudimos conectarnos con el servicio. Revisá tu conexión.', 'ERROR_CONEXION')
  } finally {
    window.clearTimeout(timeout)
  }
}

export class ApiError extends Error {
  constructor(message, code = 'ERROR_SERVICIO', status = 0) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export const apiConfig = { isMock: USE_MOCK, baseUrl: API_URL }

export async function getHealth() {
  if (USE_MOCK) return { ok: true }
  return request('/salud')
}

export async function registrarPaciente(datos) {
  if (USE_MOCK) {
    const pacientes = readMock(mockStore.pacientesKey, [])
    const paciente = {
      pacienteId: mockId('P'),
      nombre: datos.nombre,
      edad: datos.edad,
      idioma: datos.idioma,
      telefono: datos.telefono,
    }
    writeMock(mockStore.pacientesKey, [...pacientes, paciente])
    return { pacienteId: paciente.pacienteId }
  }
  return request('/pacientes', { method: 'POST', body: JSON.stringify(datos) })
}

export async function consultarPaciente(id) {
  if (USE_MOCK) {
    const paciente = readMock(mockStore.pacientesKey, []).find((item) => item.pacienteId === id)
    if (!paciente) throw new ApiError('No encontramos a esa persona.', 'PACIENTE_NO_ENCONTRADO', 404)
    return paciente
  }
  return request(`/pacientes/${encodeURIComponent(id)}`)
}

export async function crearSolicitud(datos) {
  if (USE_MOCK) {
    const solicitudes = readMock(mockStore.solicitudesKey, [])
    const solicitud = {
      solicitudId: mockId('S'),
      pacienteId: datos.pacienteId,
      pacienteNombre: datos.pacienteNombre,
      tipo: datos.tipo,
      motivo: datos.motivo,
      sintomas: datos.sintomas || [],
      prioridad: 'media',
      estado: 'pendiente',
      creado: new Date().toISOString(),
      mensaje: 'Tu solicitud fue registrada.',
    }
    writeMock(mockStore.solicitudesKey, [solicitud, ...solicitudes])
    return {
      solicitudId: solicitud.solicitudId,
      prioridad: solicitud.prioridad,
      mensaje: solicitud.mensaje,
    }
  }
  const payload = {
    pacienteId: datos.pacienteId,
    tipo: datos.tipo,
    motivo: datos.motivo,
    sintomas: datos.sintomas || [],
  }
  return request('/solicitudes', { method: 'POST', body: JSON.stringify(payload) })
}

export async function consultarSolicitudesPendientes() {
  if (USE_MOCK) {
    const solicitudes = readMock(mockStore.solicitudesKey, [])
    return solicitudes.filter((item) => item.estado === 'pendiente')
  }
  return request('/solicitudes?estado=pendiente')
}

export async function aceptarSolicitud(id) {
  if (USE_MOCK) {
    const solicitudes = readMock(mockStore.solicitudesKey, [])
    const existe = solicitudes.some((item) => item.solicitudId === id)
    if (!existe) throw new ApiError('No encontramos esa solicitud.', 'SOLICITUD_NO_ENCONTRADA', 404)
    const actualizadas = solicitudes.map((item) =>
      item.solicitudId === id ? { ...item, estado: 'aceptada' } : item,
    )
    writeMock(mockStore.solicitudesKey, actualizadas)
    return { solicitudId: id, estado: 'aceptada' }
  }
  return request(`/solicitudes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado: 'aceptada' }),
  })
}
