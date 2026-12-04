package agentes

var participantes = map[string]string{"arquitecto": pArq, "seguridad": pSeg, "negocio": pNeg}

type Turno struct{ Quien, Msg string }

func GroupChat(ctx context.Context, tema string, maxTurnos int) ([]Turno, error) {
	hilo := []Turno{{"moderador", tema}}
	for turno := 0; turno < maxTurnos; turno++ {
		sel, err := LLMPequeno(ctx, Req{Prompt: fmt.Sprintf( // selector LLM
			"¿Quién debe hablar ahora? %v\nHilo: %v", claves(participantes), ultimosTurnos(hilo, 6))})
		if err != nil {
			return hilo, err
		}
		quien := strings.TrimSpace(sel.Text)
		r, err := LLM(ctx, Req{Prompt: participantes[quien] + fmt.Sprint(hilo)})
		if err != nil {
			return hilo, err
		}
		hilo = append(hilo, Turno{quien, r.Text})
		if strings.Contains(r.Text, "DECISIÓN:") { // término explícito
			return hilo, nil
		}
		if esCortesiaVacia(ultimosTurnos(hilo, 3)) { // antibucle
			hilo = append(hilo, Turno{"moderador", "Sin acuerdos vacíos: lista condiciones " +
				"verificables o un desacuerdo concreto."})
		}
	}
	return resumirDesacuerdos(ctx, hilo)
}
