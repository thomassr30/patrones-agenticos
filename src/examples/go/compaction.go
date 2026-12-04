package agentes

const umbral = 0.75
const promptResumen = `Resume la conversación para continuar el trabajo. Conserva:
objetivo, decisiones y su porqué, archivos modificados, errores encontrados,
pendientes. Omite exploración que no llevó a nada.`

func Compactar(ctx context.Context, msgs []Msg, ventana int) ([]Msg, error) {
	limite := int(umbral * float64(ventana))
	if tokens(msgs) < limite || len(msgs) <= 9 {
		return msgs, nil
	}
	sistema, cuerpo, recientes := msgs[0], msgs[1:len(msgs)-8], msgs[len(msgs)-8:]
	// 1) pruning barato: salidas de herramientas viejas
	podado := make([]Msg, 0, len(cuerpo))
	for _, m := range cuerpo {
		if m.Role == "tool" {
			m = podar(m)
		}
		podado = append(podado, m)
	}
	out := append(append([]Msg{sistema}, podado...), recientes...)
	if tokens(out) < limite {
		return out, nil
	}
	// 2) compaction: resumen del tramo antiguo
	r, err := LLM(ctx, Req{Prompt: promptResumen, Messages: podado})
	if err != nil {
		return msgs, err
	}
	resumen := Msg{Role: "user", Content: "[Resumen previo]\n" + r.Text}
	return append([]Msg{sistema, resumen}, recientes...), nil
}
