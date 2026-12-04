import { useEffect, useMemo, useRef, useState } from 'react'
import { ALL, MODS } from '../data/index.js'

const EXTRA = [
  { id: 'inicio', name: 'Inicio y ruta del curso', tag: 'Mapa de los 29 patrones y cómo estudiar', c: 'var(--ink)' },
  { id: 'nomenclatura', name: 'Nomenclatura y equivalencias', tag: 'MAF, AutoGen, Swarm, Ejection', c: 'var(--ink)' },
  { id: 'criterio', name: 'Criterio: qué patrón elegir', tag: 'Asistente de decisión y pares que se confunden', c: 'var(--ink)' },
  { id: 'examen', name: 'Examen final', tag: 'Todas las preguntas del curso', c: 'var(--ink)' },
  { id: 'protocolos', name: 'MCP y A2A', tag: 'Model Context Protocol y Agent2Agent: servidor MCP, Agent Card', c: '#ff4d8d' },
  { id: 'produccion', name: 'Producción: observabilidad y costo', tag: 'Trazas OpenTelemetry, métricas, caché de prompts, calculadora de costo', c: '#ff4d8d' },
  { id: 'caso-integrador', name: 'Caso integrador', tag: 'Asistente de laboratorio que combina Router, RAG, ReAct, Approval Gates y más', c: '#ff4d8d' },
  { id: 'glosario', name: 'Glosario', tag: 'Token, embedding, span, idempotencia y otros términos', c: '#ff4d8d' },
]
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function Palette({ onClose }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inp = useRef(null)
  const items = useMemo(() => {
    const all = [...ALL.map((p) => ({ ...p, c: MODS[p.mod - 1].c, mn: MODS[p.mod - 1].name })), ...EXTRA]
    const t = norm(q.trim())
    if (!t) return all
    return all
      .map((p) => {
        const hay = norm(`${p.name} ${p.tag} ${p.mn || ''} ${p.origin || ''}`)
        const score = norm(p.name).includes(t) ? 2 : hay.includes(t) ? 1 : 0
        return [score, p]
      })
      .filter(([s]) => s > 0)
      .sort((a, b) => b[0] - a[0])
      .map(([, p]) => p)
  }, [q])
  useEffect(() => inp.current?.focus(), [])
  useEffect(() => setSel(0), [q])
  const go = (p) => {
    if (!p) return
    window.location.hash = p.id
    onClose()
  }
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
    else if (e.key === 'Enter') go(items[sel])
    else if (e.key === 'Escape') onClose()
  }
  useEffect(() => {
    document.querySelector('.palbox li button.on')?.scrollIntoView({ block: 'nearest' })
  }, [sel])
  return (
    <div className="pal" onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label="Buscar patrón">
      <div className="palbox">
        <input ref={inp} type="search" placeholder="Buscar: react, memoria, guardrails, costo…" value={q}
          onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} aria-label="Buscar" />
        {items.length ? (
          <ul>
            {items.map((p, i) => (
              <li key={p.id}>
                <button className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(p)}>
                  <span className="sw" style={{ background: p.c }} />
                  <span className="tx"><span className="nm">{p.name}</span><span className="ds">{p.mn ? p.mn + ' · ' : ''}{p.tag}</span></span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="palempty">Nada coincide con "{q}". Prueba con otro término.</div>
        )}
        <div className="palfoot"><span><kbd>↑</kbd> <kbd>↓</kbd> moverse</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span></div>
      </div>
    </div>
  )
}
