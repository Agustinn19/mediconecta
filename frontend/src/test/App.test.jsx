import { describe, expect, it, beforeEach, vi } from 'vitest'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HashRouter } from 'react-router-dom'
import App from '../App.jsx'

function renderApp(hash) {
  window.location.hash = hash
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  window.location.hash = '#/paciente'
  vi.mocked(fetch).mockResolvedValue({ ok: false, status: 404, text: async () => '' })
})

describe('asistente del paciente', () => {
  it('renderiza el paso inicial y los controles accesibles', () => {
    renderApp('#/paciente')

    expect(screen.getByRole('heading', { name: 'Configura tu experiencia' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Español' })).toBeChecked()
    expect(screen.getByRole('button', { name: /Disminuir tamaño de letra/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Aumentar tamaño de letra/i })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Alto contraste' })).toBeInTheDocument()
  })

  it('permite activar Continuar con teclado y cambia el paso', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    const continueButton = screen.getByRole('button', { name: 'Continuar' })
    continueButton.focus()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('heading', { name: 'Datos del paciente' })).toBeInTheDocument()
  })

  it('aplica idioma, tamaño de letra y alto contraste', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('radio', { name: 'English' }))
    expect(document.documentElement).toHaveAttribute('lang', 'en')
    expect(screen.getByRole('heading', { name: 'Set up your experience' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Increase text size/i }))
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1.15')

    await user.click(screen.getByRole('checkbox', { name: 'High contrast' }))
    expect(document.documentElement).toHaveClass('high-contrast')
  })

  it('valida nombre y edad obligatorios', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByText('Ingresá un nombre ficticio.')).toBeInTheDocument()
    expect(screen.getByText('Ingresá una edad válida entre 0 y 120.')).toBeInTheDocument()
  })

  it('conserva datos al retroceder y muestra revisión antes de enviar', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.type(screen.getByRole('textbox', { name: 'Nombre ficticio' }), 'Paciente Prueba')
    await user.type(screen.getByRole('spinbutton', { name: 'Edad' }), '35')
    await user.type(screen.getByRole('textbox', { name: 'Teléfono ficticio' }), '555-0100')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    await user.click(screen.getByRole('radio', { name: /Cita médica/i }))
    await user.type(screen.getByRole('textbox', { name: 'Motivo' }), 'Consulta ficticia')
    await user.click(screen.getByRole('button', { name: 'Atrás' }))

    expect(screen.getByRole('textbox', { name: 'Nombre ficticio' })).toHaveValue('Paciente Prueba')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByRole('textbox', { name: 'Motivo' })).toHaveValue('Consulta ficticia')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Catálogo de síntomas pendiente')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByRole('heading', { name: 'Revisá tus datos' })).toBeInTheDocument()
    expect(screen.getByText('Paciente Prueba')).toBeInTheDocument()
    expect(screen.getByText('Consulta ficticia')).toBeInTheDocument()
  })

  it('envía una solicitud mock y muestra la confirmación', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Datos del paciente' })
    await user.type(screen.getByRole('textbox', { name: 'Nombre ficticio' }), 'Paciente Demo')
    await user.type(screen.getByRole('spinbutton', { name: 'Edad' }), '35')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: '¿Qué necesitás hacer?' })
    await user.click(screen.getByRole('radio', { name: /Trámite/i }))
    await user.type(screen.getByRole('textbox', { name: 'Motivo' }), 'Trámite ficticio')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Síntomas' })
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Revisá tus datos' })
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

    expect(await screen.findByRole('heading', { name: 'Solicitud enviada' })).toBeInTheDocument()
    expect(screen.getByText('media')).toBeInTheDocument()
    expect(screen.getByText('Tu solicitud fue registrada.')).toBeInTheDocument()

    const stored = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(stored).toHaveLength(1)
    expect(stored[0].tipo).toBe('tramite')
  })

  it('consulta un paciente mock existente y muestra sus datos', async () => {
    const user = userEvent.setup()
    localStorage.setItem('mediconecta_mock_pacientes', JSON.stringify([{
      pacienteId: 'P-TEST0001',
      nombre: 'Paciente Existente',
      edad: 42,
      idioma: 'es',
      telefono: '555-0100',
    }]))

    renderApp('#/paciente')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Datos del paciente' })

    const idInput = screen.getByRole('textbox', { name: 'Identificador del paciente' })
    await user.type(idInput, 'P-TEST0001')
    expect(idInput).toHaveValue('P-TEST0001')
    await user.click(screen.getByRole('button', { name: 'Consultar paciente' }))

    expect(await screen.findByText('Paciente encontrado')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nombre ficticio' })).toHaveValue('Paciente Existente')
    expect(screen.getByRole('spinbutton', { name: 'Edad' })).toHaveValue(42)
    expect(screen.getByRole('textbox', { name: 'Teléfono ficticio' })).toHaveValue('555-0100')
  })

  it('muestra error cuando el paciente mock no existe', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.type(screen.getByRole('textbox', { name: 'Identificador del paciente' }), 'P-NOEXIST1')
    await user.click(screen.getByRole('button', { name: 'Consultar paciente' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos ese paciente')
  })

  it('valida el campo de identificador vacío', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Consultar paciente' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresá el identificador del paciente')
  })

  it('valida el formato del identificador cuando está incompleto', async () => {
    const user = userEvent.setup()
    renderApp('#/paciente')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.type(screen.getByRole('textbox', { name: 'Identificador del paciente' }), '1234')
    await user.click(screen.getByRole('button', { name: 'Consultar paciente' }))

    expect(screen.getByRole('alert')).toHaveTextContent('P- seguido de ocho caracteres')
  })
})

