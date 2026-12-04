SISTEMA = """Responde con un bloque python. Funciones disponibles:
jira.buscar(jql) -> list[Ticket], jira.cerrar(id, motivo), print().
Para terminar, escribe FINAL: <respuesta>."""

def codeact(tarea, max_iter=6):
    ctx = [tarea]
    for _ in range(max_iter):
        r = llm(SISTEMA, ctx)
        if r.startswith("FINAL:"):
            return r[6:]
        code = extraer_bloque(r)
        out = sandbox.run(code, timeout=20, network=False,
                          mem_mb=512, allowed_modules=["json", "re"])
        ctx += [r, f"Salida:\n{out.stdout[-3000:]}\n{out.stderr[-1000:]}"]
    return "Sin resultado en el límite de iteraciones"
