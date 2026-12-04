soporte = Agent(name="Soporte", instructions="...", tools=[reset_password])
facturacion = Agent(name="Facturación", instructions="...", tools=[refacturar])

def transfer_to_facturacion():
    """Úsala si el usuario habla de cobros, facturas o pagos."""
    return facturacion                       # devolver un Agent = handoff

soporte.tools.append(transfer_to_facturacion)
triage = Agent(name="Triage", tools=[transfer_to_soporte, transfer_to_facturacion])

def run(agente, msgs):
    while True:
        r = llm(agente.instructions, msgs, tools=agente.tools)
        for call in r.tool_calls:
            out = ejecutar(call)
            if isinstance(out, Agent):
                agente = out                 # cambia el agente activo
        if r.es_final:
            return agente, r.text
