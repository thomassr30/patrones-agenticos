import { useState } from 'react'
import Quiz from '../components/Quiz.jsx'
import { GLOSARIO, QUIZ_COMPLEMENTOS } from '../data/complementos.js'
import { BY } from '../data/index.js'

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const PAGINAS = { produccion: 'Producción', protocolos: 'MCP y A2A' }

export default function Glosario() {
  const [q, setQ] = useState('')
  const t = norm(q.trim())
  const lista = [...GLOSARIO].sort((a, b) => a[0].localeCompare(b[0], 'es'))
    .filter(([n, d]) => !t || norm(n + ' ' + d).includes(t))
  const qs = QUIZ_COMPLEMENTOS.filter((x) => x.id === 'glosario')
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Complemento · Fase 7</span></div>
          <h1>Glosario</h1>
          <p className="tag">Los {GLOSARIO.length} términos que aparecen en el curso, con el capítulo donde se usan.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <label htmlFor="gs" style={{ fontWeight: 700 }}>Filtrar</label>
          <input id="gs" type="search" placeholder="token, embedding, idempotencia…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 420, display: 'block', margin: '6px 0 18px' }} />
          {lista.length ? (
            <dl className="glos">
              {lista.map(([n, d, id]) => (
                <div key={n} className="panel">
                  <dt>{n}</dt>
                  <dd>{d} <a href={'#' + id}>{BY[id]?.name || PAGINAS[id] || 'Ver'} →</a></dd>
                </div>
              ))}
            </dl>
          ) : <p className="note">Ningún término coincide con "{q}".</p>}
        </div>
      </section>
      <section className="band sec">
        <div className="wrap cols">
          {qs.map((x, k) => <Quiz key={k} quiz={x.quiz} title={k === 0 ? 'Comprueba' : null} />)}
        </div>
      </section>
    </>
  )
}
