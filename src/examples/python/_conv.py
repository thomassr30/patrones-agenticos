# Convenciones usadas en todos los ejemplos del curso (Python 3.11+)
def llm(prompt_o_mensajes, tools=None, model="modelo-principal",
        temperature=0.0, response_format=None):
    """Una llamada a un LLM (Anthropic, OpenAI, Azure OpenAI, local...).
    Devuelve un objeto con .text, .tool_calls, .stop_reason
    o, si se pasa response_format (Pydantic), un objeto validado."""
    ...

llm_grande = lambda *a, **k: llm(*a, model="modelo-razonamiento", **k)
llm_pequeño = lambda *a, **k: llm(*a, model="modelo-rapido", **k)
