import { createRoot } from 'react-dom/client'
import App from './App'

const theme = window.matchMedia('(prefers-color-scheme: dark)')
const updateTheme = () => document.documentElement.classList.toggle('dark', theme.matches)
updateTheme()
theme.addEventListener('change', updateTheme)
createRoot(document.getElementById('root')!).render(<App />)
