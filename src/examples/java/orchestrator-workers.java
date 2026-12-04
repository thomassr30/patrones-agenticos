class Orquestador {
    record Subtarea(String tipo, String instruccion) {}
    record PlanRonda(List<Subtarea> subtareas) {}

    String orquestar(Llm llm, String tarea, int maxRondas) throws Exception {
        var ledger = new Ledger(tarea);
        for (int ronda = 0; ronda < maxRondas; ronda++) {
            PlanRonda plan = llm.call(Req.of("Estado: " + ledger + "\n¿Qué subtareas lanzar ahora? "
                + "JSON [{tipo, instruccion}] o [] si terminaste.").model("modelo-razonamiento"),
                PlanRonda.class);
            if (plan.subtareas().isEmpty()) break;
            try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {   // workers en paralelo
                var futuros = plan.subtareas().stream()
                    .map(s -> exec.submit(() -> WORKERS.get(s.tipo()).apply(s.instruccion())))
                    .toList();
                for (var f : futuros) ledger.hecho().add(resumir(f.get(), 500));  // solo resúmenes
            }
        }
        return llm.grande(Req.of("Sintetiza la respuesta final: " + ledger)).text();
    }
}
