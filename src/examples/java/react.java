class ReAct {
    record Step(String thought, String action, JsonNode args, String finalAnswer, double costo) {}

    String react(Llm llm, String pregunta, List<Tool> tools, int maxPasos,
                 BiConsumer<Step, Double> onStep) {
        var historial = new ArrayList<>(List.of("Pregunta: " + pregunta));   // contexto nuevo
        for (int paso = 0; paso < maxPasos; paso++) {            // condición de término dura
            Step r = llm.call(Req.of(SISTEMA_REACT + String.join("\n", historial)).tools(tools),
                              Step.class);
            historial.add("Thought: " + r.thought());
            if (r.finalAnswer() != null) return r.finalAnswer();
            if (onStep != null) onStep.accept(r, r.costo());     // p. ej. el circuit breaker
            String obs = ejecutar(r.action(), r.args());
            historial.add("Action: " + r.action() + "(" + r.args() + ")");
            historial.add("Observation: " + recortar(obs, 2000));
        }
        return escalar("ReAct agotó los pasos", historial);
    }
}
