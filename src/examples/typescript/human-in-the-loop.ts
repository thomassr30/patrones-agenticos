type PasoFlujo = 'generar' | 'revision' | 'firmar'
interface Estado { paso: PasoFlujo; borradores: Certificado[] }
interface Decision { correcciones: Record<number, string> }

export async function emitirCertificados(runId: string): Promise<'PAUSADO' | 'ENVIADO' | PasoFlujo> {
  const estado: Estado = (await checkpoints.load(runId)) ?? { paso: 'generar', borradores: [] }
  if (estado.paso === 'generar') {
    estado.borradores = await Promise.all((await resultadosValidados()).map(generar))
    estado.paso = 'revision'
    await checkpoints.save(runId, estado)
    await notificarRevisor(runId, estado.borradores)
    return 'PAUSADO'                                // el proceso termina aquí
  }
  if (estado.paso === 'revision') {
    const decision: Decision = await revisiones.get(runId)    // llega por webhook/UI
    for (const [idx, nota] of Object.entries(decision.correcciones)) {
      estado.borradores[Number(idx)] = await corregir(estado.borradores[Number(idx)], nota)
    }
    estado.paso = 'firmar'
    await checkpoints.save(runId, estado)
  }
  if (estado.paso === 'firmar') {
    await firmarYEnviar(runId, estado.borradores)   // idempotente por runId
    return 'ENVIADO'
  }
  return estado.paso
}