describe('panel médico', () => {
  it('renderiza solicitudes pendientes y prioridad en texto', async () => {
    localStorage.setItem('mediconecta_mock_solicitudes', JSON.stringify([{
      solicitudId: 'S-TEST0001',
      pacienteId: 'P-TEST0001',
      pacienteNombre: 'Paciente Demo',
      tipo: 'cita',
      motivo: 'Consulta ficticia',
      sintomas: [],
      prioridad: 'alta',
      estado: 'pendiente',
      creado: '2026-12-13T12:00:00.000Z',
    }]))

    renderApp('#/medico')

    expect(await screen.findByText('Paciente Demo')).toBeInTheDocument()
    expect(screen.getByText('alta')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver detalles' })).toBeInTheDocument()
  })

  it('muestra el estado vacío cuando no existen solicitudes', async () => {
    localStorage.setItem('mediconecta_mock_solicitudes', '[]')
    renderApp('#/medico')

    expect(await screen.findByText('No hay solicitudes pendientes.')).toBeInTheDocument()
  })

  it('acepta una solicitud mock y actualiza la lista', async () => {
    const user = userEvent.setup()
    localStorage.setItem('mediconecta_mock_solicitudes', JSON.stringify([{
      solicitudId: 'S-TEST0002',
      pacienteId: 'P-TEST0002',
      pacienteNombre: 'Paciente Aceptar',
      tipo: 'tramite',
      motivo: 'Trámite ficticio',
      sintomas: [],
      prioridad: 'media',
      estado: 'pendiente',
      creado: '2026-12-13T12:00:00.000Z',
    }]))

    renderApp('#/medico')

    expect(await screen.findByText('Paciente Aceptar')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Aceptar solicitud' }))

    expect(await screen.findByText('No hay solicitudes pendientes.')).toBeInTheDocument()
    const stored = JSON.parse(localStorage.getItem('mediconecta_mock_solicitudes'))
    expect(stored[0].estado).toBe('aceptada')
  })

  it('abre el detalle y permite cerrarlo con Escape', async () => {
    const user = userEvent.setup()
    localStorage.setItem('mediconecta_mock_solicitudes', JSON.stringify([{
      solicitudId: 'S-TEST0003',
      pacienteId: 'P-TEST0003',
      pacienteNombre: 'Paciente Detalle',
      tipo: 'cita',
      motivo: 'Detalle ficticio',
      sintomas: [],
      prioridad: 'baja',
      estado: 'pendiente',
      creado: '2026-12-13T12:00:00.000Z',
    }]))

    renderApp('#/medico')

    await user.click(await screen.findByRole('button', { name: 'Ver detalles' }))
    const dialog = screen.getByRole('dialog', { name: 'Paciente Detalle' })
    expect(within(dialog).getByText('Detalle ficticio')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('actualiza automáticamente después de 10 segundos y limpia al desmontar', async () => {
    vi.useFakeTimers()
    const clearIntervalSpy = vi.spyOn(window, 'clearInterval')
    localStorage.setItem('mediconecta_mock_solicitudes', JSON.stringify([{
      solicitudId: 'S-REFRESH1',
      pacienteId: 'P-REFRESH1',
      pacienteNombre: 'Paciente Inicial',
      tipo: 'cita',
      motivo: 'Consulta inicial',
      sintomas: [],
      prioridad: 'media',
      estado: 'pendiente',
      creado: '2026-12-13T12:00:00.000Z',
    }]))

    const view = renderApp('#/medico')
    await act(async () => {
      await Promise.resolve()
    })
    expect(screen.getByText('Paciente Inicial')).toBeInTheDocument()

    localStorage.setItem('mediconecta_mock_solicitudes', JSON.stringify([{
      solicitudId: 'S-REFRESH2',
      pacienteId: 'P-REFRESH2',
      pacienteNombre: 'Paciente Actualizado',
      tipo: 'tramite',
      motivo: 'Trámite actualizado',
      sintomas: [],
      prioridad: 'alta',
      estado: 'pendiente',
      creado: '2026-12-13T12:01:00.000Z',
    }]))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000)
    })

    expect(screen.getByText('Paciente Actualizado')).toBeInTheDocument()
    view.unmount()
    expect(clearIntervalSpy).toHaveBeenCalled()
    vi.useRealTimers()
  })
})
