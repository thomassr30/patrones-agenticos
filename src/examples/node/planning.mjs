const PLAN_PROMPT = (objetivo) => `Descompón el objetivo en pasos. Devuelve JSON:
{"pasos": [{"id": 1, "accion": "...", "depende_de": [], "hecho_si": "..."}]}
Máximo 7 pasos. Objetivo: ${objetivo}`

async function planificar(objetivo) {
  const plan = JSON.parse((await llm(PLAN_PROMPT(objetivo))).text)
  return ordenTopologico(plan.pasos)
}

export async function ejecutar(objetivo) {
  let pasos = await planificar(objetivo)
  const resultados = {}
  for (const p of pasos) {
    const ctx = Object.fromEntries(p.depende_de.map((d) => [d, resultados[d]]))
    resultados[p.id] = await ejecutarPaso(p, ctx)
    if (!(await cumple(p.hecho_si, resultados[p.id]))) {
      pasos = await replanificar(objetivo, resultados)   // solo lo pendiente
    }
  }
  return sintetizar(resultados)
}
