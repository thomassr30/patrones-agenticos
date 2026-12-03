import { ALL, MODS } from '../data/index.js'
import CodeBlock from '../components/CodeBlock.jsx'

const CONV = `# Convenciones usadas en todos los ejemplos del curso
def llm(prompt_o_mensajes, tools=None, model="modelo-principal",
        temperature=0.0, response_format=None):
    """Una llamada a un LLM (Anthropic, OpenAI, Azure OpenAI, local...).
    Devuelve un objeto con .text, .tool_calls, .stop_reason
    o, si se pasa response_format (Pydantic), un objeto validado."""
    ...

llm_grande = lambda *a, **k: llm(*a, model="modelo-razonamiento", **k)
llm_pequeño = lambda *a, **k: llm(*a, model="modelo-rapido", **k)`

const FASES = [
  ['tool-use', 'Agente único', 'Empieza por Tool Use, Prompt Chaining y ReAct: son la base de todo.'],
  ['router', 'Multi-agente', 'Router, Handoff y Orchestrator se confunden: compáralos.'],
  ['human-in-the-loop', 'Control y seguridad', 'Lo que se exige en producción.'],
  ['memory', 'Contexto y memoria', 'Lo que separa una demo de un agente que dura.'],
  ['nomenclatura', 'Nomenclatura', 'MAF, AutoGen, Swarm: qué es qué.'],
  ['criterio', 'Criterio y examen', 'Elegir el patrón más simple que funciona.'],
]

export default function Home({ done }) {
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: 'var(--mag)' }} />Curso completo · 29 patrones · 6 fases</span></div>
          <h1>Patrones de IA agéntica, de la hoja de referencia al diseño real</h1>
          <p className="tag">
            Cada patrón de la cheatsheet tiene aquí su capítulo: la idea, un diagrama que se anima con una demostración paso a paso, código de referencia, dónde usarlo, cuándo no y cómo falla.
          </p>
          <div className="map">
            {MODS.map((m) => {
              const ps = ALL.filter((p) => p.mod === m.n)
              const k = ps.filter((p) => done.has(p.id)).length
              return (
                <div key={m.n} className="reg">
                  <h3><b style={{ background: m.c }}>{m.n}</b>{m.name}</h3>
                  <div className="n">{ps.length} patrones · {k} estudiados</div>
                  <ol className="route">
                    {ps.map((p) => (
                      <li key={p.id}><a href={'#' + p.id} className={done.has(p.id) ? 'ok' : ''}><span>{p.name}</span></a></li>
                    ))}
                  </ol>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap intro">
          <div>
            <h2>Cómo está armado cada capítulo</h2>
            <ol className="steps">
              <li><b>Demostración animada.</b> Un caso realista (laboratorio, soporte, código) recorre el diagrama paso a paso.</li>
              <li><b>La idea y cómo funciona</b>, con el origen académico o industrial del patrón.</li>
              <li><b>Laboratorio interactivo</b> en los patrones donde un número cambia la decisión: costo, latencia, votos, límites, ventana de contexto.</li>
              <li><b>Código de referencia</b> en Python, independiente del framework.</li>
              <li><b>Dónde se usa, cuándo no, riesgos</b> y con qué se combina.</li>
              <li><b>Una pregunta</b> para comprobar, y un examen final con las 29.</li>
            </ol>
          </div>
          <div>
            <h2>Ruta sugerida</h2>
            <div className="fases">
              {FASES.map(([id, t, d], k) => (
                <div key={id} className="panel fase">
                  <b>{k + 1}</b><a href={'#' + id}><strong>{t}</strong></a><br /><span className="note">{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>Convenciones del código</h2>
          <p>
            Los ejemplos usan una función <code>llm()</code> genérica para que el patrón se vea sin el ruido de un SDK concreto. Para llevarlos a producción, reemplázala por el cliente de tu proveedor y agrega manejo de errores, logs y métricas.
          </p>
          <CodeBlock code={CONV} />
        </div>
      </section>
    </>
  )
}
