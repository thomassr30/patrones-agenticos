class EvaluatorOptimizer {
    static final Map<String, String> RUBRICA = Map.of(
        "contexto", "¿Explica el problema que motivó la decisión?",
        "alternativas", "¿Nombra al menos una alternativa y por qué se descartó?",
        "consecuencias", "¿Incluye una consecuencia negativa o trade-off?");

    record Evaluacion(int puntos, String corregir) {}
    record Resultado(String propuesta, Evaluacion ultima) {}

    Resultado ejecutar(Llm llm, String tarea, int maxIter, int umbral) {
        String propuesta = llm.call(Req.of(OPTIMIZER + tarea)).text();
        Evaluacion ev = null;
        for (int i = 0; i < maxIter; i++) {
            ev = llm.call(Req.of(evaluator(RUBRICA) + propuesta), Evaluacion.class);
            if (ev.puntos() >= umbral) break;
            propuesta = llm.call(Req.of(OPTIMIZER + tarea + "\nCorrige SOLO esto: " + ev.corregir()
                                        + "\nVersión anterior:\n" + propuesta)).text();
        }
        return new Resultado(propuesta, ev);   // devuelve también la última evaluación
    }
}
