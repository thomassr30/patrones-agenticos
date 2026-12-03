import { useState } from 'react'
import { ALL, BY, MODS } from '../data/index.js'
import Diagram from '../components/Diagram.jsx'
import Player from '../components/Player.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Quiz from '../components/Quiz.jsx'
import { LABS } from '../components/labs/index.js'

// Los campos `idea` y `como` contienen HTML de formato (<b>, <i>, <code>) escrito en src/data: contenido propio y estático.
const Html = ({ as: T = 'span', html, ...rest }) => <T {...rest} dangerouslySetInnerHTML={{ __html: html }} />

export default function Pattern({ p, done, toggle }) {
  const [i, setI] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const m = MODS[p.mod - 1]
  const idx = ALL.indexOf(p)
  const prv = ALL[idx - 1]
  const nxt = ALL[idx + 1]
  const S = p.demo.steps
  const lab = p.special && LABS[p.special]

  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick">
            <span className="chip"><b style={{ background: m.c }} />Módulo {m.n} · {m.name}</span>
            <span>Patrón {idx + 1} de {ALL.length}</span>
          </div>
          <h1>{p.name}</h1>
          <p className="tag">{p.tag}</p>
          <div className="origin">Origen: {p.origin}</div>
          <div className="lab">
            <Diagram diag={p.diag} active={i >= 0 ? S[i].n : null} prev={i > 0 ? S[i - 1].n : null} />
            <Player demo={p.demo} i={i} setI={setI} playing={playing} setPlaying={setPlaying} />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap cols">
          <div>
            <h2>La idea</h2>
            <Html as="p" html={p.idea} />
            {p.tipos && (
              <div className="scroll" style={{ marginTop: 12 }}>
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
              <div className="scroll" style={{ marginTop: 12 }}>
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
        <section className="band sec">
          <div className="wrap">
            <h2>{lab.title}</h2>
            <div className="panel lab2"><lab.C current={p.id} /></div>
          </div>
        </section>
      )}

      <section className="band sec">
        <div className="wrap">
          <h2>Implementación de referencia</h2>
          <p className="note">Python ilustrativo. <code>llm()</code> representa una llamada a cualquier proveedor (ver convenciones en Inicio).</p>
          <CodeBlock code={p.code} />
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>Dónde se usa</h2>
          <div className="cards">
            {p.usar.map(([a, b]) => <div key={a} className="panel card"><h3>{a}</h3><p>{b}</p></div>)}
          </div>
          <div className="three" style={{ marginTop: 18 }}>
            <div className="panel box no"><h3>Cuándo no usarlo</h3><ul>{p.noUsar.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="panel box risk"><h3>Riesgos y errores comunes</h3><ul>{p.riesgos.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="panel box yes">
              <h3>Se combina con</h3>
              <div className="rel">{p.rel.filter((r) => BY[r]).map((r) => <a key={r} href={'#' + r}>{BY[r].name}</a>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap cols">
          <Quiz quiz={p.quiz} />
          <div>
            <h2>Tu avance</h2>
            <label className="done" htmlFor="dn">
              <input type="checkbox" id="dn" checked={done.has(p.id)} onChange={(e) => toggle(p.id, e.target.checked)} />
              Marcar {p.name} como estudiado
            </label>
            <div className="nav2" style={{ marginTop: 14 }}>
              {prv ? <a href={'#' + prv.id}><small>Anterior</small><b>{prv.name}</b></a> : <a href="#inicio"><small>Volver</small><b>Inicio</b></a>}
              {nxt
                ? <a href={'#' + nxt.id} style={{ textAlign: 'right' }}><small>Siguiente</small><b>{nxt.name}</b></a>
                : <a href="#nomenclatura" style={{ textAlign: 'right' }}><small>Siguiente</small><b>Nomenclatura</b></a>}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
