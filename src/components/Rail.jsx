import { useEffect } from 'react'
import { ALL, BY, MODS } from '../data/index.js'
import { useLocal } from '../lib/useLocal.js'
import Icon from './Icon.jsx'

export default function Rail({ cur, done, open }) {
  const [closed, setClosed] = useLocal('cpa-closed', [])
  // al entrar a un patrón, su módulo se despliega
  useEffect(() => {
    const m = BY[cur]?.mod
    if (m && closed.includes(m)) setClosed(closed.filter((x) => x !== m))
  }, [cur]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (n) => setClosed(closed.includes(n) ? closed.filter((x) => x !== n) : [...closed, n])
  return (
    <nav className={'rail' + (open ? ' open' : '')} id="rail" aria-label="Índice del curso">
      <a className={'home' + (cur === 'inicio' ? ' on' : '')} href="#inicio"><Icon n="home" width="18" height="18" />Inicio y ruta del curso</a>
      {MODS.map((m) => {
        const ps = ALL.filter((p) => p.mod === m.n)
        const k = ps.filter((p) => done.has(p.id)).length
        const isClosed = closed.includes(m.n)
        return (
          <div key={m.n} className={'mod' + (isClosed ? ' closed' : '')}>
            <button onClick={() => toggle(m.n)} aria-expanded={!isClosed}>
              <span className="sw" style={{ background: m.c }} />
              <span className="t">{m.n}. {m.name}</span>
              <span className="c">{k}/{ps.length}</span>
              <Icon n="chev" className="chev" />
            </button>
            <ol>
              {ps.map((p) => (
                <li key={p.id}>
                  <a href={'#' + p.id} className={cur === p.id ? 'on' : ''} aria-current={cur === p.id ? 'page' : undefined}>
                    <span className={'dot' + (done.has(p.id) ? ' ok' : '')} />{p.name}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )
      })}
      <div className="mod end">
        <button disabled style={{ cursor: 'default' }}><span className="sw" style={{ background: '#ff4d8d' }} /><span className="t">Complementos</span></button>
        <ol>
          {[['protocolos', 'MCP y A2A'], ['produccion', 'Producción: observabilidad y costo'], ['caso-integrador', 'Caso integrador'], ['glosario', 'Glosario']].map(([id, t]) => (
            <li key={id}><a href={'#' + id} className={cur === id ? 'on' : ''}>{t}</a></li>
          ))}
        </ol>
      </div>
      <div className="mod end">
        <button disabled style={{ cursor: 'default' }}><span className="sw" style={{ background: 'var(--ink)' }} /><span className="t">Cierre</span></button>
        <ol>
          {[['nomenclatura', 'Nomenclatura y equivalencias'], ['criterio', 'Criterio: qué patrón elegir'], ['examen', 'Examen final']].map(([id, t]) => (
            <li key={id}><a href={'#' + id} className={cur === id ? 'on' : ''}>{t}</a></li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
