import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import PatientPage from './pages/PatientPage.jsx'
import MedicalPage from './pages/MedicalPage.jsx'
import es from './i18n/es.json'
import en from './i18n/en.json'
import { apiConfig } from './api.js'

const AppContext = createContext(null)

export function useApp() {
  return useContext(AppContext)
}

export default function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem('mc_language') || 'es')
  const [fontScale, setFontScale] = useState(() => Number(localStorage.getItem('mc_fontScale')) || 1)
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('mc_contrast') === 'true')
  const [isSpeaking, setIsSpeaking] = useState(false)

  const dictionaries = useMemo(() => ({ es, en }), [])
  const t = dictionaries[language] || es

  useEffect(() => {
    localStorage.setItem('mc_language', language)
    document.documentElement.lang = language
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
  }, [language])

  useEffect(() => {
    localStorage.setItem('mc_fontScale', String(fontScale))
    document.documentElement.style.setProperty('--font-scale', fontScale)
  }, [fontScale])

  useEffect(() => {
    localStorage.setItem('mc_contrast', String(highContrast))
    document.documentElement.classList.toggle('high-contrast', highContrast)
  }, [highContrast])

  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  function speak(text) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language === 'en' ? 'en-US' : 'es-ES'
    utterance.rate = 0.92
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  const value = {
    language,
    setLanguage,
    fontScale,
    setFontScale,
    highContrast,
    setHighContrast,
    t,
  }

  return (
    <AppContext.Provider value={value}>
      <a className="skip-link" href="#main-content">{t.skipContent}</a>
      <Header
        t={t}
        apiConfig={apiConfig}
        isSpeaking={isSpeaking}
        onSpeak={speak}
        onStopSpeech={stopSpeech}
      />
      <main id="main-content" className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/paciente" replace />} />
          <Route path="/paciente" element={<PatientPage />} />
          <Route path="/medico" element={<MedicalPage />} />
          <Route path="*" element={<Navigate to="/paciente" replace />} />
        </Routes>
      </main>
    </AppContext.Provider>
  )
}
