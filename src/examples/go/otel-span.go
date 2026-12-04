// go get go.opentelemetry.io/otel   (más el SDK y el exportador de tu backend)
package agentes

import (
	"context"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/codes"
)

var tracer = otel.Tracer("asistente-lab")

// Atributos gen_ai.*: convenciones semánticas de OpenTelemetry para IA generativa
func LLMConTraza(ctx context.Context, r Req) (Resp, error) {
	ctx, span := tracer.Start(ctx, "chat "+r.Model)
	defer span.End()
	span.SetAttributes(
		attribute.String("gen_ai.operation.name", "chat"),
		attribute.String("gen_ai.request.model", r.Model))
	resp, err := LLM(ctx, r)
	if err != nil {
		span.RecordError(err)
		span.SetStatus(codes.Error, err.Error())
		return resp, err
	}
	span.SetAttributes(
		attribute.Int("gen_ai.usage.input_tokens", resp.Usage.InputTokens),
		attribute.Int("gen_ai.usage.output_tokens", resp.Usage.OutputTokens),
		attribute.Float64("app.costo_usd", costo(r.Model, resp.Usage))) // atributo propio
	return resp, nil
}

func HerramientaConTraza(ctx context.Context, nombre string, fn func(context.Context) (string, error)) (string, error) {
	ctx, span := tracer.Start(ctx, "execute_tool "+nombre)
	defer span.End()
	span.SetAttributes(
		attribute.String("gen_ai.operation.name", "execute_tool"),
		attribute.String("gen_ai.tool.name", nombre))
	return fn(ctx)
}
