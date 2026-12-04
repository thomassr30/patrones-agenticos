const TOOLS: Tool[] = [{
  name: 'get_tipo_cambio',
  description: 'Devuelve el valor del dólar observado para una fecha. ' +
               'Úsala siempre que pregunten por tipo de cambio actual.',
  input_schema: {
    type: 'object',
    properties: {
      moneda: { type: 'string', enum: ['USD', 'EUR'] },
      fecha: { type: 'string', description: "YYYY-MM-DD u 'hoy'" },
    },
    required: ['moneda'],
  },
}]

type Handler = (input: Record<string, unknown>) => Promise<unknown>
const REGISTRY: Record<string, Handler> = { get_tipo_cambio: getTipoCambio, calcular: calcularExpresion }

export async function run(userMsg: string): Promise<string> {
  const msgs: Msg[] = [{ role: 'user', content: userMsg }]
  while (true) {
    const r = await llm(msgs, { tools: TOOLS })
    if (r.stopReason !== 'tool_use') return r.text       // respuesta final
    msgs.push({ role: 'assistant', content: r.content })
    const results = []
    for (const call of r.toolCalls) {
      const fn = REGISTRY[call.name]                      // nunca eval() del nombre
      if (!fn) throw new Error(`Herramienta desconocida: ${call.name}`)
      const out = await fn(validar(call.input))           // validar antes de ejecutar
      results.push({ type: 'tool_result', tool_use_id: call.id, content: String(out) })
    }
    msgs.push({ role: 'user', content: results })
  }
}
