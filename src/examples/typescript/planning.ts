interface Paso { id: number; accion: string; depende_de: number[]; hecho_si: string }

const PLAN_PROMPT = (objetivo: string) => `Descompón el objetivo en pasos. Devuelve JSON:
{"pasos": [{"id": 1, "accion": "...", "depende_de": [], "hecho_si": "..."}]}
Máximo 7 pasos. Objetivo: ${objetivo}`

async function planificar(objetivo: string): Promise<Paso[]> {
  const plan = await llm(PLAN_PROMPT(objetivo), { schema: PlanSchema })   // { pasos: Paso[] }
  return ordenTopologico(plan.pasos)
}

export async function ejecutar(objetivo: string): Promise<string> {
  let pasos = await planificar(objetivo)
  const resultados: Record<number, string> = {}
  for (const p of pasos) {
    const ctx = Object.fromEntries(p.depende_de.map((d) => [d, resultados[d]]))
    resultados[p.id] = await ejecutarPaso(p, ctx)
    if (!(await cumple(p.hecho_si, resultados[p.id]))) {
      pasos = await replanificar(objetivo, resultados)   // solo lo pendiente
    }
  }
  return sintetizar(resultados)
}
