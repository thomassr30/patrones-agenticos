interface Pendiente { tarea: string; responsable: string | null; fecha?: string }
interface Acta { acuerdos: string[]; pendientes: Pendiente[] }

export async function cadena(transcripcion: string): Promise<string> {
  // Paso 1: extraer estructura (ActaSchema: esquema Zod de Acta)
  let datos: Acta = await llm([EXTRAER, transcripcion], { schema: ActaSchema })
  // Gate 1: validación programática (no otro LLM)
  if (!datos.pendientes.length || datos.pendientes.some((p) => !p.responsable)) {
    datos = await llm([`${EXTRAER}\nFaltan responsables, revisa.`, transcripcion],
                      { schema: ActaSchema })            // 1 reintento
  }
  // Paso 2: redactar
  const correo = (await llm([REDACTAR, JSON.stringify(datos)])).text
  // Gate 2
  const faltan = datos.pendientes.filter((p) => !correo.includes(p.tarea))
  if (faltan.length) {
    throw new GateError(`Correo omite: ${faltan.map((p) => p.tarea).join(', ')}`)
  }
  return correo
}
