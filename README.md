# Patrones de IA agéntica

Curso interactivo con los 29 patrones de la cheatsheet de IA agéntica, organizado en 7 fases. Cada capítulo incluye la idea, un diagrama animado con una demostración paso a paso, código de referencia en TypeScript, Go, Python y Java, dónde usarlo, cuándo no, riesgos y una pregunta de comprobación.

## Contenido

| Fase | Tema | Patrones |
|---|---|---|
| 1 | Agente único | Tool Use, Planning, Reflection, ReAct, Prompt Chaining, Plan-and-Execute, ReWOO, CodeAct, Self-Consistency, Tree of Thoughts, Agentic RAG |
| 2 | Multi-agente | Router & Specialist, Handoff, Orchestrator-Workers, Parallelization, Group Chat / Debate, Evaluator-Optimizer, LLM-as-a-Judge, Subagentes, Blackboard |
| 3 | Control y seguridad | Human-in-the-Loop, Approval Gates, Guardrails, Termination / Circuit Breaker, Escalation / Fallback, Sandboxing |
| 4 | Contexto y memoria | Memory, Compaction / Context Pruning, Context Offloading |
| 5 | Nomenclatura | Equivalencias MAF ↔ industria, confusiones frecuentes, papers |
| 6 | Criterio y examen | Asistente de decisión, pares que se confunden, examen final (37 preguntas) |
| 7 | Complementos | MCP y A2A, producción (observabilidad y costo, con calculadora), caso integrador, glosario |

Ocho capítulos traen un laboratorio interactivo: costo de ReAct vs Plan-and-Execute vs ReWOO, votación de Self-Consistency, clasificador de Router, latencia de Parallelization, política de Approval Gates, guardrail con detección de RUT, circuit breaker y ventana de contexto con compactación.

> Las demostraciones y los simuladores son deterministas: no llaman a ningún modelo. Las cifras de costo usan un modelo simplificado y sirven para comparar patrones, no para presupuestar.

## Uso local

Requiere Node.js 20.19 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ para revisarlo
```

### Equipos con Control de aplicaciones de Windows (WDAC / AppLocker)

En equipos institucionales la política de seguridad puede bloquear binarios nativos de `node_modules` (error `ERR_DLOPEN_FAILED` en `rollup.win32-x64-msvc.node`). Por eso `package.json` reemplaza Rollup y esbuild por sus versiones WebAssembly mediante `overrides`:

```json
"overrides": {
  "rollup": "npm:@rollup/wasm-node@4.69.3",
  "esbuild": "npm:esbuild-wasm@0.28.2"
}
```

No hace falta ningún binario nativo para desarrollar ni compilar. Vite queda fijado en la serie 7: la versión 8 usa Rolldown, que también es nativo.

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub (rama `main`).
2. En **Settings → Pages → Build and deployment**, elige **Source: GitHub Actions**.
3. Cada push a `main` ejecuta `.github/workflows/deploy.yml` y publica el sitio.

`vite.config.js` usa `base: './'`, así que funciona con cualquier nombre de repositorio. La navegación usa el hash (`#react`, `#criterio`), por lo que no requiere configuración extra del servidor.

## Estructura

```
src/
  data/            contenido del curso: un archivo por módulo (modulo1.js ... modulo4.js) y complementos.js
  examples/        ejemplos de código por lenguaje: typescript/*.ts, go/*.go, python/*.py, java/*.java
  components/
    TopBar.jsx     barra superior: búsqueda, progreso y tema (sistema, claro, oscuro)
    Palette.jsx    buscador de patrones (Ctrl K o /)
    Rail.jsx       índice lateral con módulos plegables; cajón en móvil
    DemoLab.jsx    demo completa: diagrama + reproductor + selector de rutas
    Diagram.jsx    diagrama SVG del patrón; un punto recorre la arista activa
    Player.jsx     reproductor de la demostración: paso atrás/adelante y velocidad
    CodeBlock.jsx  código con pestañas de lenguaje, números de línea, resaltado y botón copiar
    Quiz.jsx, Icon.jsx, ui.jsx
    labs/          los 8 laboratorios interactivos
  pages/           Home, Pattern, Nomenclatura, Criterio, Examen, Protocolos, Produccion, Integrador, Glosario
  lib/             layout del diagrama, resaltado, hooks (hash, ancho, progreso, tema, localStorage)
  styles.css       identidad visual: azul Oxford, magenta y un color por módulo
```

