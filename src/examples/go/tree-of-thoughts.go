package agentes

type candidato struct {
	score  float64
	estado string
}

func TreeOfThoughts(ctx context.Context, problema string, profundidad, k, b int) (string, bool) {
	frontera := []string{problema} // estados parciales
	for nivel := 0; nivel < profundidad; nivel++ {
		var cands []candidato
		for _, estado := range frontera {
			for _, idea := range llmN(ctx, fmt.Sprintf("Propón %d siguientes pasos:\n%s", k, estado), k) {
				nuevo := estado + "\n" + idea
				r, _ := LLM(ctx, Req{Prompt: "¿Este estado puede llegar a la solución? " +
					"(seguro/quizás/imposible)\n" + nuevo})
				cands = append(cands, candidato{valorar(r.Text), nuevo})
			}
		}
		sort.Slice(cands, func(i, j int) bool { return cands[i].score > cands[j].score })
		frontera = frontera[:0]
		for _, c := range cands[:min(b, len(cands))] { // poda
			if esSolucion(c.estado) {
				return c.estado, true
			}
			frontera = append(frontera, c.estado)
		}
	}
	return "", false
}
