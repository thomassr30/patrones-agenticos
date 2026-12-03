import { useEffect, useState } from 'react'
import { BY } from './data/index.js'
import { useHash } from './lib/useHash.js'
import { useProgress } from './lib/progress.js'
import Rail from './components/Rail.jsx'
import Home from './pages/Home.jsx'
import Pattern from './pages/Pattern.jsx'
import Nomenclatura from './pages/Nomenclatura.jsx'
import Criterio from './pages/Criterio.jsx'
import Examen from './pages/Examen.jsx'

export default function App() {
  const hash = useHash()
  const { done, toggle } = useProgress()
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    setMenu(false)
    document.title = BY[hash] ? `${BY[hash].name} · Patrones agénticos` : 'Patrones de IA agéntica'
  }, [hash])

  let page
  if (BY[hash]) page = <Pattern key={hash} p={BY[hash]} done={done} toggle={toggle} />
  else if (hash === 'nomenclatura') page = <Nomenclatura />
  else if (hash === 'criterio') page = <Criterio />
  else if (hash === 'examen') page = <Examen />
  else page = <Home done={done} />

  return (
    <>
      <div className="menu">
        <a href="#inicio">Patrones de IA agéntica</a>
        <button className="btn" aria-controls="rail" aria-expanded={menu} onClick={() => setMenu(!menu)}>Índice</button>
      </div>
      <div className="app">
        <Rail cur={hash} done={done} open={menu} />
        <main>{page}</main>
      </div>
    </>
  )
}
