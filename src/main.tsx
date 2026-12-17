import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Surface any uncaught error so a blank screen is never silent.
function showError(err: unknown) {
  let el = document.getElementById('err-overlay')
  if (!el) {
    el = document.createElement('pre')
    el.id = 'err-overlay'
    el.style.cssText =
      'position:fixed;inset:0;z-index:2147483647;margin:0;padding:16px;background:#1a0000;color:#ff9d9d;' +
      'white-space:pre-wrap;overflow:auto;font:13px/1.5 ui-monospace,monospace'
    document.body.appendChild(el)
  }
  el.textContent += '\n\n' + (err instanceof Error ? err.stack || err.message : String(err))
}

window.addEventListener('error', (e) => showError(e.error ?? e.message))
window.addEventListener('unhandledrejection', (e) => showError(e.reason))

createRoot(document.getElementById('root')!).render(<App />)
