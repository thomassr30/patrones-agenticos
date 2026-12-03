import { layoutDiagram } from '../lib/layout.js'
import { useWidth } from '../lib/useWidth.js'

const KIND = {
  u: ['var(--pan)', 'var(--ink)'],
  m: ['color-mix(in srgb,var(--seaD) 16%,var(--pan))', 'var(--seaD)'],
  t: ['color-mix(in srgb,var(--br) 14%,var(--pan))', 'var(--br)'],
  d: ['var(--soft)', 'var(--mut)'],
  h: ['color-mix(in srgb,var(--mag) 10%,var(--pan))', 'var(--mag)'],
  g: ['var(--pan)', 'var(--ink)'],
  o: ['var(--ink)', 'var(--ink)'],
}

// Diagrama de flujo del patrón. `active` es el nodo del paso actual de la demo, `prev` el anterior.
export default function Diagram({ diag, active, prev }) {
  const [ref, W] = useWidth()
  const L = W ? layoutDiagram(diag, W) : null
  return (
    <div className="panel fig" ref={ref} style={{ height: L ? L.H : 330 }}>
      {L && (
        <svg viewBox={`0 0 ${W} ${L.H}`} role="img" aria-label="Diagrama de flujo del patrón">
          <defs>
            {['ar', 'aron'].map((id) => (
              <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0L10,5L0,10z" fill={id === 'aron' ? 'var(--mag)' : 'color-mix(in srgb,var(--ink) 55%,transparent)'} />
              </marker>
            ))}
          </defs>
          {L.edges.map((e, i) => {
            const on = active === e.b && prev === e.a
            return (
              <path key={i} d={`M${e.x1},${e.y1} Q${e.cx},${e.cy} ${e.x2},${e.y2}`} fill="none"
                stroke={on ? 'var(--mag)' : 'color-mix(in srgb,var(--ink) 45%,transparent)'}
                strokeWidth={on ? 3 : 1.6} markerEnd={`url(#ar${on ? 'on' : ''})`} />
            )
          })}
          {L.edges.filter((e) => e.lab).map((e, i) => (
            <text key={i} x={e.lx} y={e.ly} textAnchor="middle" fontSize="13" fill="var(--mut)" fontWeight="700">{e.lab}</text>
          ))}
          {L.nodes.map((n) => {
            const [fill, stroke] = KIND[n.k] || KIND.u
            const isA = n.id === active
            const tc = n.k === 'o' ? 'var(--bg)' : 'var(--ink)'
            return (
              <g key={n.id}>
                {isA && (
                  <rect x={n.x - L.nw / 2 - 6} y={n.y - L.nh / 2 - 6} width={L.nw + 12} height={L.nh + 12} rx="14"
                    fill="none" stroke="var(--mag)" strokeWidth="3" opacity=".9" />
                )}
                <rect x={n.x - L.nw / 2} y={n.y - L.nh / 2} width={L.nw} height={L.nh} rx="10" fill={fill}
                  stroke={isA ? 'var(--mag)' : stroke} strokeWidth={isA ? 2.5 : 1.6}
                  strokeDasharray={n.k === 'g' ? '6 4' : undefined} />
                {n.lines.map((l, i) => (
                  <text key={i} x={n.x} y={n.y - (n.lines.length - 1) * 8.5 + i * 17 + 5} textAnchor="middle"
                    fontSize={i === 0 ? 14 : 13} fontWeight={i === 0 ? 800 : 500} fill={tc}
                    style={{ stroke: n.k === 'o' ? 'var(--ink)' : 'var(--pan)' }}>{l}</text>
                ))}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
