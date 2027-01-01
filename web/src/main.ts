/** One page, three lives: an invitation somebody opened, a preview inside a frame, or the site itself. Each loads only its own part. */
import './index.css'
// a part of the page that did not arrive (we were updating the site at that moment): one fresh try, never a loop
addEventListener('vite:preloadError', (e) => {
  const last = +(sessionStorage.getItem('again') ?? 0)
  if (Date.now() - last < 30_000) return
  sessionStorage.setItem('again', String(Date.now()))
  e.preventDefault()
  location.reload()
})
if (document.getElementById('inv')) import('./guest/start')
else if (/^\/frame\b/.test(location.pathname)) import('./guest/frame')
else import('./app/start')
