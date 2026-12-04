export async function react(pregunta, maxPasos = 10) {
  const historial = [`Pregunta: ${pregunta}`]
  for (let paso = 0; paso < maxPasos; paso++) {          // condición de término dura
    const r = await llm(SISTEMA_REACT + historial.join('\n'), { tools: TOOLS })
    historial.push(`Thought: ${r.thought}`)
    if (r.finalAnswer) return r.finalAnswer
    const obs = await ejecutar(r.action, r.args)
    historial.push(`Action: ${r.action}(${JSON.stringify(r.args)})`)
    historial.push(`Observation: ${recortar(obs, 2000)}`)
  }
  return escalar('ReAct agotó los pasos', historial)
}
