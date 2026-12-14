import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HashRouter } from 'react-router-dom'

const apiMocks = vi.hoisted(() => ({
  consultarPaciente: vi.fn(),
}))

vi.mock('../api.js', () => ({
  apiConfig: { isMock: false, baseUrl: 'https://api.example.test' },
  consultarPaciente: apiMocks.consultarPaciente,
  registrarPaciente: vi.fn(),
  crearSolicitud: vi.fn(),
}))

import App from '../App.jsx'

function renderPatient() {
  window.location.hash = '#/paciente'
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  apiMocks.consultarPaciente.mockReset()
})

describe('consulta de paciente por identificador', () => {
  it('muestra carga y evita envíos duplicados mientras consulta', async () => {
    const user = userEvent.setup()
    let resolveLookup
    apiMocks.consultarPaciente.mockImplementation(() => new Promise((resolve) => {
      resolveLookup = resolve
    }))

    renderPatient()
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.type(screen.getByRole('textbox', { name: 'Identificador del paciente' }), 'P-TEST0001')

    const button = screen.getByRole('button', { name: 'Consultar paciente' })
    await user.click(button)

    expect(screen.getByRole('button', { name: 'Consultando paciente…' })).toBeDisabled()
    expect(apiMocks.consultarPaciente).toHaveBeenCalledTimes(1)

    resolveLookup({
      pacienteId: 'P-TEST0001',
      nombre: 'Paciente Existente',
      edad: 35,
      idioma: 'es',
      telefono: '555-0100',
    })

    await waitFor(() => {
      expect(screen.getByText('Paciente encontrado')).toBeInTheDocument()
    })
  })

  it('muestra un error comprensible cuando el servicio falla', async () => {
    const user = userEvent.setup()
    apiMocks.consultarPaciente.mockRejectedValue({
      code: 'ERROR_CONEXION',
      mensaje: 'No pudimos consultar al paciente. Intentá nuevamente.',
    })

    renderPatient()
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await screen.findByRole('heading', { name: 'Datos del paciente' })
    const idInput = screen.getByRole('textbox', { name: 'Identificador del paciente' })
    await user.type(idInput, 'P-TEST0002')
    expect(idInput).toHaveValue('P-TEST0002')
    await user.click(screen.getByRole('button', { name: 'Consultar paciente' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar al paciente')
  })
})
