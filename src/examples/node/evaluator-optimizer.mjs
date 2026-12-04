const RUBRICA = [
  ['contexto', '¿Explica el problema que motivó la decisión?'],
  ['alternativas', '¿Nombra al menos una alternativa y por qué se descartó?'],
  ['consecuencias', '¿Incluye una consecuencia negativa o trade-off?'],
]

export async function evaluatorOptimizer(tarea, maxIter = 4, umbral = 6) {
  let propuesta = (await llm([OPTIMIZER, tarea])).text
  let ev
  for (let i = 0; i < maxIter; i++) {
    ev = await llm([EVALUATOR(RUBRICA), propuesta], { schema: Evaluacion })  // { puntos, corregir }
    if (ev.puntos >= umbral) return { propuesta, ev }
    propuesta = (await llm([OPTIMIZER, `${tarea}\nCorrige SOLO esto: ${ev.corregir}` +
                                       `\nVersión anterior:\n${propuesta}`])).text
  }
  return { propuesta, ev }   // devuelve también la última evaluación
}
