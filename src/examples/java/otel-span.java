// io.opentelemetry:opentelemetry-api   (más el SDK y el exportador de tu backend)
class Trazas {
    private static final Tracer TRACER = GlobalOpenTelemetry.getTracer("asistente-lab");

    // Atributos gen_ai.*: convenciones semánticas de OpenTelemetry para IA generativa
    static Resp llmConTraza(Llm llm, Req req) {
        Span span = TRACER.spanBuilder("chat " + req.model()).startSpan();
        try (Scope scope = span.makeCurrent()) {
            span.setAttribute("gen_ai.operation.name", "chat");
            span.setAttribute("gen_ai.request.model", req.model());
            Resp r = llm.call(req);
            span.setAttribute("gen_ai.usage.input_tokens", r.usage().inputTokens());
            span.setAttribute("gen_ai.usage.output_tokens", r.usage().outputTokens());
            span.setAttribute("app.costo_usd", costo(req.model(), r.usage()));   // atributo propio
            return r;
        } catch (RuntimeException e) {
            span.recordException(e);
            span.setStatus(StatusCode.ERROR);
            throw e;
        } finally {
            span.end();
        }
    }

    static String herramientaConTraza(String nombre, Supplier<String> fn) {
        Span span = TRACER.spanBuilder("execute_tool " + nombre).startSpan();
        try (Scope scope = span.makeCurrent()) {
            span.setAttribute("gen_ai.operation.name", "execute_tool");
            span.setAttribute("gen_ai.tool.name", nombre);
            return fn.get();
        } finally {
            span.end();
        }
    }
}
