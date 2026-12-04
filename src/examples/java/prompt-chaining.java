class PromptChaining {
    String cadena(Llm llm, String transcripcion) {
        // Paso 1: extraer estructura
        Acta datos = llm.call(Req.of(EXTRAER + transcripcion), Acta.class);
        // Gate 1: validación programática (no otro LLM)
        if (datos.pendientes().isEmpty()
                || datos.pendientes().stream().anyMatch(p -> p.responsable() == null)) {
            datos = llm.call(Req.of(EXTRAER + "\nFaltan responsables, revisa.\n" + transcripcion),
                             Acta.class);                          // 1 reintento
        }
        // Paso 2: redactar
        String correo = llm.call(Req.of(REDACTAR + json(datos))).text();
        // Gate 2
        List<String> faltan = datos.pendientes().stream()
            .map(Pendiente::tarea).filter(t -> !correo.contains(t)).toList();
        if (!faltan.isEmpty()) throw new GateException("Correo omite: " + faltan);
        return correo;
    }
}
