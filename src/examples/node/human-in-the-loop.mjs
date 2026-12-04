export async function emitirCertificados(runId) {
  const estado = (await checkpoints.load(runId)) ?? { paso: 'generar' }
  if (estado.paso === 'generar') {
    estado.borradores = await Promise.all((await resultadosValidados()).map(generar))
    estado.paso = 'revision'
    await checkpoints.save(runId, estado)
    await notificarRevisor(runId, estado.borradores)
    return 'PAUSADO'                                // el proceso termina aquí
  }
  if (estado.paso === 'revision') {
    const decision = await revisiones.get(runId)    // llega por webhook/UI
    for (const [idx, nota] of Object.entries(decision.correcciones)) {
      estado.borradores[idx] = await corregir(estado.borradores[idx], nota)
    }
    estado.paso = 'firmar'
    await checkpoints.save(runId, estado)
  }
  if (estado.paso === 'firmar') {
    await firmarYEnviar(estado.borradores)          // idempotente por runId
  }
}
