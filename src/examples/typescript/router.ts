const CATEGORIAS = {
  soporte: 'Errores, caídas, accesos, problemas técnicos del sistema.',
  facturacion: 'Cobros, pagos, notas de crédito, órdenes de compra.',
  normativa: 'Procedimientos, plazos legales, requisitos de muestras.',
  otro: 'Cualquier otra cosa.',
} as const

type Categoria = keyof typeof CATEGORIAS
interface Clasificacion { categoria: Categoria; confianza: number }

const ESPECIALISTAS: Record<Categoria, (consulta: string) => Promise<string>> = {
  soporte: agenteSoporte, facturacion: agenteFacturacion, normativa: agenteNormativa, otro: respuestaGeneral,
}

export async function router(consulta: string): Promise<string> {
  const r: Clasificacion = await llmPequeno(
    `Clasifica en una de ${Object.keys(CATEGORIAS)}.\n` +
    `Definiciones: ${JSON.stringify(CATEGORIAS)}\nConsulta: ${consulta}`,
    { schema: ClasificacionSchema })
  const categoria: Categoria = r.confianza < 0.7 ? 'otro' : r.categoria
  return ESPECIALISTAS[categoria](consulta)     // el router se retira
}
