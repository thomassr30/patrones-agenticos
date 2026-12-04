import asyncio

REVISORES = {"seguridad": P_SEG, "rendimiento": P_REND, "estilo": P_ESTILO}

async def revisar(diff):
    tareas = [allm(p + diff) for p in REVISORES.values()]          # sectioning
    res = await asyncio.wait_for(asyncio.gather(*tareas), timeout=60)
    hallazgos = dict(zip(REVISORES, res))
    # Las ramas no se conocen: la síntesis resuelve contradicciones
    return await allm("Fusiona estos hallazgos. Si se contradicen, prioriza "
                      "seguridad > rendimiento > estilo:\n" + json.dumps(hallazgos))
