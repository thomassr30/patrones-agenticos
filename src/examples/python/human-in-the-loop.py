def emitir_certificados(run_id):
    estado = checkpoints.load(run_id) or {"paso": "generar"}
    if estado["paso"] == "generar":
        estado["borradores"] = [generar(r) for r in resultados_validados()]
        estado["paso"] = "revision"
        checkpoints.save(run_id, estado)
        notificar_revisor(run_id, estado["borradores"])
        return "PAUSADO"                         # el proceso termina aquí
    if estado["paso"] == "revision":
        decision = revisiones.get(run_id)        # llega por webhook/UI
        for idx, nota in decision.correcciones.items():
            estado["borradores"][idx] = corregir(estado["borradores"][idx], nota)
        estado["paso"] = "firmar"
        checkpoints.save(run_id, estado)
    if estado["paso"] == "firmar":
        firmar_y_enviar(estado["borradores"])    # idempotente por run_id
