export interface Step {
  thought: string
  action?: string
  args?: Record<string, unknown>
  finalAnswer?: string
  costo: number
}

export interface ReActOpts {
  tools?: Tool[]
  maxPasos?: number
  onStep?: (paso: Step, costo: number) => void   // p. ej. el circuit breaker (Termination)
}

export async function react(pregunta: string, { tools = TOOLS, maxPasos = 10, onStep }: ReActOpts = {}): Promise<string> {
  const historial = [`Pregunta: ${pregunta}`]            // contexto nuevo en cada llamada
  for (let paso = 0; paso < maxPasos; paso++) {          // condición de término dura
    const r: Step = await llm(SISTEMA_REACT + historial.join('\n'), { tools, schema: StepSchema })
    historial.push(`Thought: ${r.thought}`)
    if (r.finalAnswer) return r.finalAnswer
    onStep?.(r, r.costo)
    const obs = await ejecutar(r.action!, r.args ?? {})
    historial.push(`Action: ${r.action}(${JSON.stringify(r.args)})`)
    historial.push(`Observation: ${recortar(obs, 2000)}`)
  }
  return escalar('ReAct agotó los pasos', historial)
}
