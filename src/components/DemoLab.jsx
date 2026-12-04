import { useState } from 'react'
import Diagram from './Diagram.jsx'
import Player from './Player.jsx'
import { useLocal } from '../lib/useLocal.js'

// Diagrama + reproductor de la demostración, con selector de rutas alternativas.
// diag: { nodes, edges } · demo: { input, steps } · alts: [{ label, input, steps }]
export default function DemoLab({ diag, demo, alts = [] }) {
  const [i, setI] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useLocal('cpa-speed', 1)
  const demos = [{ label: 'Caso principal', ...demo }, ...alts]
  const [v, setV] = useState(0)
  const D = demos[v] || demos[0]
  const S = D.steps
  const pick = (k) => { setPlaying(false); setI(-1); setV(k) }
  return (
    <>
      {demos.length > 1 && (
        <div className="variants" role="group" aria-label="Ruta de la demostración">
          <span>Ruta:</span>
          {demos.map((d, k) => (
            <button key={k} className={k === v ? 'on' : ''} aria-pressed={k === v} onClick={() => pick(k)}>{d.label}</button>
          ))}
        </div>
      )}
      <div className="lab">
        <Diagram diag={diag} active={i >= 0 ? S[i].n : null} prev={i > 0 ? S[i - 1].n : null} />
        <Player key={v} demo={D} i={i} setI={setI} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} />
      </div>
    </>
  )
}
