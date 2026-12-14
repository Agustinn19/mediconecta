const API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '')
const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() === 'true'

const mockStore = {
  pacientesKey: 'mediconecta_mock_pacientes',
  solicitudesKey: 'mediconecta_mock_solicitudes',
}

export class ApiError extends Error {
  constructor(message, code = 'ERROR_SERVICIO', status = 0) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

function readMock(key, fallback = []) {
  try {
    const stored = localStorage.getItem(key)
    if (stored === null) return fallback
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    throw new ApiError(
      'No pudimos leer los datos de demostración. Intentá nuevamente.',
      'ERROR_ALMACENAMIENTO',
      0,
    )
  }
}

function writeMock(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new ApiError(
      'No pudimos guardar los datos de demostración. Revisá el almacenamiento del navegador e intentá nuevamente.',
      'ERROR_ALMACENAMIENTO',
      0,
    )
  }
}

function mockId(prefix) {
  const random = Math.random().toString(36).slice(2, 10).toUpperCase()
  return `${prefix}-${random.padEnd(8, '0').slice(0, 8)}`
}

function ensureRealApiConfigured() {
  if (USE_MOCK) return
  if (!API_URL) {
    throw new ApiError(
      'Falta configurar la URL de la API. Definí VITE_API_URL antes de usar el backend real.',
      'CONFIGURACION_INVALIDA',
      0,
    )
  }
}

async function request(path, options = {}) {
  ensureRealApiConfigured()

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
        throw new ApiError(
          'La respuesta del servicio no tiene un formato válido.',
          'ERROR_SERVICIO',
          response.status,
        )
      }
    }

    if (!response.ok) {
      const isObject = body && typeof body === 'object' && !Array.isArray(body)
      throw new ApiError(
        isObject && typeof body.mensaje === 'string'
          ? body.mensaje
          : 'No pudimos completar la solicitud.',
        isObject && typeof body.error === 'string'
          ? body.error
          : 'ERROR_SERVICIO',
        response.status,
      )
    }

    return body
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError('La conexión tardó demasiado. Intentá nuevamente.', 'TIEMPO_AGOTADO', 408)
    }
    if (error instanceof ApiError) throw error
    throw new ApiError('No pudimos conectarnos con el servicio. Revisá tu conexión.', 'ERROR_CONEXION', 0)
  } finally {
    window.clearTimeout(timeout)
  }
}

function ensureObject(value, message = 'La respuesta del servicio no tiene un formato válido.') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(message, 'RESPUESTA_INVALIDA', 0)
  }
  return value
}

function validatePacienteInput(datos) {
  if (!datos || typeof datos.nombre !== 'string' || !datos.nombre.trim()) {
    throw new ApiError('Ingresá un nombre ficticio válido.', 'DATOS_INVALIDOS', 400)
  }
  if (!Number.isInteger(datos.edad) || datos.edad < 0 || datos.edad > 120) {
    throw new ApiError('Ingresá una edad válida entre 0 y 120.', 'DATOS_INVALIDOS', 400)
  }
  if (!['es', 'en'].includes(datos.idioma)) {
    throw new ApiError('El idioma seleccionado no es válido.', 'DATOS_INVALIDOS', 400)
  }
  if (datos.telefono !== undefined && typeof datos.telefono !== 'string') {
    throw new ApiError('El teléfono ficticio no es válido.', 'DATOS_INVALIDOS', 400)
  }
}

function validateSolicitudInput(datos) {
  if (!datos || typeof datos.pacienteId !== 'string' || !datos.pacienteId.trim()) {
    throw new ApiError('Falta el identificador del paciente.', 'DATOS_INVALIDOS', 400)
  }
  if (!['cita', 'tramite'].includes(datos.tipo)) {
    throw new ApiError('Elegí una cita o un trámite válido.', 'DATOS_INVALIDOS', 400)
  }
  if (typeof datos.motivo !== 'string' || !datos.motivo.trim() || datos.motivo.length > 300) {
    throw new ApiError('Ingresá un motivo de hasta 300 caracteres.', 'DATOS_INVALIDOS', 400)
  }
  if (!Array.isArray(datos.sintomas)) {
    throw new ApiError('Los síntomas no tienen un formato válido.', 'DATOS_INVALIDOS', 400)
  }
}

export const apiConfig = { isMock: USE_MOCK, baseUrl: API_URL }

export async function getHealth() {
  if (USE_MOCK) return { ok: true }
  const body = await request('/salud', { method: 'GET' })
  return ensureObject(body)
}

export async function registrarPaciente(datos) {
  validatePacienteInput(datos)

  if (USE_MOCK) {
    const pacientes = readMock(mockStore.pacientesKey, [])
    const paciente = {
      pacienteId: mockId('P'),
      nombre: datos.nombre.trim(),
      edad: datos.edad,
      idioma: datos.idioma,
      telefono: datos.telefono?.trim() || undefined,
    }
    writeMock(mockStore.pacientesKey, [...pacientes, paciente])
    return { pacienteId: paciente.pacienteId }
  }

  const body = await request('/pacientes', {
    method: 'POST',
    body: JSON.stringify({
      nombre: datos.nombre.trim(),
      edad: datos.edad,
      idioma: datos.idioma,
      ...(datos.telefono?.trim() ? { telefono: datos.telefono.trim() } : {}),
    }),
  })
  const result = ensureObject(body)
  if (typeof result.pacienteId !== 'string' || !result.pacienteId.trim()) {
    throw new ApiError('La respuesta no incluye el identificador del paciente.', 'RESPUESTA_INVALIDA', 0)
  }
  return result
}

