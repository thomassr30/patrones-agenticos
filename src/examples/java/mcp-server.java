// io.modelcontextprotocol.sdk:mcp (2.x)   SDK oficial de Java
public class ServidorLaboratorio {
    public static void main(String[] args) {
        var transport = new StdioServerTransportProvider(McpJsonDefaults.getMapper());

        McpSyncServer server = McpServer.sync(transport)
            .serverInfo("laboratorio", "1.0.0")
            .capabilities(ServerCapabilities.builder().tools(true).build())
            .build();

        // schema: JSON Schema del input {"codigo": string}. El tipo exacto del parámetro
        // depende de la versión del SDK: revisa la guía de servidor antes de copiarlo.
        var estadoMuestra = SyncToolSpecification.builder()
            .tool(Tool.builder("estado_muestra", schema)
                .description("Devuelve el estado de una muestra del laboratorio por su código.")
                .build())
            .callHandler((exchange, request) -> {
                String codigo = (String) request.arguments().get("codigo");
                return buscarMuestra(codigo)
                    .map(fila -> CallToolResult.builder()
                        .content(List.of(new McpSchema.TextContent(fila.toJson())))
                        .build())
                    .orElseGet(() -> CallToolResult.builder()
                        .content(List.of(new McpSchema.TextContent("No existe la muestra " + codigo)))
                        .isError(true)
                        .build());
            })
            .build();

        server.addTool(estadoMuestra);   // stdio: el host lanza este proceso
    }
}
