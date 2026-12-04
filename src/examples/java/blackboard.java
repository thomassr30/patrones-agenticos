class Blackboard {
    record Especialista(String nombre, String estado, Function<Item, Item> agente) {}

    static final List<Especialista> AGENTES = List.of(
        new Especialista("validacion", "EXTRAIDO", Blackboard::agenteValidacion),
        new Especialista("informe", "VALIDADO", Blackboard::agenteInforme),
        new Especialista("alertas", "ALERTA", Blackboard::agenteAlertas));

    void ciclo(JdbcClient db) throws InterruptedException {   // Spring JdbcClient
        while (!Thread.currentThread().isInterrupted()) {
            for (var a : AGENTES) {
                // tomar una tarea de forma atómica para evitar doble trabajo
                Optional<Item> item = db.sql("""
                    UPDATE pizarra SET tomado_por = ?
                    WHERE id = (SELECT id FROM pizarra WHERE estado = ? AND tomado_por IS NULL
                                LIMIT 1 FOR UPDATE SKIP LOCKED)
                    RETURNING id, estado, datos""")
                    .params(a.nombre(), a.estado()).query(Item.class).optional();
                item.ifPresent(it -> {
                    Item nuevo = a.agente().apply(it);           // puede llamar a un LLM
                    db.sql("UPDATE pizarra SET estado = ?, datos = ?, tomado_por = NULL WHERE id = ?")
                      .params(nuevo.estado(), nuevo.datos(), it.id()).update();
                });
            }
            Thread.sleep(1000);
        }
    }
}
