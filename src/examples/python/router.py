CATEGORIAS = {
  "soporte":     "Errores, caídas, accesos, problemas técnicos del sistema.",
  "facturacion": "Cobros, pagos, notas de crédito, órdenes de compra.",
  "normativa":   "Procedimientos, plazos legales, requisitos de muestras.",
  "otro":        "Cualquier otra cosa."}

def router(consulta):
    r = llm_pequeño(f"Clasifica en una de {list(CATEGORIAS)}.\n"
                    f"Definiciones: {CATEGORIAS}\nConsulta: {consulta}",
                    response_format=Clasificacion)   # {categoria, confianza}
    if r.confianza < 0.7:
        r.categoria = "otro"
    return ESPECIALISTAS[r.categoria](consulta)      # el router se retira
