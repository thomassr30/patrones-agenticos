interface Subtarea { tipo: keyof typeof WORKERS; instruccion: string }
interface Ledger { tarea: string; hecho: string[] }

export async function orquestador(tarea: string, maxRondas = 8): Promise<string> {
  const ledger: Ledger = { tarea, hecho: [] }
  for (let ronda = 0; ronda < maxRondas; ronda++) {
    const plan: { subtareas: Subtarea[] } = await llmGrande(
      `Estado: ${JSON.stringify(ledger)}\n¿Qué subtareas lanzar ahora? ` +
      'JSON [{tipo, instruccion}] o [] si terminaste.', { schema: PlanRondaSchema })
    if (!plan.subtareas.length) break
    const res = await Promise.all(
      plan.subtareas.map((s) => WORKERS[s.tipo](s.instruccion)))    // workers en paralelo
    ledger.hecho.push(...res.map((r) => resumir(r, 500)))            // solo resúmenes
  }
  return (await llmGrande(`Sintetiza la respuesta final: ${JSON.stringify(ledger)}`)).text
}
