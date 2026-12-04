package agentes

var ragTools = []Tool{buscarDocumentosTool, consultarSQLTool, buscarWebTool}

const sistemaRAG = `Responde SOLO con información recuperada y cita la fuente.
Si los resultados no responden la pregunta, reformula con términos técnicos
o cambia de fuente. Si tras 3 intentos no hay respaldo, dilo.`

func AgenticRAG(ctx context.Context, pregunta string) (string, error) {
	return ReAct(ctx, sistemaRAG+pregunta, ReActOpts{Tools: ragTools, MaxPasos: 6})
}

type Hit struct {
	ID, Fuente, Texto string
	Score             float64
}

func buscarDocumentos(ctx context.Context, query string, k int) ([]Hit, error) {
	res, err := vectorStore.Search(ctx, query, k)
	if err != nil {
		return nil, err
	}
	hits := make([]Hit, 0, len(res))
	for _, h := range res {
		hits = append(hits, Hit{ID: h.ID, Fuente: h.Meta["doc"],
			Score: math.Round(h.Score*100) / 100, Texto: recortar(h.Text, 800)})
	}
	return hits, nil
}
