interface Hecho { paso: string; res: LlmResponse }

export async function planAndExecute(objetivo: string): Promise<string> {
  let plan: string[] = await pasosDe(llmGrande(`Plan en pasos numerados para: ${objetivo}`))
  const hechos: Hecho[] = []
  while (plan.length) {
    const paso = plan.shift()!
    const res = await llmPequeno(
      `Ejecuta: ${paso}\nContexto: ${JSON.stringify(hechos.slice(-3))}`, { tools: TOOLS })
    hechos.push({ paso, res })
    if (esError(res) || desvio(paso, res)) {
      plan = await pasosDe(llmGrande(`Objetivo: ${objetivo}\nHecho: ${JSON.stringify(hechos)}\n` +
                                     `Falló: ${paso}. Replanifica lo pendiente.`))
    }
  }
  return (await llmGrande(`Sintetiza: ${JSON.stringify(hechos)}`)).text
}
