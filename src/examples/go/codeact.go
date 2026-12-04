package agentes

const sistemaCodeAct = `Responde con un bloque de código Python. Funciones disponibles:
jira.buscar(jql) -> list[Ticket], jira.cerrar(id, motivo), print().
Para terminar, escribe FINAL: <respuesta>.`

func CodeAct(ctx context.Context, tarea string, maxIter int) (string, error) {
	historial := []string{tarea}
	for i := 0; i < maxIter; i++ {
		r, err := LLM(ctx, Req{Prompt: sistemaCodeAct + "\n" + strings.Join(historial, "\n")})
		if err != nil {
			return "", err
		}
		if after, ok := strings.CutPrefix(r.Text, "FINAL:"); ok {
			return after, nil
		}
		code := extraerBloque(r.Text)
		out := sandbox.Run(ctx, code, SandboxOpts{
			Timeout: 20 * time.Second, Network: false, MemoryMB: 512})
		historial = append(historial, r.Text,
			fmt.Sprintf("Salida:\n%s\n%s", ultimosN(out.Stdout, 3000), ultimosN(out.Stderr, 1000)))
	}
	return "Sin resultado en el límite de iteraciones", nil
}
