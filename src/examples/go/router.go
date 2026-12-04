package agentes

var categorias = map[string]string{
	"soporte":     "Errores, caídas, accesos, problemas técnicos del sistema.",
	"facturacion": "Cobros, pagos, notas de crédito, órdenes de compra.",
	"normativa":   "Procedimientos, plazos legales, requisitos de muestras.",
	"otro":        "Cualquier otra cosa.",
}

type Clasificacion struct {
	Categoria string  `json:"categoria"`
	Confianza float64 `json:"confianza"`
}

func Router(ctx context.Context, consulta string) (string, error) {
	var c Clasificacion
	_, err := LLMPequeno(ctx, Req{Schema: &c, Prompt: fmt.Sprintf(
		"Clasifica en una categoría.\nDefiniciones: %v\nConsulta: %s", categorias, consulta)})
	if err != nil || c.Confianza < 0.7 {
		c.Categoria = "otro"
	}
	return especialistas[c.Categoria](ctx, consulta) // el router se retira
}
