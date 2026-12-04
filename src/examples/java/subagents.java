class Subagentes {
    String lanzarSubagente(Llm llm, String objetivo, List<Tool> tools, int maxPalabras) {
        String instruccion = objetivo
            + "\nResponde en ≤" + maxPalabras + " palabras con rutas y líneas concretas. "
            + "No incluyas contenido completo de archivos.";
        // react() arranca con un historial vacío: es una ventana de contexto propia
        return new ReAct().react(llm, instruccion, tools, 25, null);  // al principal solo llega el resumen
    }

    // Expuesto al agente principal como una herramienta más:
    final List<Tool> toolsPrincipal = List.of(EDITAR_ARCHIVO, CORRER_TESTS,
        Tool.of("lanzar_subagente", "Úsala para exploraciones que leerían muchos archivos"));
}