export async function consultarPaciente(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new ApiError('Ingresá el identificador del paciente.', 'DATOS_INVALIDOS', 400)
  }

  const patientId = id.trim()
  if (USE_MOCK) {
    const paciente = readMock(mockStore.pacientesKey, []).find((item) => item.pacienteId === patientId)
    if (!paciente) {
      throw new ApiError('No encontramos a esa persona.', 'PACIENTE_NO_ENCONTRADO', 404)
    }
    return paciente
  }

  const body = await request(`/pacientes/${encodeURIComponent(patientId)}`, { method: 'GET' })
  const paciente = ensureObject(body)
  if (typeof paciente.pacienteId !== 'string' || typeof paciente.nombre !== 'string') {
    throw new ApiError('La respuesta del paciente no tiene un formato válido.', 'RESPUESTA_INVALIDA', 0)
  }
  return paciente
}

export async function crearSolicitud(datos) {
  validateSolicitudInput(datos)

  if (USE_MOCK) {
    const solicitudes = readMock(mockStore.solicitudesKey, [])
    const solicitud = {
      solicitudId: mockId('S'),
      pacienteId: datos.pacienteId,
      pacienteNombre: datos.pacienteNombre,
      tipo: datos.tipo,
      motivo: datos.motivo.trim(),
      sintomas: datos.sintomas,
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

  const body = await request('/solicitudes', {
    method: 'POST',
    body: JSON.stringify({
      pacienteId: datos.pacienteId,
      tipo: datos.tipo,
      motivo: datos.motivo.trim(),
      sintomas: datos.sintomas,
    }),
  })
  const result = ensureObject(body)
  if (typeof result.solicitudId !== 'string' || !result.solicitudId.trim()) {
    throw new ApiError('La respuesta no incluye el identificador de la solicitud.', 'RESPUESTA_INVALIDA', 0)
  }
  if (result.prioridad !== undefined && !['alta', 'media', 'baja'].includes(result.prioridad)) {
    throw new ApiError('La prioridad devuelta por el servicio no es válida.', 'RESPUESTA_INVALIDA', 0)
  }
  if (result.puntaje !== undefined && !Number.isFinite(result.puntaje)) {
    throw new ApiError('El puntaje devuelto por el servicio no es válido.', 'RESPUESTA_INVALIDA', 0)
  }
  if (result.mensaje !== undefined && typeof result.mensaje !== 'string') {
    throw new ApiError('El mensaje devuelto por el servicio no es válido.', 'RESPUESTA_INVALIDA', 0)
  }
  return result
}

export async function consultarSolicitudesPendientes() {
  if (USE_MOCK) {
    const solicitudes = readMock(mockStore.solicitudesKey, [])
    return solicitudes.filter((item) => item.estado === 'pendiente')
  }

  const body = await request('/solicitudes?estado=pendiente', { method: 'GET' })
  const directList = Array.isArray(body)
  const wrapped = body && typeof body === 'object' ? body.solicitudes || body.items : null
  const solicitudes = directList ? body : Array.isArray(wrapped) ? wrapped : null

  if (!solicitudes) {
    throw new ApiError('La respuesta de solicitudes no tiene un formato válido.', 'RESPUESTA_INVALIDA', 0)
  }

  return solicitudes.map((solicitud) => {
    ensureObject(solicitud)
    if (typeof solicitud.solicitudId !== 'string') {
      throw new ApiError('Una solicitud no incluye su identificador.', 'RESPUESTA_INVALIDA', 0)
    }
    if (solicitud.tipo !== undefined && !['cita', 'tramite'].includes(solicitud.tipo)) {
      throw new ApiError('Una solicitud tiene un tipo no válido.', 'RESPUESTA_INVALIDA', 0)
    }
    if (solicitud.prioridad !== undefined && !['alta', 'media', 'baja'].includes(solicitud.prioridad)) {
      throw new ApiError('Una solicitud tiene una prioridad no válida.', 'RESPUESTA_INVALIDA', 0)
    }
    if (solicitud.estado !== undefined && !['pendiente', 'aceptada', 'cerrada'].includes(solicitud.estado)) {
      throw new ApiError('Una solicitud tiene un estado no válido.', 'RESPUESTA_INVALIDA', 0)
    }
    return solicitud
  })
}

export async function aceptarSolicitud(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new ApiError('Falta el identificador de la solicitud.', 'DATOS_INVALIDOS', 400)
  }
  const solicitudId = id.trim()

  if (USE_MOCK) {
    const solicitudes = readMock(mockStore.solicitudesKey, [])
    const existe = solicitudes.some((item) => item.solicitudId === solicitudId)
    if (!existe) {
      throw new ApiError('No encontramos esa solicitud.', 'SOLICITUD_NO_ENCONTRADA', 404)
    }
    const actualizadas = solicitudes.map((item) =>
      item.solicitudId === solicitudId ? { ...item, estado: 'aceptada' } : item,
    )
    writeMock(mockStore.solicitudesKey, actualizadas)
    return { solicitudId, estado: 'aceptada' }
  }

  const body = await request(`/solicitudes/${encodeURIComponent(solicitudId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado: 'aceptada' }),
  })

  if (body === null) return { solicitudId, estado: 'aceptada' }
  const result = ensureObject(body)
  if (result.solicitudId !== undefined && typeof result.solicitudId !== 'string') {
    throw new ApiError('La respuesta no tiene un identificador válido.', 'RESPUESTA_INVALIDA', 0)
  }
  if (result.estado !== undefined && result.estado !== 'aceptada') {
    throw new ApiError('La respuesta no confirmó el estado aceptada.', 'RESPUESTA_INVALIDA', 0)
  }
  return { ...result, solicitudId: result.solicitudId || solicitudId, estado: 'aceptada' }
}
