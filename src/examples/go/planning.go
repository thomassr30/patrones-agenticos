package agentes

const planPrompt = `Descompón el objetivo en pasos. Devuelve JSON:
{"pasos": [{"id": 1, "accion": "...", "depende_de": [], "hecho_si": "..."}]}
Máximo 7 pasos. Objetivo: %s`

type Paso struct {
	ID        int    `json:"id"`
	Accion    string `json:"accion"`
	DependeDe []int  `json:"depende_de"`
	HechoSi   string `json:"hecho_si"`
}

func Ejecutar(ctx context.Context, objetivo string) (string, error) {
	var plan struct{ Pasos []Paso }
	if _, err := LLM(ctx, Req{Prompt: fmt.Sprintf(planPrompt, objetivo), Schema: &plan}); err != nil {
		return "", err
	}
	pasos := ordenTopologico(plan.Pasos)
	resultados := map[int]string{}
	for i := 0; i < len(pasos); i++ {
		p := pasos[i]
		ctxPaso := map[int]string{}
		for _, d := range p.DependeDe {
			ctxPaso[d] = resultados[d]
		}
		resultados[p.ID] = ejecutarPaso(ctx, p, ctxPaso)
		if !cumple(ctx, p.HechoSi, resultados[p.ID]) {
			pasos = append(pasos[:i+1], replanificar(ctx, objetivo, resultados)...) // solo lo pendiente
		}
	}
	return sintetizar(ctx, resultados)
}
