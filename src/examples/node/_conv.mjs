// Convenciones usadas en todos los ejemplos del curso (Node.js 20+, ESM)
/**
 * Una llamada a un LLM (Anthropic, OpenAI, Azure OpenAI, local...).
 * Devuelve { text, toolCalls, stopReason, content } o, si se pasa
 * `schema` (por ejemplo un objeto Zod), el objeto ya validado.
 */
export async function llm(input, { tools, model = 'modelo-principal',
  temperature = 0, schema } = {}) {
  /* ... cliente del proveedor ... */
}

export const llmGrande = (input, opts = {}) =>
  llm(input, { ...opts, model: 'modelo-razonamiento' })
export const llmPequeno = (input, opts = {}) =>
  llm(input, { ...opts, model: 'modelo-rapido' })
