import { useMemo, useState } from 'react'
import { Bars, Range } from '../ui.jsx'
import { seeded } from '../../lib/random.js'

const CATS = ['incidente', 'requerimiento', 'consulta', 'otro']

// Probabilidad de que gane la respuesta correcta por mayoría (Monte Carlo)
function accuracy(n, p) {
  const R = seeded(99 + n)
  let ok = 0
  for (let k = 0; k < 4000; k++) {
    const c = [0, 0, 0, 0]
    for (let j = 0; j < n; j++) c[R() < p ? 0 : 1 + Math.floor(R() * 3)]++
    const m = Math.max(...c)
    const w = c.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0)
    if (w[Math.floor(R() * w.length)] === 0) ok++
  }
  return ok / 4000
}

export default function VoteLab() {
  const [n, setN] = useState(5)
  const [pc, setPc] = useState(60)
  const [seed, setSeed] = useState(7)
  const p = pc / 100
  const R = seeded(seed)
  const s = [...Array(n)].map(() => (R() < p ? 0 : 1 + Math.floor(R() * 3)))
  const c = [0, 0, 0, 0]
  s.forEach((v) => c[v]++)
  const m = Math.max(...c)
  const win = c.indexOf(m)
  const curve = useMemo(() => [1, 3, 5, 7, 9, 11, 13, 15].map((k) => [k, accuracy(k, p)]), [p])
  return (
    <>
      <div className="row">
        <Range id="vn" label="Muestras (N)" min={1} max={15} step={2} value={n} onChange={setN} />
        <Range id="vp" label="Precisión de una sola respuesta" min={40} max={90} step={5} value={pc} onChange={setPc} fmt={(v) => v + ' %'} />
        <button className="btn" onClick={() => setSeed(seed + 1)}>Nuevo muestreo</button>
      </div>
      <div className="pills">{s.map((v, i) => <span key={i} className={'pill' + (v === 0 ? ' on' : '')}>{CATS[v]}</span>)}</div>
      <div style={{ margin: '14px 0' }}>
        Gana <b>{CATS[win]}</b> con {m}/{n} votos (acuerdo {Math.round((m / n) * 100)} %). {win === 0 ? 'Correcto.' : 'Incorrecto en esta tirada.'}
      </div>
      <h3>Precisión del voto según N</h3>
      <Bars max={1} rows={curve.map(([k, a]) => ['N = ' + k, a, Math.round(a * 100) + ' %', k === n])} />
      <p className="note">Supone que los errores se reparten entre 3 respuestas incorrectas distintas. Calculado con 4.000 simulaciones por punto.</p>
    </>
  )
}
