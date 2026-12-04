class Router {
    static final Map<String, String> CATEGORIAS = Map.of(
        "soporte", "Errores, caídas, accesos, problemas técnicos del sistema.",
        "facturacion", "Cobros, pagos, notas de crédito, órdenes de compra.",
        "normativa", "Procedimientos, plazos legales, requisitos de muestras.",
        "otro", "Cualquier otra cosa.");

    record Clasificacion(String categoria, double confianza) {}

    String router(Llm llm, String consulta) {
        Clasificacion c = llm.call(Req.of("Clasifica en una de " + CATEGORIAS.keySet()
                + ".\nDefiniciones: " + CATEGORIAS + "\nConsulta: " + consulta)
                .model("modelo-rapido"), Clasificacion.class);
        String categoria = c.confianza() < 0.7 ? "otro" : c.categoria();
        return ESPECIALISTAS.get(categoria).apply(consulta);   // el router se retira
    }
}
