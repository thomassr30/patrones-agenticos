def lanzar_subagente(objetivo, tools, max_palabras=300):
    sub_ctx = [{"role": "user", "content":
        f"{objetivo}\nResponde en ≤{max_palabras} palabras con rutas y "
        "líneas concretas. No incluyas contenido completo de archivos."}]
    resultado = react_loop(sub_ctx, tools=tools, max_pasos=25)  # su propia ventana
    return resultado.final_text        # el sub_ctx se descarta

# Expuesto al agente principal como una herramienta más:
TOOLS_PRINCIPAL = [editar_archivo, correr_tests,
    tool(lanzar_subagente, desc="Úsala para exploraciones que leerían muchos archivos")]
