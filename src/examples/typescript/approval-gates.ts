type Nivel = 'auto' | 'aprobar' | 'prohibido'

const POLITICA: Record<string, Nivel> = {
  leer_logs: 'auto', comprimir_logs: 'auto',
  borrar: 'aprobar', enviar_correo_externo: 'aprobar',
  deploy_prod: 'aprobar', ejecutar_sql_ddl: 'prohibido',
}

type Resultado = unknown | { error: string } | { rechazado: true; motivo: string }

export async function ejecutarConGate(call: ToolCall, usuario: string): Promise<Resultado> {
  const nivel: Nivel = POLITICA[call.name] ?? 'aprobar'   // por defecto: pedir
  if (nivel === 'prohibido') return { error: 'Acción no permitida por política' }
  if (nivel === 'aprobar') {
    const resumen = await describirEfecto(call)           // "214 archivos, 38 GB"
    const ok = await pedirAprobacion(usuario, call.name, call.input, resumen)
    await auditoria.log(call, { aprobado: ok.aprobado, por: usuario })
    if (!ok.aprobado) return { rechazado: true, motivo: ok.comentario }
  }
  return TOOLS[call.name](call.input)
}
