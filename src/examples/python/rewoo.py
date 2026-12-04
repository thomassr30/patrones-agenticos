PLANNER = """Escribe un plan. Cada paso: 'Plan: <razón>' y '#En = herramienta[entrada]'.
Puedes usar #E anteriores dentro de entradas. Herramientas: {tools}"""

def rewoo(pregunta):
    plan = llm(PLANNER.format(tools=TOOLS_DESC) + pregunta)        # llamada 1
    evid = {}
    for var, tool, arg in parse_plan(plan):                       # sin LLM
        arg = re.sub(r"#E\d+", lambda m: str(evid[m.group()]), arg)
        evid[var] = TOOLS[tool](arg)
    return llm(f"Pregunta: {pregunta}\nPlan: {plan}\nEvidencias: {evid}\n"
               "Responde usando solo las evidencias.")              # llamada 2
