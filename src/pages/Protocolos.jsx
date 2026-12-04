import DemoLab from '../components/DemoLab.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Quiz from '../components/Quiz.jsx'
import { PROTOCOLOS, QUIZ_COMPLEMENTOS } from '../data/complementos.js'
import { examplesFor } from '../lib/examples.js'

const COMPARA = [
  ['Conecta', 'Un agente (o app) con herramientas, datos y prompts', 'Un agente con otros agentes'],
  ['Quién conoce el interior', 'El cliente ve cada herramienta y su esquema', 'El cliente solo ve la Agent Card: skills y forma de contacto'],
  ['Unidad de trabajo', 'Una llamada a herramienta (tools/call)', 'Una tarea con estado (working, completed…) y artefactos'],
  ['Patrón que estandariza', 'Tool Use, Agentic RAG', 'Handoff, Orchestrator-Workers entre equipos o proveedores'],
  ['Ejemplo', 'Servidor con estado_muestra y buscar_orden', 'El agente de normativa de otra área'],
]

export default function Protocolos() {
  const qs = QUIZ_COMPLEMENTOS.filter((q) => q.id === 'protocolos')
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Complemento · Fase 7</span></div>
          <h1>MCP y A2A: los estándares que conectan herramientas y agentes</h1>
          <p className="tag">Los patrones dicen qué hace un agente. MCP y A2A definen cómo se conecta con herramientas de otros sistemas y con agentes de otros equipos, sin integraciones a medida para cada caso.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Cómo se ven en acción</h2>
          <DemoLab diag={PROTOCOLOS.diag} demo={PROTOCOLOS.demo} alts={PROTOCOLOS.alts} />
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap cols">
          <div>
            <h2>MCP: Model Context Protocol</h2>
            <p className="lead">Un estándar abierto para que una aplicación con LLM (el <b>host</b>) se conecte a <b>servidores</b> que exponen capacidades. El host crea un <b>cliente MCP</b> por servidor; el servidor declara qué ofrece y el modelo lo usa como cualquier herramienta.</p>
            <ol className="steps">
              <li><b>Tools:</b> funciones que el modelo puede invocar (consultar una muestra, emitir una nota).</li>
              <li><b>Resources:</b> datos que la app puede leer y poner en contexto (un procedimiento, un archivo).</li>
              <li><b>Prompts:</b> plantillas reutilizables que el servidor ofrece al usuario.</li>
              <li><b>Transportes:</b> <code>stdio</code> cuando el host lanza el servidor como proceso local, y <b>Streamable HTTP</b> para servidores remotos.</li>
            </ol>
          </div>
          <div>
            <h2>Qué cambia y qué no</h2>
            <p>El patrón sigue siendo <a href="#tool-use">Tool Use</a>: el modelo pide, tu código ejecuta y el resultado vuelve como <code>tool_result</code>. Lo que MCP agrega es un contrato común: el mismo servidor sirve a cualquier host compatible, y una herramienta se escribe una vez en vez de una por framework.</p>
            <div className="panel box risk" style={{ marginTop: 14 }}>
              <h3>Seguridad</h3>
              <ul>
                <li>Un servidor de terceros es código y texto no confiable: sus descripciones pueden traer instrucciones ocultas (<i>tool poisoning</i>).</li>
                <li>Aplica <a href="#approval-gates">Approval Gates</a> a sus herramientas de escritura y <a href="#sandboxing">mínimo privilegio</a> a sus credenciales.</li>
                <li>Revisa y fija la versión de cada servidor que instalas, como cualquier dependencia.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>Un servidor MCP mínimo</h2>
          <p className="note">La herramienta <code>estado_muestra</code> expuesta con los SDK oficiales. Python usa la v2 del SDK (clase <code>MCPServer</code>; en la v1 se llamaba <code>FastMCP</code>), TypeScript la v1 estable (la v2 está en beta), Go la v1 y Java la 2.x. Los SDK cambian rápido: revisa la versión antes de copiar.</p>
          <CodeBlock examples={examplesFor('mcp-server')} />
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap cols">
          <div>
            <h2>A2A: Agent2Agent</h2>
            <p className="lead">Un estándar abierto, hoy alojado en la Linux Foundation, para que agentes construidos por equipos o proveedores distintos se descubran y se deleguen trabajo sin exponer su interior.</p>
            <ol className="steps">
              <li><b>Agent Card:</b> un JSON publicado en <code>/.well-known/agent-card.json</code> con nombre, skills, modos de entrada y salida, y cómo autenticarse.</li>
              <li><b>Tareas:</b> el cliente envía una tarea; el agente remoto la trabaja y reporta su estado hasta completarla.</li>
              <li><b>Artefactos:</b> el resultado (texto, JSON, archivos) que devuelve la tarea.</li>
              <li><b>Opacidad:</b> el cliente no conoce el modelo, el prompt ni las herramientas del agente remoto.</li>
            </ol>
          </div>
          <div>
            <h2>Una Agent Card</h2>
            <p className="note">Versión simplificada. La especificación 1.0 agrega, entre otros, la interfaz de conexión y los esquemas de seguridad.</p>
            <CodeBlock examples={examplesFor('agent-card')} />
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>MCP o A2A</h2>
          <div className="scroll panel">
            <table className="stack">
              <thead><tr><th></th><th>MCP</th><th>A2A</th></tr></thead>
              <tbody>{COMPARA.map((r) => <tr key={r[0]}><th>{r[0]}</th><td data-l="MCP">{r[1]}</td><td data-l="A2A">{r[2]}</td></tr>)}</tbody>
            </table>
          </div>
          <p style={{ marginTop: 14 }}>Son complementarios: un agente puede usar MCP para sus herramientas y A2A para pedir ayuda a otro agente. Si todo vive en tu propio código, ninguno es obligatorio; ganan valor cuando hay que compartir herramientas entre aplicaciones o colaborar entre equipos.</p>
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
