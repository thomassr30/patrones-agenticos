def orquestador(tarea, max_rondas=8):
    ledger = {"tarea": tarea, "hecho": [], "pendiente": []}
    for ronda in range(max_rondas):
        plan = llm_grande(f"Estado: {ledger}\n¿Qué subtareas lanzar ahora? "
                          "JSON [{tipo, instruccion}] o [] si terminaste.")
        if not plan.subtareas:
            break
        with ThreadPoolExecutor() as ex:
            res = ex.map(lambda s: WORKERS[s.tipo](s.instruccion), plan.subtareas)
        ledger["hecho"] += [resumir(r, 500) for r in res]   # solo resúmenes
    return llm_grande(f"Sintetiza la respuesta final: {ledger}")
