import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// ?changes in the URL shows each change's number on the page (see CHANGES.md).
if (new URLSearchParams(location.search).has('changes')) document.documentElement.dataset.changes = ''

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
