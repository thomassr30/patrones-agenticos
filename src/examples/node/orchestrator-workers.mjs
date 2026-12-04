export async function orquestador(tarea, maxRondas = 8) {
  const ledger = { tarea, hecho: [], pendiente: [] }
  for (let ronda = 0; ronda < maxRondas; ronda++) {
    const plan = await llmGrande(`Estado: ${JSON.stringify(ledger)}\n¿Qué subtareas lanzar ahora? ` +
                                 'JSON [{tipo, instruccion}] o [] si terminaste.')
    if (!plan.subtareas.length) break
    const res = await Promise.all(
      plan.subtareas.map((s) => WORKERS[s.tipo](s.instruccion)))   // workers en paralelo
    ledger.hecho.push(...res.map((r) => resumir(r, 500)))           // solo resúmenes
  }
  return (await llmGrande(`Sintetiza la respuesta final: ${JSON.stringify(ledger)}`)).text
}
