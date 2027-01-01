import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './fonts.css'
import './app.css'
import App from './App'
import { BASE, LANG, remember, speak } from './i18n'
document.documentElement.lang = LANG
document.documentElement.classList.add('app', LANG)
// somebody who chose Hindi last time gets it again, unless this address says something else on purpose
if (LANG === 'en' && remember('lang') === 'hi') speak('hi')
else
  createRoot(document.getElementById('root')!).render(
    <BrowserRouter basename={BASE}>
      <App />
    </BrowserRouter>,
  )
