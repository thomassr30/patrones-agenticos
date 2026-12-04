interface Resultado { ganador: string; confianza: number }

export async function selfConsistency(pregunta: string, n = 5, umbral = 0.6): Promise<Resultado> {
  const resp = await Promise.all(
    Array.from({ length: n }, () => llm(pregunta, { temperature: 0.9 })))
  const votos = new Map<string, number>()
  for (const r of resp) {
    const v = normalizar(extraerFinal(r.text))
    votos.set(v, (votos.get(v) ?? 0) + 1)
  }
  const [ganador, k] = [...votos].sort((a, b) => b[1] - a[1])[0]
  const confianza = k / n
  if (confianza < umbral) return escalar(pregunta, votos)    // ver Escalation / Fallback
  return { ganador, confianza }
}
