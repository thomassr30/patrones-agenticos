package agentes

const limite = 4000 // caracteres que se devuelven directo

type ToolFn func(ctx context.Context, args json.RawMessage) (string, error)

func ConOffloading(nombre string, fn ToolFn) ToolFn {
	return func(ctx context.Context, args json.RawMessage) (string, error) {
		texto, err := fn(ctx, args)
		if err != nil || len(texto) <= limite {
			return texto, err
		}
		ruta := filepath.Join(workDir, fmt.Sprintf("%s_%d.txt", nombre, time.Now().UnixNano()))
		if err := os.WriteFile(ruta, []byte(texto), 0o600); err != nil {
			return "", err
		}
		return fmt.Sprintf("Salida de %d caracteres guardada en %s. Extracto:\n%s\n…\n"+
			"Usa leer_archivo(ruta, desde, hasta) o buscar_en_archivo().",
			len(texto), ruta, texto[:800]), nil
	}
}

var sqlTool = ConOffloading("sql", sqlFn)

const sistemaExtra = `Mantén /work/PLAN.md y /work/NOTAS.md actualizados.
Antes de continuar una tarea, léelos.`
