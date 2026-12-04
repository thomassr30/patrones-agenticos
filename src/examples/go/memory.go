package agentes

type Memoria struct{ db *Store }

func (m *Memoria) Recordar(ctx context.Context, consulta string) string {
	hechos := m.db.Hechos.Buscar(ctx, consulta, 5)       // semántica
	episodios := m.db.Episodios.Buscar(ctx, consulta, 3) // episódica
	return formatear(hechos, episodios)
}

func (m *Memoria) Consolidar(ctx context.Context, transcripcion string) error {
	var nuevos struct{ Hechos []Hecho }
	if _, err := LLM(ctx, Req{Prompt: extraerHechos + transcripcion, Schema: &nuevos}); err != nil {
		return err
	}
	for _, h := range nuevos.Hechos {
		if previo, ok := m.db.Hechos.Get(ctx, h.Clave); ok && previo.Valor != h.Valor {
			h.Nota = "antes: " + previo.Valor // conserva historia
		}
		m.db.Hechos.Upsert(ctx, h)
	}
	return m.db.Episodios.Add(ctx, resumir(transcripcion, 300), time.Now())
}

func IniciarSesion(ctx context.Context, mem *Memoria, primerMsg string) []Msg {
	contexto := mem.Recordar(ctx, primerMsg)
	return []Msg{{Role: "system", Content: sistema + "\nContexto previo:\n" + contexto}}
}
