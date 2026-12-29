import { createRoot } from 'react-dom/client'
import 'zoxui/styles.css'
import App from './App'

const scheme = window.matchMedia('(prefers-color-scheme: dark)')
const syncTheme = () => document.documentElement.classList.toggle('dark', scheme.matches)
syncTheme()
scheme.addEventListener('change', syncTheme)
createRoot(document.getElementById('root')!).render(<App />)
