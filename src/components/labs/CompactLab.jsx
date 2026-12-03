import { useMemo, useState } from 'react'
import { Range } from '../ui.jsx'
import { seeded } from '../../lib/random.js'
import { useWidth } from '../../lib/useWidth.js'

const V = 200000 // ventana de contexto

export default function CompactLab() {
  const [t, setT] = useState(3500)
  const [u, setU] = useState(75)
  const [ref, W] = useWidth()
  const data = useMemo(() => {
    const R = seeded(5)
    let a = 8000, b = 8000, full = 0, comp = 0
    const A = [], B = []
    for (let i = 0; i <= 120; i++) {
      const d = t * (0.6 + R() * 0.8)
      if (a < V) {
        a += d
        if (a >= V) { a = V; full = full || i }
      }
      A.push(a)
      b += d
      if (b > (u / 100) * V) { b = 0.2 * V + R() * 0.04 * V; comp++ }
      B.push(b)
    }
    return { A, B, full, comp }
  }, [t, u])
  const H = 300, ml = 56, mb = 34, mt = 16, mr = 16
  const x = (i) => ml + (i / 120) * (W - ml - mr)
  const y = (v) => mt + (1 - v / V) * (H - mt - mb)
  const path = (arr) => arr.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1)).join('')
  const thr = (u / 100) * V
  return (
    <>
      <div className="row">
        <Range id="kt" label="Tokens por vuelta" min={1000} max={6000} step={250} value={t} onChange={setT} />
        <Range id="ku" label="Umbral de compactación" min={50} max={90} step={5} value={u} onChange={setU} fmt={(v) => v + ' %'} />
      </div>
      <div className="fig" ref={ref} style={{ minHeight: 300 }}>
        {W > 0 && (
          <svg viewBox={`0 0 ${W} ${H}`}>
            {[0, 50000, 100000, 150000, 200000].map((v) => (
              <g key={v}>
                <line x1={ml} x2={W - mr} y1={y(v)} y2={y(v)} stroke="var(--ln)" />
                <text x={ml - 6} y={y(v) + 4} textAnchor="end" fontSize="13" fill="var(--mut)">{v / 1000}k</text>
              </g>
            ))}
            <line x1={ml} x2={W - mr} y1={y(thr)} y2={y(thr)} stroke="var(--br)" strokeDasharray="5 4" />
            <text x={W - mr} y={y(thr) - 6} textAnchor="end" fontSize="13" fill="var(--br)" fontWeight="700">umbral {u} %</text>
            <path d={path(data.A)} fill="none" stroke="var(--mut)" strokeWidth="2.5" />
            <path d={path(data.B)} fill="none" stroke="var(--mag)" strokeWidth="3" />
            {data.full > 0 && (
              <>
                <circle cx={x(data.full)} cy={y(V)} r="6" fill="var(--mut)" />
                <text x={Math.min(x(data.full) + 8, W - 150)} y={y(V) + 20} fontSize="13" fill="var(--ink)" fontWeight="700">
                  sin compactar: llena en vuelta {data.full}
                </text>
              </>
            )}
            {[0, 30, 60, 90, 120].filter((v, i) => W > 520 || i % 2 === 0).map((v) => (
              <text key={v} x={x(v)} y={H - 10} textAnchor={v === 0 ? 'start' : v === 120 ? 'end' : 'middle'} fontSize="13" fill="var(--mut)">vuelta {v}</text>
            ))}
          </svg>
        )}
      </div>
      <p className="note">
        <b style={{ color: 'var(--mag)' }}>Magenta</b>: con compactación ({data.comp} compactaciones en 120 vueltas, cada una deja ~20 % de la ventana).{' '}
        <b>Gris</b>: sin compactar, ventana de 200.000 tokens {data.full ? `llena en la vuelta ${data.full} y el agente no puede seguir` : 'no alcanza a llenarse'}.
      </p>
    </>
  )
}
