package agentes

const rubrica = `Evalúa el código contra:
1. ¿Pasa todos los tests? (pega la salida de go test)
2. ¿Maneja entradas vacías o malformadas?
3. ¿Tiene efectos secundarios?
Responde JSON: {"aprobado": bool, "problemas": [..]}`

func Reflection(ctx context.Context, tarea string, maxIter int) (string, error) {
	r, err := LLM(ctx, Req{Prompt: "Resuelve: " + tarea})
	if err != nil {
		return "", err
	}
	borrador := r.Text
	for i := 0; i < maxIter; i++ {
		senal := correrTests(borrador) // señal OBJETIVA primero
		var critica struct {
			Aprobado  bool
			Problemas []string
		}
		prompt := fmt.Sprintf("%s\nCódigo:\n%s\nTests:\n%s", rubrica, borrador, senal.Salida)
		if _, err := LLM(ctx, Req{Prompt: prompt, Schema: &critica}); err != nil {
			return "", err
		}
		if critica.Aprobado && senal.OK {
			return borrador, nil
		}
		r, err = LLM(ctx, Req{Prompt: fmt.Sprintf("Corrige estos problemas: %v\n%s", critica.Problemas, borrador)})
		if err != nil {
			return "", err
		}
		borrador = r.Text
	}
	return borrador, nil // mejor esfuerzo; márcalo como no verificado
}
