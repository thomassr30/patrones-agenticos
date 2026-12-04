class Parallelization {
    static final Map<String, String> REVISORES =
        Map.of("seguridad", P_SEG, "rendimiento", P_REND, "estilo", P_ESTILO);

    String revisar(Llm llm, String diff) throws Exception {
        Map<String, String> hallazgos = new TreeMap<>();
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {       // sectioning
            Map<String, Future<String>> futuros = new HashMap<>();
            REVISORES.forEach((nombre, prompt) ->
                futuros.put(nombre, exec.submit(() -> llm.call(Req.of(prompt + diff)).text())));
            for (var e : futuros.entrySet()) {
                hallazgos.put(e.getKey(), e.getValue().get(60, TimeUnit.SECONDS));
            }
        }
        // Las ramas no se conocen: la síntesis resuelve contradicciones
        return llm.call(Req.of("Fusiona estos hallazgos. Si se contradicen, prioriza "
            + "seguridad > rendimiento > estilo:\n" + hallazgos)).text();
    }
}
