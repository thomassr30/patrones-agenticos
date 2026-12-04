POLITICA = {"leer_logs": "auto", "comprimir_logs": "auto",
            "borrar": "aprobar", "enviar_correo_externo": "aprobar",
            "deploy_prod": "aprobar", "ejecutar_sql_ddl": "prohibido"}

def ejecutar_con_gate(call, usuario):
    nivel = POLITICA.get(call.name, "aprobar")     # por defecto: pedir
    if nivel == "prohibido":
        return {"error": "Acción no permitida por política"}
    if nivel == "aprobar":
        resumen = describir_efecto(call)            # "214 archivos, 38 GB"
        ok = pedir_aprobacion(usuario, call.name, call.input, resumen)
        auditoria.log(call, aprobado=ok, por=usuario)
        if not ok:
            return {"rechazado": True, "motivo": ok.comentario}
    return TOOLS[call.name](**call.input)
