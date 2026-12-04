import { useState } from 'react'
import { BY } from '../data/index.js'

// Árbol de decisión: cada opción apunta a otra pregunta o a un resultado { id, txt }
const TREE = {
  a: { q: '¿Los pasos son siempre los mismos y se conocen de antemano?', o: [['Sí', 'b'], ['No, dependen de la entrada', 'c']] },
  b: { q: '¿Hay subtareas independientes entre sí?', o: [['Sí', { id: 'parallelization', txt: 'Parallelization (sectioning), con síntesis al final.' }], ['No, van en orden', { id: 'prompt-chaining', txt: 'Prompt Chaining con gates. No hace falta un agente.' }]] },
  c: { q: '¿Las entradas caen en categorías claras que se tratan distinto?', o: [['Sí', { id: 'router', txt: 'Router & Specialist, con una categoría "otro".' }], ['No', 'd']] },
  d: { q: '¿Es una conversación cuyo tema cambia y debe pasar entre especialistas?', o: [['Sí', { id: 'handoff', txt: 'Handoff, con límite de transferencias.' }], ['No, es una tarea a resolver', 'e']] },
  e: { q: '¿La tarea requiere explorar mucho (leer, buscar) antes de actuar?', o: [['Sí, mucho', { id: 'orchestrator-workers', txt: 'Orchestrator-Workers o Subagentes para aislar el contexto.' }], ['No tanto', 'f']] },
  f: { q: '¿El plan es predecible y el costo por consulta es crítico?', o: [['Sí', { id: 'rewoo', txt: 'Plan-and-Execute o ReWOO.' }], ['No, hay que adaptarse sobre la marcha', { id: 'react', txt: 'ReAct, siempre con Termination.' }]] },
}

const PARES = [
  ['Router · Handoff · Orchestrator', 'El router clasifica una vez y se retira; en el handoff el agente activo decide a quién pasar y quien recibe se queda; el orquestador nunca suelta el control.', '¿Quién decide, cuándo, y quién queda a cargo después?'],
  ['Prompt Chaining · Handoff', 'En la cadena el orden se fija en código; en el handoff lo decide el agente en runtime.', '¿Conozco el orden de antemano?'],
  ['Reflection · Evaluator-Optimizer', 'Mismo ciclo generar-criticar; en el segundo los roles están en agentes distintos.', '¿El autoevaluador se está aprobando solo?'],
  ['ReAct · Plan-and-Execute · ReWOO', 'Planificar de a un paso, todo primero con replan, o todo primero sin observar.', '¿Cuánto cambia el plan con lo que observo, y cuánto cuesta cada llamada?'],
  ['Self-Consistency · Parallelization (voting)', 'Self-Consistency vota la misma pregunta al mismo modelo; voting generaliza a varios prompts o revisores.', '¿Busco una respuesta convergente o varios ángulos?'],
  ['HITL · Approval Gates', 'HITL elige puntos del flujo; Approval Gates aprueba acciones irreversibles una a una.', '¿Supervisión de etapas o permiso por acción?'],
  ['Compaction · Context Offloading', 'Uno resume lo que hay en la ventana; el otro lo saca a archivos y deja referencias.', '¿Puedo perder el detalle o necesito volver a él?'],
]

const DOCS = [
  ['Anthropic: Building Effective Agents', 'https://www.anthropic.com/engineering/building-effective-agents'],
  ['Azure Architecture Center: patrones de agentes', 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns'],
  ['MAF: overview', 'https://learn.microsoft.com/en-us/agent-framework/overview/'],
  ['MAF: orquestaciones', 'https://learn.microsoft.com/en-us/agent-framework/workflows/orchestrations/'],
  ['MAF: cambios significativos de Python 2026', 'https://learn.microsoft.com/en-us/agent-framework/support/upgrade/python-2026-significant-changes'],
  ['MAF: repositorio', 'https://github.com/microsoft/agent-framework'],
  ['MAF: blog del equipo', 'https://devblogs.microsoft.com/agent-framework/'],
]

function Decision() {
  const [path, setPath] = useState(['a'])
  const [res, setRes] = useState(null)
  const restart = () => { setPath(['a']); setRes(null) }
  if (res)
    return (
      <div className="panel dec">
        <div className="crumbs">Recomendación</div>
        <div className="res">
          <div className="q" style={{ marginBottom: 6 }}>{res.txt}</div>
          <a href={'#' + res.id}>Ir al capítulo de {BY[res.id].name}</a>
        </div>
        <p className="note" style={{ marginTop: 12 }}>Agrega siempre Guardrails y Termination. Si dudas entre dos, prueba primero el más simple con un set de evaluación.</p>
        <button className="btn" onClick={restart}>Volver a empezar</button>
      </div>
    )
  const n = TREE[path[path.length - 1]]
  return (
    <div className="panel dec">
      <div className="crumbs">Asistente de decisión · pregunta {path.length}</div>
      <div className="trail" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k < path.length ? 'on' : ''} />)}</div>
      <div className="q">{n.q}</div>
      <div className="ans">
        {n.o.map(([l, t]) => (
          <button key={l} className="btn" onClick={() => (typeof t === 'string' ? setPath([...path, t]) : setRes(t))}>{l}</button>
        ))}
      </div>
      {path.length > 1 && <p style={{ marginTop: 12 }}><button className="btn" onClick={restart}>Volver a empezar</button></p>}
    </div>
  )
}

export default function Criterio() {
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Fase 6</span></div>
          <h1>Criterio: el patrón más simple que funciona</h1>
          <p className="tag">Empieza por la solución más simple y agrega complejidad agéntica solo cuando mejora resultados medibles. Si la tarea se resuelve con una función, escribe la función.</p>
          <div className="lab">
            <Decision />
            <blockquote>
              Saber cuándo no aplicar un patrón vale tanto como saber implementarlo.
              <div className="note" style={{ marginTop: 8 }}>Anthropic, Building Effective Agents · Microsoft Azure Architecture Center</div>
            </blockquote>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>Pares que se confunden</h2>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Par</th><th>Diferencia clave</th><th>Pregunta para decidir</th></tr></thead>
              <tbody>{PARES.map((r) => <tr key={r[0]}><td data-l="Par"><b>{r[0]}</b></td><td data-l="Diferencia">{r[1]}</td><td data-l="Pregunta">{r[2]}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="three" style={{ marginTop: 22 }}>
            <div className="panel box yes"><h3>Siempre, en producción</h3><ul>
              <li><a href="#guardrails">Guardrails</a> de entrada y salida</li>
              <li><a href="#termination">Termination</a> en todo bucle</li>
              <li><a href="#sandboxing">Mínimo privilegio</a> en herramientas de escritura</li>
            </ul></div>
            <div className="panel box no"><h3>El error común</h3><p>Crear complejidad de coordinación (orquestadores, group chats) cuando bastaba con sequential o concurrent.</p></div>
            <div className="panel box risk"><h3>Mide antes de complicar</h3><p>Un set de casos con <a href="#llm-judge">LLM-as-a-Judge</a> te dice si el patrón nuevo realmente mejora algo.</p></div>
          </div>
        </div>
      </section>
      <section className="band sec">
        <div className="wrap">
          <h2>Documentación</h2>
          <div className="rel">{DOCS.map(([t, u]) => <a key={u} href={u} target="_blank" rel="noopener noreferrer">{t}</a>)}</div>
        </div>
      </section>
    </>
  )
}
