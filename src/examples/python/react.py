def react(pregunta, tools=TOOLS, max_pasos=10, on_step=None):
    historial = [f"Pregunta: {pregunta}"]        # contexto nuevo en cada llamada
    for paso in range(max_pasos):               # condición de término dura
        r = llm(SISTEMA_REACT + "\n".join(historial), tools=tools)
        historial.append(f"Thought: {r.thought}")
        if r.final_answer:
            return r.final_answer
        if on_step:
            on_step(r, r.costo)                 # p. ej. el circuit breaker (Termination)
        obs = ejecutar(r.action, r.args)
        historial.append(f"Action: {r.action}({r.args})")
        historial.append(f"Observation: {recortar(obs, 2000)}")
    return escalar("ReAct agotó los pasos", historial)
