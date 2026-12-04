class PlanAndExecute {
    String planAndExecute(Llm llm, String objetivo) {
        Deque<String> plan = new ArrayDeque<>(
            pasos(llm.grande(Req.of("Plan en pasos numerados para: " + objetivo))));
        List<Hecho> hechos = new ArrayList<>();
        while (!plan.isEmpty()) {
            String paso = plan.poll();
            Resp res = llm.pequeno(Req.of("Ejecuta: " + paso + "\nContexto: "
                                          + ultimos(hechos, 3)).tools(TOOLS));
            hechos.add(new Hecho(paso, res.text()));
            if (esError(res) || desvio(paso, res)) {
                plan = new ArrayDeque<>(pasos(llm.grande(Req.of("Objetivo: " + objetivo
                    + "\nHecho: " + hechos + "\nFalló: " + paso + ". Replanifica lo pendiente."))));
            }
        }
        return llm.grande(Req.of("Sintetiza: " + hechos)).text();
    }
}
