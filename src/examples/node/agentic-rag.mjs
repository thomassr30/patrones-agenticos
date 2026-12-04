const TOOLS = [buscarDocumentos, consultarSql, buscarWeb]

const SISTEMA = `Responde SOLO con información recuperada y cita la fuente.
Si los resultados no responden la pregunta, reformula con términos técnicos
o cambia de fuente. Si tras 3 intentos no hay respaldo, dilo.`

export const agenticRag = (pregunta) =>
  react(SISTEMA + pregunta, { tools: TOOLS, maxPasos: 6 })

async function buscarDocumentos({ query, k = 5 }) {
  const hits = await vectorStore.search(query, { k })
  return hits.map((h) => ({
    id: h.id, fuente: h.meta.doc, score: Number(h.score.toFixed(2)),
    texto: h.text.slice(0, 800),
  }))
}
