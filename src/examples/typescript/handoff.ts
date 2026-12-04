interface Agent { name: string; instructions: string; tools: AgentTool[] }
interface AgentTool extends Tool { run: (input: Record<string, unknown>) => Promise<unknown> }
interface Handoff { handoff: Agent }

const isHandoff = (x: unknown): x is Handoff => typeof x === 'object' && x !== null && 'handoff' in x

const facturacion: Agent = { name: 'Facturación', instructions: '...', tools: [refacturar] }
const soporte: Agent = { name: 'Soporte', instructions: '...', tools: [resetPassword] }

const transferToFacturacion: AgentTool = {
  name: 'transfer_to_facturacion',
  description: 'Úsala si el usuario habla de cobros, facturas o pagos.',
  input_schema: { type: 'object', properties: {} },
  run: async (): Promise<Handoff> => ({ handoff: facturacion }),   // devolver un agente = handoff
}
soporte.tools.push(transferToFacturacion)

export async function run(agente: Agent, msgs: Msg[]): Promise<{ agente: Agent; texto: string }> {
  while (true) {
    const r = await llm([{ role: 'system', content: agente.instructions }, ...msgs], { tools: agente.tools })
    for (const call of r.toolCalls) {
      const out = await agente.tools.find((t) => t.name === call.name)!.run(call.input)
      if (isHandoff(out)) agente = out.handoff     // cambia el agente activo
      else msgs.push({ role: 'tool', content: out })
    }
    if (r.stopReason !== 'tool_use') return { agente, texto: r.text }
  }
}
