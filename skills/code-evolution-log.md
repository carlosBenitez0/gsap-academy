# Code Evolution Log Skill

## Propósito
Mantener un registro detallado de cada cambio significativo en el código del proyecto, con referencias precisas a archivos y líneas, para que cualquier persona (o IA) pueda entender la evolución del proyecto sin tener que leer todo el código fuente.

## Formato del registro

El registro se almacena en `DEVELOPMENT_LOG.md` en la raíz del proyecto. Cada entrada sigue esta estructura:

```markdown
## [YYYY-MM-DD] HH:MM — Título descriptivo del cambio

### Archivos modificados
- `ruta/al/archivo.ts` — breve descripción del cambio
- `ruta/al/archivo2.tsx` — breve descripción

### Detalle del cambio
[Explicación de qué se hizo, por qué, y cómo funciona.]

### Fragmentos clave
```ts
// ruta/al/archivo.ts:12-18
// Comentario sobre qué hace este bloque
function ejemplo() { ... }
```

### Relación con otros componentes
[Si aplica: cómo se conecta con otros archivos, dependencias, etc.]

### Notas / Decisiones
[Decisiones de diseño, tradeoffs, alternativas consideradas.]
```

## Reglas

1. **Una entrada por lote de cambios** — no por cada archivo individual. Agrupa cambios relacionados.
2. **Siempre incluir referencias de línea** cuando cites código (`archivo.ts:15-22`).
3. **Explicar el "por qué"**, no solo el "qué". Las decisiones de diseño son tan importantes como el código.
4. **Actualizar al final de cada sesión de trabajo**, justo antes de verificar con lint/build.
5. **Cuando se modifique un archivo existente**, mencionar qué cambió respecto a la versión anterior.
6. **Los fragmentos de código deben ser contextuales** — suficiente para entender sin tener que abrir el archivo.

## Activación
Esta skill se ejecuta automáticamente al final de cada tarea del todo list. El agente debe leer el log existente y añadir una nueva entrada al final antes de marcar la tarea como completada.