### Ejemplos de código

Cada patrón tiene su implementación de referencia en cuatro lenguajes, en `src/examples/`:

| Lenguaje | Carpeta | Convenciones |
|---|---|---|
| TypeScript 5+ (Node.js 20+, ESM) | `typescript/*.ts` | tipos explícitos, `async/await`, `llm(input, { tools, schema })` |
| Go 1.22+ | `go/*.go` | `context.Context`, `LLM(ctx, Req{...}) (Resp, error)` |
| Python 3.11+ | `python/*.py` | `llm(prompt, tools=..., response_format=...)` |
| Java 21+ | `java/*.java` | records, virtual threads, `llm.call(Req.of(...))` |

Los complementos agregan `mcp-server` y `otel-span` en los cuatro lenguajes, y `json/agent-card.json`.

Son fragmentos ilustrativos: muestran el patrón y omiten imports y funciones auxiliares, así que no se compilan por sí solos. El lenguaje elegido en las pestañas se recuerda en todo el curso.

### Atajos

| Tecla | Acción |
|---|---|
| `Ctrl K` o `/` | Buscar un patrón |
| `←` `→` | Patrón anterior o siguiente |
| `↑` `↓` `Enter` `Esc` | Moverse, abrir y cerrar en el buscador |

### Agregar o editar un patrón

Cada patrón es un objeto en `src/data/moduloN.js`:

- `id`, `mod`, `name`, `origin`, `tag`: identificación (el `id` es también la URL: `#id`).
- `idea`, `como`: texto; admiten `<b>`, `<i>` y `<code>` (se insertan como HTML, solo contenido propio).
- `diag`: nodos `[id, etiqueta, columna, fila, tipo]` y aristas `[desde, hacia, etiqueta]`. Tipos: `u` entrada, `m` modelo, `t` herramienta, `d` datos, `h` humano/alerta, `g` control, `o` salida.
- `demo.steps`: `{ n: nodo, k: tipo, a: actor, t: texto }`, con `k` en `user | think | act | obs | sys | warn | out`.
- `alts` (opcional): rutas alternativas de la demo, `[{ label, input, steps }]`; aparecen como selector de ruta sobre el diagrama. Cada paso debe seguir una flecha del diagrama.
- `usar`, `noUsar`, `riesgos`, `rel`, `quiz`.
- El código va en `src/examples/<lenguaje>/<id>.<ext>` (uno por lenguaje). Si falta un lenguaje, su pestaña no aparece. `_conv.*` contiene las convenciones (`llm()`) que se muestran en Inicio.
- `special` (opcional): clave de un laboratorio en `src/components/labs/index.js`.

El progreso, el último patrón visitado, el tema, la velocidad de la demo y los módulos plegados se guardan en `localStorage` del navegador.

## Fuentes

- Anthropic — [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)
- Microsoft — [Azure Architecture Center: AI agent design patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns)
- Microsoft Agent Framework — [documentación](https://learn.microsoft.com/en-us/agent-framework/overview/) y [repositorio](https://github.com/microsoft/agent-framework)
- Papers: Toolformer (2023), ReAct (2022), Self-Refine (2023), Reflexion (2023), Tree of Thoughts (2023), CodeAct (2024), Magentic-One (2024)

Basado en la cheatsheet de patrones de IA agéntica de cursos.devtalles.com.
