interface PasoPlan { variable: string; tool: string; arg: string }   // #E1 = buscar[...]

const PLANNER = (tools: string) => `Escribe un plan. Cada paso: 'Plan: <razón>' y '#En = herramienta[entrada]'.
Puedes usar #E anteriores dentro de entradas. Herramientas: ${tools}`

export async function rewoo(pregunta: string): Promise<string> {
  const plan = (await llm(PLANNER(TOOLS_DESC) + pregunta)).text            // llamada 1
  const evid: Record<string, string> = {}
  for (const { variable, tool, arg } of parsePlan(plan) as PasoPlan[]) {   // sin LLM
    const entrada = arg.replace(/#E\d+/g, (m) => evid[m] ?? '')
    evid[variable] = await TOOLS_BY_NAME[tool](entrada)
  }
  return (await llm(`Pregunta: ${pregunta}\nPlan: ${plan}\n` +
    `Evidencias: ${JSON.stringify(evid)}\nResponde usando solo las evidencias.`)).text  // llamada 2
}
