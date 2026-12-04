class Compaction {
    static final double UMBRAL = 0.75;
    static final String RESUMEN = """
        Resume la conversación para continuar el trabajo. Conserva:
        objetivo, decisiones y su porqué, archivos modificados, errores encontrados,
        pendientes. Omite exploración que no llevó a nada.""";

    List<Msg> compactar(Llm llm, List<Msg> msgs, int ventana) {
        if (tokens(msgs) < UMBRAL * ventana || msgs.size() <= 9) return msgs;
        Msg sistema = msgs.get(0);
        List<Msg> cuerpo = msgs.subList(1, msgs.size() - 8);
        List<Msg> recientes = msgs.subList(msgs.size() - 8, msgs.size());
        // 1) pruning barato: salidas de herramientas viejas
        List<Msg> podado = cuerpo.stream().map(m -> m.role().equals("tool") ? podar(m) : m).toList();
        List<Msg> out = concat(List.of(sistema), podado, recientes);
        if (tokens(out) < UMBRAL * ventana) return out;
        // 2) compaction: resumen del tramo antiguo
        String resumen = llm.call(new Req(RESUMEN, podado, List.of(), "modelo-principal", 0)).text();
        return concat(List.of(sistema, new Msg("user", "[Resumen previo]\n" + resumen)), recientes);
    }
}
