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
// Citados en los capítulos, además de los de la cheatsheet
const PAPERS_CURSO = [
  ['Self-Consistency', 'Self-Consistency Improves Chain of Thought Reasoning, Wang et al., 2022', 'self-consistency'],
  ['Plan-and-Execute', 'Plan-and-Solve Prompting, Wang et al., 2023', 'plan-execute'],
  ['ReWOO', 'ReWOO: Decoupling Reasoning from Observations, Xu et al., 2023', 'rewoo'],
  ['Agentic RAG', 'Retrieval-Augmented Generation, Lewis et al., 2020', 'agentic-rag'],
  ['Group Chat / Debate', 'Improving Factuality and Reasoning in Language Models through Multiagent Debate, Du et al., 2023', 'group-chat'],
  ['LLM-as-a-Judge', 'Judging LLM-as-a-Judge with MT-Bench, Zheng et al., 2023', 'llm-judge'],
  ['Memory', 'CoALA: Cognitive Architectures for Language Agents, Sumers et al., 2023', 'memory'],
  ['Memory', 'MemGPT: Towards LLMs as Operating Systems, Packer et al., 2023', 'memory'],
  ['Compaction', 'Lost in the Middle, Liu et al., 2023', 'compaction'],
]

export default function Nomenclatura() {
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div className="kick"><span className="chip"><b style={{ background: '#ff4d8d' }} />Fase 5</span></div>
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
              MAF es la convergencia de AutoGen y Semantic Kernel, para Python y .NET. <b>Magentic</b> es el menos cableado a mano y el más caro: el manager LLM se invoca entre cada ejecución.
            </p>
            <p>
              <b>Versiones.</b> MAF llegó a la 1.0 estable en abril de 2026, con las cinco orquestaciones estables en ambos SDK. Aun así, la API de Python siguió cambiando: la serie 1.2 (abril de 2026) trajo cambios incompatibles en las orquestaciones, y las versiones posteriores también han tenido ajustes que rompen compatibilidad. Antes de copiar un ejemplo, revisa la versión instalada y la <a href="https://learn.microsoft.com/en-us/agent-framework/support/upgrade/python-2026-significant-changes" target="_blank" rel="noopener noreferrer">guía oficial de cambios de Python</a>.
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
          <h3>De la cheatsheet</h3>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Patrón</th><th>Referencia</th></tr></thead>
              <tbody>{PAPERS.map((r) => <tr key={r[1]}><td data-l="Patrón"><b>{r[0]}</b></td><td data-l="Referencia">{r[1]}</td></tr>)}</tbody>
            </table>
          </div>
          <h3 style={{ marginTop: 24 }}>Citados en los capítulos</h3>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Patrón</th><th>Referencia</th></tr></thead>
              <tbody>{PAPERS_CURSO.map((r) => <tr key={r[1]}><td data-l="Patrón"><a href={'#' + r[2]}><b>{r[0]}</b></a></td><td data-l="Referencia">{r[1]}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
