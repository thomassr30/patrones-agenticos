def react(pregunta, max_pasos=10):
    historial = [f"Pregunta: {pregunta}"]
    for paso in range(max_pasos):               # condición de término dura
        r = llm(SISTEMA_REACT + "\n".join(historial), tools=TOOLS)
        historial.append(f"Thought: {r.thought}")
        if r.final_answer:
            return r.final_answer
        obs = ejecutar(r.action, r.args)
        historial.append(f"Action: {r.action}({r.args})")
        historial.append(f"Observation: {recortar(obs, 2000)}")
    return escalar("ReAct agotó los pasos", historial)
