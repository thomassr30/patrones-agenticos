package agentes

func ReAct(ctx context.Context, pregunta string, maxPasos int) (string, error) {
	historial := []string{"Pregunta: " + pregunta}
	for paso := 0; paso < maxPasos; paso++ { // condición de término dura
		r, err := LLMReAct(ctx, sistemaReAct+strings.Join(historial, "\n"), Tools)
		if err != nil {
			return "", err
		}
		historial = append(historial, "Thought: "+r.Thought)
		if r.FinalAnswer != "" {
			return r.FinalAnswer, nil
		}
		obs := ejecutar(ctx, r.Action, r.Args)
		historial = append(historial,
			fmt.Sprintf("Action: %s(%s)", r.Action, r.Args),
			"Observation: "+recortar(obs, 2000))
	}
	return escalar(ctx, "ReAct agotó los pasos", historial)
}
