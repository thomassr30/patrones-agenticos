const PLANNER = (tools) => `Escribe un plan. Cada paso: 'Plan: <razón>' y '#En = herramienta[entrada]'.
Puedes usar #E anteriores dentro de entradas. Herramientas: ${tools}`

export async function rewoo(pregunta) {
  const plan = (await llm(PLANNER(TOOLS_DESC) + pregunta)).text        // llamada 1
  const evid = {}
  for (const { variable, tool, arg } of parsePlan(plan)) {             // sin LLM
    const entrada = arg.replace(/#E\d+/g, (m) => String(evid[m]))
    evid[variable] = await TOOLS[tool](entrada)
  }
  return (await llm(`Pregunta: ${pregunta}\nPlan: ${plan}\n` +
    `Evidencias: ${JSON.stringify(evid)}\nResponde usando solo las evidencias.`)).text  // llamada 2
}
