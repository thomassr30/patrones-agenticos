# pip install opentelemetry-api opentelemetry-sdk   (más el exportador de tu backend)
from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

tracer = trace.get_tracer("asistente-lab")


def llm_con_traza(prompt, model="modelo-principal", **kw):
    # Atributos gen_ai.*: convenciones semánticas de OpenTelemetry para IA generativa
    with tracer.start_as_current_span(f"chat {model}") as span:
        span.set_attribute("gen_ai.operation.name", "chat")
        span.set_attribute("gen_ai.request.model", model)
        try:
            r = llm(prompt, model=model, **kw)
        except Exception as e:
            span.record_exception(e)
            span.set_status(Status(StatusCode.ERROR))
            raise
        span.set_attribute("gen_ai.usage.input_tokens", r.usage.input_tokens)
        span.set_attribute("gen_ai.usage.output_tokens", r.usage.output_tokens)
        span.set_attribute("app.costo_usd", costo(model, r.usage))   # atributo propio
        return r


def herramienta_con_traza(nombre, fn, **args):
    with tracer.start_as_current_span(f"execute_tool {nombre}") as span:
        span.set_attribute("gen_ai.operation.name", "execute_tool")
        span.set_attribute("gen_ai.tool.name", nombre)
        return fn(**args)
