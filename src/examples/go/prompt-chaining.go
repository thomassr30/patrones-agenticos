package agentes

func Cadena(ctx context.Context, transcripcion string) (string, error) {
	// Paso 1: extraer estructura
	var datos Acta
	if _, err := LLM(ctx, Req{Prompt: extraer + transcripcion, Schema: &datos}); err != nil {
		return "", err
	}
	// Gate 1: validación programática (no otro LLM)
	if !datos.Valida() { // ¿hay pendientes y todos tienen responsable?
		if _, err := LLM(ctx, Req{Prompt: extraer + "\nFaltan responsables, revisa.\n" + transcripcion,
			Schema: &datos}); err != nil { // 1 reintento
			return "", err
		}
	}
	// Paso 2: redactar
	js, _ := json.Marshal(datos)
	r, err := LLM(ctx, Req{Prompt: redactar + string(js)})
	if err != nil {
		return "", err
	}
	// Gate 2
	var faltan []string
	for _, p := range datos.Pendientes {
		if !strings.Contains(r.Text, p.Tarea) {
			faltan = append(faltan, p.Tarea)
		}
	}
	if len(faltan) > 0 {
		return "", fmt.Errorf("gate: el correo omite %v", faltan)
	}
	return r.Text, nil
}
