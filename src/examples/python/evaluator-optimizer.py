RUBRICA = [
  ("contexto",      "¿Explica el problema que motivó la decisión?"),
  ("alternativas",  "¿Nombra al menos una alternativa y por qué se descartó?"),
  ("consecuencias", "¿Incluye una consecuencia negativa o trade-off?")]

def evaluator_optimizer(tarea, max_iter=4, umbral=6):
    propuesta = llm(OPTIMIZER, tarea)
    for i in range(max_iter):
        ev = llm(EVALUATOR.format(rubrica=RUBRICA), propuesta,
                 response_format=Evaluacion)      # {puntos, por_criterio, corregir}
        if ev.puntos >= umbral:
            return propuesta
        propuesta = llm(OPTIMIZER, f"{tarea}\nCorrige SOLO esto: {ev.corregir}"
                                    f"\nVersión anterior:\n{propuesta}")
    return propuesta, ev   # devuelve también la última evaluación
