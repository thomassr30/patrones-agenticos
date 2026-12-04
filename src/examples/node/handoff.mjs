const soporte = { name: 'Soporte', instructions: '...', tools: [resetPassword] }
const facturacion = { name: 'Facturación', instructions: '...', tools: [refacturar] }

const transferToFacturacion = tool({
  name: 'transfer_to_facturacion',
  description: 'Úsala si el usuario habla de cobros, facturas o pagos.',
  run: () => ({ handoff: facturacion }),          // devolver un agente = handoff
})
soporte.tools.push(transferToFacturacion)
const triage = { name: 'Triage', instructions: '...', tools: [transferToSoporte, transferToFacturacion] }

export async function run(agente, msgs) {
  while (true) {
    const r = await llm([agente.instructions, ...msgs], { tools: agente.tools })
    for (const call of r.toolCalls) {
      const out = await ejecutar(call)
      if (out?.handoff) agente = out.handoff      // cambia el agente activo
    }
    if (r.stopReason !== 'tool_use') return { agente, texto: r.text }
  }
}
