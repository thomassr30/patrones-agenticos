import { useEffect, useRef } from 'react'

const KL = { user: 'Entrada', think: 'Piensa', act: 'Actúa', obs: 'Observa', sys: 'Sistema', warn: 'Atención', out: 'Resultado' }

// Reproductor de la demostración. El índice `i` vive en la página para compartirlo con el diagrama.
export default function Player({ demo, i, setI, playing, setPlaying }) {
  const S = demo.steps
  const box = useRef(null)
  const end = i >= S.length - 1

  useEffect(() => {
    if (!playing) return
    if (end) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setI((x) => x + 1), i === -1 ? 0 : 1500)
    return () => clearTimeout(t)
  }, [playing, i, end, setI, setPlaying])

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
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
        <button className="btn pri" onClick={onPlay}>{label}</button>
        <button className="btn" disabled={end} onClick={() => { setPlaying(false); setI((x) => Math.min(x + 1, S.length - 1)) }}>Paso</button>
        <button className="btn" onClick={() => { setPlaying(false); setI(-1) }}>Reiniciar</button>
        <span className="cnt">{Math.max(i + 1, 0)} / {S.length}</span>
      </div>
      <div className="trace" ref={box}>
        {i < 0 ? (
          <div className="empty">
            <b>Demostración:</b> {demo.input}
            <br />Pulsa Reproducir o avanza paso a paso. El diagrama marca en magenta dónde está el flujo.
          </div>
        ) : (
          S.slice(0, i + 1).map((s, k) => (
            <div key={k} className={'st k-' + s.k}>
              <small>{KL[s.k]} · {s.a}</small>
              <div>{s.t}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
