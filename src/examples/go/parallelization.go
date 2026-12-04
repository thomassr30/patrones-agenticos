package agentes

var revisores = map[string]string{"seguridad": pSeg, "rendimiento": pRend, "estilo": pEstilo}

func Revisar(ctx context.Context, diff string) (string, error) {
	ctx, cancel := context.WithTimeout(ctx, 60*time.Second)
	defer cancel()
	var mu sync.Mutex
	hallazgos := map[string]string{}
	g, gctx := errgroup.WithContext(ctx) // sectioning
	for nombre, prompt := range revisores {
		g.Go(func() error {
			r, err := LLM(gctx, Req{Prompt: prompt + diff})
			mu.Lock()
			hallazgos[nombre] = r.Text
			mu.Unlock()
			return err
		})
	}
	if err := g.Wait(); err != nil {
		return "", err
	}
	// Las ramas no se conocen: la síntesis resuelve contradicciones
	js, _ := json.Marshal(hallazgos)
	r, err := LLM(ctx, Req{Prompt: "Fusiona estos hallazgos. Si se contradicen, prioriza " +
		"seguridad > rendimiento > estilo:\n" + string(js)})
	return r.Text, err
}
