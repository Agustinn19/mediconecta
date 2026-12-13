import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'

export default function Header({ t, apiConfig, isSpeaking, onSpeak, onStopSpeech }) {
  const mainText = typeof document !== 'undefined' ? document.querySelector('main')?.innerText : ''

  return (
    <header className="app-header">
      <NavLink className="brand" to="/paciente" aria-label={`${t.appName} — ${t.patientArea}`}>
        <span className="brand-mark"><Icon name="heart" size={22} /></span>
        <span>MediConecta</span>
      </NavLink>

      <nav className="top-nav" aria-label={t.mainNavigation}>
        <NavLink to="/paciente" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.patientArea}
        </NavLink>
        <NavLink to="/medico" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.medicalArea}
        </NavLink>
      </nav>

      <div className="header-actions">
        {apiConfig.isMock && <span className="mode-badge">{t.mockMode}</span>}
        <button
          type="button"
          className="icon-button"
          onClick={isSpeaking ? onStopSpeech : () => onSpeak(mainText || document.title)}
          aria-label={isSpeaking ? t.stopListening : t.listen}
          title={isSpeaking ? t.stopListening : t.listen}
          aria-pressed={isSpeaking}
        >
          <Icon name="speaker" />
        </button>
      </div>
    </header>
  )
}
