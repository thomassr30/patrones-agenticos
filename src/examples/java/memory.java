class Memoria {
    private final Store db;
    Memoria(Store db) { this.db = db; }

    String recordar(String consulta) {
        var hechos = db.hechos().buscar(consulta, 5);          // semántica
        var episodios = db.episodios().buscar(consulta, 3);    // episódica
        return formatear(hechos, episodios);
    }

    void consolidar(Llm llm, String transcripcion) {
        Hechos nuevos = llm.call(Req.of(EXTRAER_HECHOS + transcripcion), Hechos.class);
        for (Hecho h : nuevos.hechos()) {
            db.hechos().get(h.clave())
                .filter(previo -> !previo.valor().equals(h.valor()))
                .ifPresent(previo -> h.setNota("antes: " + previo.valor()));   // conserva historia
            db.hechos().upsert(h);
        }
        db.episodios().add(resumir(transcripcion), LocalDate.now());
    }

    List<Msg> iniciarSesion(String primerMsg) {
        return List.of(new Msg("system", SISTEMA + "\nContexto previo:\n" + recordar(primerMsg)));
    }
}
