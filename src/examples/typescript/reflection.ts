interface Critica { aprobado: boolean; problemas: string[] }

const RUBRICA = `Evalúa el código contra:
1. ¿Pasa todos los tests? (pega la salida de los tests)
2. ¿Maneja entradas vacías o malformadas?
3. ¿Tiene efectos secundarios?
Responde JSON: {"aprobado": bool, "problemas": [..]}`

export async function reflection(tarea: string, maxIter = 4): Promise<string> {
  let borrador = (await llm(`Resuelve: ${tarea}`)).text
  for (let i = 0; i < maxIter; i++) {
    const senal = await correrTests(borrador)              // señal OBJETIVA primero
    const critica: Critica = await llm(
      `${RUBRICA}\nCódigo:\n${borrador}\nTests:\n${senal.salida}`, { schema: CriticaSchema })
    if (critica.aprobado && senal.ok) return borrador
    borrador = (await llm(
      `Corrige estos problemas: ${critica.problemas.join('; ')}\n${borrador}`)).text
  }
  return borrador  // mejor esfuerzo; márcalo como no verificado
}
