export class Memoria {
  constructor(db) { this.db = db }

  async recordar(consulta, k = 5) {
    const hechos = await this.db.hechos.buscar(consulta, k)          // semántica
    const episodios = await this.db.episodios.buscar(consulta, 3)    // episódica
    return formatear(hechos, episodios)
  }

  async consolidar(transcripcion) {
    const nuevos = await llm([EXTRAER_HECHOS, transcripcion], { schema: Hechos })
    for (const h of nuevos.hechos) {
      const previo = await this.db.hechos.get(h.clave)
      if (previo && previo.valor !== h.valor) h.nota = `antes: ${previo.valor}`  // conserva historia
      await this.db.hechos.upsert(h)
    }
    await this.db.episodios.add(await resumir(transcripcion), { fecha: new Date() })
  }
}

export async function iniciarSesion(usuario, primerMsg) {
  const contexto = await mem.recordar(primerMsg)
  return [{ role: 'system', content: `${SISTEMA}\nContexto previo:\n${contexto}` }]
}
