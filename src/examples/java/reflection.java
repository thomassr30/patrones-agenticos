class Reflection {
    static final String RUBRICA = """
        Evalúa el código contra:
        1. ¿Pasa todos los tests? (pega la salida de los tests)
        2. ¿Maneja entradas vacías o malformadas?
        3. ¿Tiene efectos secundarios?
        Responde JSON: {"aprobado": bool, "problemas": [..]}""";

    record Critica(boolean aprobado, List<String> problemas) {}

    String reflection(Llm llm, String tarea, int maxIter) {
        String borrador = llm.call(Req.of("Resuelve: " + tarea)).text();
        for (int i = 0; i < maxIter; i++) {
            var senal = correrTests(borrador);                   // señal OBJETIVA primero
            Critica c = llm.call(Req.of(RUBRICA + "\nCódigo:\n" + borrador
                                        + "\nTests:\n" + senal.salida()), Critica.class);
            if (c.aprobado() && senal.ok()) return borrador;
            borrador = llm.call(Req.of("Corrige estos problemas: " + c.problemas()
                                       + "\n" + borrador)).text();
        }
        return borrador;  // mejor esfuerzo; márcalo como no verificado
    }
}
