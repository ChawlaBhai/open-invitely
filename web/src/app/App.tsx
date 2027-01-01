/** Every page of the site and where it lives. */
import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { t } from './i18n'
import Landing from './Landing'
import Missing from './Missing'
import { Toast } from './ui'
const Worlds = lazy(() => import('./Gallery')),
  OneWorld = lazy(() => import('./Gallery').then((m) => ({ default: m.OneWorld }))),
  Create = lazy(() => import('./Create')),
  Mine = lazy(() => import('./Mine')),
  Room = lazy(() => import('./Room')),
  Privacy = lazy(() => import('./Pages'))
function Top() {
  const { pathname } = useLocation(),
    how = useNavigationType()
  useEffect(() => {
    if (how !== 'POP') scrollTo(0, 0)
  }, [pathname])
  return null
}
export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        {t('Skip to the page', 'सीधे पन्ने पर जाइए')}
      </a>
      <Top />
      <Suspense fallback={<div className="wait-page" />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/worlds" element={<Worlds />} />
          <Route path="/worlds/:id" element={<OneWorld />} />
          <Route path="/create" element={<Create />} />
          <Route path="/mine" element={<Mine />} />
          <Route path="/e" element={<Room />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </Suspense>
      <Toast />
    </>
  )
}
