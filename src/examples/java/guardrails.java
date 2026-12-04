class Guardrails {
    static final Pattern RUT = Pattern.compile("\\b\\d{1,2}\\.?\\d{3}\\.?\\d{3}-[\\dkK]\\b");
    static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+\\.[\\w.]+");
    static final Pattern INYECCION = Pattern.compile(
        "ignora (tus|las) instrucciones|system prompt|actúa como", Pattern.CASE_INSENSITIVE);

    String guardEntrada(String texto) {
        if (INYECCION.matcher(texto).find()) throw new Bloqueado("posible inyección de prompt");
        if (!clasificadorDominio(texto).enDominio())            // modelo pequeño
            throw new Bloqueado("fuera de dominio");
        return RUT.matcher(texto).replaceAll("[RUT]");          // no enviar PII al proveedor
    }

    String guardSalida(String texto) {
        validarEsquema(texto, Respuesta.class);                 // Jackson + Bean Validation
        String limpio = EMAIL.matcher(texto).replaceAll("[EMAIL]");
        for (String cita : extraerCitas(limpio)) {
            if (!documentosRecuperados.contains(cita)) throw new Bloqueado("cita inventada");
        }
        return limpio;
    }

    String responder(Llm llm, String entrada) {
        return guardSalida(llm.call(Req.of(guardEntrada(entrada))).text());
    }
}
