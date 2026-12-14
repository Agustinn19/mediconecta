import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../app-context.jsx'
import Icon from '../components/Icon.jsx'
import { aceptarSolicitud, consultarSolicitudesPendientes } from '../api.js'

const priorityRank = { alta: 0, high: 0, media: 1, medium: 1, baja: 2, low: 2 }

export default function MedicalPage() {
  const { t, language } = useApp()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [accepting, setAccepting] = useState('')
  const dialogRef = useRef(null)
  const previouslyFocusedRef = useRef(null)
  const inFlightRef = useRef(false)
  const latestRequestRef = useRef(0)
  const mountedRef = useRef(true)
  const hasLoadedRef = useRef(false)

  const loadRequests = useCallback(async (background = true) => {
    if (inFlightRef.current) return

    inFlightRef.current = true
    const requestId = ++latestRequestRef.current

    if (!background && !hasLoadedRef.current) setLoading(true)

    try {
      const response = await consultarSolicitudesPendientes()
      if (!mountedRef.current || requestId !== latestRequestRef.current) return

      const list = Array.isArray(response) ? response : response?.solicitudes || response?.items || []
      hasLoadedRef.current = true
      setRequests(list)
      setError('')
    } catch (loadError) {
      if (!mountedRef.current || requestId !== latestRequestRef.current) return
      setError(loadError?.mensaje || loadError?.message || t.apiUnavailable)
    } finally {
      inFlightRef.current = false
      if (mountedRef.current && requestId === latestRequestRef.current) {
        setLoading(false)
      }
    }
  }, [t.apiUnavailable])

  useEffect(() => {
    mountedRef.current = true
    void loadRequests(false)

    const intervalId = window.setInterval(() => {
      void loadRequests(true)
    }, 10000)

    return () => {
      mountedRef.current = false
      latestRequestRef.current += 1
      inFlightRef.current = false
      window.clearInterval(intervalId)
    }
  }, [loadRequests])

  async function acceptRequest(id) {
    setAccepting(id)
    setError('')
    try {
      await aceptarSolicitud(id)
      await loadRequests()
      setSelected(null)
    } catch (acceptError) {
      setError(acceptError?.mensaje || acceptError?.message || t.apiUnavailable)
    } finally {
      setAccepting('')
    }
  }

  const orderedRequests = useMemo(() => [...requests].sort((a, b) => {
    const rankDifference = (priorityRank[a.prioridad] ?? 99) - (priorityRank[b.prioridad] ?? 99)
    if (rankDifference !== 0) return rankDifference
    return new Date(b.creado || 0) - new Date(a.creado || 0)
  }), [requests])

  const counts = useMemo(() => ({
    pending: requests.filter((item) => item.estado === 'pendiente').length,
    accepted: requests.filter((item) => item.estado === 'aceptada').length,
    total: requests.length,
  }), [requests])

  function formatDate(value) {
    if (!value) return t.notAvailable
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return t.notAvailable
    return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  }

  function priorityLabel(priority) {
    return t[priority] || priority || t.notAvailable
  }

  useEffect(() => {
    if (!selected) return undefined

    previouslyFocusedRef.current = document.activeElement
    requestAnimationFrame(() => dialogRef.current?.querySelector('button')?.focus())

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelected(null)
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return

      const controls = Array.from(dialogRef.current.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      if (!controls.length) return
      const first = controls[0]
      const last = controls[controls.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      requestAnimationFrame(() => previouslyFocusedRef.current?.focus?.())
    }
  }, [selected])

  return (
    <div className="medical-shell">
      <section className="medical-heading">
        <div>
          <p className="eyebrow">MediConecta</p>
          <h1>{t.dashboardTitle}</h1>
          <p>{t.dashboardDescription}</p>
        </div>
        <button type="button" className="secondary-button refresh-button" onClick={loadRequests} disabled={loading} aria-busy={loading}>
          <Icon name="refresh" />{t.refresh}
        </button>
      </section>

      <section className="summary-grid" aria-label={t.summary} aria-live="polite">
        <SummaryCard icon="clipboard" label={t.pending} value={counts.pending} tone="amber" />
        <SummaryCard icon="check" label={t.accepted} value={counts.accepted} tone="green" />
        <SummaryCard icon="calendar" label={t.total} value={counts.total} tone="blue" />
      </section>

      {error && <div className="notice-card error" role="alert" aria-live="assertive"><Icon name="alert" /><p>{error}</p></div>}

      {loading ? (
        <div className="loading-card" role="status" aria-live="polite">{t.loading}</div>
      ) : orderedRequests.length === 0 ? (
        <div className="empty-card">
          <span className="empty-icon"><Icon name="check" size={28} /></span>
          <h2>{t.noRequests}</h2>
        </div>
      ) : (
        <div className="request-list">
          {orderedRequests.map((request) => (
            <article className="request-card" key={request.solicitudId}>
              <div className="request-main">
                <span className={`priority-dot ${request.prioridad || 'unknown'}`} aria-hidden="true" />
                <div>
                  <h2>{request.pacienteNombre || request.nombre || request.pacienteId || t.patient}</h2>
                  <p>{request.tipo === 'tramite' ? t.process : t.appointment}</p>
                </div>
              </div>
              <div className="request-meta">
                <span className={`priority-badge ${request.prioridad || 'unknown'}`}>{priorityLabel(request.prioridad)}</span>
                <span>{formatDate(request.creado)}</span>
                <span className="status-badge">{request.estado === 'aceptada' ? t.acceptedStatus : t.pendingStatus}</span>
              </div>
              <div className="request-actions">
                <button type="button" className="secondary-button" onClick={() => setSelected(request)}>{t.details}</button>
                {request.estado !== 'aceptada' && (
                  <button type="button" className="primary-button small" onClick={() => acceptRequest(request.solicitudId)} disabled={accepting === request.solicitudId}>
                    {accepting === request.solicitudId ? t.loading : t.accept}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelected(null)
        }}>
          <section ref={dialogRef} className="details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title">
            <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label={t.closeDetails}>×</button>
            <p className="eyebrow">{selected.solicitudId}</p>
            <h2 id="details-title">{selected.pacienteNombre || selected.nombre || selected.pacienteId}</h2>
            <dl className="review-list modal-list">
              <div><dt>{t.requestType}</dt><dd>{selected.tipo === 'tramite' ? t.process : t.appointment}</dd></div>
              <div><dt>{t.priority}</dt><dd><span className={`priority-badge ${selected.prioridad}`}>{priorityLabel(selected.prioridad)}</span></dd></div>
              <div><dt>{t.status}</dt><dd>{selected.estado === 'aceptada' ? t.acceptedStatus : t.pendingStatus}</dd></div>
              <div><dt>{t.date}</dt><dd>{formatDate(selected.creado)}</dd></div>
              <div><dt>{t.reason}</dt><dd>{selected.motivo || t.notAvailable}</dd></div>
              <div><dt>{t.symptoms}</dt><dd>{Array.isArray(selected.sintomas) && selected.sintomas.length ? selected.sintomas.join(', ') : t.noneSelected}</dd></div>
            </dl>
            {selected.alertaRoja && <div className="notice-card error" role="alert"><Icon name="alert" /><p>{t.emergencyAlert}</p></div>}
            {selected.estado !== 'aceptada' && (
              <button type="button" className="primary-button modal-action" onClick={() => acceptRequest(selected.solicitudId)} disabled={accepting === selected.solicitudId}>
                {accepting === selected.solicitudId ? t.loading : t.accept}
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ icon, label, value, tone }) {
  return (
    <article className="summary-card">
      <span className={`summary-icon ${tone}`}><Icon name={icon} size={22} /></span>
      <div><strong>{value}</strong><span>{label}</span></div>
    </article>
  )
}
