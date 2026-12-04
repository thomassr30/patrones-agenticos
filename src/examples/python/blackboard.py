AGENTES = [
  ("EXTRAIDO",  agente_validacion),
  ("VALIDADO",  agente_informe),
  ("ALERTA",    agente_alertas)]

def ciclo():
    while True:
        for estado, agente in AGENTES:
            # tomar una tarea de forma atómica para evitar doble trabajo
            item = db.execute("""UPDATE pizarra SET tomado_por=%s
                WHERE id = (SELECT id FROM pizarra WHERE estado=%s
                            AND tomado_por IS NULL LIMIT 1 FOR UPDATE SKIP LOCKED)
                RETURNING *""", (agente.__name__, estado))
            if item:
                nuevo = agente(item)               # puede llamar a un LLM
                db.update(item.id, estado=nuevo.estado, datos=nuevo.datos,
                          tomado_por=None)
        time.sleep(1)
