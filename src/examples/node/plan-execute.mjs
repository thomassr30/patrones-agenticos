export async function planAndExecute(objetivo) {
  let plan = (await llmGrande(`Plan en pasos numerados para: ${objetivo}`)).pasos
  const hechos = []
  while (plan.length) {
    const paso = plan.shift()
    const res = await llmPequeno(
      `Ejecuta: ${paso}\nContexto: ${JSON.stringify(hechos.slice(-3))}`, { tools: TOOLS })
    hechos.push({ paso, res })
    if (res.error || desvio(paso, res)) {
      plan = (await llmGrande(`Objetivo: ${objetivo}\nHecho: ${JSON.stringify(hechos)}\n` +
                              `Falló: ${paso}. Replanifica lo pendiente.`)).pasos
    }
  }
  return (await llmGrande(`Sintetiza: ${JSON.stringify(hechos)}`)).text
}
