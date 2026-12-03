# Patrones de IA agéntica

Curso interactivo con los 29 patrones de la cheatsheet de IA agéntica, organizado en 6 fases. Cada capítulo incluye la idea, un diagrama animado con una demostración paso a paso, código de referencia en Python, dónde usarlo, cuándo no, riesgos y una pregunta de comprobación.

## Contenido

| Fase | Tema | Patrones |
|---|---|---|
| 1 | Agente único | Tool Use, Planning, Reflection, ReAct, Prompt Chaining, Plan-and-Execute, ReWOO, CodeAct, Self-Consistency, Tree of Thoughts, Agentic RAG |
| 2 | Multi-agente | Router & Specialist, Handoff, Orchestrator-Workers, Parallelization, Group Chat / Debate, Evaluator-Optimizer, LLM-as-a-Judge, Subagentes, Blackboard |
| 3 | Control y seguridad | Human-in-the-Loop, Approval Gates, Guardrails, Termination / Circuit Breaker, Escalation / Fallback, Sandboxing |
| 4 | Contexto y memoria | Memory, Compaction / Context Pruning, Context Offloading |
| 5 | Nomenclatura | Equivalencias MAF ↔ industria, confusiones frecuentes, papers |
| 6 | Criterio y examen | Asistente de decisión, pares que se confunden, examen de 29 preguntas |

Ocho capítulos traen un laboratorio interactivo: costo de ReAct vs Plan-and-Execute vs ReWOO, votación de Self-Consistency, clasificador de Router, latencia de Parallelization, política de Approval Gates, guardrail con detección de RUT, circuit breaker y ventana de contexto con compactación.

> Las demostraciones y los simuladores son deterministas: no llaman a ningún modelo. Las cifras de costo usan un modelo simplificado y sirven para comparar patrones, no para presupuestar.

## Uso local

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ para revisarlo
```

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub (rama `main`).
2. En **Settings → Pages → Build and deployment**, elige **Source: GitHub Actions**.
3. Cada push a `main` ejecuta `.github/workflows/deploy.yml` y publica el sitio.

`vite.config.js` usa `base: './'`, así que funciona con cualquier nombre de repositorio. La navegación usa el hash (`#react`, `#criterio`), por lo que no requiere configuración extra del servidor.

## Estructura

```
src/
  data/            contenido del curso: un archivo por módulo (modulo1.js ... modulo4.js)
  components/
    Diagram.jsx    diagrama SVG del patrón, resalta el paso activo
    Player.jsx     reproductor de la demostración paso a paso
    CodeBlock.jsx  código con resaltado y botón copiar
    Quiz.jsx, Rail.jsx, ui.jsx
    labs/          los 8 laboratorios interactivos
  pages/           Home, Pattern, Nomenclatura, Criterio, Examen
  lib/             layout del diagrama, resaltado, hooks (hash, ancho, progreso)
  styles.css
```

### Agregar o editar un patrón

Cada patrón es un objeto en `src/data/moduloN.js`:

- `id`, `mod`, `name`, `origin`, `tag`: identificación (el `id` es también la URL: `#id`).
- `idea`, `como`: texto; admiten `<b>`, `<i>` y `<code>` (se insertan como HTML, solo contenido propio).
- `diag`: nodos `[id, etiqueta, columna, fila, tipo]` y aristas `[desde, hacia, etiqueta]`. Tipos: `u` entrada, `m` modelo, `t` herramienta, `d` datos, `h` humano/alerta, `g` control, `o` salida.
- `demo.steps`: `{ n: nodo, k: tipo, a: actor, t: texto }`, con `k` en `user | think | act | obs | sys | warn | out`.
- `code`, `usar`, `noUsar`, `riesgos`, `rel`, `quiz`.
- `special` (opcional): clave de un laboratorio en `src/components/labs/index.js`.

El progreso del alumno se guarda en `localStorage` del navegador.

## Fuentes

- Anthropic — [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)
- Microsoft — [Azure Architecture Center: AI agent design patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns)
- Microsoft Agent Framework — [documentación](https://learn.microsoft.com/en-us/agent-framework/overview/) y [repositorio](https://github.com/microsoft/agent-framework)
- Papers: Toolformer (2023), ReAct (2022), Self-Refine (2023), Reflexion (2023), Tree of Thoughts (2023), CodeAct (2024), Magentic-One (2024)

Basado en la cheatsheet de patrones de IA agéntica de cursos.devtalles.com.
