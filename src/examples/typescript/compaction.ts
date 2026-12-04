const UMBRAL = 0.75
const RESUMEN = `Resume la conversación para continuar el trabajo. Conserva:
objetivo, decisiones y su porqué, archivos modificados, errores encontrados,
pendientes. Omite exploración que no llevó a nada.`

export async function compactar(msgs: Msg[], ventana: number): Promise<Msg[]> {
  if (tokens(msgs) < UMBRAL * ventana || msgs.length <= 9) return msgs
  const [sistema, ...resto] = msgs
  const recientes = resto.slice(-8)
  // 1) pruning barato: salidas de herramientas viejas
  const cuerpo = resto.slice(0, -8).map((m) => (m.role === 'tool' ? podar(m) : m))
  if (tokens([sistema, ...cuerpo, ...recientes]) < UMBRAL * ventana) {
    return [sistema, ...cuerpo, ...recientes]
  }
  // 2) compaction: resumen del tramo antiguo
  const resumen = (await llm([{ role: 'user', content: RESUMEN }, ...cuerpo])).text
  return [sistema, { role: 'user', content: `[Resumen previo]\n${resumen}` }, ...recientes]
}
