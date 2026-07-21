# GSAP Academy — Development Log

## 2026-07-13 — Infraestructura base + Módulo 1 (niveles 1-4)

### Archivos creados

| Archivo | Propósito |
|---|---|
| `lib/gsap-config.ts` | Registro centralizado de todos los plugins GSAP (ScrollTrigger, SplitText, Flip, Draggable, MotionPathPlugin, ScrollToPlugin, TextPlugin, CustomEase, Observer) |
| `types/level.ts` | Tipos `LevelConfig`, `LevelControl`, `ValidationResult`, y constante `MODULES` |
| `lib/store.ts` | Store Zustand con persistencia en localStorage para el progreso del jugador |
| `lib/levels-data.ts` | Array con los 4 niveles del Módulo 1, más helpers `getLevelById`, `getLevelsByModule`, `getAdjacentLevels` |
| `components/PlaygroundLevel.tsx` | Componente genérico que dado un `LevelConfig` renderiza explicación, controles, preview, validación y código |
| `components/ControlSlider.tsx` | Input range reutilizable |
| `components/ControlSelect.tsx` | Select reutilizable |
| `components/ControlCheckbox.tsx` | Checkbox reutilizable |
| `components/CodePanel.tsx` | Panel de código con syntax highlighting usando `prism-react-renderer` (tema Night Owl) |
| `components/PreviewBox.tsx` | Caja visual que se anima, con forwardRef |
| `app/mapa/page.tsx` | Página del mapa del campus, agrupa niveles por módulo, muestra progreso |
| `app/level/[id]/page.tsx` | Ruta dinámica que carga un nivel por ID, con navegación anterior/siguiente |
| `skills/code-evolution-log.md` | Skill que define el formato de este mismo log |

### Decisiones de diseño

1. **`PlaygroundLevel` es el motor único** — no hay un componente distinto por nivel. Cada nivel solo aporta su `LevelConfig` con la función `animate()`, los `controls` y la lógica de `validate()`. Esto hace trivial añadir niveles 5-20 sin duplicar lógica de UI.

2. **`useGSAP` con scope** — el hook de `@gsap/react` se usa con `{ scope: previewRef, dependencies: [values] }`. Cuando cambian los valores, la animación anterior se revierte automáticamente (cleanup vía `context.revert()`). El `animate()` de cada nivel hace `gsap.set(..., { clearProps: 'all' })` al inicio para reiniciar estado.

3. **Validación por efecto** — un `useEffect` escucha cambios en `values` y actualiza el estado de validación. Cuando `validate()` devuelve `passed: true`, se marca el nivel como completado en la store.

4. **Prism React Renderer versión 2** — se usa el componente `<Highlight>` con tema `nightOwl`. No se necesita instalar `prismjs` por separado; viene incluido como dependencia.

5. **Ruta dinámica `level/[id]` como Server Component** — solo el `PlaygroundLevel` es Client Component. La página es async y recibe `params` como Promise (convención Next.js 16).

### Fix posterior (lint)
- `PlaygroundLevel.tsx:30` — reemplacé `useEffect` + `setState` por `useMemo` para la validación, eliminando el warning "set-state-in-effect" de eslint-plugin-react-hooks. La escritura en la store (Zustand) se hace directamente en render condicional, que es seguro porque Zustand no causa re-renders en cascada.
- `app/mapa/page.tsx:5` — eliminé el import no usado de `allLevels`.

### Build final
`npm run lint` y `npm run build` pasan sin errores ni warnings.

## 2026-07-13 — Fix: server-to-client serialization de funciones

### Problema
`app/level/[id]/page.tsx` (Server Component) importaba `allLevels` de `lib/levels-data.ts` que contiene funciones (`animate`, `validate`, `codeTemplate`). Al pasar `LevelConfig` como prop a `PlaygroundLevel` (Client Component), Next.js lanzaba error porque las funciones no son serializables.

### Solución
**Separación de concerns entre server y cliente:**

1. **`lib/levels-nav.ts`** (nuevo) — contiene solo datos serializables (array de `{ id, title }`) para validar IDs y navegación prev/next. No tiene funciones.
2. **`app/level/[id]/page.tsx`** — ahora solo importa `levels-nav.ts` y pasa `levelId: number` (serializable) a `PlaygroundLevel`.
3. **`components/PlaygroundLevel.tsx`** — ahora recibe `levelId: number` y hace el lookup completo (con funciones) importando `lib/levels-data.ts` directamente. Como es un Client Component, puede importar funciones sin problema.

