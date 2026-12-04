class ToolUse {
    static final Tool GET_TIPO_CAMBIO = new Tool(
        "get_tipo_cambio",
        "Devuelve el valor del dólar observado para una fecha. "
            + "Úsala siempre que pregunten por tipo de cambio actual.",
        """
        {"type": "object",
         "properties": {"moneda": {"type": "string", "enum": ["USD", "EUR"]},
                        "fecha":  {"type": "string", "description": "YYYY-MM-DD u 'hoy'"}},
         "required": ["moneda"]}
        """);

    final Map<String, Function<JsonNode, String>> registry =
        Map.of("get_tipo_cambio", this::getTipoCambio, "calcular", this::calcular);

    String run(Llm llm, String userMsg) {
        var msgs = new ArrayList<Msg>(List.of(new Msg("user", userMsg)));
        while (true) {
            Resp r = llm.call(new Req(null, msgs, List.of(GET_TIPO_CAMBIO), "modelo-principal", 0));
            if (!"tool_use".equals(r.stopReason())) return r.text();   // respuesta final
            msgs.add(assistantMsg(r));
            for (ToolCall call : r.toolCalls()) {
                var fn = registry.get(call.name());                  // nunca reflexión por nombre
                if (fn == null) throw new IllegalArgumentException("Herramienta desconocida");
                String out = fn.apply(validar(call.input()));        // validar antes de ejecutar
                msgs.add(toolResult(call.id(), out));
            }
        }
    }
}
