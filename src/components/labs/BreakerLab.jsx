import { useState } from 'react'
import { Range } from '../ui.jsx'

const cost = (i) => 0.004 + 0.0011 * i // el costo por vuelta crece con el historial
const REPEAT_FROM = 9 // desde esta iteración el agente repite la misma llamada

export default function BreakerLab() {
  const [mi, setMi] = useState(20)
  const [mu, setMu] = useState(0.3)
  const [mr, setMr] = useState(3)
  const [off, setOff] = useState(false)
  let usd = 0
  let cut = 0
  let why = ''
  for (let i = 1; i <= 60; i++) {
    usd += cost(i)
    if (off) continue
    if (i > mi) { cut = i; why = 'máximo de iteraciones'; break }
    if (usd > mu) { cut = i; why = 'presupuesto de costo'; break }
    if (i >= REPEAT_FROM - 1 + mr) { cut = i; why = 'repetición sin progreso'; break }
  }
  let tot = 0
  const cells = [...Array(60)].map((_, k) => {
    const i = k + 1
    const dead = cut && i > cut
    if (!dead) tot += cost(i)
    const cls = i === cut ? 'cut' : dead ? 'off' : i >= REPEAT_FROM ? 'rep' : ''
    return <span key={i} className={cls} title={'iteración ' + i}>{i}</span>
  })
  return (
    <>
      <div className="row">
        <Range id="bi" label="Máx. iteraciones" min={5} max={40} value={mi} onChange={setMi} />
        <Range id="bu" label="Máx. costo" min={0.05} max={0.6} step={0.01} value={mu} onChange={setMu} fmt={(v) => '$' + v.toFixed(2)} />
        <Range id="br" label="Repeticiones idénticas" min={2} max={6} value={mr} onChange={setMr} />
      </div>
      <label className="done" htmlFor="boff"><input type="checkbox" id="boff" checked={off} onChange={(e) => setOff(e.target.checked)} /> Desactivar el breaker</label>
      <div className="row" style={{ alignItems: 'center' }}>
        <div>
          <div className="big">${tot.toFixed(2)}</div>
          <div className="note">{cut ? `corta en la iteración ${cut} por ${why}` : 'sin breaker: 60 iteraciones y seguiría'}</div>
        </div>
      </div>
      <div className="cells">{cells}</div>
      <p className="note" style={{ marginTop: 10 }}>
        Desde la iteración {REPEAT_FROM} el agente repite la misma llamada (celdas marrones). El costo por vuelta crece porque el historial crece.
      </p>
    </>
  )
}