### Fix adicional
- Moví todas las hooks (`useRef`, `useState`, `useMemo`, `useGSAP`) antes del early return `if (!level)` para cumplir con las Rules of Hooks.
- `useGSAP` ahora depende de `[values, level]` y tiene un guard `if (!level) return` dentro del callback.

### Archivos modificados
| Archivo | Cambio |
|---|---|
| `lib/levels-nav.ts` | **Creado** — datos serializables para navegación |
| `app/level/[id]/page.tsx` | **Modificado** — ya no importa `levels-data.ts`, usa `levels-nav.ts` y pasa `levelId` |
| `components/PlaygroundLevel.tsx` | **Modificado** — acepta `levelId`, hace lookup interno |

## 2026-07-13 — Refactor: juego interactivo con 3 ejercicios + editor CodeMirror 6

### Cambio fundamental
Cada nivel pasó de tener controles pasivos (sliders) a **3 ejercicios progresivos** donde el usuario escribe código GSAP real en un editor con preview en vivo.

### Archivos creados

| Archivo | Propósito |
|---|---|
| `components/CodeEditor.tsx` | Editor CodeMirror 6 con tema One Dark (estilo VSCode), lenguaje JavaScript, line wrapping |
| `components/ExercisePanel.tsx` | Renderiza un ejercicio completo: instrucciones + CodeEditor + PreviewBox reactivo + validación + navegación |
| `lib/utils.ts` | `extractTweenValues(code)` — parser state machine que extrae key-value pairs del código escrito por el usuario |

### Archivos modificados

| Archivo | Cambio |
|---|---|
| `types/level.ts` | Se añadió interfaz `Exercise`. `LevelConfig` ahora tiene `exercises: Exercise[]` en lugar de `controls/animate/validate/codeTemplate` |
| `components/PlaygroundLevel.tsx` | **Reescrito**: ahora muestra explicación → botón "Comenzar ejercicios" → stepper de 3 ejercicios con progresión lineal |
| `lib/levels-data.ts` | **Reescrito**: cada nivel tiene 3 ejercicios con `initialCode`, `expectedValues` y función `validate` |

### Cómo funciona la reactividad

```
Usuario escribe → CodeMirror 6 onChange → 
  useMemo(extractTweenValues) → { x: 200, duration: 2 } →
  useEffect (400ms debounce) → gsap.to(previewRef, valores) →
  validate() contra expectedValues → feedback visual ✅/❌
```

### Flujo de nivel
1. Explicación del concepto (2-3 párrafos)
2. Botón "▶ Comenzar ejercicios"
3. Ejercicio 1/3 → completado → Ejercicio 2/3 → completado → Ejercicio 3/3 → 🎉 Nivel completado
4. Navegación con stepper de puntos que muestra progreso

## 2026-07-13 — Mejora pedagógica: estructura + ejemplos + editor desde cero + Tab

### Cambios

| Aspecto | Antes | Ahora |
|---|---|---|
| **Explicación** | Solo texto conceptual | Texto + tarjeta "Estructura" con sintaxis + tarjeta "Ejemplos" con código + preview animado |
| **initialCode** | Código con blanks para rellenar | `""` (vacío) — el usuario escribe todo desde cero |
| **Hint** | Daba la respuesta (`gsap.to(".box", { x:150 })`) | Nudge conceptual: *"¿Qué propiedad controla el movimiento horizontal?"* |
| **Referencia** | No existía | Panel colapsable "📖 Referencia rápida" bajo el editor con firmas de métodos |
| **Tab key** | Saltaba al siguiente elemento del formulario | Inserta 2 espacios (indentación), como en VSCode |

### Archivos nuevos
| Archivo | Propósito |
|---|---|
| `components/ReferencePanel.tsx` | Panel colapsable que muestra las firmas de métodos GSAP disponibles |

### Archivos eliminados
| Archivo | Razón |
|---|---|
| `components/ControlSlider.tsx` | Ya no se usan (reemplazados por editor de código + ejercicios) |
| `components/ControlSelect.tsx` | ídem |
| `components/ControlCheckbox.tsx` | ídem |

### Pendiente para próxima sesión
- Módulo 2: niveles 5-6 (easing, repeat/yoyo)
- Módulo 3: niveles 7-10 (timelines, posicionamiento, defaults, stagger)
- Módulo 4: niveles 11-15 (ScrollTrigger)
- Módulo 5: niveles 16-19 (SplitText, Flip, Draggable, matchMedia)
- Módulo 6: nivel 20 (proyecto final)
- Skills restantes: `nextjs-gsap-patterns.md`, `scrolltrigger-recipes.md`
