import { ALL, BY, MODS } from '../data/index.js'
import Icon from '../components/Icon.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import { examplesFor } from '../lib/examples.js'


const FASES = [
  ['tool-use', 'Agente único', 'Empieza por Tool Use, Prompt Chaining y ReAct: son la base de todo.'],
  ['router', 'Multi-agente', 'Router, Handoff y Orchestrator se confunden: compáralos.'],
  ['human-in-the-loop', 'Control y seguridad', 'Lo que se exige en producción.'],
  ['memory', 'Contexto y memoria', 'Lo que separa una demo de un agente que dura.'],
  ['nomenclatura', 'Nomenclatura', 'MAF, AutoGen, Swarm: qué es qué.'],
  ['criterio', 'Criterio y examen', 'Elegir el patrón más simple que funciona.'],
  ['caso-integrador', 'Complementos', 'MCP y A2A, producción, un caso integrador y glosario.'],
]

export default function Home({ done, last }) {
  const lastP = last && BY[last]
  const next = lastP ? null : ALL.find((p) => !done.has(p.id))
  const target = lastP || next || ALL[0]
  const mods = MODS.map((m) => ({ ...m, ps: ALL.filter((p) => p.mod === m.n) }))
  const labs = ALL.filter((p) => p.special).length
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="hhead">
            <div>
              <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Curso completo · 7 fases</span></div>
              <h1>Patrones de IA agéntica, de la hoja de referencia al diseño real</h1>
              <p className="tag">
                Cada patrón tiene su capítulo: la idea, un diagrama que se anima con una demostración paso a paso, código de referencia, dónde usarlo, cuándo no y cómo falla.
              </p>
            </div>
            <div className="stats">
              <div className="stat"><b>{ALL.length}</b><span>patrones</span></div>
              <div className="stat"><b>{labs}</b><span>con laboratorio</span></div>
              <div className="stat"><b>{done.size}</b><span>estudiados</span></div>
            </div>
          </div>
          <a className="cont" href={'#' + target.id}>
            <div>
              <small>{lastP ? 'Continuar donde quedaste' : done.size ? 'Siguiente patrón pendiente' : 'Empieza por aquí'}</small>
              <b>{target.name}</b>
              <div className="note">{target.tag}</div>
            </div>
            <span className="go">Abrir <Icon n="right" width="18" height="18" /></span>
          </a>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Mapa del curso</h2>
          <div className="map">
            {mods.map((m) => {
              const k = m.ps.filter((p) => done.has(p.id)).length
              return (
                <div key={m.n} className="panel reg">
                  <div className="rh"><b style={{ background: m.c }}>{m.n}</b><h3>{m.name}</h3></div>
                  <div className="n">{m.d} {k}/{m.ps.length} estudiados.</div>
                  <div className="mbar"><i style={{ width: (k / m.ps.length) * 100 + '%', background: m.c }} /></div>
                  <ol className="route">
                    {m.ps.map((p) => (
                      <li key={p.id}>
                        <a href={'#' + p.id}>
                          <span className="num">{ALL.indexOf(p) + 1}</span><span>{p.name}</span>
                          {done.has(p.id) && <Icon n="check" className="ck" />}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap intro">
          <div>
            <h2>Cómo está armado cada capítulo</h2>
            <ol className="steps">
              <li><b>Demostración animada.</b> Un caso realista (laboratorio, soporte, código) recorre el diagrama paso a paso, con velocidad ajustable.</li>
              <li><b>La idea y cómo funciona</b>, con el origen académico o industrial del patrón.</li>
              <li><b>Laboratorio interactivo</b> en los patrones donde un número cambia la decisión: costo, latencia, votos, límites, ventana de contexto.</li>
              <li><b>Código de referencia</b> en TypeScript, Go, Python y Java, independiente del framework.</li>
              <li><b>Dónde se usa, cuándo no, riesgos</b> y con qué se combina.</li>
              <li><b>Una pregunta</b> para comprobar, y un examen final con todas.</li>
            </ol>
          </div>
          <div>
            <h2>Ruta sugerida</h2>
            <div className="fases">
              {FASES.map(([id, t, d], k) => (
                <a key={id} href={'#' + id} className="panel fase">
                  <b>{k + 1}</b><strong>{t}</strong><span className="note">{d}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap cols">
          <div>
            <h2>Convenciones del código</h2>
            <p>
              Cada ejemplo está en TypeScript (Node.js), Go, Python y Java, y el lenguaje que elijas se mantiene en todo el curso. Todos usan una función <code>llm()</code> genérica para que el patrón se vea sin el ruido de un SDK concreto. Para llevarlos a producción, reemplázala por el cliente de tu proveedor y agrega manejo de errores, logs y métricas.
            </p>
            <p className="note">Atajos del curso: <kbd>Ctrl K</kbd> buscar · <kbd>←</kbd> <kbd>→</kbd> patrón anterior o siguiente.</p>
          </div>
          <CodeBlock examples={examplesFor('_conv')} />
        </div>
      </section>
    </>
  )
}
