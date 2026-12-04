package agentes

func LanzarSubagente(ctx context.Context, objetivo string, tools []Tool, maxPalabras int) (string, error) {
	subCtx := []Msg{{Role: "user", Content: fmt.Sprintf(
		"%s\nResponde en ≤%d palabras con rutas y líneas concretas. "+
			"No incluyas contenido completo de archivos.", objetivo, maxPalabras)}}
	res, err := ReActLoop(ctx, subCtx, tools, 25) // su propia ventana de contexto
	if err != nil {
		return "", err
	}
	return res.FinalText, nil // subCtx se descarta al salir
}

// Expuesto al agente principal como una herramienta más:
var toolsPrincipal = []Tool{editarArchivo, correrTests, {
	Name:        "lanzar_subagente",
	Description: "Úsala para exploraciones que leerían muchos archivos",
}}
