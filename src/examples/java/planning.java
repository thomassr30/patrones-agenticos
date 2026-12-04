class Planning {
    static final String PLAN_PROMPT = """
        Descompón el objetivo en pasos. Devuelve JSON:
        {"pasos": [{"id": 1, "accion": "...", "depende_de": [], "hecho_si": "..."}]}
        Máximo 7 pasos. Objetivo: %s""";

    record Paso(int id, String accion, List<Integer> dependeDe, String hechoSi) {}
    record Plan(List<Paso> pasos) {}

    String ejecutar(Llm llm, String objetivo) {
        Plan plan = llm.call(Req.of(PLAN_PROMPT.formatted(objetivo)), Plan.class);
        Deque<Paso> pasos = new ArrayDeque<>(ordenTopologico(plan.pasos()));
        Map<Integer, String> resultados = new HashMap<>();
        while (!pasos.isEmpty()) {
            Paso p = pasos.poll();
            Map<Integer, String> ctx = new HashMap<>();
            p.dependeDe().forEach(d -> ctx.put(d, resultados.get(d)));
            resultados.put(p.id(), ejecutarPaso(p, ctx));
            if (!cumple(p.hechoSi(), resultados.get(p.id()))) {
                pasos = new ArrayDeque<>(replanificar(objetivo, resultados));  // solo lo pendiente
            }
        }
        return sintetizar(resultados);
    }
}
