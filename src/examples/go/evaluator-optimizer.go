package agentes

var rubricaADR = [][2]string{
	{"contexto", "¿Explica el problema que motivó la decisión?"},
	{"alternativas", "¿Nombra al menos una alternativa y por qué se descartó?"},
	{"consecuencias", "¿Incluye una consecuencia negativa o trade-off?"},
}

type Evaluacion struct {
	Puntos   int    `json:"puntos"`
	Corregir string `json:"corregir"`
}

func EvaluatorOptimizer(ctx context.Context, tarea string, maxIter, umbral int) (string, Evaluacion, error) {
	r, err := LLM(ctx, Req{Prompt: optimizer + tarea})
	if err != nil {
		return "", Evaluacion{}, err
	}
	propuesta := r.Text
	var ev Evaluacion
	for i := 0; i < maxIter; i++ {
		if _, err := LLM(ctx, Req{Prompt: evaluator(rubricaADR) + propuesta, Schema: &ev}); err != nil {
			return propuesta, ev, err
		}
		if ev.Puntos >= umbral {
			return propuesta, ev, nil
		}
		r, err = LLM(ctx, Req{Prompt: fmt.Sprintf("%s%s\nCorrige SOLO esto: %s\nVersión anterior:\n%s",
			optimizer, tarea, ev.Corregir, propuesta)})
		if err != nil {
			return propuesta, ev, err
		}
		propuesta = r.Text
	}
	return propuesta, ev, nil // devuelve también la última evaluación
}
