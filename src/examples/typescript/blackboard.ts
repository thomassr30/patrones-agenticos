import type { Pool } from 'pg'

interface Item { id: number; estado: string; datos: unknown }
type Agente = ((item: Item) => Promise<Pick<Item, 'estado' | 'datos'>>) & { name: string }

const AGENTES: [estado: string, agente: Agente][] = [
  ['EXTRAIDO', agenteValidacion],
  ['VALIDADO', agenteInforme],
  ['ALERTA', agenteAlertas],
]

export async function ciclo(pool: Pool): Promise<never> {
  while (true) {
    for (const [estado, agente] of AGENTES) {
      // tomar una tarea de forma atómica para evitar doble trabajo
      const { rows: [item] } = await pool.query<Item>(`
        UPDATE pizarra SET tomado_por = $1
        WHERE id = (SELECT id FROM pizarra WHERE estado = $2 AND tomado_por IS NULL
                    LIMIT 1 FOR UPDATE SKIP LOCKED)
        RETURNING id, estado, datos`, [agente.name, estado])
      if (item) {
        const nuevo = await agente(item)              // puede llamar a un LLM
        await pool.query('UPDATE pizarra SET estado=$1, datos=$2, tomado_por=NULL WHERE id=$3',
                         [nuevo.estado, nuevo.datos, item.id])
      }
    }
    await new Promise((r) => setTimeout(r, 1000))
  }
}
