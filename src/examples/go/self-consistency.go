package agentes

func SelfConsistency(ctx context.Context, pregunta string, n int, umbral float64) (string, float64, error) {
	resp := make([]string, n)
	g, gctx := errgroup.WithContext(ctx) // golang.org/x/sync/errgroup
	for i := range n {
		g.Go(func() error {
			r, err := LLM(gctx, Req{Prompt: pregunta, Temperature: 0.9})
			resp[i] = normalizar(extraerFinal(r.Text))
			return err
		})
	}
	if err := g.Wait(); err != nil {
		return "", 0, err
	}
	votos := map[string]int{}
	ganador := ""
	for _, v := range resp {
		votos[v]++
		if votos[v] > votos[ganador] {
			ganador = v
		}
	}
	confianza := float64(votos[ganador]) / float64(n)
	if confianza < umbral {
		return escalar(ctx, pregunta, votos) // ver Escalation / Fallback
	}
	return ganador, confianza, nil
}
