import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'

const KL = { user: 'Entrada', think: 'Piensa', act: 'Actúa', obs: 'Observa', sys: 'Sistema', warn: 'Atención', out: 'Resultado' }
const SPEEDS = [[0.5, '0,5×'], [1, '1×'], [2, '2×']]

// Reproductor de la demostración. El índice `i` vive en la página para compartirlo con el diagrama.
export default function Player({ demo, i, setI, playing, setPlaying, speed, setSpeed }) {
  const S = demo.steps
  const box = useRef(null)
  const end = i >= S.length - 1

  useEffect(() => {
    if (!playing) return
    if (end) { setPlaying(false); return }
    const t = setTimeout(() => setI((x) => x + 1), i === -1 ? 0 : 1600 / speed)
    return () => clearTimeout(t)
  }, [playing, i, end, speed, setI, setPlaying])

  useEffect(() => {
    if (box.current) box.current.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })
  }, [i])

  const onPlay = () => {
    if (playing) return setPlaying(false)
    if (end) setI(-1)
    setPlaying(true)
  }
  const label = playing ? 'Pausa' : end ? 'Repetir' : i >= 0 ? 'Continuar' : 'Reproducir'

  return (
    <div className="panel player">
      <div className="ctrl">
        <button className="btn pri" onClick={onPlay}><Icon n={playing ? 'pause' : 'play'} />{label}</button>
        <button className="btn ic" aria-label="Paso anterior" title="Paso anterior" disabled={i < 0}
          onClick={() => { setPlaying(false); setI((x) => Math.max(x - 1, -1)) }}><Icon n="left" /></button>
        <button className="btn ic" aria-label="Paso siguiente" title="Paso siguiente" disabled={end}
          onClick={() => { setPlaying(false); setI((x) => Math.min(x + 1, S.length - 1)) }}><Icon n="right" /></button>
        <button className="btn ic" aria-label="Reiniciar" title="Reiniciar" onClick={() => { setPlaying(false); setI(-1) }}><Icon n="reset" /></button>
      </div>
      <div className="meta">
        <span>Paso {Math.max(i + 1, 0)} de {S.length}</span>
        <div className="speed" role="group" aria-label="Velocidad">
          {SPEEDS.map(([v, l]) => <button key={v} className={speed === v ? 'on' : ''} aria-pressed={speed === v} onClick={() => setSpeed(v)}>{l}</button>)}
        </div>
      </div>
      <div className="prog2" aria-hidden="true"><i style={{ width: ((i + 1) / S.length) * 100 + '%' }} /></div>
      <div className="trace" ref={box} aria-live="polite">
        {i < 0 ? (
          <div className="empty">
            <b style={{ color: 'var(--ink)' }}>Caso:</b> {demo.input}
            <br />Pulsa Reproducir o avanza paso a paso ({S.length} pasos). El diagrama marca en magenta dónde va el flujo.
          </div>
        ) : (
          S.slice(0, i + 1).map((s, k) => (
            <div key={k} className={'st k-' + s.k + (k === i ? ' cur' : '')} style={{ opacity: k === i ? 1 : 0.72 }}>
              <small><b>{KL[s.k]}</b>{s.a}</small>
              <div>{s.t}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
