from collections import Counter
from concurrent.futures import ThreadPoolExecutor

def self_consistency(pregunta, n=5, umbral=0.6):
    with ThreadPoolExecutor(n) as ex:
        resp = list(ex.map(lambda _: llm(pregunta, temperature=0.9), range(n)))
    votos = Counter(normalizar(extraer_final(r)) for r in resp)
    ganador, k = votos.most_common(1)[0]
    confianza = k / n
    if confianza < umbral:
        return escalar(pregunta, votos)      # ver Escalation / Fallback
    return ganador, confianza
