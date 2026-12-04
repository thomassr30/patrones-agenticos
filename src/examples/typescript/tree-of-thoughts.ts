interface Candidato { score: number; nuevo: string }

export async function treeOfThoughts(problema: string, profundidad = 3, k = 3, b = 2): Promise<string | null> {
  let frontera: string[] = [problema]                         // estados parciales
  for (let nivel = 0; nivel < profundidad; nivel++) {
    const candidatos: Candidato[] = []
    for (const estado of frontera) {
      const ideas: string[] = await llmN(`Propón ${k} siguientes pasos:\n${estado}`, k)
      for (const idea of ideas) {
        const nuevo = `${estado}\n${idea}`
        const score = valorar((await llm(
          `¿Este estado puede llegar a la solución? (seguro/quizás/imposible)\n${nuevo}`)).text)
        candidatos.push({ score, nuevo })
      }
    }
    frontera = candidatos.sort((x, y) => y.score - x.score).slice(0, b).map((c) => c.nuevo)  // poda
    const sol = frontera.find(esSolucion)
    if (sol) return sol
  }
  return null
}
