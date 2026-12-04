JUEZ = """Evalúa la RESPUESTA frente a la REFERENCIA.
Fidelidad (1-5): 5 = todo lo afirmado está en la referencia;
                 3 = un detalle no respaldado; 1 = contradice la referencia.
Primero razona en 'analisis', luego da 'puntaje'. JSON."""

def test_calidad():
    casos = cargar("evals/casos.jsonl")
    puntajes = []
    for c in casos:
        salida = sistema(c["entrada"])
        v = llm(JUEZ, {"respuesta": salida, "referencia": c["referencia"]},
                model="modelo-juez", temperature=0, response_format=Veredicto)
        puntajes.append(v.puntaje)
    media = sum(puntajes) / len(puntajes)
    assert media >= 4.3, f"Regresión de fidelidad: {media:.2f}"
