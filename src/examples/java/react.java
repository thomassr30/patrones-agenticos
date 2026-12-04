class ReAct {
    String react(Llm llm, String pregunta, int maxPasos) {
        var historial = new ArrayList<>(List.of("Pregunta: " + pregunta));
        for (int paso = 0; paso < maxPasos; paso++) {            // condición de término dura
            Step r = llm.call(Req.of(SISTEMA_REACT + String.join("\n", historial)).tools(TOOLS),
                              Step.class);
            historial.add("Thought: " + r.thought());
            if (r.finalAnswer() != null) return r.finalAnswer();
            String obs = ejecutar(r.action(), r.args());
            historial.add("Action: " + r.action() + "(" + r.args() + ")");
            historial.add("Observation: " + recortar(obs, 2000));
        }
        return escalar("ReAct agotó los pasos", historial);
    }

    record Step(String thought, String action, JsonNode args, String finalAnswer) {}
}
