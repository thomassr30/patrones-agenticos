package agentes

func LanzarSubagente(ctx context.Context, objetivo string, tools []Tool, maxPalabras int) (string, error) {
	instruccion := fmt.Sprintf("%s\nResponde en ≤%d palabras con rutas y líneas concretas. "+
		"No incluyas contenido completo de archivos.", objetivo, maxPalabras)
	// ReAct arranca con un historial vacío: es una ventana de contexto propia
	return ReAct(ctx, instruccion, ReActOpts{Tools: tools, MaxPasos: 25}) // al principal solo llega el resumen
}

// Expuesto al agente principal como una herramienta más:
var toolsPrincipal = []Tool{editarArchivo, correrTests, {
	Name:        "lanzar_subagente",
	Description: "Úsala para exploraciones que leerían muchos archivos",
}}
