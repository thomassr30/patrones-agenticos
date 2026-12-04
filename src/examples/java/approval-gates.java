class ApprovalGates {
    enum Nivel { AUTO, APROBAR, PROHIBIDO }

    static final Map<String, Nivel> POLITICA = Map.of(
        "leer_logs", Nivel.AUTO, "comprimir_logs", Nivel.AUTO,
        "borrar", Nivel.APROBAR, "enviar_correo_externo", Nivel.APROBAR,
        "deploy_prod", Nivel.APROBAR, "ejecutar_sql_ddl", Nivel.PROHIBIDO);

    String ejecutarConGate(ToolCall call, String usuario) {
        Nivel nivel = POLITICA.getOrDefault(call.name(), Nivel.APROBAR);   // por defecto: pedir
        switch (nivel) {
            case PROHIBIDO -> { return "error: acción no permitida por política"; }
            case APROBAR -> {
                String resumen = describirEfecto(call);                    // "214 archivos, 38 GB"
                Decision d = pedirAprobacion(usuario, call, resumen);
                auditoria.log(call, d.aprobado(), usuario);
                if (!d.aprobado()) return "rechazado: " + d.comentario();
            }
            case AUTO -> { }
        }
        return TOOLS.get(call.name()).apply(call.input());
    }
}
