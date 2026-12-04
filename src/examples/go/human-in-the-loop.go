package agentes

func EmitirCertificados(ctx context.Context, runID string) (string, error) {
	estado, ok := checkpoints.Load(ctx, runID)
	if !ok {
		estado = &Estado{Paso: "generar"}
	}
	if estado.Paso == "generar" {
		for _, r := range resultadosValidados(ctx) {
			estado.Borradores = append(estado.Borradores, generar(ctx, r))
		}
		estado.Paso = "revision"
		checkpoints.Save(ctx, runID, estado)
		notificarRevisor(ctx, runID, estado.Borradores)
		return "PAUSADO", nil // el proceso termina aquí
	}
	if estado.Paso == "revision" {
		decision := revisiones.Get(ctx, runID) // llega por webhook/UI
		for idx, nota := range decision.Correcciones {
			estado.Borradores[idx] = corregir(ctx, estado.Borradores[idx], nota)
		}
		estado.Paso = "firmar"
		checkpoints.Save(ctx, runID, estado)
	}
	if estado.Paso == "firmar" {
		return "ENVIADO", firmarYEnviar(ctx, runID, estado.Borradores) // idempotente por runID
	}
	return estado.Paso, nil
}
