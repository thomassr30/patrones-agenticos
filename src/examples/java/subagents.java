class Subagentes {
    String lanzarSubagente(Llm llm, String objetivo, List<Tool> tools, int maxPalabras) {
        var subCtx = new ArrayList<>(List.of(new Msg("user", objetivo
            + "\nResponde en ≤" + maxPalabras + " palabras con rutas y líneas concretas. "
            + "No incluyas contenido completo de archivos.")));
        var resultado = reactLoop(llm, subCtx, tools, 25);   // su propia ventana de contexto
        return resultado.finalText();                         // subCtx se descarta
    }

    // Expuesto al agente principal como una herramienta más:
    final List<Tool> toolsPrincipal = List.of(EDITAR_ARCHIVO, CORRER_TESTS,
        Tool.of("lanzar_subagente", "Úsala para exploraciones que leerían muchos archivos"));
}
