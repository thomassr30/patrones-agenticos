import { useState } from 'react'
import { ALL } from '../data/index.js'
import { QUIZ_COMPLEMENTOS } from '../data/complementos.js'

const PREGUNTAS = [...ALL.map((p) => ({ key: p.id, id: p.id, name: p.name, quiz: p.quiz })), ...QUIZ_COMPLEMENTOS.map((q, i) => ({ key: 'c' + i, ...q }))]
import Quiz from '../components/Quiz.jsx'

export default function Examen() {
  const [ans, setAns] = useState({})
  const [round, setRound] = useState(0)
  const v = Object.values(ans)
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Fase 6</span></div>
          <h1>Examen final</h1>
          <p className="tag">Las {PREGUNTAS.length} preguntas del curso: una por patrón y dos por cada complemento. Responde y revisa la explicación de cada una.</p>
          <div className="score">
            <div><div className="big">{v.filter(Boolean).length}/{PREGUNTAS.length}</div><div className="note">correctas</div></div>
            <div><div className="big" style={{ color: '#fff' }}>{v.length}</div><div className="note">respondidas</div></div>
            {v.length > 0 && <button className="mark" onClick={() => { setAns({}); setRound((r) => r + 1) }}>Reiniciar examen</button>}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          {PREGUNTAS.map((p, n) => (
            <div key={p.key + round} className="panel" style={{ padding: 16, marginBottom: 12 }}>
              <Quiz quiz={p.quiz} title={null}
                header={<div className="note">{n + 1}. <a href={'#' + p.id}>{p.name}</a></div>}
                onAnswer={(ok) => setAns((a) => ({ ...a, [p.key]: ok }))} />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
