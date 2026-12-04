package agentes

func PlanAndExecute(ctx context.Context, objetivo string) (string, error) {
	plan, err := planificar(ctx, LLMGrande, "Plan en pasos numerados para: "+objetivo)
	if err != nil {
		return "", err
	}
	var hechos []Hecho
	for len(plan) > 0 {
		paso := plan[0]
		plan = plan[1:]
		res, err := LLMPequeno(ctx, Req{
			Prompt: fmt.Sprintf("Ejecuta: %s\nContexto: %v", paso, ultimos(hechos, 3)),
			Tools:  Tools})
		hechos = append(hechos, Hecho{Paso: paso, Res: res.Text})
		if err != nil || desvio(paso, res) {
			plan, err = planificar(ctx, LLMGrande, fmt.Sprintf(
				"Objetivo: %s\nHecho: %v\nFalló: %s. Replanifica lo pendiente.", objetivo, hechos, paso))
			if err != nil {
				return "", err
			}
		}
	}
	r, err := LLMGrande(ctx, Req{Prompt: fmt.Sprintf("Sintetiza: %v", hechos)})
	return r.Text, err
}
