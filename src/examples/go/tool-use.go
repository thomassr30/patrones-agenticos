package agentes

var Tools = []Tool{{
	Name: "get_tipo_cambio",
	Description: "Devuelve el valor del dólar observado para una fecha. " +
		"Úsala siempre que pregunten por tipo de cambio actual.",
	InputSchema: `{"type":"object",
	  "properties":{"moneda":{"type":"string","enum":["USD","EUR"]},
	                "fecha":{"type":"string","description":"YYYY-MM-DD u 'hoy'"}},
	  "required":["moneda"]}`,
}}

var registry = map[string]func(context.Context, json.RawMessage) (string, error){
	"get_tipo_cambio": getTipoCambio,
	"calcular":        calcular,
}

func Run(ctx context.Context, userMsg string) (string, error) {
	msgs := []Msg{{Role: "user", Content: userMsg}}
	for {
		r, err := LLM(ctx, Req{Messages: msgs, Tools: Tools})
		if err != nil {
			return "", err
		}
		if r.StopReason != "tool_use" {
			return r.Text, nil // respuesta final
		}
		msgs = append(msgs, assistantMsg(r))
		for _, call := range r.ToolCalls {
			fn, ok := registry[call.Name] // nunca ejecutar un nombre arbitrario
			if !ok {
				return "", fmt.Errorf("herramienta desconocida: %s", call.Name)
			}
			out, err := fn(ctx, call.Input) // cada fn valida su entrada
			if err != nil {
				out = "error: " + err.Error()
			}
			msgs = append(msgs, toolResult(call.ID, out))
		}
	}
}
