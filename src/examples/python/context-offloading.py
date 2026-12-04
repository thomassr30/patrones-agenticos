LIMITE = 4000  # caracteres que se devuelven directo

def con_offloading(tool_fn):
    def wrapper(**kwargs):
        out = tool_fn(**kwargs)
        texto = out if isinstance(out, str) else json.dumps(out, default=str)
        if len(texto) <= LIMITE:
            return texto
        ruta = WORK / f"{tool_fn.__name__}_{uuid4().hex[:6]}.txt"
        ruta.write_text(texto)
        return (f"Salida de {len(texto):,} caracteres guardada en {ruta}. "
                f"Extracto:\n{texto[:800]}\n…\n"
                "Usa leer_archivo(ruta, desde, hasta) o buscar_en_archivo().")
    return wrapper

sql = con_offloading(sql)

SISTEMA += """Mantén /work/PLAN.md y /work/NOTAS.md actualizados.
Antes de continuar una tarea, léelos."""
