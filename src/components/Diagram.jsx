import { useEffect, useRef } from 'react'
import { layoutDiagram } from '../lib/layout.js'
import { useWidth } from '../lib/useWidth.js'

const KIND = {
  u: ['var(--pan)', 'var(--ink)', 'Entrada'],
  m: ['color-mix(in srgb,var(--m1) 14%,var(--pan))', 'var(--m1)', 'Modelo / agente'],
  t: ['color-mix(in srgb,var(--m2) 14%,var(--pan))', 'var(--m2)', 'Herramienta / acción'],
  d: ['var(--soft)', 'var(--mut)', 'Datos / estado'],
  h: ['color-mix(in srgb,var(--mag) 10%,var(--pan))', 'var(--mag)', 'Humano / alerta'],
  g: ['var(--pan)', 'var(--ink)', 'Control (línea discontinua)'],
  o: ['var(--ink)', 'var(--ink)', 'Salida'],
}
const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Diagrama de flujo del patrón. `active` es el nodo del paso actual de la demo, `prev` el anterior.
// Un punto magenta recorre la arista que une ambos.
export default function Diagram({ diag, active, prev }) {
  const [ref, W] = useWidth()
  const anim = useRef(null)
  const L = W ? layoutDiagram(diag, W) : null
  const hot = L?.edges.find((e) => e.a === prev && e.b === active)
  const hotD = hot && `M${hot.x1},${hot.y1} Q${hot.cx},${hot.cy} ${hot.x2},${hot.y2}`
  useEffect(() => {
    if (anim.current) anim.current.beginElement?.()
  }, [hotD])
  const kinds = [...new Set(diag.nodes.map((n) => n[4]))]
  return (
    <div>
      <div className="panel fig" ref={ref} style={{ height: L ? L.H : 330 }}>
        {L && (
          <svg viewBox={`0 0 ${W} ${L.H}`} role="img" aria-label="Diagrama de flujo del patrón">
            <defs>
              {['ar', 'aron'].map((id) => (
                <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0L10,5L0,10z" fill={id === 'aron' ? 'var(--mag)' : 'color-mix(in srgb,var(--ink) 50%,transparent)'} />
                </marker>
              ))}
            </defs>
            {L.edges.map((e, i) => {
              const on = e === hot
              return (
                <path key={i} d={`M${e.x1},${e.y1} Q${e.cx},${e.cy} ${e.x2},${e.y2}`} fill="none"
                  stroke={on ? 'var(--mag)' : 'color-mix(in srgb,var(--ink) 38%,transparent)'}
                  strokeWidth={on ? 3 : 1.6} markerEnd={`url(#ar${on ? 'on' : ''})`} />
              )
            })}
            {L.edges.filter((e) => e.lab).map((e, i) => (
              <text key={i} x={e.lx} y={e.ly} textAnchor={e.anchor} fontSize="13" fill="var(--mut)" fontWeight="700">{e.lab}</text>
            ))}
            {L.nodes.map((n) => {
              const [fill, stroke] = KIND[n.k] || KIND.u
              const isA = n.id === active
              const tc = n.k === 'o' ? 'var(--bg)' : 'var(--ink)'
              return (
                <g key={n.id}>
                  {isA && (
                    <rect x={n.x - L.nw / 2 - 6} y={n.y - L.nh / 2 - 6} width={L.nw + 12} height={L.nh + 12} rx="15"
                      fill="color-mix(in srgb,var(--mag) 10%,transparent)" stroke="var(--mag)" strokeWidth="2.5" />
                  )}
                  <rect x={n.x - L.nw / 2} y={n.y - L.nh / 2} width={L.nw} height={L.nh} rx="10" fill={fill}
                    stroke={isA ? 'var(--mag)' : stroke} strokeWidth={isA ? 2.5 : 1.6}
                    strokeDasharray={n.k === 'g' ? '6 4' : undefined} />
                  {n.lines.map((l, i) => (
                    <text key={i} x={n.x} y={n.y - (n.lines.length - 1) * 8.5 + i * 17 + 5} textAnchor="middle"
                      fontSize={i === 0 ? 14 : 13} fontWeight={i === 0 ? 700 : 500} fill={tc}
                      style={{ stroke: n.k === 'o' ? 'var(--ink)' : 'var(--pan)' }}>{l}</text>
                  ))}
                </g>
              )
            })}
            {hotD && !reduced && (
              <circle key={hotD} r="6" fill="var(--mag)" stroke="var(--pan)" strokeWidth="2">
                <animateMotion ref={anim} dur="0.7s" begin="indefinite" fill="freeze" path={hotD} calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1" keyPoints="0;1" />
              </circle>
            )}
          </svg>
        )}
      </div>
      <div className="legend">
        {kinds.map((k) => (
          <span key={k}><i style={{ background: KIND[k][0], borderColor: KIND[k][1], borderStyle: k === 'g' ? 'dashed' : 'solid' }} />{KIND[k][2]}</span>
        ))}
      </div>
    </div>
  )
}
