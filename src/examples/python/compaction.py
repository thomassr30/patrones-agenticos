UMBRAL = 0.75
RESUMEN = """Resume la conversación para continuar el trabajo. Conserva:
objetivo, decisiones y su porqué, archivos modificados, errores encontrados,
pendientes. Omite exploración que no llevó a nada."""

def compactar(msgs, ventana):
    if tokens(msgs) < UMBRAL * ventana:
        return msgs
    sistema, cuerpo, recientes = msgs[0], msgs[1:-8], msgs[-8:]
    # 1) pruning barato: salidas de herramientas viejas
    cuerpo = [podar(m) if m["role"] == "tool" else m for m in cuerpo]
    if tokens([sistema, *cuerpo, *recientes]) < UMBRAL * ventana:
        return [sistema, *cuerpo, *recientes]
    # 2) compaction: resumen del tramo antiguo
    resumen = llm(RESUMEN, cuerpo)
    return [sistema, {"role": "user", "content": f"[Resumen previo]\n{resumen}"},
            *recientes]
