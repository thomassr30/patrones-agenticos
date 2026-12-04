package agentes

var agentesPizarra = []struct {
	Nombre, Estado string
	Agente         func(context.Context, Item) (Item, error)
}{
	{"validacion", "EXTRAIDO", agenteValidacion},
	{"informe", "VALIDADO", agenteInforme},
	{"alertas", "ALERTA", agenteAlertas},
}

func Ciclo(ctx context.Context, db *sql.DB) error {
	for ctx.Err() == nil {
		for _, a := range agentesPizarra {
			// tomar una tarea de forma atómica para evitar doble trabajo
			var it Item
			err := db.QueryRowContext(ctx, `
				UPDATE pizarra SET tomado_por = $1
				WHERE id = (SELECT id FROM pizarra WHERE estado = $2 AND tomado_por IS NULL
				            LIMIT 1 FOR UPDATE SKIP LOCKED)
				RETURNING id, datos`, a.Nombre, a.Estado).Scan(&it.ID, &it.Datos)
			if errors.Is(err, sql.ErrNoRows) {
				continue
			}
			if err != nil {
				return err
			}
			nuevo, err := a.Agente(ctx, it) // puede llamar a un LLM
			if err != nil {
				return err
			}
			_, err = db.ExecContext(ctx, `UPDATE pizarra SET estado=$1, datos=$2, tomado_por=NULL
				WHERE id=$3`, nuevo.Estado, nuevo.Datos, it.ID)
			if err != nil {
				return err
			}
		}
		time.Sleep(time.Second)
	}
	return ctx.Err()
}
