class ContextOffloading {
    static final int LIMITE = 4000;   // caracteres que se devuelven directo

    static Function<JsonNode, String> conOffloading(String nombre, Function<JsonNode, String> tool) {
        return args -> {
            String texto = tool.apply(args);
            if (texto.length() <= LIMITE) return texto;
            Path ruta = WORK.resolve(nombre + "_" + UUID.randomUUID().toString().substring(0, 6) + ".txt");
            try {
                Files.writeString(ruta, texto);
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
            return "Salida de %,d caracteres guardada en %s. Extracto:%n%s%n…%n".formatted(
                       texto.length(), ruta, texto.substring(0, 800))
                 + "Usa leer_archivo(ruta, desde, hasta) o buscar_en_archivo().";
        };
    }

    static final Function<JsonNode, String> SQL_TOOL = conOffloading("sql", ContextOffloading::sql);

    static final String SISTEMA_EXTRA = """
        Mantén /work/PLAN.md y /work/NOTAS.md actualizados.
        Antes de continuar una tarea, léelos.""";
}
