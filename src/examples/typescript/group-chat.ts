type Rol = 'arquitecto' | 'seguridad' | 'negocio'
type Turno = [quien: Rol | 'moderador', msg: string]

const agentes: Record<Rol, string> = { arquitecto: P_ARQ, seguridad: P_SEG, negocio: P_NEG }

export async function groupChat(tema: string, maxTurnos = 10): Promise<Turno[] | string> {
  const hilo: Turno[] = [['moderador', tema]]
  for (let turno = 0; turno < maxTurnos; turno++) {
    const quien = (await llmPequeno(`¿Quién debe hablar ahora? ${Object.keys(agentes)}\n` +
                                    `Hilo: ${JSON.stringify(hilo.slice(-6))}`)).text.trim() as Rol  // selector LLM
    const msg = (await llm([agentes[quien], JSON.stringify(hilo)])).text
    hilo.push([quien, msg])
    if (msg.includes('DECISIÓN:')) return hilo                     // término explícito
    if (esCortesiaVacia(hilo.slice(-3))) {                         // antibucle
      hilo.push(['moderador', 'Sin acuerdos vacíos: lista condiciones ' +
                              'verificables o un desacuerdo concreto.'])
    }
  }
  return resumirDesacuerdos(hilo)
}
