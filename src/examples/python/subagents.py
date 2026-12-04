def lanzar_subagente(objetivo, tools, max_palabras=300):
    instruccion = (f"{objetivo}\nResponde en ≤{max_palabras} palabras con rutas y "
                   "líneas concretas. No incluyas contenido completo de archivos.")
    # react() arranca con un historial vacío: es una ventana de contexto propia
    return react(instruccion, tools=tools, max_pasos=25)   # al principal solo llega el resumen

# Expuesto al agente principal como una herramienta más:
TOOLS_PRINCIPAL = [editar_archivo, correr_tests,
    tool(lanzar_subagente, desc="Úsala para exploraciones que leerían muchos archivos")]
