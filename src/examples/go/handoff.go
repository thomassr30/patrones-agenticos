package agentes

type Agent struct {
	Name, Instructions string
	Tools              []Tool
}

var (
	soporte     = &Agent{Name: "Soporte", Tools: []Tool{resetPassword}}
	facturacion = &Agent{Name: "Facturación", Tools: []Tool{refacturar}}
)

// Una herramienta de handoff devuelve el agente que toma el control.
var transferToFacturacion = Tool{
	Name:        "transfer_to_facturacion",
	Description: "Úsala si el usuario habla de cobros, facturas o pagos.",
	Handoff:     facturacion,
}

func Run(ctx context.Context, agente *Agent, msgs []Msg) (*Agent, string, error) {
	for {
		r, err := LLM(ctx, Req{Prompt: agente.Instructions, Messages: msgs, Tools: agente.Tools})
		if err != nil {
			return agente, "", err
		}
		for _, call := range r.ToolCalls {
			if next := handoffDe(agente, call.Name); next != nil {
				agente = next // cambia el agente activo
				continue
			}
			msgs = append(msgs, toolResult(call.ID, ejecutar(ctx, call)))
		}
		if r.StopReason != "tool_use" {
			return agente, r.Text, nil
		}
	}
}
