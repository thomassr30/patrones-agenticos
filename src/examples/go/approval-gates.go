package agentes

var politica = map[string]string{
	"leer_logs": "auto", "comprimir_logs": "auto",
	"borrar": "aprobar", "enviar_correo_externo": "aprobar",
	"deploy_prod": "aprobar", "ejecutar_sql_ddl": "prohibido",
}

func EjecutarConGate(ctx context.Context, call ToolCall, usuario string) (string, error) {
	nivel, ok := politica[call.Name]
	if !ok {
		nivel = "aprobar" // por defecto: pedir
	}
	switch nivel {
	case "prohibido":
		return "", errors.New("acción no permitida por política")
	case "aprobar":
		resumen := describirEfecto(ctx, call) // "214 archivos, 38 GB"
		dec := pedirAprobacion(ctx, usuario, call, resumen)
		auditoria.Log(ctx, call, dec.Aprobado, usuario)
		if !dec.Aprobado {
			return "rechazado: " + dec.Comentario, nil
		}
	}
	return tools[call.Name](ctx, call.Input)
}
