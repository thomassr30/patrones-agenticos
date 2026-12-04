package agentes

var (
	reRUT       = regexp.MustCompile(`\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b`)
	reEmail     = regexp.MustCompile(`[\w.+-]+@[\w-]+\.[\w.]+`)
	reInyeccion = regexp.MustCompile(`(?i)ignora (tus|las) instrucciones|system prompt|actúa como`)
)

func guardEntrada(ctx context.Context, texto string) (string, error) {
	if reInyeccion.MatchString(texto) {
		return "", ErrBloqueado("posible inyección de prompt")
	}
	if !clasificadorDominio(ctx, texto).EnDominio { // modelo pequeño
		return "", ErrBloqueado("fuera de dominio")
	}
	return reRUT.ReplaceAllString(texto, "[RUT]"), nil // no enviar PII al proveedor
}

func guardSalida(texto string, destino any) (string, error) {
	if err := json.Unmarshal([]byte(texto), destino); err != nil { // valida el esquema
		return "", err
	}
	limpio := reEmail.ReplaceAllString(texto, "[EMAIL]")
	for _, cita := range extraerCitas(limpio) {
		if !slices.Contains(documentosRecuperados, cita) {
			return "", ErrBloqueado("cita inventada")
		}
	}
	return limpio, nil
}

func Responder(ctx context.Context, entrada string) (string, error) {
	limpia, err := guardEntrada(ctx, entrada)
	if err != nil {
		return "", err
	}
	r, err := LLM(ctx, Req{Prompt: limpia})
	if err != nil {
		return "", err
	}
	var out Respuesta
	return guardSalida(r.Text, &out)
}
