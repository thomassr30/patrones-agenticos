import re
RUT   = re.compile(r"\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
INYECCION = re.compile(r"ignora (tus|las) instrucciones|system prompt|actúa como", re.I)

def guard_entrada(texto):
    if INYECCION.search(texto):
        raise Bloqueado("posible inyección de prompt")
    if not clasificador_dominio(texto).en_dominio:      # modelo pequeño
        raise Bloqueado("fuera de dominio")
    return RUT.sub("[RUT]", texto)                     # no enviar PII al proveedor

def guard_salida(texto, schema):
    datos = schema.model_validate_json(texto)          # lanza si no cumple
    limpio = EMAIL.sub("[EMAIL]", texto)
    for cita in extraer_citas(limpio):
        assert cita in documentos_recuperados, "cita inventada"
    return limpio

def responder(entrada):
    return guard_salida(llm(guard_entrada(entrada)), RespuestaSchema)
