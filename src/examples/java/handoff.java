class Handoff {
    record Agent(String name, String instructions, List<Tool> tools) {}

    // Una herramienta de handoff lleva el agente que toma el control.
    static Tool transferTo(Agent destino, String cuando) {
        return Tool.handoff("transfer_to_" + destino.name().toLowerCase(), cuando, destino);
    }

    static final Agent FACTURACION = new Agent("Facturación", "...", List.of(REFACTURAR));
    static final Agent SOPORTE = new Agent("Soporte", "...", List.of(RESET_PASSWORD,
        transferTo(FACTURACION, "Úsala si el usuario habla de cobros, facturas o pagos.")));

    record Resultado(Agent agente, String texto) {}

    Resultado run(Llm llm, Agent agente, List<Msg> msgs) {
        while (true) {
            Resp r = llm.call(new Req(agente.instructions(), msgs, agente.tools(), "modelo-principal", 0));
            for (ToolCall call : r.toolCalls()) {
                Object out = ejecutar(call);
                if (out instanceof Agent siguiente) agente = siguiente;   // cambia el agente activo
                else msgs.add(toolResult(call.id(), String.valueOf(out)));
            }
            if (!"tool_use".equals(r.stopReason())) return new Resultado(agente, r.text());
        }
    }
}
