import { useState } from 'react'
import CodeBlock from '../components/CodeBlock.jsx'
import Quiz from '../components/Quiz.jsx'
import { Bars, Range } from '../components/ui.jsx'
import { QUIZ_COMPLEMENTOS } from '../data/complementos.js'
import { examplesFor } from '../lib/examples.js'

const METRICAS = [
  ['Costo por tarea resuelta', 'Eficiencia real, no por llamada', 'Sube más de 20 % tras un cambio'],
  ['Tokens por conversación', 'Crecimiento del contexto', 'Tendencia al alza: revisar Compaction'],
  ['Latencia p50 / p95 por paso', 'Experiencia del usuario', 'p95 sobre el SLA'],
  ['Pasos por tarea', 'Bucles o planes ineficientes', 'Cerca del máximo del circuit breaker'],
  ['Tasa de escalado y fallback', 'Confianza del sistema', 'Sube sin cambios de tráfico'],
  ['Tasa de bloqueo de guardrails', 'Ataques o falsos positivos', 'Picos o caída a cero'],
  ['Puntaje del juez en producción', 'Calidad sobre una muestra', 'Bajo el umbral acordado'],
  ['Errores de herramientas por tipo', 'Integraciones frágiles', 'Un tipo concentra los errores'],
]

// Trazado de una conversación: [nombre, inicio s, duración s, nivel, tipo]
const TRAZA = [
  ['conversación #a91f', 0, 6.4, 0, 'root'],
  ['guardrail entrada', 0, 0.1, 1, 'g'],
  ['chat modelo-rapido (router)', 0.1, 0.5, 1, 'm'],
  ['chat modelo-principal (agente)', 0.6, 1.7, 1, 'm'],
  ['execute_tool buscar_orden', 2.3, 0.7, 2, 't'],
  ['chat modelo-principal (agente)', 3.0, 1.6, 1, 'm'],
  ['execute_tool emitir_nota_credito', 4.6, 0.9, 2, 't'],
  ['chat modelo-principal (respuesta)', 5.5, 0.8, 1, 'm'],
  ['guardrail salida', 6.3, 0.1, 1, 'g'],
]
const COL = { root: 'var(--ink)', g: 'var(--mut)', m: 'var(--m1)', t: 'var(--m2)' }

const CHECK = [
  'Una traza por conversación, con id visible para soporte.',
  'Tokens y costo en cada span de LLM; nombre en cada span de herramienta.',
  'Alertas sobre costo por tarea, p95 y tasa de escalado.',
  'Set de evaluación en CI que bloquea regresiones de calidad.',
  'Muestreo de producción evaluado por un juez, con revisión humana periódica.',
  'Registro de quién aprobó cada acción irreversible.',
  'Límites por conversación y por usuario (pasos, costo, tiempo).',
  'Prompts y configuración de modelos versionados junto al código.',
  'Plan de fallback probado, no solo escrito.',
]

const usd = (v) => '$' + v.toLocaleString('es-CL', { maximumFractionDigits: v < 10 ? 2 : 0 })

function Calculadora() {
  const [conv, setConv] = useState(2000)
  const [llam, setLlam] = useState(4)
  const [tin, setTin] = useState(6000)
  const [tout, setTout] = useState(500)
  const [pin, setPin] = useState(3)
  const [pout, setPout] = useState(15)
  const [cache, setCache] = useState(60)
  const [desc, setDesc] = useState(90)
  const [peq, setPeq] = useState(40)
  const [pinS, setPinS] = useState(0.8)
  const [poutS, setPoutS] = useState(4)
  const calls = conv * llam * 30
  const base = (calls * (tin * pin + tout * pout)) / 1e6
  const c = cache / 100, d = desc / 100, s = peq / 100
  const entrada = (p) => tin * ((1 - c) * p + c * p * (1 - d))
  const opt = (calls * ((1 - s) * (entrada(pin) + tout * pout) + s * (entrada(pinS) + tout * poutS))) / 1e6
  const ahorro = base > 0 ? (1 - opt / base) * 100 : 0
  const num = (id, label, v, set, step = 1) => (
    <label className="rng" htmlFor={id}>{label}<input id={id} type="text" inputMode="decimal" value={v}
      onChange={(e) => { const x = parseFloat(e.target.value.replace(',', '.')); set(Number.isFinite(x) && x >= 0 ? x : 0) }} style={{ fontWeight: 600 }} /></label>
  )
  return (
    <div className="panel lab2">
      <div className="row">
        <Range id="cc" label="Conversaciones al día" min={100} max={20000} step={100} value={conv} onChange={setConv} fmt={(v) => v.toLocaleString('es-CL')} />
        <Range id="cl" label="Llamadas al LLM por conversación" min={1} max={15} value={llam} onChange={setLlam} />
        <Range id="ci" label="Tokens de entrada por llamada" min={500} max={50000} step={500} value={tin} onChange={setTin} fmt={(v) => v.toLocaleString('es-CL')} />
        <Range id="co" label="Tokens de salida por llamada" min={50} max={4000} step={50} value={tout} onChange={setTout} fmt={(v) => v.toLocaleString('es-CL')} />
      </div>
      <div className="row">
        {num('pi', 'Precio entrada (USD por millón)', pin, setPin)}
        {num('po', 'Precio salida (USD por millón)', pout, setPout)}
        {num('psi', 'Modelo pequeño: entrada', pinS, setPinS)}
        {num('pso', 'Modelo pequeño: salida', poutS, setPoutS)}
      </div>
      <div className="row">
        <Range id="ch" label="Entrada servida desde caché" min={0} max={95} step={5} value={cache} onChange={setCache} fmt={(v) => v + ' %'} />
        <Range id="cd" label="Descuento de la lectura en caché" min={0} max={95} step={5} value={desc} onChange={setDesc} fmt={(v) => v + ' %'} />
        <Range id="cp" label="Llamadas enrutadas al modelo pequeño" min={0} max={90} step={5} value={peq} onChange={setPeq} fmt={(v) => v + ' %'} />
      </div>
      <div className="row" style={{ alignItems: 'center' }}>
        <div><div className="big">{usd(opt)}</div><div className="note">al mes con caché y enrutamiento · {usd(opt / (conv * 30))} por conversación</div></div>
        <div><div className="big" style={{ color: 'var(--ink)' }}>{Math.round(ahorro)} %</div><div className="note">de ahorro frente a {usd(base)} sin optimizar</div></div>
      </div>
      <Bars max={Math.max(base, opt, 1)} rows={[['Sin optimizar', base, usd(base), false], ['Con caché y router', opt, usd(opt), true]]} />
      <p className="note" style={{ marginTop: 10 }}>Precios de ejemplo: reemplázalos por los vigentes de tu proveedor. El cálculo supone 30 días, que la caché se aplica igual a ambos modelos y que la escritura en caché no tiene recargo; algunos proveedores cobran un recargo por escribirla.</p>
    </div>
  )
}

