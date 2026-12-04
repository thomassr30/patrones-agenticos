TOOLS = [buscar_documentos, consultar_sql, buscar_web]

SISTEMA = """Responde SOLO con información recuperada y cita la fuente.
Si los resultados no responden la pregunta, reformula con términos técnicos
o cambia de fuente. Si tras 3 intentos no hay respaldo, dilo."""

def agentic_rag(pregunta):
    return react(SISTEMA + pregunta, tools=TOOLS, max_pasos=6)

def buscar_documentos(query: str, k: int = 5):
    hits = vector_store.search(query, k=k)
    return [{"id": h.id, "fuente": h.meta["doc"], "score": round(h.score, 2),
             "texto": h.text[:800]} for h in hits]
