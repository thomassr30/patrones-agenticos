TOOLS = [{
  "name": "get_tipo_cambio",
  "description": "Devuelve el valor del dólar observado para una fecha. "
                 "Úsala siempre que pregunten por tipo de cambio actual.",
  "input_schema": {"type": "object",
    "properties": {"moneda": {"type": "string", "enum": ["USD", "EUR"]},
                   "fecha":  {"type": "string", "description": "YYYY-MM-DD u 'hoy'"}},
    "required": ["moneda"]}
}]

REGISTRY = {"get_tipo_cambio": get_tipo_cambio, "calcular": calcular}

def run(user_msg):
    msgs = [{"role": "user", "content": user_msg}]
    while True:
        r = llm(msgs, tools=TOOLS)
        if r.stop_reason != "tool_use":
            return r.text                       # respuesta final
        msgs.append({"role": "assistant", "content": r.content})
        results = []
        for call in r.tool_calls:
            fn = REGISTRY[call.name]            # nunca eval() del nombre
            out = fn(**validar(call.input))     # validar antes de ejecutar
            results.append({"type": "tool_result",
                            "tool_use_id": call.id, "content": str(out)})
        msgs.append({"role": "user", "content": results})
