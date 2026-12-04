// Convenciones usadas en todos los ejemplos del curso (Java 21+)
public interface Llm {

    record Msg(String role, String content) {}

    record Req(String prompt, List<Msg> messages, List<Tool> tools,
               String model, double temperature) {
        public static Req of(String prompt) {
            return new Req(prompt, List.of(), List.of(), "modelo-principal", 0.0);
        }
        public Req tools(List<Tool> t)   { return new Req(prompt, messages, t, model, temperature); }
        public Req model(String m)       { return new Req(prompt, messages, tools, m, temperature); }
        public Req temperature(double v) { return new Req(prompt, messages, tools, model, v); }
    }

    record Resp(String text, List<ToolCall> toolCalls, String stopReason) {}

    /** Una llamada a un LLM (Anthropic, OpenAI, Azure OpenAI, local...). */
    Resp call(Req req);

    /** Igual que call, pero decodifica la respuesta JSON en el tipo indicado. */
    <T> T call(Req req, Class<T> schema);

    default Resp grande(Req r)  { return call(r.model("modelo-razonamiento")); }
    default Resp pequeno(Req r) { return call(r.model("modelo-rapido")); }
}
