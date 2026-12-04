PLAN_PROMPT = """Descompón el objetivo en pasos. Devuelve JSON:
{"pasos": [{"id": 1, "accion": "...", "depende_de": [], "hecho_si": "..."}]}
Máximo 7 pasos. Objetivo: {objetivo}"""

def planificar(objetivo):
    plan = json.loads(llm(PLAN_PROMPT.format(objetivo=objetivo)))
    return orden_topologico(plan["pasos"])

def ejecutar(objetivo):
    pasos = planificar(objetivo)
    resultados = {}
    for p in pasos:
        ctx = {d: resultados[d] for d in p["depende_de"]}
        resultados[p["id"]] = ejecutar_paso(p, ctx)
        if not cumple(p["hecho_si"], resultados[p["id"]]):
            pasos = replanificar(objetivo, resultados)   # solo lo pendiente
    return sintetizar(resultados)
