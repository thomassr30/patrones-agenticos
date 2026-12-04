class CodeAct {
    static final String SISTEMA = """
        Responde con un bloque de código Python. Funciones disponibles:
        jira.buscar(jql) -> list[Ticket], jira.cerrar(id, motivo), print().
        Para terminar, escribe FINAL: <respuesta>.""";

    String codeact(Llm llm, Sandbox sandbox, String tarea, int maxIter) {
        var ctx = new ArrayList<>(List.of(tarea));
        for (int i = 0; i < maxIter; i++) {
            String r = llm.call(Req.of(SISTEMA + "\n" + String.join("\n", ctx))).text();
            if (r.startsWith("FINAL:")) return r.substring(6);
            String code = extraerBloque(r);
            var out = sandbox.run(code, Duration.ofSeconds(20), /* red */ false, /* MB */ 512);
            ctx.add(r);
            ctx.add("Salida:\n" + ultimos(out.stdout(), 3000) + "\n" + ultimos(out.stderr(), 1000));
        }
        return "Sin resultado en el límite de iteraciones";
    }
}
