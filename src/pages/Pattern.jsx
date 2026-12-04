import { useEffect, useState } from 'react'
import { ALL, BY, MODS } from '../data/index.js'
import Diagram from '../components/Diagram.jsx'
import Player from '../components/Player.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Quiz from '../components/Quiz.jsx'
import Icon from '../components/Icon.jsx'
import { LABS } from '../components/labs/index.js'
import { useLocal } from '../lib/useLocal.js'
import { examplesFor } from '../lib/examples.js'

// Los campos `idea` y `como` contienen HTML de formato (<b>, <i>, <code>) escrito en src/data: contenido propio y estático.
const Html = ({ as: T = 'span', html, ...rest }) => <T {...rest} dangerouslySetInnerHTML={{ __html: html }} />

// Marca la pestaña de la sección visible
function useSpy(ids) {
  const [cur, setCur] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setCur(vis[0].target.id)
      },
      { rootMargin: '-130px 0px -55% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return [cur, setCur]
}

export default function Pattern({ p, done, toggle }) {
  const [i, setI] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useLocal('cpa-speed', 1)
  const m = MODS[p.mod - 1]
  const idx = ALL.indexOf(p)
  const prv = ALL[idx - 1]
  const nxt = ALL[idx + 1]
  const S = p.demo.steps
  const lab = p.special && LABS[p.special]
  const isDone = done.has(p.id)

  const TABS = [['demo', 'Demostración'], ['idea', 'La idea'], lab && ['laboratorio', 'Laboratorio'], ['codigo', 'Código'], ['uso', 'Dónde se usa'], ['comprueba', 'Comprueba']].filter(Boolean)
  const [cur, setCur] = useSpy(TABS.map((t) => t[0]))
  const jump = (id) => {
    setCur(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <section className="band hero">
        <div className="wrap heroRow">
          <div>
            <div className="kick">
              <span className="chip"><b style={{ background: m.c }} />Módulo {m.n} · {m.name}</span>
              <span>Patrón {idx + 1} de {ALL.length}</span>
            </div>
            <h1>{p.name}</h1>
            <p className="tag">{p.tag}</p>
            <div className="origin">Origen: {p.origin}</div>
          </div>
          <button className={'mark' + (isDone ? ' on' : '')} onClick={() => toggle(p.id, !isDone)} aria-pressed={isDone}>
            <Icon n="check" />{isDone ? 'Estudiado' : 'Marcar como estudiado'}
          </button>
        </div>
      </section>

      <nav className="tabs" aria-label="Secciones del patrón">
        <div className="wrap">
          {TABS.map(([id, t]) => (
            <a key={id} href={'#' + p.id} className={cur === id ? 'on' : ''} onClick={(e) => { e.preventDefault(); jump(id) }}>{t}</a>
          ))}
        </div>
      </nav>

      <section className="band" id="demo">
        <div className="wrap">
          <div className="lab">
            <Diagram diag={p.diag} active={i >= 0 ? S[i].n : null} prev={i > 0 ? S[i - 1].n : null} />
            <Player demo={p.demo} i={i} setI={setI} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} />
          </div>
        </div>
      </section>

      <section className="band sec alt" id="idea">
        <div className="wrap cols">
          <div>
            <h2>La idea</h2>
            <Html as="p" className="lead" html={p.idea} />
            {p.tipos && (
              <div className="scroll panel" style={{ marginTop: 14 }}>
                <table className="stack">
                  <thead><tr><th>Tipo</th><th>Qué es</th><th>Ejemplo</th></tr></thead>
                  <tbody>
                    {p.tipos.map((t) => (
                      <tr key={t[0]}><td data-l="Tipo"><b>{t[0]}</b></td><td data-l="Qué es">{t[1]}</td><td data-l="Ejemplo">{t[2]}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {p.compare && (
              <div className="scroll panel" style={{ marginTop: 14 }}>
                <table>
                  <thead><tr>{p.compare[0].map((c, k) => <th key={k}>{c}</th>)}</tr></thead>
                  <tbody>
                    {p.compare.slice(1).map((r) => (
                      <tr key={r[0]}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th key={k}>{c}</th>))}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div>
            <h2>Cómo funciona</h2>
            <ol className="steps">{p.como.map((s, k) => <Html as="li" key={k} html={s} />)}</ol>
          </div>
        </div>
      </section>

      {lab && (
        <section className="band sec" id="laboratorio">
          <div className="wrap">
            <h2>{lab.title}</h2>
            <div className="panel lab2"><lab.C current={p.id} /></div>
          </div>
        </section>
      )}

      <section className={'band sec' + (lab ? ' alt' : '')} id="codigo">
        <div className="wrap">
          <h2>Implementación de referencia</h2>
          <p className="note">El mismo patrón en Node.js, Go, Python y Java. <code>llm()</code> representa una llamada a cualquier proveedor (ver convenciones en Inicio). Son fragmentos ilustrativos: las funciones auxiliares se omiten.</p>
          <CodeBlock examples={examplesFor(p.id)} />
        </div>
      </section>

      <section className={'band sec' + (lab ? '' : ' alt')} id="uso">
        <div className="wrap">
          <h2>Dónde se usa</h2>
          <div className={'cards' + (p.usar.length === 4 ? ' c4' : '')}>
            {p.usar.map(([a, b]) => <div key={a} className="panel card"><h3>{a}</h3><p>{b}</p></div>)}
          </div>
          <div className="three" style={{ marginTop: 16 }}>
            <div className="panel box no"><h3>Cuándo no usarlo</h3><ul>{p.noUsar.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="panel box risk"><h3>Riesgos y errores comunes</h3><ul>{p.riesgos.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="panel box yes">
              <h3>Se combina con</h3>
              <div className="rel">{p.rel.filter((r) => BY[r]).map((r) => <a key={r} href={'#' + r}>{BY[r].name}</a>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="band sec" id="comprueba">
        <div className="wrap cols">
          <Quiz key={p.id} quiz={p.quiz} />
          <div>
            <h2>Siguiente paso</h2>
            <label className="done" htmlFor="dn">
              <input type="checkbox" id="dn" checked={isDone} onChange={(e) => toggle(p.id, e.target.checked)} />
              Marcar {p.name} como estudiado
            </label>
            <p className="note">Atajos: <kbd>←</kbd> <kbd>→</kbd> patrón anterior o siguiente · <kbd>Ctrl K</kbd> buscar.</p>
            <div className="pager" style={{ marginTop: 14 }}>
              {prv ? <a href={'#' + prv.id}><small>← Anterior</small><b>{prv.name}</b></a> : <a href="#inicio"><small>← Volver</small><b>Inicio</b></a>}
              {nxt ? <a className="nx" href={'#' + nxt.id}><small>Siguiente →</small><b>{nxt.name}</b></a>
                : <a className="nx" href="#nomenclatura"><small>Siguiente →</small><b>Nomenclatura</b></a>}
            </div>
          </div>
        </div>
      </section>

      <nav className="mnav" aria-label="Navegación entre patrones">
        {prv ? <a href={'#' + prv.id}><Icon n="left" width="16" height="16" />{prv.name}</a> : <a href="#inicio"><Icon n="left" width="16" height="16" />Inicio</a>}
        {nxt ? <a className="nx" href={'#' + nxt.id}>{nxt.name}<Icon n="right" width="16" height="16" /></a>
          : <a className="nx" href="#nomenclatura">Nomenclatura<Icon n="right" width="16" height="16" /></a>}
      </nav>
    </>
  )
}
