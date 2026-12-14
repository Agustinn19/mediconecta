import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HashRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'

function renderApp(hash) {
  window.location.hash = hash
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  )
}

async function createMockRequest(user, name, age, reason) {
  await user.click(screen.getByRole('button', { name: 'Continuar' }))
  await screen.findByRole('heading', { name: 'Datos del paciente' })
  const nameInput = screen.getByRole('textbox', { name: 'Nombre ficticio' })
  await user.type(nameInput, name)
  expect(nameInput).toHaveValue(name)
  await user.type(screen.getByRole('spinbutton', { name: 'Edad' }), age)
  await user.click(screen.getByRole('button', { name: 'Continuar' }))
  await screen.findByRole('heading', { name: '¿Qué necesitás hacer?' })
  await user.click(screen.getByRole('radio', { name: /Cita médica/i }))
  await user.type(screen.getByRole('textbox', { name: 'Motivo' }), reason)
  await user.click(screen.getByRole('button', { name: 'Continuar' }))
  await screen.findByRole('heading', { name: 'Síntomas' })
  await user.click(screen.getByRole('button', { name: 'Continuar' }))
  await screen.findByRole('heading', { name: 'Revisá tus datos' })
  await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
  await screen.findByRole('heading', { name: 'Solicitud enviada' })
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  window.location.hash = '#/paciente'
})

describe('flujo mock integral', () => {
  it('un paciente crea una solicitud y el médico la encuentra y acepta', async () => {
    const user = userEvent.setup()
    const patientView = renderApp('#/paciente')

    await createMockRequest(user, 'Paciente Integral', '35', 'Consulta integral ficticia')

    const solicitudes = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(solicitudes).toHaveLength(1)
    expect(solicitudes[0].pacienteNombre).toBe('Paciente Integral')
    expect(solicitudes[0].motivo).toBe('Consulta integral ficticia')

    patientView.unmount()
    window.location.hash = '#/medico'
    renderApp('#/medico')

    expect(await screen.findByText('Paciente Integral')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ver detalles' }))
    expect(screen.getByText('Consulta integral ficticia')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Aceptar solicitud' }))

    expect(await screen.findByText('No hay solicitudes pendientes.')).toBeInTheDocument()
    const actualizadas = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(actualizadas[0].estado).toBe('aceptada')
  })

  it('dos solicitudes conviven y conservan su información', async () => {
    const user = userEvent.setup()
    const view = renderApp('#/paciente')

    await createMockRequest(user, 'Paciente Uno', '30', 'Motivo uno')
    await user.click(screen.getByRole('button', { name: 'Reiniciar' }))
    await createMockRequest(user, 'Paciente Dos', '40', 'Motivo dos')

    const stored = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(stored).toHaveLength(2)
    expect(stored.map((item) => item.pacienteNombre)).toEqual(['Paciente Dos', 'Paciente Uno'])

    view.unmount()
    window.location.hash = '#/medico'
    renderApp('#/medico')

    expect(await screen.findByText('Paciente Uno')).toBeInTheDocument()
    expect(screen.getByText('Paciente Dos')).toBeInTheDocument()
  })

  it('un doble clic no crea solicitudes duplicadas', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Datos del paciente' })
    await user.type(screen.getByRole('textbox', { name: 'Nombre ficticio' }), 'Paciente Único')
    await user.type(screen.getByRole('spinbutton', { name: 'Edad' }), '28')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: '¿Qué necesitás hacer?' })
    await user.click(screen.getByRole('radio', { name: /Cita médica/i }))
    await user.type(screen.getByRole('textbox', { name: 'Motivo' }), 'Una sola solicitud')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Síntomas' })
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Revisá tus datos' })

    const send = screen.getByRole('button', { name: 'Enviar solicitud' })
    await user.dblClick(send)

    await screen.findByRole('heading', { name: 'Solicitud enviada' })
    const stored = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(stored).toHaveLength(1)
  })

  it('conserva una aceptación después de recargar y no la muestra pendiente', async () => {
    const user = userEvent.setup()
    localStorage.setItem('mediconecta_mock_solicitudes', JSON.stringify([{
      solicitudId: 'S-ACCEPT1',
      pacienteId: 'P-TEST0001',
      pacienteNombre: 'Paciente Persistente',
      tipo: 'cita',
      motivo: 'Consulta persistente',
      sintomas: [],
      prioridad: 'media',
      estado: 'pendiente',
      creado: '2026-12-13T12:00:00.000Z',
    }]))

    const firstView = renderApp('#/medico')
    await user.click(await screen.findByRole('button', { name: 'Aceptar solicitud' }))
    expect(await screen.findByText('No hay solicitudes pendientes.')).toBeInTheDocument()

    firstView.unmount()
    window.location.hash = '#/medico'
    renderApp('#/medico')

    expect(await screen.findByText('No hay solicitudes pendientes.')).toBeInTheDocument()
    const stored = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(stored[0].estado).toBe('aceptada')
  })

  it('muestra un error comprensible ante almacenamiento inválido', async () => {
    localStorage.setItem('mediconecta_mock_solicitudes', '{dato-invalido')
    renderApp('#/medico')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos leer los datos de demostración')
  })

  it('muestra un error comprensible si no puede escribirse el almacenamiento', async () => {
    const user = userEvent.setup()
    const originalSetItem = Storage.prototype.setItem
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) {
      if (key === 'mediconecta_mock_solicitudes') {
        throw new DOMException('Storage blocked', 'QuotaExceededError')
      }
      return originalSetItem.call(this, key, value)
    })

    renderApp('#/paciente')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Datos del paciente' })
    await user.type(screen.getByRole('textbox', { name: 'Nombre ficticio' }), 'Paciente Sin Guardar')
    await user.type(screen.getByRole('spinbutton', { name: 'Edad' }), '30')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: '¿Qué necesitás hacer?' })
    await user.click(screen.getByRole('radio', { name: /Cita médica/i }))
    await user.type(screen.getByRole('textbox', { name: 'Motivo' }), 'No debe perderse')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Síntomas' })
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Revisá tus datos' })
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos guardar los datos de demostración')
    setItemSpy.mockRestore()
  })
})
