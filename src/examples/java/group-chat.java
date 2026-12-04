class GroupChat {
    static final Map<String, String> AGENTES =
        Map.of("arquitecto", P_ARQ, "seguridad", P_SEG, "negocio", P_NEG);

    record Turno(String quien, String msg) {}

    List<Turno> groupChat(Llm llm, String tema, int maxTurnos) {
        var hilo = new ArrayList<>(List.of(new Turno("moderador", tema)));
        for (int turno = 0; turno < maxTurnos; turno++) {
            String quien = llm.pequeno(Req.of("¿Quién debe hablar ahora? " + AGENTES.keySet()
                + "\nHilo: " + ultimos(hilo, 6))).text().strip();          // selector LLM
            String msg = llm.call(Req.of(AGENTES.get(quien) + hilo)).text();
            hilo.add(new Turno(quien, msg));
            if (msg.contains("DECISIÓN:")) return hilo;                    // término explícito
            if (esCortesiaVacia(ultimos(hilo, 3))) {                       // antibucle
                hilo.add(new Turno("moderador", "Sin acuerdos vacíos: lista condiciones "
                                                + "verificables o un desacuerdo concreto."));
            }
        }
        return resumirDesacuerdos(hilo);
    }
}
