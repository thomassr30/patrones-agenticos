package agentes

func Clasificar(ctx context.Context, texto string) (categoria, via string, err error) {
	for _, modelo := range []string{"modelo-principal", "modelo-alternativo"} {
		r, err := conReintentos(ctx, 2, 2*time.Second, func() (Clasif, error) {
			return clasificarCon(ctx, modelo, texto)
		})
		if err != nil {
			slog.Warn("fallo técnico", "modelo", modelo, "error", err) // timeout, 529, rate limit
			continue
		}
		if r.Confianza >= 0.75 {
			return r.Categoria, "llm:" + modelo, nil
		}
		slog.Info("confianza baja", "modelo", modelo, "conf", r.Confianza)
	}
	if cat, ok := reglasExactas(texto); ok { // determinista
		return cat, "regla", nil
	}
	if err := colaHumana.Put(ctx, texto); err != nil {
		return "", "", err
	}
	return "pendiente", "humano", nil
}
