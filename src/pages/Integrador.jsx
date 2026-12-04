import DemoLab from '../components/DemoLab.jsx'
import Quiz from '../components/Quiz.jsx'
import { INTEGRADOR, QUIZ_COMPLEMENTOS } from '../data/complementos.js'

export default function Integrador() {
  const qs = QUIZ_COMPLEMENTOS.filter((q) => q.id === 'caso-integrador')
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Complemento · Fase 7</span></div>
          <h1>Caso integrador: asistente de mesa de ayuda de un laboratorio</h1>
          <p className="tag">Un sistema real combina varios patrones. Este asistente responde normativa con citas, resuelve operaciones sobre órdenes y pide aprobación para lo irreversible. Cada pieza está justificada, y también lo que se dejó fuera.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Arquitectura en acción</h2>
          <p className="note">Tres recorridos por la misma arquitectura: una consulta normativa, una operación con aprobación y un intento de inyección.</p>
          <DemoLab diag={INTEGRADOR.diag} demo={INTEGRADOR.demo} alts={INTEGRADOR.alts} />
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap">
          <h2>Requisitos que guían el diseño</h2>
          <div className="cards c4">
            <div className="panel card"><h3>Dos tipos de consulta</h3><p>Normativa (citar procedimientos) y operaciones sobre órdenes y cobros.</p></div>
            <div className="panel card"><h3>Datos sensibles</h3><p>RUT y correos de clientes; el canal está abierto al público.</p></div>
            <div className="panel card"><h3>Acciones con impacto</h3><p>Notas de crédito y anulaciones requieren autorización de jefatura.</p></div>
            <div className="panel card"><h3>Costo acotado</h3><p>Miles de conversaciones al día con presupuesto mensual fijo.</p></div>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>Decisiones de diseño</h2>
          <div className="scroll panel">
            <table className="stack">
              <thead><tr><th>Patrón</th><th>Por qué está</th></tr></thead>
              <tbody>{INTEGRADOR.decisiones.map(([n, id, t]) => <tr key={n}><td data-l="Patrón"><a href={'#' + id}><b>{n}</b></a></td><td data-l="Por qué">{t}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="note" style={{ marginTop: 10 }}>Además: trazas y costo por conversación (ver <a href="#produccion">Producción</a>) y herramientas expuestas por un servidor MCP (ver <a href="#protocolos">MCP y A2A</a>).</p>
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap cols">
          <div>
            <h2>Lo que no se usó, y por qué</h2>
            <div className="scroll panel">
              <table className="stack">
                <thead><tr><th>Patrón</th><th>Motivo</th></tr></thead>
                <tbody>{INTEGRADOR.descartados.map(([n, id, t]) => <tr key={n}><td data-l="Patrón"><a href={'#' + id}><b>{n}</b></a></td><td data-l="Motivo">{t}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
          <div>
            <h2>Ejercicios</h2>
            <ol className="steps">{INTEGRADOR.ejercicios.map((e) => <li key={e}>{e}</li>)}</ol>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap cols">
          {qs.map((q, k) => <Quiz key={k} quiz={q.quiz} title={k === 0 ? 'Comprueba' : null} />)}
        </div>
      </section>
    </>
  )
}
