const REVISORES: Record<string, string> = { seguridad: P_SEG, rendimiento: P_REND, estilo: P_ESTILO }

export async function revisar(diff: string): Promise<string> {
  const entradas = Object.entries(REVISORES)
  const res = await Promise.all(                                    // sectioning
    entradas.map(([, prompt]) => llm(prompt + diff, { signal: AbortSignal.timeout(60_000) })))
  const hallazgos = Object.fromEntries(entradas.map(([nombre], i) => [nombre, res[i].text]))
  // Las ramas no se conocen: la síntesis resuelve contradicciones
  return (await llm('Fusiona estos hallazgos. Si se contradicen, prioriza ' +
                    'seguridad > rendimiento > estilo:\n' + JSON.stringify(hallazgos))).text
}
