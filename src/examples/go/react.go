package agentes

type ReActOpts struct {
	Tools    []Tool
	MaxPasos int
	OnStep   func(paso Step, costo float64) error // p. ej. el circuit breaker (Termination)
}

func ReAct(ctx context.Context, pregunta string, o ReActOpts) (string, error) {
	historial := []string{"Pregunta: " + pregunta} // contexto nuevo en cada llamada
	for paso := 0; paso < o.MaxPasos; paso++ {     // condición de término dura
		r, err := LLMReAct(ctx, sistemaReAct+strings.Join(historial, "\n"), o.Tools)
		if err != nil {
			return "", err
		}
		historial = append(historial, "Thought: "+r.Thought)
		if r.FinalAnswer != "" {
			return r.FinalAnswer, nil
		}
		if o.OnStep != nil {
			if err := o.OnStep(r, r.Costo); err != nil {
				return "", err
			}
		}
		obs := ejecutar(ctx, r.Action, r.Args)
		historial = append(historial,
			fmt.Sprintf("Action: %s(%s)", r.Action, r.Args),
			"Observation: "+recortar(obs, 2000))
	}
	return escalar(ctx, "ReAct agotó los pasos", historial)
}
