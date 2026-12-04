def tree_of_thoughts(problema, profundidad=3, k=3, b=2):
    frontera = [problema]                       # estados parciales
    for nivel in range(profundidad):
        candidatos = []
        for estado in frontera:
            for idea in llm_n(f"Propón {k} siguientes pasos:\n{estado}", n=k):
                nuevo = estado + "\n" + idea
                score = valorar(llm(f"¿Este estado puede llegar a la solución? "
                                    f"(seguro/quizás/imposible)\n{nuevo}"))
                candidatos.append((score, nuevo))
        frontera = [s for _, s in sorted(candidatos, reverse=True)[:b]]  # poda
        for s in frontera:
            if es_solucion(s):
                return s
    return None
