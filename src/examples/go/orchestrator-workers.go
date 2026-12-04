package agentes

type Subtarea struct{ Tipo, Instruccion string }

func Orquestador(ctx context.Context, tarea string, maxRondas int) (string, error) {
	ledger := Ledger{Tarea: tarea}
	for ronda := 0; ronda < maxRondas; ronda++ {
		var plan struct{ Subtareas []Subtarea }
		if _, err := LLMGrande(ctx, Req{Schema: &plan, Prompt: fmt.Sprintf(
			"Estado: %+v\n¿Qué subtareas lanzar ahora? JSON [{tipo, instruccion}] o [] si terminaste.",
			ledger)}); err != nil {
			return "", err
		}
		if len(plan.Subtareas) == 0 {
			break
		}
		res := make([]string, len(plan.Subtareas))
		var wg sync.WaitGroup // workers en paralelo
		for i, s := range plan.Subtareas {
			wg.Add(1)
			go func() { defer wg.Done(); res[i] = resumir(workers[s.Tipo](ctx, s.Instruccion), 500) }()
		}
		wg.Wait()
		ledger.Hecho = append(ledger.Hecho, res...) // solo resúmenes
	}
	r, err := LLMGrande(ctx, Req{Prompt: fmt.Sprintf("Sintetiza la respuesta final: %+v", ledger)})
	return r.Text, err
}
