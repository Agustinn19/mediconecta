import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.clearAllMocks()
})

if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

globalThis.fetch = vi.fn(async () => ({ ok: false, status: 404, text: async () => '' }))

window.requestAnimationFrame = window.requestAnimationFrame || ((callback) => window.setTimeout(callback, 0))
window.cancelAnimationFrame = window.cancelAnimationFrame || window.clearTimeout

if (!window.speechSynthesis) {
  window.speechSynthesis = {
    cancel: vi.fn(),
    speak: vi.fn(),
  }
}
