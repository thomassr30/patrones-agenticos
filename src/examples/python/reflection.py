RUBRICA = """Evalúa el código contra:
1. ¿Pasa todos los tests? (pega la salida de pytest)
2. ¿Maneja entradas vacías o malformadas?
3. ¿Tiene efectos secundarios?
Responde JSON: {"aprobado": bool, "problemas": [..]}"""

def reflection(tarea, max_iter=4):
    borrador = llm(f"Resuelve: {tarea}")
    for i in range(max_iter):
        señal = correr_tests(borrador)          # señal OBJETIVA primero
        critica = json.loads(llm(RUBRICA + f"\nCódigo:\n{borrador}\nTests:\n{señal}"))
        if critica["aprobado"] and señal.ok:
            return borrador
        borrador = llm(f"Corrige estos problemas: {critica['problemas']}\n{borrador}")
    return borrador  # mejor esfuerzo; márcalo como no verificado
