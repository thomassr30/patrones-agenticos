package agentes

const planner = `Escribe un plan. Cada paso: 'Plan: <razón>' y '#En = herramienta[entrada]'.
Puedes usar #E anteriores dentro de entradas. Herramientas: %s`

var reE = regexp.MustCompile(`#E\d+`)

func ReWOO(ctx context.Context, pregunta string) (string, error) {
	p, err := LLM(ctx, Req{Prompt: fmt.Sprintf(planner, toolsDesc) + pregunta}) // llamada 1
	if err != nil {
		return "", err
	}
	evid := map[string]string{}
	for _, s := range parsePlan(p.Text) { // sin LLM
		entrada := reE.ReplaceAllStringFunc(s.Arg, func(v string) string { return evid[v] })
		evid[s.Var] = toolsByName[s.Tool](ctx, entrada)
	}
	r, err := LLM(ctx, Req{Prompt: fmt.Sprintf( // llamada 2
		"Pregunta: %s\nPlan: %s\nEvidencias: %v\nResponde usando solo las evidencias.",
		pregunta, p.Text, evid)})
	return r.Text, err
}