export default function Produccion() {
  const qs = QUIZ_COMPLEMENTOS.filter((q) => q.id === 'produccion')
  const T = 6.4
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Complemento · Fase 7</span></div>
          <h1>Producción: observabilidad y costo</h1>
          <p className="tag">Un agente en producción se opera como cualquier sistema: con trazas, métricas y presupuesto. Sin eso no sabes por qué falló, cuánto cuesta ni si un cambio lo empeoró.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Una conversación, vista como traza</h2>
          <p className="note">Cada llamada al modelo y a una herramienta es un span con duración, tokens y costo. Así se ve dónde se va el tiempo: aquí, en las llamadas al modelo principal.</p>
          <div className="panel waterfall">
            {TRAZA.map(([n, a, d, lvl, k], i) => (
              <div className="wf" key={i}>
                <span style={{ paddingLeft: lvl * 16 }}>{n}</span>
                <div className="wft"><i style={{ left: (a / T) * 100 + '%', width: Math.max((d / T) * 100, 0.8) + '%', background: COL[k] }} /></div>
                <span>{d.toFixed(1)} s</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap">
          <h2>Qué medir</h2>
          <div className="scroll panel">
            <table className="stack">
              <thead><tr><th>Métrica</th><th>Qué indica</th><th>Alerta típica</th></tr></thead>
              <tbody>{METRICAS.map((r) => <tr key={r[0]}><td data-l="Métrica"><b>{r[0]}</b></td><td data-l="Qué indica">{r[1]}</td><td data-l="Alerta">{r[2]}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>Instrumentar con OpenTelemetry</h2>
          <p className="note">Un span por llamada al LLM y otro por herramienta, con los atributos <code>gen_ai.*</code> de las convenciones semánticas de OpenTelemetry para IA generativa. Cualquier backend compatible (Jaeger, Grafana, Azure Monitor, Datadog…) los puede mostrar.</p>
          <CodeBlock examples={examplesFor('otel-span')} />
        </div>
      </section>

      <section className="band sec alt">
        <div className="wrap cols">
          <div>
            <h2>Palancas de costo</h2>
            <ol className="steps">
              <li><b>Enrutar</b> lo simple a un modelo pequeño (<a href="#router">Router</a>).</li>
              <li><b>Caché de prompts:</b> deja al inicio lo estable (instrucciones, herramientas) y al final lo que cambia.</li>
              <li><b>Recortar contexto</b> con <a href="#compaction">Compaction</a> y <a href="#context-offloading">Context Offloading</a>; recorta las salidas de herramientas.</li>
              <li><b>Procesar en lote</b> el trabajo no interactivo cuando el proveedor ofrece descuento.</li>
              <li><b>Límites duros</b> por conversación y por usuario (<a href="#termination">Termination</a>).</li>
              <li><b>Medir</b> costo por tarea resuelta, no por llamada.</li>
            </ol>
          </div>
          <div>
            <h2>Lista para salir a producción</h2>
            <ul className="checks">{CHECK.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band sec">
        <div className="wrap">
          <h2>Calculadora de costo mensual</h2>
          <Calculadora />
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
