interface Hecho { clave: string; valor: string; nota?: string }

export class Memoria {
  constructor(private readonly db: Store) {}

  async recordar(consulta: string, k = 5): Promise<string> {
    const hechos = await this.db.hechos.buscar(consulta, k)          // semántica
    const episodios = await this.db.episodios.buscar(consulta, 3)    // episódica
    return formatear(hechos, episodios)
  }

  async consolidar(transcripcion: string): Promise<void> {
    const nuevos: { hechos: Hecho[] } = await llm([EXTRAER_HECHOS, transcripcion], { schema: HechosSchema })
    for (const h of nuevos.hechos) {
      const previo = await this.db.hechos.get(h.clave)
      if (previo && previo.valor !== h.valor) h.nota = `antes: ${previo.valor}`  // conserva historia
      await this.db.hechos.upsert(h)
    }
    await this.db.episodios.add(await resumir(transcripcion), { fecha: new Date() })
  }
}

export async function iniciarSesion(mem: Memoria, primerMsg: string): Promise<Msg[]> {
  const contexto = await mem.recordar(primerMsg)
  return [{ role: 'system', content: `${SISTEMA}\nContexto previo:\n${contexto}` }]
}
