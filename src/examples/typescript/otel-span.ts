// npm install @opentelemetry/api   (más el SDK y el exportador de tu backend)
import { trace, SpanStatusCode, type Span } from '@opentelemetry/api'

const tracer = trace.getTracer('asistente-lab')

// Atributos gen_ai.*: convenciones semánticas de OpenTelemetry para IA generativa
export function llmConTraza(input: string | Msg[], { model = 'modelo-principal', ...opts }: LlmOptions = {}): Promise<LlmResponse> {
  return tracer.startActiveSpan(`chat ${model}`, async (span: Span) => {
    span.setAttribute('gen_ai.operation.name', 'chat')
    span.setAttribute('gen_ai.request.model', model)
    try {
      const r = await llm(input, { model, ...opts })
      span.setAttribute('gen_ai.usage.input_tokens', r.usage.inputTokens)
      span.setAttribute('gen_ai.usage.output_tokens', r.usage.outputTokens)
      span.setAttribute('app.costo_usd', costo(model, r.usage))   // atributo propio
      return r
    } catch (e) {
      span.recordException(e as Error)
      span.setStatus({ code: SpanStatusCode.ERROR })
      throw e
    } finally {
      span.end()
    }
  })
}

export function herramientaConTraza<A, R>(nombre: string, fn: (args: A) => Promise<R>, args: A): Promise<R> {
  return tracer.startActiveSpan(`execute_tool ${nombre}`, async (span: Span) => {
    span.setAttribute('gen_ai.operation.name', 'execute_tool')
    span.setAttribute('gen_ai.tool.name', nombre)
    try { return await fn(args) } finally { span.end() }
  })
}
