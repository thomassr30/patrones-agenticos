// Convenciones usadas en todos los ejemplos del curso (TypeScript 5+, Node.js 20+, ESM)
export interface Msg { role: 'system' | 'user' | 'assistant' | 'tool'; content: unknown }

export interface Tool {
  name: string
  description: string
  input_schema: Record<string, unknown>   // JSON Schema de los parámetros
}

export interface ToolCall { id: string; name: string; input: Record<string, unknown> }

export interface LlmResponse {
  text: string
  toolCalls: ToolCall[]
  stopReason: 'end_turn' | 'tool_use' | 'max_tokens'
  content: unknown
  usage: { inputTokens: number; outputTokens: number }
}

export interface LlmOptions<T = unknown> {
  tools?: Tool[]
  model?: string                       // 'modelo-principal' por defecto
  temperature?: number
  schema?: { parse(data: unknown): T } // p. ej. un esquema de Zod
  signal?: AbortSignal
}

/** Con `schema`, devuelve el objeto ya validado. */
export declare function llm<T>(input: string | Msg[] | string[], opts: LlmOptions<T> & { schema: { parse(d: unknown): T } }): Promise<T>
/** Una llamada a un LLM (Anthropic, OpenAI, Azure OpenAI, local...). */
export declare function llm(input: string | Msg[] | string[], opts?: LlmOptions): Promise<LlmResponse>

export const llmGrande = (input: string | string[], opts: LlmOptions = {}) =>
  llm(input, { ...opts, model: 'modelo-razonamiento' })
export const llmPequeno = (input: string | string[], opts: LlmOptions = {}) =>
  llm(input, { ...opts, model: 'modelo-rapido' })
