def cadena(transcripcion):
    # Paso 1: extraer estructura
    datos = llm(EXTRAER, transcripcion, response_format=ActaSchema)
    # Gate 1: validación programática (no otro LLM)
    if not datos.pendientes or any(p.responsable is None for p in datos.pendientes):
        datos = llm(EXTRAER + "\nFaltan responsables, revisa.", transcripcion,
                    response_format=ActaSchema)          # 1 reintento
    # Paso 2: redactar
    correo = llm(REDACTAR, datos.model_dump_json())
    # Gate 2
    faltan = [p.tarea for p in datos.pendientes if p.tarea not in correo]
    if faltan:
        raise GateError(f"Correo omite: {faltan}")
    return correo
