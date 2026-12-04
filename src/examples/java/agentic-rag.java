class AgenticRag {
    static final List<Tool> TOOLS = List.of(BUSCAR_DOCUMENTOS, CONSULTAR_SQL, BUSCAR_WEB);

    static final String SISTEMA = """
        Responde SOLO con información recuperada y cita la fuente.
        Si los resultados no responden la pregunta, reformula con términos técnicos
        o cambia de fuente. Si tras 3 intentos no hay respaldo, dilo.""";

    String agenticRag(Llm llm, String pregunta) {
        return new ReAct().react(llm, SISTEMA + pregunta, TOOLS, 6, null);
    }

    record Hit(String id, String fuente, double score, String texto) {}

    List<Hit> buscarDocumentos(String query, int k) {
        return vectorStore.search(query, k).stream()
            .map(h -> new Hit(h.id(), h.meta().get("doc"),
                              Math.round(h.score() * 100) / 100.0, recortar(h.text(), 800)))
            .toList();
    }
}
