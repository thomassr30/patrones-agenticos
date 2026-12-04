class SelfConsistency {
    record Resultado(String ganador, double confianza) {}

    Resultado selfConsistency(Llm llm, String pregunta, int n, double umbral) throws Exception {
        List<String> resp;
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            var futuros = IntStream.range(0, n)
                .mapToObj(i -> exec.submit(() -> llm.call(Req.of(pregunta).temperature(0.9)).text()))
                .toList();
            resp = new ArrayList<>();
            for (var f : futuros) resp.add(normalizar(extraerFinal(f.get())));
        }
        Map<String, Long> votos = resp.stream()
            .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
        var top = Collections.max(votos.entrySet(), Map.Entry.comparingByValue());
        double confianza = (double) top.getValue() / n;
        if (confianza < umbral) return escalar(pregunta, votos);   // ver Escalation / Fallback
        return new Resultado(top.getKey(), confianza);
    }
}
