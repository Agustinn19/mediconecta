import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../app-context.jsx'
import Icon from '../components/Icon.jsx'
import { apiConfig, consultarPaciente, crearSolicitud, registrarPaciente } from '../api.js'

const initialData = {
  pacienteId: '',
  nombre: '',
  edad: '',
  telefono: '',
  tipo: '',
  motivo: '',
  sintomas: [],
}

export default function PatientPage() {
  const { t, language, setLanguage, fontScale, setFontScale, highContrast, setHighContrast } = useApp()
  const [step, setStep] = useState(1)
  const [data, setData] = useState(initialData)
  const [errors, setErrors] = useState({})
  const [symptoms, setSymptoms] = useState([])
  const [catalogState, setCatalogState] = useState('loading')
  const [result, setResult] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lookupId, setLookupId] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const lookupInFlightRef = useRef(false)
  const submitInFlightRef = useRef(false)

  useEffect(() => {
    let active = true
    async function loadCatalog() {
      try {
        const catalogUrl = `${import.meta.env.BASE_URL || '/'}data/sintomas.json`.replace(/\/\/data/, '/data')
        const response = await fetch(catalogUrl)
        if (!response.ok) {
          if (active) setCatalogState('missing')
          return
        }
        const catalog = await response.json()
        if (active) {
          setSymptoms(Array.isArray(catalog) ? catalog : catalog.sintomas || [])
          setCatalogState('ready')
        }
      } catch {
        if (active) setCatalogState('missing')
      }
    }
    loadCatalog()
    return () => { active = false }
  }, [])

  const progress = useMemo(() => (step / 6) * 100, [step])

  function update(field, value) {
    setData((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  async function lookupPatient() {
    if (lookupLoading || lookupInFlightRef.current) return

    const id = lookupId.trim()
    if (!id) {
      setLookupError(t.validationPatientIdRequired)
      return
    }
    if (!/^P-[A-Za-z0-9]{8}$/.test(id)) {
      setLookupError(t.validationPatientIdFormat)
      return
    }

    setLookupLoading(true)
    setLookupError('')
    lookupInFlightRef.current = true
    try {
      const paciente = await consultarPaciente(id)
      setData((current) => ({
        ...current,
        pacienteId: paciente.pacienteId || id,
        nombre: paciente.nombre || '',
        edad: paciente.edad !== undefined ? String(paciente.edad) : '',
        telefono: paciente.telefono || '',
      }))
    } catch (error) {
      setData((current) => ({ ...current, pacienteId: '' }))
      if (error?.code === 'PACIENTE_NO_ENCONTRADO') {
        setLookupError(t.patientNotFound)
      } else {
        setLookupError(error?.mensaje || error?.message || t.patientLookupServiceError)
      }
    } finally {
      setLookupLoading(false)
      lookupInFlightRef.current = false
      submitInFlightRef.current = false
      setErrors({})
    }
  }

  function toggleSymptom(code) {
    setData((current) => ({
      ...current,
      sintomas: current.sintomas.includes(code)
        ? current.sintomas.filter((item) => item !== code)
        : [...current.sintomas, code],
    }))
  }

  function validateStep() {
    const nextErrors = {}
    if (step === 2) {
      if (!data.nombre.trim()) nextErrors.nombre = t.validationName
      const age = data.edad === '' ? NaN : Number(data.edad)
      if (!Number.isInteger(age) || age < 0 || age > 120) nextErrors.edad = t.validationAge
      if (data.telefono.trim() && !/^555-01\d{2}$/.test(data.telefono.trim())) {
        nextErrors.telefono = t.validationPhone
      }
    }
    if (step === 3) {
      if (!data.tipo) nextErrors.tipo = t.validationType
      if (!data.motivo.trim()) nextErrors.motivo = t.validationReasonRequired
      if (data.motivo.trim().length > 300) nextErrors.motivo = t.validationReason
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function nextStep() {
    if (step < 6 && validateStep()) setStep((current) => current + 1)
  }

  function previousStep() {
    setErrors({})
    setStep((current) => Math.max(1, current - 1))
  }

  function reset() {
    setData(initialData)
    setLookupId('')
    setLookupError('')
    setLookupLoading(false)
    setErrors({})
    setResult(null)
    setSubmitError('')
    setStep(1)
  }

  async function submit() {
    if (submitting || submitInFlightRef.current) return
    submitInFlightRef.current = true
    setSubmitting(true)
    setSubmitError('')
    try {
      let pacienteId = data.pacienteId
      if (!pacienteId) {
        const paciente = await registrarPaciente({
          nombre: data.nombre.trim(),
          edad: Number(data.edad),
          idioma: language,
          telefono: data.telefono.trim() || undefined,
        })
        pacienteId = paciente.pacienteId
      }
      const request = await crearSolicitud({
        pacienteId,
        pacienteNombre: data.nombre.trim(),
        tipo: data.tipo,
        motivo: data.motivo.trim(),
        sintomas: data.sintomas,
      })
      setResult(request)
      setStep(6)
      requestAnimationFrame(() => document.querySelector('.confirmation-card')?.focus())
    } catch (error) {
      setSubmitError(error?.mensaje || error?.message || t.validationService)
    } finally {
      submitInFlightRef.current = false
      setSubmitting(false)
    }
  }

  const selectedSymptoms = symptoms.filter((symptom) => data.sintomas.includes(symptom.codigo))

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement
      const tag = active?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      document.querySelector('#step-title')?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [step])

  return (
    <div className="patient-shell">
      <aside className="progress-panel" aria-label={t.progress}>
        <div className="progress-heading" aria-live="polite" aria-atomic="true">
          <span>{t.step} {step} {t.of} 6</span>
          <strong>{Math.round(progress)}%</strong>
        </div>
        <div className="progress-track" role="progressbar" aria-label={t.progress} aria-valuemin="1" aria-valuemax="6" aria-valuenow={step} aria-valuetext={`${t.step} ${step} ${t.of} 6`}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <ol className="step-list">
          {[
            t.step1Title,
            t.step2Title,
            t.step3Title,
            t.step4Title,
            t.step5Title,
            t.step6Title,
          ].map((label, index) => (
            <li key={label} aria-current={index + 1 === step ? 'step' : undefined} className={index + 1 === step ? 'current' : index + 1 < step ? 'complete' : ''}>
              <span>{index + 1 < step ? <Icon name="check" size={14} /> : index + 1}</span>
              <span>{label}</span>
            </li>
          ))}
        </ol>
      </aside>

      <section className="step-card" aria-labelledby="step-title">
        {step === 1 && (
          <>
            <StepHeading icon="user" title={t.step1Title} description={t.step1Description} />
            <fieldset className="choice-fieldset">
              <legend>{t.language}</legend>
              <div className="segmented-options">
                <label className={language === 'es' ? 'option-card selected' : 'option-card'}>
                  <input type="radio" name="language" value="es" checked={language === 'es'} onChange={() => setLanguage('es')} />
                  <span><strong>Español</strong></span>
                </label>
                <label className={language === 'en' ? 'option-card selected' : 'option-card'}>
                  <input type="radio" name="language" value="en" checked={language === 'en'} onChange={() => setLanguage('en')} />
                  <span><strong>English</strong></span>
                </label>
              </div>
            </fieldset>

            <div className="accessibility-controls">
              <div>
                <span className="control-label">{t.textSize}</span>
                <div className="button-group">
                  <button type="button" className="secondary-button" onClick={() => setFontScale((value) => Math.max(.85, +(value - .15).toFixed(2)))} disabled={fontScale <= .85} aria-label={`A− — ${t.smaller}`}>A−</button>
                  <button type="button" className="secondary-button" onClick={() => setFontScale((value) => Math.min(1.45, +(value + .15).toFixed(2)))} disabled={fontScale >= 1.45} aria-label={`A+ — ${t.larger}`}>A+</button>
                </div>
              </div>
              <label className="switch-control">
                <span>{t.highContrast}</span>
                <input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} />
                <span className="switch" aria-hidden="true" />
              </label>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <StepHeading icon="clipboard" title={t.step2Title} description={t.step2Description} />
            <div className="form-grid patient-data-grid">
              <div className="field">
                <label htmlFor="patient-name">{t.name}</label>
                <input id="patient-name" readOnly={Boolean(data.pacienteId)} value={data.nombre} onChange={(event) => update('nombre', event.target.value)} placeholder={t.namePlaceholder} aria-invalid={Boolean(errors.nombre)} aria-describedby={errors.nombre ? 'patient-name-error' : undefined} />
                {errors.nombre && <p id="patient-name-error" className="field-error" role="alert">{errors.nombre}</p>}
              </div>
              <div className="field">
                <label htmlFor="patient-age">{t.age}</label>
                <input id="patient-age" readOnly={Boolean(data.pacienteId)} type="number" min="0" max="120" inputMode="numeric" value={data.edad} onChange={(event) => update('edad', event.target.value)} placeholder={t.agePlaceholder} aria-invalid={Boolean(errors.edad)} aria-describedby={errors.edad ? 'patient-age-error' : undefined} />
                {errors.edad && <p id="patient-age-error" className="field-error" role="alert">{errors.edad}</p>}
              </div>
              <div className="field">
                <label htmlFor="patient-phone">{t.phone}</label>
                <input id="patient-phone" readOnly={Boolean(data.pacienteId)} type="tel" inputMode="tel" maxLength="20" value={data.telefono} onChange={(event) => update('telefono', event.target.value)} placeholder={t.phonePlaceholder} aria-invalid={Boolean(errors.telefono)} aria-describedby={errors.telefono ? 'patient-phone-error' : 'patient-phone-help'} />
                <span id="patient-phone-help" className="field-help">{t.phoneHelp}</span>
                {errors.telefono && <p id="patient-phone-error" className="field-error" role="alert">{errors.telefono}</p>}
              </div>
            </div>

            <div className="patient-lookup" role="group" aria-labelledby="patient-lookup-title" aria-busy={lookupLoading}>
              <div className="patient-lookup-heading">
                <div>
                  <h2 id="patient-lookup-title">{t.patientIdLookupTitle}</h2>
                  <p>{t.patientIdLookupDescription}</p>
                </div>
              </div>
              <div className="patient-lookup-controls">
                <div className="field">
                  <label htmlFor="patient-id">{t.patientId}</label>
                  <input
                    id="patient-id"
                    value={lookupId}
                    onChange={(event) => {
                      setLookupId(event.target.value)
                      setLookupError('')
                      setData((current) => ({
                        ...current,
                        pacienteId: '',
                        nombre: '',
                        edad: '',
                        telefono: '',
                      }))
                    }}
                    placeholder={t.patientIdPlaceholder}
                    aria-invalid={Boolean(lookupError)}
                    aria-describedby={lookupError ? 'patient-id-error' : 'patient-id-help'}
                    disabled={lookupLoading}
                  />
                  <span id="patient-id-help" className="field-help">{t.patientIdHelp}</span>
                  {lookupError && <p id="patient-id-error" className="field-error" role="alert">{lookupError}</p>}
                </div>
                <button
                  type="button"
                  className="secondary-button lookup-button"
                  onClick={lookupPatient}
                  disabled={lookupLoading}
                  aria-busy={lookupLoading}
                >
                  {lookupLoading ? t.searchingPatient : t.lookupPatient}
                </button>
              </div>
              {lookupLoading && <p className="loading-state" role="status">{t.searchingPatient}</p>}
              {data.pacienteId && (
                <div className="notice-card success" role="status">
                  <Icon name="check" />
                  <div>
                    <strong>{t.patientFound}</strong>
                    <p>{data.nombre} · {data.edad} · {data.pacienteId}</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <StepHeading icon="calendar" title={t.step3Title} description={t.step3Description} />
            <fieldset className="choice-fieldset">
              <legend className="sr-only">{t.requestType}</legend>
              <div className="request-options">
                <label className={data.tipo === 'cita' ? 'option-card large selected' : 'option-card large'}>
                  <input type="radio" name="request-type" value="cita" checked={data.tipo === 'cita'} onChange={() => update('tipo', 'cita')} />
                  <span className="option-icon"><Icon name="calendar" size={26} /></span>
                  <span><strong>{t.appointment}</strong><small>{t.appointmentDescription}</small></span>
                </label>
                <label className={data.tipo === 'tramite' ? 'option-card large selected' : 'option-card large'}>
                  <input type="radio" name="request-type" value="tramite" checked={data.tipo === 'tramite'} onChange={() => update('tipo', 'tramite')} />
                  <span className="option-icon"><Icon name="clipboard" size={26} /></span>
                  <span><strong>{t.process}</strong><small>{t.processDescription}</small></span>
                </label>
              </div>
              {errors.tipo && <p className="field-error" role="alert">{errors.tipo}</p>}
            </fieldset>
            <div className="field">
              <label htmlFor="request-reason">{t.reason}</label>
              <textarea id="request-reason" rows="4" maxLength="300" required value={data.motivo} onChange={(event) => update('motivo', event.target.value)} placeholder={t.reasonPlaceholder} aria-invalid={Boolean(errors.motivo)} aria-describedby={errors.motivo ? 'request-reason-error' : 'request-reason-help'} />
              <span id="request-reason-help" className="character-count">{data.motivo.length}/300</span>
              {errors.motivo && <p id="request-reason-error" className="field-error" role="alert">{errors.motivo}</p>}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <StepHeading icon="heart" title={t.step4Title} description={t.step4Description} />
            {catalogState === 'loading' && <p className="loading-state" role="status">{t.loading}</p>}
            {catalogState === 'missing' && (
              <div className="notice-card" role="status">
                <Icon name="alert" />
                <div><strong>{t.catalogMissingTitle}</strong><p>{t.catalogMissingDescription}</p></div>
              </div>
            )}
            {catalogState === 'ready' && symptoms.length === 0 && (
              <p className="empty-copy">{t.catalogEmptyDescription}</p>
            )}
            {catalogState === 'ready' && symptoms.length > 0 && (
              <fieldset className="choice-fieldset">
                <legend className="sr-only">{t.symptoms}</legend>
                <div className="symptom-grid">
                  {symptoms.map((symptom) => {
                    const code = symptom.codigo
                    const label = language === 'en' && symptom.nombre_en ? symptom.nombre_en : symptom.nombre
                    return (
                      <label key={code} className={data.sintomas.includes(code) ? 'symptom-option selected' : 'symptom-option'}>
                        <input type="checkbox" checked={data.sintomas.includes(code)} onChange={() => toggleSymptom(code)} />
                        <span>{label || code}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )}
          </>
        )}

        {step === 5 && (
          <>
            <StepHeading icon="check" title={t.step5Title} description={t.step5Description} />
            <dl className="review-list">
              {data.pacienteId && <div><dt>{t.patientId}</dt><dd>{data.pacienteId}</dd></div>}
              <div><dt>{t.name}</dt><dd>{data.nombre}</dd></div>
              <div><dt>{t.age}</dt><dd>{data.edad}</dd></div>
              <div><dt>{t.language}</dt><dd>{language === 'en' ? t.english : t.spanish}</dd></div>
              <div><dt>{t.phone}</dt><dd>{data.telefono || t.notAvailable}</dd></div>
              <div><dt>{t.requestType}</dt><dd>{data.tipo === 'cita' ? t.appointment : t.process}</dd></div>
              <div><dt>{t.reason}</dt><dd>{data.motivo || t.notAvailable}</dd></div>
              <div>
                <dt>{t.symptoms}</dt>
                <dd>{selectedSymptoms.length ? selectedSymptoms.map((item) => language === 'en' && item.nombre_en ? item.nombre_en : item.nombre).join(', ') : t.noneSelected}</dd>
              </div>
            </dl>
            {submitError && <div className="notice-card error" role="alert"><Icon name="alert" /><p>{submitError}</p></div>}
            <p className="medical-warning">{t.medicalWarning}</p>
          </>
        )}

        {step === 6 && (
          <div className="confirmation-card" tabIndex="-1" role="status" aria-live="polite">
            <span className="success-mark"><Icon name="check" size={34} /></span>
            <StepHeading title={t.step6Title} description={t.step6Description} />
            {result && (
              <dl className="result-list">
                <div><dt>{t.requestId}</dt><dd>{result.solicitudId}</dd></div>
                {result.prioridad && <div><dt>{t.priority}</dt><dd className={`priority-badge ${result.prioridad}`}>{t[result.prioridad] || result.prioridad}</dd></div>}
                {Object.prototype.hasOwnProperty.call(result, 'puntaje') && <div><dt>{t.score}</dt><dd>{result.puntaje}</dd></div>}
              </dl>
            )}
            {result?.mensaje && <p className="confirmation-message">{result.mensaje}</p>}
            {apiConfig.isMock && result && <p className="mock-note">{t.mockPriorityNote}</p>}
            <p className="medical-warning">{t.medicalWarning}</p>
          </div>
        )}

        <div className="step-actions">
          {step === 1 ? (
            <button type="button" className="text-button" onClick={reset}>{t.cancel}</button>
          ) : step === 6 ? (
            <div className="confirmation-actions">
              <button type="button" className="back-button" onClick={previousStep}><Icon name="back" />{t.back}</button>
              <button type="button" className="text-button" onClick={reset}>{t.restart}</button>
            </div>
          ) : (
            <button type="button" className="back-button" onClick={previousStep}><Icon name="back" />{t.back}</button>
          )}

          {step < 5 && (
            <button type="button" className="primary-button" onClick={nextStep}>{t.continue}<Icon name="arrow" /></button>
          )}
          {step === 5 && (
            <button type="button" className="primary-button" onClick={submit} disabled={submitting} aria-busy={submitting}>{submitting ? t.loading : t.send}<Icon name="arrow" /></button>
          )}
        </div>
      </section>
    </div>
  )
}

function StepHeading({ icon, title, description }) {
  return (
    <div className="step-heading">
      {icon && <span className="heading-icon"><Icon name={icon} size={24} /></span>}
      <div><h1 id="step-title" tabIndex="-1">{title}</h1>{description && <p>{description}</p>}</div>
    </div>
  )
}
