class TreeOfThoughts {
    record Candidato(double score, String estado) {}

    Optional<String> buscar(Llm llm, String problema, int profundidad, int k, int b) {
        List<String> frontera = List.of(problema);                 // estados parciales
        for (int nivel = 0; nivel < profundidad; nivel++) {
            List<Candidato> cands = new ArrayList<>();
            for (String estado : frontera) {
                for (String idea : llmN(llm, "Propón " + k + " siguientes pasos:\n" + estado, k)) {
                    String nuevo = estado + "\n" + idea;
                    String v = llm.call(Req.of("¿Este estado puede llegar a la solución? "
                                               + "(seguro/quizás/imposible)\n" + nuevo)).text();
                    cands.add(new Candidato(valorar(v), nuevo));
                }
            }
            frontera = cands.stream()
                .sorted(Comparator.comparingDouble(Candidato::score).reversed())
                .limit(b).map(Candidato::estado).toList();          // poda
            var sol = frontera.stream().filter(this::esSolucion).findFirst();
            if (sol.isPresent()) return sol;
        }
        return Optional.empty();
    }
}
