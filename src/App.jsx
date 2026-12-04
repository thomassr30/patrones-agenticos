import { useEffect, useState } from 'react'
import { ALL, BY } from './data/index.js'
import { useHash } from './lib/useHash.js'
import { useProgress } from './lib/progress.js'
import { useTheme } from './lib/useTheme.js'
import { useLocal } from './lib/useLocal.js'
import TopBar from './components/TopBar.jsx'
import Rail from './components/Rail.jsx'
import Palette from './components/Palette.jsx'
import Home from './pages/Home.jsx'
import Pattern from './pages/Pattern.jsx'
import Nomenclatura from './pages/Nomenclatura.jsx'
import Criterio from './pages/Criterio.jsx'
import Examen from './pages/Examen.jsx'
import Protocolos from './pages/Protocolos.jsx'
import Produccion from './pages/Produccion.jsx'
import Integrador from './pages/Integrador.jsx'
import Glosario from './pages/Glosario.jsx'

const typing = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)

export default function App() {
  const hash = useHash()
  const { done, toggle } = useProgress()
  const { theme, cycle } = useTheme()
  const [menu, setMenu] = useState(false)
  const [pal, setPal] = useState(false)
  const [last, setLast] = useLocal('cpa-last', null)

  useEffect(() => {
    setMenu(false)
    if (BY[hash]) setLast(hash)
    const extra = { protocolos: 'MCP y A2A', produccion: 'Producción', 'caso-integrador': 'Caso integrador', glosario: 'Glosario', nomenclatura: 'Nomenclatura', criterio: 'Criterio', examen: 'Examen final' }
    const t = BY[hash]?.name || extra[hash]
    document.title = t ? `${t} · Patrones agénticos` : 'Patrones de IA agéntica'
  }, [hash]) // eslint-disable-line react-hooks/exhaustive-deps

  // Atajos: Ctrl/Cmd+K busca; ← → cambian de patrón
  useEffect(() => {
    const on = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal(true); return }
      if (e.key === '/' && !typing(e.target)) { e.preventDefault(); setPal(true); return }
      if (pal || typing(e.target) || e.altKey || e.ctrlKey || e.metaKey) return
      const i = ALL.findIndex((p) => p.id === hash)
      if (i < 0) return
      if (e.key === 'ArrowRight') window.location.hash = ALL[i + 1]?.id || 'nomenclatura'
      if (e.key === 'ArrowLeft') window.location.hash = ALL[i - 1]?.id || 'inicio'
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [hash, pal])

  let page
  if (BY[hash]) page = <Pattern key={hash} p={BY[hash]} done={done} toggle={toggle} />
  else if (hash === 'nomenclatura') page = <Nomenclatura />
  else if (hash === 'criterio') page = <Criterio />
  else if (hash === 'examen') page = <Examen />
  else if (hash === 'protocolos') page = <Protocolos />
  else if (hash === 'produccion') page = <Produccion />
  else if (hash === 'caso-integrador') page = <Integrador />
  else if (hash === 'glosario') page = <Glosario />
  else page = <Home done={done} last={last} />

  return (
    <>
      <TopBar done={done} theme={theme} onTheme={cycle} onSearch={() => setPal(true)} onMenu={() => setMenu(!menu)} menuOpen={menu} />
      <div className="app">
        <Rail cur={hash} done={done} open={menu} />
        <div className={'scrim' + (menu ? ' open' : '')} onClick={() => setMenu(false)} aria-hidden="true" />
        <main>
          {page}
          <footer className="foot">
            <div className="wrap">
              <span>Patrones de IA agéntica · basado en la cheatsheet de cursos.devtalles.com</span>
              <span>Progreso guardado en este navegador</span>
            </div>
          </footer>
        </main>
      </div>
      {pal && <Palette onClose={() => setPal(false)} />}
    </>
  )
}
