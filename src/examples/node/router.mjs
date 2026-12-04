const CATEGORIAS = {
  soporte: 'Errores, caídas, accesos, problemas técnicos del sistema.',
  facturacion: 'Cobros, pagos, notas de crédito, órdenes de compra.',
  normativa: 'Procedimientos, plazos legales, requisitos de muestras.',
  otro: 'Cualquier otra cosa.',
}

export async function router(consulta) {
  const r = await llmPequeno(
    `Clasifica en una de ${Object.keys(CATEGORIAS)}.\n` +
    `Definiciones: ${JSON.stringify(CATEGORIAS)}\nConsulta: ${consulta}`,
    { schema: Clasificacion })                  // { categoria, confianza }
  const categoria = r.confianza < 0.7 ? 'otro' : r.categoria
  return ESPECIALISTAS[categoria](consulta)     // el router se retira
}
