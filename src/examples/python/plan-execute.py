def plan_and_execute(objetivo):
    plan = llm_grande(f"Plan en pasos numerados para: {objetivo}").pasos
    hechos = []
    while plan:
        paso = plan.pop(0)
        res = llm_pequeño(f"Ejecuta: {paso}\nContexto: {hechos[-3:]}", tools=TOOLS)
        hechos.append((paso, res))
        if res.error or desvio(paso, res):
            plan = llm_grande(f"Objetivo: {objetivo}\nHecho: {hechos}\n"
                              f"Falló: {paso}. Replanifica lo pendiente.").pasos
    return llm_grande(f"Sintetiza: {hechos}")
