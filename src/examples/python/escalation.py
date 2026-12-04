def clasificar(texto):
    for modelo in ["modelo-principal", "modelo-alternativo"]:
        try:
            r = con_reintentos(lambda: llm(texto, model=modelo), n=2, backoff=2)
            if r.confianza >= 0.75:
                return r.categoria, f"llm:{modelo}"
            log.info("confianza baja", modelo=modelo, conf=r.confianza)
        except (Timeout, Overloaded, RateLimit) as e:
            log.warning("fallo técnico", modelo=modelo, error=str(e))
    if (cat := reglas_exactas(texto)):                  # determinista
        return cat, "regla"
    cola_humana.put({"texto": texto, "intentos": log.contexto()})
    return "pendiente", "humano"
