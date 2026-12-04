// Convenciones usadas en todos los ejemplos del curso (Go 1.22+)
package agentes

import "context"

type Msg struct{ Role, Content string }

type Req struct {
	Prompt      string
	Messages    []Msg
	Tools       []Tool
	Model       string // "modelo-principal" por defecto
	Temperature float64
	Schema      any // si no es nil, la respuesta se decodifica aquí
}

type Resp struct {
	Text       string
	ToolCalls  []ToolCall
	StopReason string
}

// LLM hace una llamada a un modelo (Anthropic, OpenAI, Azure OpenAI, local...).
func LLM(ctx context.Context, r Req) (Resp, error) { /* ... cliente del proveedor ... */ }

func LLMGrande(ctx context.Context, r Req) (Resp, error) {
	r.Model = "modelo-razonamiento"
	return LLM(ctx, r)
}
func LLMPequeno(ctx context.Context, r Req) (Resp, error) {
	r.Model = "modelo-rapido"
	return LLM(ctx, r)
}
