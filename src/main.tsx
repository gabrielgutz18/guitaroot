import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startSync } from './lib/sync.ts'

// the desktop app keeps progress on this PC only
if (import.meta.env.MODE !== 'desktop') startSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
