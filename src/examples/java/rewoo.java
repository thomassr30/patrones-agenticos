class ReWOO {
    static final String PLANNER = """
        Escribe un plan. Cada paso: 'Plan: <razón>' y '#En = herramienta[entrada]'.
        Puedes usar #E anteriores dentro de entradas. Herramientas: %s
        """;
    static final Pattern VAR = Pattern.compile("#E\\d+");

    String rewoo(Llm llm, String pregunta) {
        String plan = llm.call(Req.of(PLANNER.formatted(TOOLS_DESC) + pregunta)).text();  // llamada 1
        Map<String, String> evid = new LinkedHashMap<>();
        for (PasoPlan s : parsePlan(plan)) {                                           // sin LLM
            String entrada = VAR.matcher(s.arg()).replaceAll(m -> Matcher.quoteReplacement(evid.get(m.group())));
            evid.put(s.variable(), TOOLS_BY_NAME.get(s.tool()).apply(entrada));
        }
        return llm.call(Req.of("Pregunta: " + pregunta + "\nPlan: " + plan
            + "\nEvidencias: " + evid + "\nResponde usando solo las evidencias.")).text();  // llamada 2
    }
}
