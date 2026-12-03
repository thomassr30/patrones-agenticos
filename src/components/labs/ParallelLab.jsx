import { useState } from 'react'
import { Range } from '../ui.jsx'

const s = (v) => v + ' s'

export default function ParallelLab() {
  const [a, setA] = useState(9)
  const [b, setB] = useState(8)
  const [c, setC] = useState(7)
  const [y, setY] = useState(4)
  const seq = a + b + c + y
  const par = Math.max(a, b, c) + y
  const T = seq
  const bar = (x, w, col, l) => (
    <i style={{ left: (x / T) * 100 + '%', width: (w / T) * 100 + '%', background: col }}>{l}</i>
  )
  const Row = ({ label, children }) => (
    <div className="gr"><span>{label}</span><div className="tl">{children}</div></div>
  )
  return (
    <>
      <div className="row">
        <Range id="pa" label="Seguridad" min={2} max={20} value={a} onChange={setA} fmt={s} />
        <Range id="pb" label="Rendimiento" min={2} max={20} value={b} onChange={setB} fmt={s} />
        <Range id="pc" label="Estilo" min={2} max={20} value={c} onChange={setC} fmt={s} />
        <Range id="pd" label="Síntesis" min={1} max={10} value={y} onChange={setY} fmt={s} />
      </div>
      <h3>Secuencial: {seq} s</h3>
      <div className="gantt">
        <Row label="Una tras otra">
          {bar(0, a, 'var(--m1)', 'seg')}{bar(a, b, 'var(--m4)', 'rend')}{bar(a + b, c, 'var(--br)', 'estilo')}{bar(a + b + c, y, 'var(--mag)', 'síntesis')}
        </Row>
      </div>
      <h3 style={{ marginTop: 16 }}>Paralelo: {par} s <span className="note">({Math.round((1 - par / seq) * 100)} % menos)</span></h3>
      <div className="gantt">
        <Row label="Seguridad">{bar(0, a, 'var(--m1)', 'seg')}</Row>
        <Row label="Rendimiento">{bar(0, b, 'var(--m4)', 'rend')}</Row>
        <Row label="Estilo">{bar(0, c, 'var(--br)', 'estilo')}</Row>
        <Row label="Síntesis">{bar(Math.max(a, b, c), y, 'var(--mag)', 'síntesis')}</Row>
      </div>
      <p className="note" style={{ marginTop: 10 }}>
        La latencia paralela es la rama más lenta más la síntesis. Los tokens consumidos son los mismos: Parallelization ahorra tiempo, no dinero.
      </p>
    </>
  )
}
