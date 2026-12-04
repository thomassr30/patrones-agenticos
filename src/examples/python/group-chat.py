agentes = {"arquitecto": P_ARQ, "seguridad": P_SEG, "negocio": P_NEG}

def group_chat(tema, max_turnos=10):
    hilo = [("moderador", tema)]
    for turno in range(max_turnos):
        quien = llm_pequeño(f"¿Quién debe hablar ahora? {list(agentes)}\n"
                            f"Hilo: {hilo[-6:]}")            # selector LLM
        msg = llm(agentes[quien], hilo)
        hilo.append((quien, msg))
        if "DECISIÓN:" in msg:                            # término explícito
            return hilo
        if es_cortesia_vacia(hilo[-3:]):                  # antibucle
            hilo.append(("moderador", "Sin acuerdos vacíos: lista condiciones "
                                      "verificables o un desacuerdo concreto."))
    return resumir_desacuerdos(hilo)
