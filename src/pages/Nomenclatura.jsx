const MAF = [
  ['Sequential', 'Prompt Chaining', 'prompt-chaining'],
  ['Concurrent', 'Parallelization', 'parallelization'],
  ['Handoff', 'Handoff', 'handoff'],
  ['Group Chat', 'Group Chat / Debate', 'group-chat'],
  ['Magentic', 'Orchestrator-Workers', 'orchestrator-workers'],
]
const PAPERS = [
  ['Tool Use', 'Toolformer, Schick et al., 2023'],
  ['ReAct', 'Yao et al., 2022'],
  ['Reflection', 'Self-Refine, Madaan et al., 2023'],
  ['Reflection', 'Reflexion, Shinn et al., 2023'],
  ['Tree of Thoughts', 'Yao et al., 2023'],
  ['CodeAct', 'Wang et al., 2024'],
  ['Orchestrator-Workers', 'Magentic-One, Microsoft Research, 2024'],
]

export default function Nomenclatura() {
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: 'var(--ink)' }} />Fase 5</span></div>
          <h1>Nomenclatura y equivalencias</h1>
          <p className="tag">El mismo patrón tiene nombres distintos según el framework o el artículo. Saber traducirlos evita discusiones de diseño que en realidad son de vocabulario.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap cols">
          <div>
            <h2>Microsoft Agent Framework y la industria</h2>
            <div className="scroll">
              <table>
                <thead><tr><th>MAF</th><th>Equivalente</th><th>Capítulo</th></tr></thead>
                <tbody>{MAF.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td><a href={'#' + r[2]}>ver</a></td></tr>)}</tbody>
              </table>
            </div>
            <p style={{ marginTop: 14 }}>
              MAF es la convergencia de AutoGen y Semantic Kernel, para Python y .NET. <b>Magentic</b> es el menos cableado a mano y el más caro: el manager LLM se invoca entre cada ejecución. Ojo: el paquete Python se reorganizó en la versión 1.2.0 con cambios que rompen compatibilidad, ya después de la 1.0; revisa la versión antes de copiar ejemplos.
            </p>
          </div>
          <div>
            <h2>Dos confusiones frecuentes</h2>
            <div className="panel box risk" style={{ marginBottom: 14 }}>
              <h3>"Swarm" no es paralelización</h3>
              <p>Swarm es el framework experimental de OpenAI, y su idea central son los <a href="#handoff">handoffs</a>. El patrón real de ejecución simultánea se llama <a href="#parallelization">Parallelization</a> (Anthropic) o Concurrent (MAF).</p>
            </div>
            <div className="panel box risk">
              <h3>"Ejection / Custom Logic"</h3>
              <p>El concepto es real: salir del bucle y devolver el control a código determinista. Pero el nombre no es estándar. Busca <a href="#termination">Termination Conditions, Circuit Breaker</a>, <a href="#escalation">Escalation y Fallback</a>.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="band sec">
        <div className="wrap">
          <h2>Papers fundacionales</h2>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Patrón</th><th>Referencia</th></tr></thead>
              <tbody>{PAPERS.map((r) => <tr key={r[1]}><td data-l="Patrón"><b>{r[0]}</b></td><td data-l="Referencia">{r[1]}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
