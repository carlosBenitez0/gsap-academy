import { LevelConfig, ValidationResult } from "@/types/level";
import { extractTweenValues } from "@/lib/utils";

function validateNumeric(
  parsed: Record<string, number | string | boolean>,
  expected: Record<string, number | string | boolean>,
  tolerance = 0.05
): ValidationResult {
  const missing: string[] = [];
  const mismatched: string[] = [];

  for (const [key, expectedVal] of Object.entries(expected)) {
    if (!(key in parsed)) {
      missing.push(key);
      continue;
    }
    const parsedVal = parsed[key];
    if (typeof expectedVal === "number" && typeof parsedVal === "number") {
      const maxDiff = Math.max(Math.abs(expectedVal * tolerance), 1);
      if (Math.abs(parsedVal - expectedVal) > maxDiff) {
        mismatched.push(`${key} (esperado: ${expectedVal}, recibido: ${parsedVal})`);
      }
    } else if (parsedVal !== expectedVal) {
      mismatched.push(`${key} (esperado: "${expectedVal}", recibido: "${parsedVal}")`);
    }
  }

  if (missing.length > 0 && mismatched.length > 0) {
    return {
      passed: false,
      message: `Falta: ${missing.join(", ")}. Revisa: ${mismatched.join(", ")}`,
    };
  }
  if (missing.length > 0) {
    return {
      passed: false,
      message: `Falta${missing.length > 1 ? "n" : ""} ${missing.join(", ")} en tu código`,
    };
  }
  if (mismatched.length > 0) {
    return {
      passed: false,
      message: `Revisa ${mismatched.join(", ")}`,
    };
  }
  return { passed: true, message: "¡Valores correctos!" };
}

// Helpers para validación de código (timelines)
function norm(s: string): string {
  return s.replace(/\s+/g, " ");
}

function validateCodeHelper(
  code: string,
  checks: { required?: string[]; minTweens?: number }
): ValidationResult {
  const ncode = norm(code);
  const missing: string[] = [];

  if (checks.required) {
    for (const p of checks.required) {
      const np = norm(p);
      if (!ncode.includes(np)) missing.push(p);
    }
  }
  if (checks.minTweens) {
    const tweenCount =
      (ncode.match(/\.to\(/g) || []).length +
      (ncode.match(/\.from\(/g) || []).length +
      (ncode.match(/\.fromTo\(/g) || []).length;
    if (tweenCount < checks.minTweens) {
      missing.push(`al menos ${checks.minTweens} tween(s)`);
    }
  }

  if (missing.length > 0) {
    return { passed: false, message: `Revisa: ${missing.join(", ")}` };
  }
  return { passed: true, message: "¡Código correcto!" };
}

const allLevels: LevelConfig[] = [
  // ═══════════════════════════════════════════
  // MÓDULO 1: FUNDAMENTOS
  // ═══════════════════════════════════════════
  {
    id: 1,
    moduleId: 1,
    moduleTitle: "Fundamentos",
    title: "gsap.to()",
    order: 1,
    concept: "Tweens básicos con gsap.to()",
    explanation: `gsap.to() es el método más fundamental de GSAP. Toma un elemento (o array de elementos) y un objeto con propiedades a animar, y mueve el elemento desde su estado actual hasta los valores que definas.

Piensa en ello como darle instrucciones a un objeto para que se mueva desde donde está hasta donde tú quieres que llegue. El primer argumento es el objetivo (target), el segundo son las propiedades finales (vars).`,
    structure: `gsap.to( target, vars )

  target   → El elemento a animar (ej: ".box" o una referencia)
  vars     → Objeto con las propiedades finales y su valor

  Ejemplo de vars:
  {
    x: 200,        // mover 200px a la derecha
    duration: 1,   // la animación dura 1 segundo
  }`,
    examples: [
      {
        description: "Mover una caja 150px a la derecha en 1 segundo",
        code: 'gsap.to(".box", { x: 150, duration: 1 })',
        annotatedCode: `gsap.to(".box", {
  x: 150,       // ← 150 píxeles a la derecha
  duration: 1   // ← la animación dura 1 segundo
});`,
      },
      {
        description: "Mover y girar una caja en 2 segundos",
        code: 'gsap.to(".box", { x: 100, rotation: 180, duration: 2 })',
        annotatedCode: `gsap.to(".box", {
  x: 100,        // ← 100 píxeles a la derecha
  rotation: 180, // ← gira 180 grados (media vuelta)
  duration: 2    // ← la animación dura 2 segundos
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Primer movimiento",
        instructions:
          'Escribe un `gsap.to(".box", ...)` que mueva la caja **150px a la derecha**. La duración se ajusta automáticamente.',
        hint: "¿Qué propiedad controla el movimiento horizontal en el eje X? El valor debe ser 150.",
        initialCode: "",
        expectedValues: { x: 150 },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 150 }),
      },
      {
        id: 2,
        title: "Controla la velocidad",
        instructions:
          "Ahora agrega la propiedad **duration**. Mueve la caja (target `.box`) 250px a la derecha en 3 segundos.",
        hint: "Además de mover la caja con x, necesitas indicarle a GSAP cuánto tiempo debe durar la animación.",
        initialCode: "",
        expectedValues: { x: 250, duration: 3 },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 250, duration: 3 }),
      },
      {
        id: 3,
        title: "Rotación y movimiento",
        instructions:
          "Combina **x**, **rotation** y **duration** con target `.box`. Mueve la caja 200px, gírala 360 grados, en 2 segundos.",
        hint: "Las rotaciones se miden en grados. Una vuelta completa son 360.",
        initialCode: "",
        expectedValues: { x: 200, rotation: 360, duration: 2 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, { x: 200, rotation: 360, duration: 2 }),
      },
    ],
    references: [
      { signature: 'gsap.to(target, vars)', description: 'Anima desde el estado actual HASTA los valores que definas en vars' },
      { signature: 'x: número', description: 'Movimiento horizontal en píxeles (positivo = derecha, negativo = izquierda)' },
      { signature: 'duration: número', description: 'Duración de la animación en segundos' },
      { signature: 'rotation: número', description: 'Rotación en grados (360 = una vuelta completa)' },
    ],
  },
  {
    id: 2,
    moduleId: 1,
    moduleTitle: "Fundamentos",
    title: "gsap.from() y gsap.fromTo()",
    order: 2,
    concept: "Animar desde un estado inicial",
    explanation: `Mientras que gsap.to() anima *desde* el estado actual *hasta* los valores que defines, gsap.from() hace lo inverso: define valores de partida y anima hasta el estado actual del elemento.

gsap.fromTo() te da control total: defines tanto el estado inicial (from) como el final (to). El primer objeto después del target es el from, el segundo es el to.`,
    structure: `gsap.from( target, vars )
  // Anima DESDE los valores de vars HASTA el estado actual

gsap.fromTo( target, fromVars, toVars )
  // fromVars → estado inicial
  // toVars   → estado final`,
    examples: [
      {
        description: "La caja aparece deslizándose desde la derecha",
        code: 'gsap.from(".box", { x: 200, duration: 1 })',
        annotatedCode: `gsap.from(".box", {
  x: 200,       // ← la caja PARTE desde x:200 (derecha)
                //   y se desliza hasta su posición actual (x:0)
  duration: 1   // ← la animación dura 1 segundo
});`,
      },
      {
        description: "La caja cruza la pantalla: empieza a la izquierda y termina a la derecha",
        code: 'gsap.fromTo(".box", { x: -100 }, { x: 200, duration: 1.5 })',
        annotatedCode: `gsap.fromTo(".box",
  { x: -100 },          // ← 1er objeto: estado INICIAL (izquierda)
  {
    x: 200,             // ← 2do objeto: estado FINAL (derecha)
    duration: 1.5       // ← la animación dura 1.5 segundos
  }
);`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Aparecer con from",
        instructions:
          'Usa `gsap.from(".box", ...)` para que la caja aparezca deslizándose desde la derecha. Debe venir desde x:200 hasta su posición original, en 1 segundo.',
        hint: "¿Qué método anima DESDE un valor HASTA el estado actual del elemento?",
        initialCode: "",
        expectedValues: { x: 200, duration: 1 },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 200, duration: 1 }),
      },
      {
        id: 2,
        title: "Control total con fromTo",
        instructions:
          'Usa `gsap.fromTo(".box", ...)` para que la caja vaya de opacidad 0 a opacidad 1, y se mueva de x:-100 a x:100. Duración: 1.5s.',
        hint: "El segundo objeto define las propiedades finales. El primero es el estado inicial.",
        initialCode: "",
        expectedValues: { x: 100, opacity: 1, duration: 1.5 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, { x: 100, opacity: 1, duration: 1.5 }),
      },
      {
        id: 3,
        title: "Elige el método adecuado",
        instructions:
          "La caja (target `.box`) está en x:0 con opacity:1. Quieres moverla a x:150 con opacity:0.5 en 2s. ¿Usarías to, from o fromTo? Escribe el código.",
        hint: "Sales del estado actual a uno nuevo. ¿Cuál de los tres métodos sirve para eso?",
        initialCode: "",
        expectedValues: { x: 150, opacity: 0.5, duration: 2 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, { x: 150, opacity: 0.5, duration: 2 }),
      },
    ],
    references: [
      { signature: 'gsap.from(target, vars)', description: 'Anima DESDE los valores de vars HASTA el estado actual del elemento' },
      { signature: 'gsap.fromTo(target, fromVars, toVars)', description: 'Control total: defines estado inicial (fromVars) y final (toVars)' },
      { signature: 'gsap.to(target, vars)', description: 'Anima desde el estado actual HASTA los valores finales' },
      { signature: 'opacity: número', description: 'Opacidad (0 = invisible, 1 = completamente visible)' },
    ],
  },
  {
    id: 3,
    moduleId: 1,
    moduleTitle: "Fundamentos",
    title: "Propiedades básicas",
    order: 3,
    concept: "x, y, rotation, scale, opacity",
    explanation: `GSAP puede animar prácticamente cualquier propiedad numérica de CSS. Las más usadas son las propiedades de transform:

• x / y — movimiento horizontal y vertical (en píxeles)
• rotation — rotación en grados (360 = una vuelta completa)
• scale — escala (1 = 100%, 2 = 200% del tamaño original)
• opacity — opacidad (0 = invisible, 1 = completamente visible)

Puedes combinarlas todas en un solo gsap.to() para crear animaciones complejas.`,
    structure: `Propiedades más comunes en GSAP:

  x: 100        → mover 100px a la derecha
  y: 50         → mover 50px hacia abajo
  rotation: 360 → girar 360 grados
  scale: 2      → escalar al doble
  opacity: 0.5  → opacidad al 50%

Todas van dentro del objeto vars:
gsap.to(".box", { x: 100, y: 50, rotation: 180, scale: 1.5, opacity: 0.5 })`,
    examples: [
      {
        description: "Agrandar y hacer semitransparente",
        code: 'gsap.to(".box", { scale: 2, opacity: 0.3, duration: 1 })',
        annotatedCode: `gsap.to(".box", {
  scale: 2,      // ← escala al 200% (el doble de grande)
  opacity: 0.3,  // ← opacidad al 30% (casi transparente)
  duration: 1    // ← la animación dura 1 segundo
});`,
      },
      {
        description: "Movimiento diagonal con giro",
        code: 'gsap.to(".box", { x: 200, y: 100, rotation: 180, duration: 1.5 })',
        annotatedCode: `gsap.to(".box", {
  x: 200,        // ← 200 píxeles a la derecha
  y: 100,        // ← 100 píxeles hacia abajo
  rotation: 180, // ← gira 180 grados
  duration: 1.5  // ← la animación dura 1.5 segundos
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Escala y opacidad",
        instructions:
          'Escribe un `gsap.to(".box", ...)` que haga la caja **2 veces más grande** (scale:2) y con **opacidad 0.3** en 1 segundo.',
        hint: "Una propiedad agranda el elemento, la otra controla su transparencia.",
        initialCode: "",
        expectedValues: { scale: 2, opacity: 0.3, duration: 1 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, { scale: 2, opacity: 0.3, duration: 1 }),
      },
      {
        id: 2,
        title: "Movimiento diagonal + giro",
        instructions:
          "Mueve la caja (target `.box`) **200px a la derecha**, **100px hacia abajo**, y **gírala 180 grados** en 1.5 segundos.",
        hint: "Necesitas tres propiedades de transform más duration. La 'y' mueve verticalmente.",
        initialCode: "",
        expectedValues: { x: 200, y: 100, rotation: 180, duration: 1.5 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, {
            x: 200,
            y: 100,
            rotation: 180,
            duration: 1.5,
          }),
      },
      {
        id: 3,
        title: "Combinación completa",
        instructions:
          "Target `.box`. Combina **x, y, rotation, scale y opacity** para que la caja se mueva 150px a la derecha, 80px abajo, gire 270°, se reduzca a escala 0.5 y opacidad 0.8. Duración: 2s.",
        hint: "Son 5 propiedades de transform más duration. Todas separadas por comas dentro del mismo objeto.",
        initialCode: "",
        expectedValues: {
          x: 150,
          y: 80,
          rotation: 270,
          scale: 0.5,
          opacity: 0.8,
          duration: 2,
        },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, {
            x: 150,
            y: 80,
            rotation: 270,
            scale: 0.5,
            opacity: 0.8,
            duration: 2,
          }),
      },
    ],
    references: [
      { signature: 'x: número', description: 'Movimiento horizontal en píxeles (positivo = derecha)' },
      { signature: 'y: número', description: 'Movimiento vertical en píxeles (positivo = abajo)' },
      { signature: 'rotation: número', description: 'Rotación en grados (360 = vuelta completa)' },
      { signature: 'scale: número', description: 'Escala (1 = 100%, 2 = 200%, 0.5 = 50%)' },
      { signature: 'opacity: número', description: 'Opacidad (0 = invisible, 1 = totalmente visible)' },
      { signature: 'duration: número', description: 'Duración en segundos' },
    ],
  },
  {
    id: 4,
    moduleId: 1,
    moduleTitle: "Fundamentos",
    title: "Duration y delay",
    order: 4,
    concept: "Control temporal de animaciones",
    explanation: `**Duration** controla cuántos segundos dura la animación. A mayor duration, más lento se mueve.

**Delay** introduce una pausa antes de que la animación comience. Es útil para crear secuencias sin necesidad de timelines.

Imagina un semáforo: el delay es el tiempo en rojo antes de arrancar, y la duration es cuánto tardas en cruzar la calle.`,
    structure: `gsap.to(".box", {
  x: 200,
  duration: 2,    // la animación dura 2 segundos
  delay: 1        // espera 1 segundo antes de empezar
});

  duration: mayor = más lento, menor = más rápido
  delay:    pausa antes de que comience la animación`,
    examples: [
      {
        description: "Animación lenta: la caja se mueve 300px en 4 segundos",
        code: 'gsap.to(".box", { x: 300, duration: 4 })',
        annotatedCode: `gsap.to(".box", {
  x: 300,       // ← 300 píxeles a la derecha
  duration: 4   // ← la animación dura 4 SEGUNDOS (es lenta)
});`,
      },
      {
        description: "La caja espera 1s y luego se mueve 200px en 1s",
        code: 'gsap.to(".box", { x: 200, duration: 1, delay: 1 })',
        annotatedCode: `gsap.to(".box", {
  x: 200,        // ← 200 píxeles a la derecha
  duration: 1,   // ← la animación dura 1 segundo
  delay: 1       // ← espera 1 SEGUNDO antes de empezar
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Animación lenta",
        instructions:
          'Escribe un `gsap.to(".box", ...)` que mueva la caja 300px a la derecha con una **duration de 4 segundos**. Sin delay.',
        hint: "La duración controla qué tan rápido o lento se mueve. 4 segundos es bastante lento.",
        initialCode: "",
        expectedValues: { x: 300, duration: 4 },
        extractValues: extractTweenValues,
        validate: (parsed) => {
          const d = parsed.duration;
          if (d === undefined) {
            return { passed: false, message: 'Falta "duration" en tu código' };
          }
          if (typeof d !== "number" || d < 3.5 || d > 4.5) {
            return {
              passed: false,
              message: `duration debe ser 4 (recibido: ${d})`,
            };
          }
          return { passed: true, message: "¡Duration correcta!" };
        },
      },
      {
        id: 2,
        title: "Animación con pausa",
        instructions:
          "Target `.box`. Muévela 200px a la derecha con **delay de 2 segundos**. La animación debe durar 1s.",
        hint: "El delay es el tiempo de espera ANTES de que empiece la animación. duration controla la velocidad del movimiento.",
        initialCode: "",
        expectedValues: { x: 200, duration: 1, delay: 2 },
        extractValues: extractTweenValues,
        validate: (parsed) => {
          const d = parsed.duration;
          const del = parsed.delay;
          if (d === undefined) {
            return { passed: false, message: 'Falta "duration"' };
          }
          if (del === undefined) {
            return { passed: false, message: 'Falta "delay"' };
          }
          if (typeof d !== "number" || d < 0.8 || d > 1.2) {
            return {
              passed: false,
              message: `duration debe ser 1 (recibido: ${d})`,
            };
          }
          if (typeof del !== "number" || del < 1.8 || del > 2.2) {
            return {
              passed: false,
              message: `delay debe ser 2 (recibido: ${del})`,
            };
          }
          return { passed: true, message: "¡Duration y delay correctos!" };
        },
      },
      {
        id: 3,
        title: "Secuencia temporal",
        instructions:
          "Target `.box`. Queremos que la caja espere 1s, luego se mueva 250px a la derecha en 2s, girando 360°. Escribe el código.",
        hint: "Necesitas cuatro propiedades: x, duration, delay y rotation.",
        initialCode: "",
        expectedValues: { x: 250, duration: 2, delay: 1, rotation: 360 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, {
            x: 250,
            duration: 2,
            delay: 1,
            rotation: 360,
          }),
      },
    ],
    references: [
      { signature: 'duration: número', description: 'Duración de la animación en segundos (mayor = más lento)' },
      { signature: 'delay: número', description: 'Pausa en segundos antes de que comience la animación' },
      { signature: 'gsap.to(target, vars)', description: 'Anima desde el estado actual HASTA los valores finales' },
    ],
  },
  // ═══════════════════════════════════════════
  // MÓDULO 2: CONTROL Y EASING
  // ═══════════════════════════════════════════
  {
    id: 5,
    moduleId: 2,
    moduleTitle: "Control y easing",
    title: "Easing",
    order: 1,
    concept: "Controla la aceleración de tus animaciones",
    explanation: `El **easing** define cómo acelera o desacelera una animación a lo largo de su duración. En el mundo real, las cosas no se mueven a velocidad constante: arrancan despacio, aceleran y luego frenan.

GSAP incluye decenas de eases integrados. Los más comunes usan el formato **tipo.variante**:

• power1, power2, power3, power4 — curvas de potencia (más número = más pronunciada)
• back — sobrepasa el valor final y luego regresa
• bounce — rebota al final como una pelota
• elastic — efecto elástico/ressorte
• none — lineal (sin aceleración)

Cada tipo tiene variantes:
• .out — suave al final (el más usado)
• .in — suave al inicio
• .inOut — suave al inicio y al final`,
    structure: `gsap.to(".box", {
  x: 200,
  duration: 1,
  ease: "power2.out"    // ← acelera suavemente al final
});

Eases comunes:
  "power1.out"     → sutil
  "power3.out"     → más notorio
  "bounce.out"     → rebota al final
  "back.out(1.7)"  → sobrepasa y regresa
  "elastic.out(1, 0.3)" → efecto resorte
  "none"           → velocidad constante`,
    examples: [
      {
        description: "La caja se mueve con aceleración suave (power3.out)",
        code: 'gsap.to(".box", { x: 200, duration: 1, ease: "power3.out" })',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  duration: 1,
  ease: "power3.out"    // ← acelera suavemente hacia el final
});`,
      },
      {
        description: "La caja rebota al llegar (bounce.out)",
        code: 'gsap.to(".box", { x: 200, duration: 1.5, ease: "bounce.out" })',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  duration: 1.5,
  ease: "bounce.out"    // ← rebota como una pelota al llegar
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Aceleración suave",
        instructions:
          'Escribe un `gsap.to(".box", ...)` con target `.box`, **x: 150**, **duration: 1** y **ease: "power2.out"**.',
        hint: 'El ease controla la aceleración. "power2.out" da una aceleración suave al final.',
        initialCode: "",
        expectedValues: { x: 150, duration: 1, ease: "power2.out" },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 150, duration: 1, ease: "power2.out" }),
      },
      {
        id: 2,
        title: "Efecto rebote",
        instructions:
          'Ahora usa **ease: "bounce.out"**. Mueve la caja **200px a la derecha** en **1.5 segundos**.',
        hint: 'El ease "bounce.out" hace que el elemento rebote al llegar a su destino.',
        initialCode: "",
        expectedValues: { x: 200, duration: 1.5, ease: "bounce.out" },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 200, duration: 1.5, ease: "bounce.out" }),
      },
      {
        id: 3,
        title: "Sobrepaso con back",
        instructions:
          'Usa **ease: "back.out(1.7)"**. La caja debe ir a **x: 250** en **1 segundo**. El ease hará que sobrepase la posición y luego regrese.',
        hint: '"back.out(1.7)" hace que el elemento sobrepase el valor final y vuelva. El número entre paréntesis controla cuánto sobrepasa.',
        initialCode: "",
        expectedValues: { x: 250, duration: 1, ease: "back.out(1.7)" },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 250, duration: 1, ease: "back.out(1.7)" }),
      },
    ],
    references: [
      { signature: 'ease: "tipo.variante"', description: 'Controla la aceleración de la animación. Ej: "power2.out", "bounce.out", "back.out(1.7)"' },
      { signature: '"power1|2|3|4.out"', description: 'Curvas de potencia: más número = aceleración más pronunciada al final' },
      { signature: '"bounce.out"', description: 'Rebota al llegar al destino, como una pelota' },
      { signature: '"back.out(n)"', description: 'Sobrepasa el valor final y regresa. n controla la intensidad (ej: 1.7)' },
      { signature: '"none"', description: 'Velocidad constante, sin aceleración' },
    ],
  },
  {
    id: 6,
    moduleId: 2,
    moduleTitle: "Control y easing",
    title: "Repeat y Yoyo",
    order: 2,
    concept: "Repite animaciones con ida y vuelta",
    explanation: `**repeat** le dice a GSAP cuántas veces EXTRA debe ejecutarse la animación después de la primera. repeat: 1 reproduce la animación dos veces en total (la primera + 1 extra).

Con **yoyo: true** combinado con repeat, la animación va y vuelve como un yoyó: avanza, retrocede, avanza, retrocede…

• repeat: 0 → solo una vez (comportamiento por defecto)
• repeat: 1 → dos veces
• repeat: -1 → infinito
• repeat: -1 + yoyo: true → infinito con ida y vuelta`,
    structure: `gsap.to(".box", {
  x: 150,
  duration: 1,
  repeat: 1         // ← se reproduce 2 veces (1 + 1 extra)
});

gsap.to(".box", {
  x: 150,
  duration: 1,
  repeat: -1,       // ← infinito
  yoyo: true        // ← ida y vuelta
});`,
    examples: [
      {
        description: "La caja se mueve dos veces (repeat: 1)",
        code: 'gsap.to(".box", { x: 200, duration: 1, repeat: 1 })',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  duration: 1,
  repeat: 1    // ← se mueve, vuelve a empezar y se mueve otra vez
});`,
      },
      {
        description: "La caja va y viene infinitamente (repeat: -1 + yoyo: true)",
        code: 'gsap.to(".box", { x: 200, duration: 1, repeat: -1, yoyo: true })',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  duration: 1,
  repeat: -1,    // ← infinito
  yoyo: true     // ← ida y vuelta como un yoyó
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Repite una vez",
        instructions:
          "Escribe un `gsap.to(\".box\", ...)` que mueva la caja **150px a la derecha** en **1 segundo** y se **repita una vez** (repeat: 1).",
        hint: "repeat: 1 hace que la animación se reproduzca 2 veces (la primera + 1 extra).",
        initialCode: "",
        expectedValues: { x: 150, duration: 1, repeat: 1 },
        extractValues: extractTweenValues,
        validate: (parsed) => validateNumeric(parsed, { x: 150, duration: 1, repeat: 1 }),
      },
      {
        id: 2,
        title: "Giro infinito",
        instructions:
          "Target `.box`. Haz que la caja **gire 360 grados** en **1 segundo** y se **repita infinitamente** (repeat: -1).",
        hint: "repeat: -1 es el valor para repetición infinita.",
        initialCode: "",
        expectedValues: { rotation: 360, duration: 1, repeat: -1 },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, { rotation: 360, duration: 1, repeat: -1 }),
      },
      {
        id: 3,
        title: "Ida y vuelta",
        instructions:
          "Target `.box`. Muévela **150px a la derecha** en **0.5 segundos**, **repítelo 2 veces** y activa **yoyo: true** para que vaya y vuelva.",
        hint: "Necesitas repeat, yoyo, x y duration. Con yoyo la animación avanza y retrocede en cada repetición.",
        initialCode: "",
        expectedValues: { x: 150, duration: 0.5, repeat: 2, yoyo: true },
        extractValues: extractTweenValues,
        validate: (parsed) =>
          validateNumeric(parsed, { x: 150, duration: 0.5, repeat: 2, yoyo: true }),
      },
    ],
    references: [
      { signature: 'repeat: número', description: 'Repeticiones extra (0 = solo una vez, 1 = dos veces, -1 = infinito)' },
      { signature: 'yoyo: true / false', description: 'Con repeat activo, hace ida y vuelta en cada repetición' },
      { signature: 'gsap.to(target, vars)', description: 'Anima desde el estado actual HASTA los valores finales' },
    ],
  },
  // ═══════════════════════════════════════════
  // MÓDULO 3: TIMELINES
  // ═══════════════════════════════════════════
  {
    id: 7,
    moduleId: 3,
    moduleTitle: "Timelines",
    title: "gsap.timeline()",
    order: 1,
    concept: "Secuencia animaciones una tras otra",
    explanation: `Una **timeline** es como una línea de tiempo donde puedes encadenar animaciones. Cada tween que agregas se reproduce **en orden secuencial** por defecto.

Para crear una timeline:
\`\`\`js
const tl = gsap.timeline();
tl.to(".box", { x: 100, duration: 1 });
tl.to(".box", { rotation: 180, duration: 0.5 });
\`\`\`

La caja primero se mueve 100px a la derecha (en 1s), y luego rota 180 grados (en 0.5s).

Puedes usar **defaults** para establecer valores comunes:
\`\`\`js
const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power2.out" } });
tl.to(".box", { x: 100 });
tl.to(".box", { rotation: 360 });
\`\`\`
Ambos tweens heredan duration: 0.5 y ease: "power2.out".`,
    structure: `const tl = gsap.timeline();
tl.to(".box", { x: 100, duration: 1 });
tl.to(".box", { rotation: 180, duration: 0.5 });

// Con defaults:
const tl2 = gsap.timeline({ defaults: { duration: 0.5 } });
tl2.to(".box", { x: 100 });
tl2.to(".box", { rotation: 360 });`,
    examples: [
      {
        description: "La caja se mueve y luego rota en secuencia",
        code: 'const tl = gsap.timeline(); tl.to(".box", { x: 100, duration: 1 }); tl.to(".box", { rotation: 180, duration: 0.5 });',
        annotatedCode: `const tl = gsap.timeline();
tl.to(".box", { x: 100, duration: 1 });      // ← 1er: se mueve
tl.to(".box", { rotation: 180, duration: 0.5 }); // ← 2do: rota`,
      },
      {
        description: "Timeline con defaults — duración y ease compartidos",
        code: 'const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power2.out" } }); tl.to(".box", { x: 100 }); tl.to(".box", { rotation: 360 });',
        annotatedCode: `const tl = gsap.timeline({
  defaults: { duration: 0.5, ease: "power2.out" }  // ← heredado por todos
});
tl.to(".box", { x: 100 });
tl.to(".box", { rotation: 360 });`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Primera timeline",
        instructions:
          "Crea una **timeline** con `gsap.timeline()`. Añade un solo `.to()` que mueva `.box` **100px a la derecha** en **1 segundo**.",
        hint: "Usa `const tl = gsap.timeline(); tl.to(\\\".box\\\", { x: 100, duration: 1 });`",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline()", ".to(", ".box", "x:", "100", "duration:", "1"],
          }),
      },
      {
        id: 2,
        title: "Defaults",
        instructions:
          "Crea una timeline con `defaults: { duration: 0.5 }`. Luego añade **dos tweens**: uno a **x: 100** y otro a **rotation: 360**.",
        hint: "Los defaults se pasan como objeto a gsap.timeline({ defaults: { ... } }). Así no repites duration en cada tween.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["defaults", "duration: 0.5", ".to(", ".box", "x:", "100", "rotation:", "360"],
            minTweens: 2,
          }),
      },
      {
        id: 3,
        title: "Secuencia de 3",
        instructions:
          "Crea una timeline con **3 tweens** en secuencia: `.to()` con `x: 100`, `.to()` con `rotation: 360`, y `.to()` con `scale: 0.5`. Todos con `duration: 0.5`.",
        hint: "Encadena tres `.to()` llamando tl.to() tres veces seguidas.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline()", ".to(", ".box", "x:", "100", "rotation:", "360", "scale:", "0.5", "duration: 0.5"],
            minTweens: 3,
          }),
      },
    ],
    references: [
      { signature: 'gsap.timeline(vars)', description: 'Crea una nueva timeline. Acepta defaults, paused, etc.' },
      { signature: '.to(target, vars)', description: 'Añade un tween .to() al final de la timeline' },
      { signature: '.from(target, vars)', description: 'Añade un tween .from() al final de la timeline' },
      { signature: '.fromTo(target, fromVars, toVars)', description: 'Añade un tween .fromTo() al final' },
      { signature: 'defaults: { ... }', description: 'Valores por defecto que heredan todos los tweens hijos' },
    ],
  },
  {
    id: 8,
    moduleId: 3,
    moduleTitle: "Timelines",
    title: "Position Parameter",
    order: 2,
    concept: "Controla cuándo comienza cada tween en la timeline",
    explanation: `El **position parameter** es el tercer argumento (o posición) en \`.to()\`, \`.from()\`, etc. Controla **cuándo** comienza ese tween dentro de la timeline.

Valores más usados:

• **"+=N"** — Comienza N segundos después de que termine el tween anterior (por defecto)
• **"-=N"** — Comienza N segundos antes de que termine el anterior (se solapan)
• **"<"** — Comienza al mismo tiempo que el tween anterior empezó
• **">"** — Comienza al mismo tiempo que el tween anterior termina (igual que el default)
• **N** — Número absoluto en segundos desde el inicio de la timeline`,
    structure: `const tl = gsap.timeline();
tl.to(".box", { x: 100, duration: 1 });
tl.to(".box", { rotation: 180, duration: 0.5 }, "+=0.5"); // ← gap de 0.5s
tl.to(".box", { scale: 0.5, duration: 0.3 }, "-=0.2");   // ← se solapa 0.2s
tl.to(".box", { opacity: 0.5, duration: 0.3 }, "<");     // ← mismo inicio que el anterior`,
    examples: [
      {
        description: "Gap entre tweens (+=0.5)",
        code: 'const tl = gsap.timeline(); tl.to(".box", { x: 100, duration: 0.5 }); tl.to(".box", { rotation: 180, duration: 0.5 }, "+=0.5");',
        annotatedCode: `const tl = gsap.timeline();
tl.to(".box", { x: 100, duration: 0.5 });
tl.to(".box", { rotation: 180, duration: 0.5 }, "+=0.5"); // ← espera 0.5s extra`,
      },
      {
        description: "Tweens solapados (-=0.5)",
        code: 'const tl = gsap.timeline(); tl.to(".box", { x: 100, duration: 1 }); tl.to(".box", { rotation: 180, duration: 0.5 }, "-=0.5");',
        annotatedCode: `const tl = gsap.timeline();
tl.to(".box", { x: 100, duration: 1 });
tl.to(".box", { rotation: 180, duration: 0.5 }, "-=0.5"); // ← empieza antes de que termine`,
      },
      {
        description: "Mismo inicio con posición \"<\"",
        code: 'const tl = gsap.timeline(); tl.to(".box", { scale: 0.5, duration: 0.5 }); tl.to(".box", { opacity: 0.5, duration: 0.5 }, "<");',
        annotatedCode: `const tl = gsap.timeline();
tl.to(".box", { scale: 0.5, duration: 0.5 });
tl.to(".box", { opacity: 0.5, duration: 0.5 }, "<"); // ← empieza al mismo tiempo`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Gap entre tweens",
        instructions:
          "Crea una timeline con **dos tweens**: el primero mueve `.box` a **x: 100** en **0.5s**, el segundo rota **rotation: 180** en **0.5s** con un **gap de 0.5s** usando el parámetro `\"+=0.5\"`.",
        hint: "El primer tween es normal, el segundo lleva \", \\\"+=0.5\\\")\" como tercer argumento.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline()", ".to(", ".box", "x:", "100", "rotation:", "180", "duration: 0.5"],
            minTweens: 2,
          }),
      },
      {
        id: 2,
        title: "Solapar tweens",
        instructions:
          "Crea una timeline con **dos tweens que se solapen**: el primero mueve a **x: 200** en **1s**, el segundo rota **rotation: 360** en **0.5s** pero **empieza 0.5s antes** de que termine el primero, usando `\"-=0.5\"`.",
        hint: "El position parameter \"-=0.5\" hace que el tween empiece 0.5s antes de que termine el anterior.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline()", ".to(", ".box", "x:", "200", "rotation:", "360"],
            minTweens: 2,
          }),
      },
      {
        id: 3,
        title: "Mismo inicio",
        instructions:
          "Crea una timeline con **dos tweens que empiecen al mismo tiempo**: el primero escala **scale: 0.5** en **0.5s**, el segundo usa **opacity: 0.5** en **0.5s** con la posición `\"<\"`.",
        hint: "El position parameter \"<\" hace que el tween empiece al mismo tiempo que el anterior.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline()", ".to(", ".box", "scale:", "0.5", "opacity:", "0.5", "duration: 0.5"],
            minTweens: 2,
          }),
      },
    ],
    references: [
      { signature: '"+=N"', description: 'Empieza N segundos después de que termine el tween anterior' },
      { signature: '"-=N"', description: 'Empieza N segundos antes de que termine el anterior (solapa)' },
      { signature: '"<"', description: 'Empieza al mismo tiempo que el tween anterior' },
      { signature: '">"', description: 'Empieza al mismo tiempo que termina el tween anterior (default)' },
      { signature: 'N (número)', description: 'Empieza en la posición N (segundos desde el inicio de la timeline)' },
    ],
  },
  {
    id: 9,
    moduleId: 3,
    moduleTitle: "Timelines",
    title: "Nesting y control",
    order: 3,
    concept: "Anida timelines y controla la reproducción",
    explanation: `Puedes **anidar timelines** dentro de otras timelines con \`.add()\`. Esto te permite organizar animaciones complejas en partes más pequeñas y reutilizables.

También puedes **controlar** la reproducción con \`.play()\`, \`.pause()\`, \`.reverse()\`.

Los **labels** te permiten marcar posiciones dentro de la timeline para referencia:
\`\`\`js
const tl = gsap.timeline();
tl.addLabel("inicio", 0);
tl.to(".box", { x: 100 }, "inicio");
\`\`\`

Con **paused: true** creas la timeline detenida y puedes iniciarla manualmente.`,
    structure: `// Nesting
const child = gsap.timeline();
child.to(".box", { x: 100, duration: 0.5 });
child.to(".box", { rotation: 180, duration: 0.5 });

const master = gsap.timeline();
master.add(child);
master.to(".box", { scale: 0.5, duration: 0.3 });

// Labels
const tl2 = gsap.timeline();
tl2.addLabel("start", 0);
tl2.to(".box", { x: 100 }, "start");

// Paused + play
const tl3 = gsap.timeline({ paused: true });
tl3.to(".box", { x: 100, duration: 1 });
tl3.play();`,
    examples: [
      {
        description: "Timeline anidada (child dentro de master)",
        code: 'const child = gsap.timeline(); child.to(".box", { x: 100, duration: 0.5 }); child.to(".box", { rotation: 180, duration: 0.5 }); const master = gsap.timeline(); master.add(child); master.to(".box", { scale: 0.5, duration: 0.3 });',
        annotatedCode: `const child = gsap.timeline();
child.to(".box", { x: 100, duration: 0.5 });
child.to(".box", { rotation: 180, duration: 0.5 });

const master = gsap.timeline();
master.add(child);          // ← añade la timeline hija
master.to(".box", { scale: 0.5, duration: 0.3 });`,
      },
      {
        description: "Timeline pausada + play",
        code: 'const tl = gsap.timeline({ paused: true }); tl.to(".box", { x: 100, duration: 1 }); tl.play();',
        annotatedCode: `const tl = gsap.timeline({ paused: true });  // ← empieza detenida
tl.to(".box", { x: 100, duration: 1 });
tl.play();  // ← inicia manualmente`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Timeline anidada",
        instructions:
          "Crea una **timeline hija** (`child`) con un `.to()` a **x: 100** en **0.5s** y otro `.to()` a **rotation: 180** en **0.5s**. Luego crea una **timeline maestra** (`master`) que añada la `child` con `.add()` y luego un `.to()` a **scale: 0.5** en **0.3s**.",
        hint: "Usa master.add(child) para insertar la timeline hija en la maestra.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline", ".add(", ".to(", ".box", "x:", "100", "rotation:", "180", "scale:", "0.5"],
            minTweens: 3,
          }),
      },
      {
        id: 2,
        title: "Labels",
        instructions:
          "Crea una timeline con **dos labels**: `\"inicio\"` en la posición 0 y `\"fin\"` en `\"+=1\"`. Añade un `.to()` a **x: 100** en el label `\"inicio\"` y otro `.to()` a **rotation: 360** en el label `\"fin\"`.",
        hint: "Usa tl.addLabel(\\\"nombre\\\", posicion) para crear labels y luego pásalos como position parameter.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["addLabel(", ".to(", ".box", "x:", "100", "rotation:", "360"],
            minTweens: 2,
          }),
      },
      {
        id: 3,
        title: "Paused + Play",
        instructions:
          "Crea una timeline **pausada** con `paused: true`, añade un `.to()` a **x: 200** en **1s** y otro `.to()` a **rotation: 360** en **1s**. Luego llama a `.play()` para iniciarla.",
        hint: "La timeline se crea detenida con { paused: true } y se inicia con tl.play().",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["paused:", "true", ".to(", ".box", "x:", "200", "rotation:", "360", ".play("],
            minTweens: 2,
          }),
      },
    ],
    references: [
      { signature: 'tl.add(subTimeline, position)', description: 'Añade una timeline hija en la posición indicada' },
      { signature: 'tl.addLabel(name, position)', description: 'Marca una posición con un nombre para referencia' },
      { signature: 'tl.play() / .pause() / .reverse()', description: 'Controla manualmente la reproducción' },
      { signature: 'paused: true', description: 'Crea la timeline detenida; usa .play() para iniciarla' },
      { signature: 'gsap.timeline(vars)', description: 'Crea una nueva timeline con opciones (defaults, paused, etc.)' },
    ],
  },
  // ═══════════════════════════════════════════
  // MÓDULO 4: SCROLLTRIGGER
  // ═══════════════════════════════════════════
  {
    id: 10,
    moduleId: 4,
    moduleTitle: "ScrollTrigger",
    title: "ScrollTrigger básico",
    order: 1,
    concept: "Anima elementos cuando el usuario scrollea",
    explanation: `**ScrollTrigger** es el plugin que vincula animaciones con el scroll del usuario. Con él puedes disparar tweens cuando un elemento entra en el viewport, y controlar su reproducción según avanza el scroll.

Registro (ya hecho en el proyecto):
\`\`\`js
gsap.registerPlugin(ScrollTrigger);
\`\`\`

Configuración básica:
\`\`\`js
gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",    // cuando el TOP del trigger llega al 80% del viewport
    end: "bottom 20%",   // cuando el BOTTOM del trigger llega al 20%
    toggleActions: "play reverse play reverse"
    // onEnter: play, onLeave: reverse, onEnterBack: play, onLeaveBack: reverse
  }
});
\`\`\`

**start** y **end** usan el formato \`"triggerPos viewportPos"\`.
Ejemplos: \`"top top"\`, \`"center center"\`, \`"bottom 80%"\`, \`"+=300"\`.

**toggleActions** tiene 4 acciones separadas por espacio: onEnter, onLeave, onEnterBack, onLeaveBack.
Valores posibles: play, pause, resume, reset, restart, complete, reverse, none.`,
    structure: `gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    toggleActions: "play reverse play reverse",
  },
});`,
    examples: [
      {
        description: "Animación al scrollear con toggleActions",
        code: 'gsap.to(".box", { x: 200, scrollTrigger: { trigger: ".box", start: "top 80%", end: "bottom 20%", toggleActions: "play reverse play reverse" } });',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",                      // ← empieza al 80% del viewport
    end: "bottom 20%",                     // ← termina al 20%
    toggleActions: "play reverse play reverse", // ← play al entrar, reverse al salir
  },
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "ScrollTrigger básico",
        instructions:
          "Escribe un `gsap.to()` que mueva `.box` a **x: 200** cuando el usuario scrollee. Configura `scrollTrigger` con `trigger: \".box\"`, `start: \"top 80%\"`, `end: \"bottom 20%\"` y `toggleActions: \"play reverse play reverse\"`.",
        hint: "El scrollTrigger va dentro del objeto de vars del tween, junto a x y duration.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "trigger:", "start:", "end:", "toggleActions", "play reverse play reverse", "x:", "200"],
          }),
      },
      {
        id: 2,
        title: "Posiciones personalizadas",
        instructions:
          "Crea un `gsap.to()` que rote `.box` **360 grados** con `scrollTrigger`. Usa `start: \"top 70%\"` y `end: \"bottom 30%\"` con `toggleActions: \"play reverse play reverse\"`.",
        hint: "Cambia start y end para controlar cuándo empieza y termina la animación.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "toggleActions", "rotation:", "360"],
          }),
      },
      {
        id: 3,
        title: "Múltiples propiedades",
        instructions:
          "Crea un `gsap.to()` que anime **x: 200** y **rotation: 180** con scrollTrigger. Usa `start: \"top 80%\"`, `end: \"bottom 20%\"` y `toggleActions: \"play reverse play reverse\"`.",
        hint: "Puedes animar varias propiedades a la vez en el mismo tween.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "toggleActions", "x:", "200", "rotation:", "180"],
          }),
      },
    ],
    references: [
      { signature: 'scrollTrigger: { ... }', description: 'Objeto de configuración que vincula el tween al scroll' },
      { signature: 'trigger: ".selector"', description: 'Elemento que define las posiciones de start/end' },
      { signature: 'start: "top 80%"', description: 'Cuándo empieza la animación (triggerPos viewportPos)' },
      { signature: 'end: "bottom 20%"', description: 'Cuándo termina la animación (triggerPos viewportPos)' },
      { signature: 'toggleActions: "..."', description: '4 acciones: onEnter onLeave onEnterBack onLeaveBack' },
    ],
  },
  {
    id: 11,
    moduleId: 4,
    moduleTitle: "ScrollTrigger",
    title: "Scrub y Pin",
    order: 2,
    concept: "Vincula el progreso al scroll y fija elementos",
    explanation: `**Scrub** vincula el progreso de la animación directamente al scroll del usuario. En lugar de reproducirse y luego rebobinar (toggleActions), el tween avanza y retrocede según la posición del scroll.

\`scrub: true\` — progreso 1:1 con el scroll
\`scrub: 1\` — el playhead tarda 1s en "alcanzar" el scroll (efecto más suave)

**Pin** fija el trigger en su lugar mientras la animación está activa. El contenido sigue scrolleando pero el elemento se queda clavado. Requiere \`scrub\` para tener sentido.

\`\`\`js
gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    scrub: true,        // ← vincula progreso al scroll
  },
});
\`\`\`

\`\`\`js
gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top top",
    end: "+=200",
    scrub: 1,
    pin: true,           // ← fija el trigger
  },
});
\`\`\``,
    structure: `// Scrub
gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    scrub: true,
  },
});

// Pin + Scrub
gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top top",
    end: "+=300",
    scrub: 1,
    pin: true,
  },
});`,
    examples: [
      {
        description: "Animación vinculada al scroll con scrub: true",
        code: 'gsap.to(".box", { x: 200, scrollTrigger: { trigger: ".box", start: "top 80%", end: "bottom 20%", scrub: true } });',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    scrub: true,    // ← avanza y retrocede con el scroll
  },
});`,
      },
      {
        description: "Pin + Scrub: el .box se fija mientras scrollea",
        code: 'gsap.to(".box", { x: 200, rotation: 360, scrollTrigger: { trigger: ".box", start: "top top", end: "+=300", scrub: 1, pin: true } });',
        annotatedCode: `gsap.to(".box", {
  x: 200,
  rotation: 360,
  scrollTrigger: {
    trigger: ".box",
    start: "top top",
    end: "+=300",    // ← dura 300px de scroll
    scrub: 1,        // ← suavizado de 1s
    pin: true,       // ← fija el elemento
  },
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Scrub básico",
        instructions:
          "Crea un `gsap.to()` que anime **x: 200** con `scrollTrigger`. Añade `scrub: true` en lugar de toggleActions. Usa `start: \"top 80%\"`, `end: \"bottom 20%\"`.",
        hint: "Con scrub la animación avanza y retrocede según scrollees. No necesitas toggleActions.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "x:", "200"],
          }),
      },
      {
        id: 2,
        title: "Scrub con retraso",
        instructions:
          "Crea un `gsap.to()` que anime **rotation: 360** con `scrub: 1` (con lag de 1s). Usa `start: \"top 80%\"`, `end: \"bottom 20%\"`.",
        hint: "scrub: 1 hace que el playhead tarde 1s en alcanzar el scroll, creando un efecto más orgánico.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "rotation:", "360"],
          }),
      },
      {
        id: 3,
        title: "Pin + Scrub",
        instructions:
          "Crea un `gsap.to()` que anime **x: 200** y **rotation: 360** con `pin: true` y `scrub: 1`. Usa `start: \"top top\"` y `end: \"+=300\"`.",
        hint: "Con pin: true el elemento se fija mientras scrollea. start: \"top top\" y end: \"+=300\" controlan la duración del pin.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "pin:", "x:", "200", "rotation:", "360"],
          }),
      },
    ],
    references: [
      { signature: 'scrub: true / número', description: 'Vincula el progreso al scroll. Número = segundos de retraso' },
      { signature: 'pin: true', description: 'Fija el trigger mientras la animación está activa' },
      { signature: 'pinSpacing: false', description: 'Opcional: evita que GSAP añada un spacer' },
      { signature: 'start: "top top"', description: 'El trigger empieza cuando su top llega al top del viewport' },
      { signature: 'end: "+=N"', description: 'La animación dura N píxeles de scroll desde el start' },
    ],
  },
  {
    id: 12,
    moduleId: 4,
    moduleTitle: "ScrollTrigger",
    title: "Timeline + ScrollTrigger",
    order: 3,
    concept: "Combina timelines con scrollTrigger para animaciones secuenciales",
    explanation: `Puedes poner el ` + "`scrollTrigger`" + ` directamente en la **timeline** en lugar de en cada tween. Así toda la secuencia se vincula al scroll.

\`\`\`js
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    scrub: true,
  },
});
tl.to(".box", { x: 100 });        // ← 1ro
tl.to(".box", { rotation: 180 }); // ← 2do
\`\`\`

Con **scrub** en la timeline, el usuario scrollea y la línea de tiempo completa avanza: primero se mueve, luego rota.

Con **pin** la caja se fija mientras toda la secuencia se reproduce.

> ⚠️ El ` + "`ScrollTrigger`" + ` va en el objeto de la timeline, NO en los tweens hijos.`,
    structure: `const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    scrub: true,
  },
});
tl.to(".box", { x: 100 });
tl.to(".box", { rotation: 180 });`,
    examples: [
      {
        description: "Timeline con scrub: la secuencia avanza con el scroll",
        code: 'const tl = gsap.timeline({ scrollTrigger: { trigger: ".box", start: "top 80%", end: "bottom 20%", scrub: true } }); tl.to(".box", { x: 100 }); tl.to(".box", { rotation: 180 });',
        annotatedCode: `const tl = gsap.timeline({
  scrollTrigger: {                     // ← scrollTrigger en la timeline
    trigger: ".box",
    start: "top 80%",
    end: "bottom 20%",
    scrub: true,
  },
});
tl.to(".box", { x: 100 });            // ← 1ro: se mueve
tl.to(".box", { rotation: 180 });     // ← 2do: rota`,
      },
      {
        description: "Timeline con pin + scrub",
        code: 'const tl = gsap.timeline({ scrollTrigger: { trigger: ".box", start: "top top", end: "+=400", scrub: 1, pin: true } }); tl.to(".box", { x: 100 }); tl.to(".box", { rotation: 360 }); tl.to(".box", { scale: 0.5 });',
        annotatedCode: `const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".box",
    start: "top top",
    end: "+=400",
    scrub: 1,
    pin: true,    // ← fija el elemento
  },
});
tl.to(".box", { x: 100 });
tl.to(".box", { rotation: 360 });
tl.to(".box", { scale: 0.5 });`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Timeline con scrub",
        instructions:
          "Crea una **timeline** con `scrollTrigger` que tenga `scrub: true`. Añade dos `.to()`: uno a **x: 100** y otro a **rotation: 360**.",
        hint: "El scrollTrigger va en el objeto de gsap.timeline(), no en los tweens.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline", "scrollTrigger", "scrub", ".to(", "x:", "100", "rotation:", "360"],
            minTweens: 2,
          }),
      },
      {
        id: 2,
        title: "Timeline con pin",
        instructions:
          "Crea una **timeline** con `scrollTrigger` que tenga `pin: true` y `scrub: 1`. Añade dos `.to()`: uno a **x: 100** y otro a **rotation: 360**. Usa `start: \"top top\"` y `end: \"+=400\"`.",
        hint: "El pin fija el trigger mientras la animación se reproduce. start: \"top top\" y end: \"+=N\" controlan la duración.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline", "scrollTrigger", "pin:", "scrub", ".to(", "x:", "100", "rotation:", "360"],
            minTweens: 2,
          }),
      },
      {
        id: 3,
        title: "Timeline con 3 tweens + scrub",
        instructions:
          "Crea una **timeline** con `scrollTrigger`, `scrub: true`. Añade **3 tweens**: `.to()` con `x: 100`, `.to()` con `rotation: 180`, y `.to()` con `scale: 0.5`.",
        hint: "Encadena 3 tweens en la timeline. Con scrub, el scroll controla el progreso de toda la secuencia.",
        initialCode: "",
        scrollPreview: true,
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline", "scrollTrigger", "scrub", ".to(", "x:", "100", "rotation:", "180", "scale:", "0.5"],
            minTweens: 3,
          }),
      },
    ],
    references: [
      { signature: 'gsap.timeline({ scrollTrigger: {...} })', description: 'ScrollTrigger en la timeline controla toda la secuencia' },
      { signature: 'scrub: true / número', description: 'Vincula el progreso de la timeline al scroll' },
      { signature: 'pin: true', description: 'Fija el trigger mientras la timeline se reproduce' },
      { signature: 'tl.to(target, vars)', description: 'Añade un tween a la timeline (hereda el scrollTrigger)' },
    ],
  },
  // ═══════════════════════════════════════════
  // MÓDULO 4: SCROLLTRIGGER — Nivel 4: Parallax
  // ═══════════════════════════════════════════
  {
    id: 17,
    moduleId: 4,
    moduleTitle: "ScrollTrigger",
    title: "Efecto Parallax",
    order: 4,
    concept: "Crea profundidad 3D moviendo 4 capas a velocidades distintas con scrub",
    explanation: `El **efecto parallax** es una de las técnicas visuales más impactantes del desarrollo web. Funciona moviendo varias capas a velocidades diferentes mientras scrollease, recreando la profundidad del mundo real.

El preview tiene **4 capas** listas para animar:

\`.parallax-bg\` → fondo degradado (la más lejana — se mueve muy lento)  
\`.parallax-mid\` → anillo decorativo (velocidad media-baja)  
\`.box\` → la caja principal (velocidad media)  
\`.parallax-fg\` → texto "SCROLL" en primer plano (la más rápida)

La clave del parallax está en los **valores de \`y\`** con \`scrub: true\`:

\`\`\`js
gsap.to(".parallax-bg",   { y: -80, scrollTrigger: { ... } });  // lento
gsap.to(".parallax-mid", { y: -200, rotation: 180, ... });     // medio
gsap.to(".box",          { y: -350, rotation: 360, ... });     // rápido
gsap.to(".parallax-fg",  { y: -600, scale: 0.3, opacity: 0.2, ... }); // rapidísimo
\`\`\`

Entre más negativo es \`y\`, más rápido sube el elemento al scrollear.  
La diferencia de velocidades + efectos como \`rotation\`, \`scale\` y \`opacity\` = efecto "wow".`,
    structure: `// Parallax completo: 4 capas a 4 velocidades diferentes
gsap.to(".parallax-bg", {
  scale: 1.2, y: -100,
  scrollTrigger: { trigger: ".parallax-bg", start: "top bottom", end: "bottom top", scrub: true },
});
gsap.to(".parallax-mid", {
  y: -200, rotation: 180,
  scrollTrigger: { trigger: ".parallax-mid", start: "top bottom", end: "bottom top", scrub: true },
});
gsap.to(".box", {
  y: -350, rotation: 360,
  scrollTrigger: { trigger: ".box", start: "top bottom", end: "bottom top", scrub: true },
});
gsap.to(".parallax-fg", {
  y: -600, scale: 0.3, opacity: 0.2,
  scrollTrigger: { trigger: ".parallax-fg", start: "top bottom", end: "bottom top", scrub: true },
});`,
    examples: [
      {
        description: "🔥 Parallax completo 4 capas: cada una sube, rota, escala y se desvanece a distinta velocidad",
        code: 'gsap.to(".parallax-bg", { scale: 1.2, y: -100, scrollTrigger: { trigger: ".parallax-bg", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".parallax-mid", { y: -200, rotation: 180, scrollTrigger: { trigger: ".parallax-mid", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".box", { y: -350, rotation: 360, scrollTrigger: { trigger: ".box", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".parallax-fg", { y: -600, scale: 0.3, opacity: 0.2, scrollTrigger: { trigger: ".parallax-fg", start: "top bottom", end: "bottom top", scrub: true } });',
        annotatedCode: `// 🌌 Fondo: se expande lentamente y sube muy poco
gsap.to(".parallax-bg", {
  scale: 1.2, y: -100,
  scrollTrigger: { trigger: ".parallax-bg", start: "top bottom", end: "bottom top", scrub: true },
});
// ⭕ Anillo decorativo: sube y gira 180°
gsap.to(".parallax-mid", {
  y: -200, rotation: 180,
  scrollTrigger: { trigger: ".parallax-mid", start: "top bottom", end: "bottom top", scrub: true },
});
// 📦 Caja principal: sube MUCHO más y da una vuelta completa
gsap.to(".box", {
  y: -350, rotation: 360,
  scrollTrigger: { trigger: ".box", start: "top bottom", end: "bottom top", scrub: true },
});
// 🔤 Texto frontal: sube rapidísimo, se encoge y desaparece
gsap.to(".parallax-fg", {
  y: -600, scale: 0.3, opacity: 0.2,
  scrollTrigger: { trigger: ".parallax-fg", start: "top bottom", end: "bottom top", scrub: true },
});`,
      },
      {
        description: "🎬 Timeline parallax: fondo + anillo con scrub, luego box con timeline (sube → gira → escala), fg se desvanece",
        code: 'gsap.to(".parallax-bg", { y: -100, scrollTrigger: { trigger: ".parallax-bg", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".parallax-mid", { y: -200, rotation: 180, opacity: 0.5, scrollTrigger: { trigger: ".parallax-mid", start: "top bottom", end: "bottom top", scrub: true } }); const tl = gsap.timeline({ scrollTrigger: { trigger: ".box", start: "top bottom", end: "bottom top", scrub: true } }); tl.to(".box", { y: -200 }); tl.to(".box", { rotation: 360 }, "-=0.3"); tl.to(".box", { scale: 0.5 }, "-=0.3"); gsap.to(".parallax-fg", { opacity: 0, y: -500, scrollTrigger: { trigger: ".parallax-fg", start: "top bottom", end: "bottom top", scrub: true } });',
        annotatedCode: `// 🌌 Fondo + anillo: animaciones independientes con scrub
gsap.to(".parallax-bg", {
  y: -100,
  scrollTrigger: { trigger: ".parallax-bg", start: "top bottom", end: "bottom top", scrub: true },
});
gsap.to(".parallax-mid", {
  y: -200, rotation: 180, opacity: 0.5,
  scrollTrigger: { trigger: ".parallax-mid", start: "top bottom", end: "bottom top", scrub: true },
});
// 📦 Timeline para la caja: sube → gira → se encoge en secuencia
const tl = gsap.timeline({
  scrollTrigger: { trigger: ".box", start: "top bottom", end: "bottom top", scrub: true },
});
tl.to(".box", { y: -200 });          // 1ro sube
tl.to(".box", { rotation: 360 }, "-=0.3"); // 2do gira (se solapa)
tl.to(".box", { scale: 0.5 }, "-=0.3");    // 3ro encoge (se solapa)
// 🔤 Texto frontal: se desvanece mientras sube
gsap.to(".parallax-fg", {
  opacity: 0, y: -500,
  scrollTrigger: { trigger: ".parallax-fg", start: "top bottom", end: "bottom top", scrub: true },
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Anima una capa",
        instructions:
          "Anima solo **\`.box\`** con **\`y: -250\`** y **\`rotation: 360\`**. Configura el scrollTrigger: \`trigger: \".box\"\`, \`start: \"top bottom\"\`, \`end: \"bottom top\"\`, \`scrub: true\`. Mientras scrollease, la caja subirá dando una vuelta.",
        hint: "Con scrub: true no necesitas duration. La animación progresa con el scroll.",
        initialCode: "",
        scrollPreview: true,
        customPreview: "parallax",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "y:", "-250", "rotation:", "360", '.box'],
          }),
      },
      {
        id: 2,
        title: "Dos capas con rotación",
        instructions:
          "Agrega **\`.parallax-mid\`** con **\`y: -150\`** y **\`rotation: 180\`**, y **\`.box\`** con **\`y: -300\`** y **\`rotation: 360\`**. El anillo gira media vuelta mientras la caja da una vuelta completa. Ambos con su propio scrollTrigger y scrub.",
        hint: "Cada capa necesita su propio gsap.to(). El anillo (-150, 180°) va más lento que la caja (-300, 360°).",
        initialCode: "",
        scrollPreview: true,
        customPreview: "parallax",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "y:", "-150", "y:", "-300", "rotation:", "180", "rotation:", "360", ".parallax-mid", '.box'],
          }),
      },
      {
        id: 3,
        title: "Parallax espectacular 4 capas",
        instructions:
          "Crea el parallax completo con las **4 capas**: fondo (\`.parallax-bg\`) con \`scale: 1.2\` y \`y: -100\`, anillo (\`.parallax-mid\`) con \`y: -200\` y \`rotation: 180\`, caja (\`.box\`) con \`y: -350\` y \`rotation: 360\`, y texto (\`.parallax-fg\`) con \`y: -600\`, \`scale: 0.3\` y \`opacity: 0.2\`. Las 4 con scrollTrigger y scrub.",
        hint: "El primer plano debe tener el y más negativo (-600) para el efecto más dramático. El fondo solo -100 y scale: 1.2.",
        initialCode: "",
        scrollPreview: true,
        customPreview: "parallax",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "scale:", "1.2", "y:", "-100", "y:", "-200", "y:", "-350", "y:", "-600", "rotation:", "180", "rotation:", "360", "scale: 0.3", "opacity:", "0.2"],
          }),
      },
    ],
    references: [
      { signature: 'y: número (negativo = arriba)', description: 'Movimiento vertical. Negativo sube (efecto parallax: más negativo = más rápido)' },
      { signature: 'scale: número', description: 'Escala (1.2 = agrandar, 0.3 = encoger)' },
      { signature: 'rotation: número', description: 'Rotación en grados. Combinado con parallax crea efectos espectaculares' },
      { signature: 'opacity: número', description: 'Opacidad (0-1). Desvanecer capas al scrollear añade profundidad' },
      { signature: 'start: "top bottom" / end: "bottom top"', description: 'La animación abarca desde que el trigger entra hasta que sale del viewport' },
      { signature: 'scrub: true', description: 'Vincula el progreso al scroll — esencial para parallax' },
      { signature: '.parallax-bg / .parallax-mid / .box / .parallax-fg', description: 'Las 4 capas del preview: fondo, anillo, caja, primer plano' },
      { signature: 'gsap.timeline({ scrollTrigger: {...} })', description: 'Timeline completa vinculada al scroll para secuencias parallax' },
    ],
  },
  // ═══════════════════════════════════════════
  // MÓDULO 5: PLUGINS AVANZADOS
  // ═══════════════════════════════════════════
  {
    id: 13,
    moduleId: 5,
    moduleTitle: "Plugins avanzados",
    title: "TextPlugin",
    order: 1,
    concept: "Anima el contenido de texto de un elemento",
    explanation: `**TextPlugin** te permite cambiar el texto de un elemento de forma animada. En lugar de que el texto aparezca de golpe, GSAP lo escribe caracter por caracter, como si alguien estuviera tecleando.

TextPlugin se activa automáticamente al usar la propiedad \`text\` en un tween. No necesitas llamarlo directamente — solo úsalo como cualquier otra propiedad de GSAP.

\`\`\`js
gsap.to(".box", {
  text: "Nuevo texto",  // ← se anima caracter por caracter
  duration: 2
});
\`\`\`

También puedes combinarlo con otras propiedades como duration, delay, ease, etc.`,
    structure: `gsap.to(".box", {
  text: "Hello GSAP",   // ← el texto cambia animado
  duration: 2           // ← tarda 2s en escribirse
});

gsap.to(".box", {
  text: "Nuevo valor",
  duration: 1.5,
  ease: "power2.out",
  delay: 0.5
});`,
    examples: [
      {
        description: "El texto 'GSAP' cambia a '¡Animado!' caracter por caracter",
        code: 'gsap.to(".box", { text: "¡Animado!", duration: 2 })',
        annotatedCode: `gsap.to(".box", {
  text: "¡Animado!",   // ← el texto se reemplaza animadamente
  duration: 2          // ← tarda 2 segundos en escribirse
});`,
      },
      {
        description: "Texto con ease y delay — aparece después de 1s",
        code: 'gsap.to(".box", { text: "Bienvenido", duration: 1.5, ease: "power2.out", delay: 1 })',
        annotatedCode: `gsap.to(".box", {
  text: "Bienvenido",              // ← texto final animado
  duration: 1.5,                   // ← duración de la escritura
  ease: "power2.out",              // ← acelera suavemente
  delay: 1                         // ← espera 1s antes de empezar
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Primer texto animado",
        instructions:
          'Escribe un \`gsap.to(".box", ...)\` que cambie el texto de la caja a **"GSAP"** (respetando mayúsculas) en **2 segundos**.',
        hint: 'Usa la propiedad "text" con el valor "GSAP" y duration: 2.',
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ['gsap.to(', '".box"', 'text:', '"GSAP"', 'duration:', '2'],
          }),
      },
      {
        id: 2,
        title: "Mensaje con retardo",
        instructions:
          'Escribe un \`gsap.to(".box", ...)\` que muestre el texto **"Academia"** en **1.5 segundos**, con un **delay de 1 segundo** y **ease: "power2.out"**.',
        hint: 'Necesitas text, duration, delay y ease.',
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ['gsap.to(', '".box"', 'text:', '"Academia"', 'duration:', '1.5', 'delay:', '1', 'ease:', 'power2.out'],
          }),
      },
      {
        id: 3,
        title: "Texto + propiedades combinadas",
        instructions:
          'Escribe un gsap.to() que cambie el texto a **"Completado"** en **2s** con **ease: "back.out(1.7)"** y **delay: 0.5**.',
        hint: 'Combina text, duration, ease y delay en un solo tween.',
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ['gsap.to(', '".box"', 'text:', '"Completado"', 'duration:', '2', 'ease:', 'back.out(1.7)', 'delay:', '0.5'],
          }),
      },
    ],
    references: [
      { signature: 'text: "string"', description: 'Cambia el contenido de texto del elemento con animación caracter por caracter' },
      { signature: 'gsap.to(target, vars)', description: 'Anima desde el estado actual HASTA los valores finales' },
      { signature: 'duration: número', description: 'Duración de la animación en segundos' },
      { signature: 'delay: número', description: 'Pausa antes de que comience la animación' },
    ],
  },
  {
    id: 14,
    moduleId: 5,
    moduleTitle: "Plugins avanzados",
    title: "SplitText",
    order: 2,
    concept: "Divide el texto en caracteres, palabras o líneas para animarlos por separado",
    explanation: `**SplitText** divide el contenido de texto de un elemento en partes más pequeñas: caracteres, palabras y/o líneas. Cada parte se convierte en un elemento individual que puedes animar por separado.

Esto permite efectos como palabras que entran volando una a una, o caracteres que aparecen con un fade escalonado.

\`\`\`js
const split = SplitText.create(".box", {
  type: "chars, words"   // ← divide en caracteres y palabras
});

gsap.from(split.chars, {
  opacity: 0,
  y: 20,
  stagger: 0.03         // ← cada caracter aparece con un pequeño retraso
});
\`\`\`

El método \`SplitText.create()\` acepta un selector o elemento y un objeto con \`type\`. Los tipos disponibles son \`"chars"\`, \`"words"\` y \`"lines"\`, separados por coma.

Luego puedes animar \`split.chars\`, \`split.words\` o \`split.lines\` como cualquier otro target de GSAP.
Usa \`stagger\` para crear retrasos escalonados entre cada elemento.`,
    structure: `// 1. Dividir el texto
const split = SplitText.create(".box", {
  type: "chars, words"
});

// 2. Animar las partes
gsap.from(split.chars, {
  opacity: 0,
  y: 30,
  stagger: 0.03,      // ← escalona cada caracter
  duration: 0.4
});

// split.revert()  // ← restaura el HTML original si es necesario`,
    examples: [
      {
        description: "Caracteres que aparecen desde abajo con stagger",
        code: 'const split = SplitText.create(".box", { type: "chars" }); gsap.from(split.chars, { opacity: 0, y: 20, stagger: 0.03, duration: 0.4 })',
        annotatedCode: `const split = SplitText.create(".box", {
  type: "chars"               // ← divide en caracteres individuales
});
gsap.from(split.chars, {
  opacity: 0,                  // ← empiezan invisibles
  y: 20,                       // ← empiezan 20px abajo
  stagger: 0.03,               // ← cada uno con 0.03s de retraso
  duration: 0.4
});`,
      },
      {
        description: "Palabras que entran desde la izquierda",
        code: 'const split = SplitText.create(".box", { type: "words" }); gsap.from(split.words, { opacity: 0, x: -30, stagger: 0.1, duration: 0.5 })',
        annotatedCode: `const split = SplitText.create(".box", {
  type: "words"                // ← divide en palabras
});
gsap.from(split.words, {
  opacity: 0,
  x: -30,                      // ← vienen desde la izquierda
  stagger: 0.1,                // ← cada palabra con 0.1s de retraso
  duration: 0.5
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Caracteres animados",
        instructions:
          "Escribe el código para dividir `\".box\"` en **caracteres** (`type: \"chars\"`) y animarlos con `gsap.from()`: opacidad 0, movimiento vertical **y: 20**, **stagger: 0.03** y **duration: 0.4**.",
        hint: 'Usa SplitText.create para dividir, luego gsap.from sobre split.chars.',
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["SplitText.create", '".box"', 'type:', '"chars"', "gsap.from", "split.chars", "opacity:", "y:", "20", "stagger:", "0.03"],
          }),
      },
      {
        id: 2,
        title: "Palabras escalonadas",
        instructions:
          'Divide `\".box\"` en **palabras** (`type: \"words\"`) y Anímalas con `gsap.from()`: opacidad 0, **x: -30** (vienen de la izquierda), **stagger: 0.1**, **duration: 0.5**.',
        hint: "Usa split.words como target del gsap.from.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["SplitText.create", '".box"', 'type:', '"words"', "gsap.from", "split.words", "x:", "-30", "stagger:", "0.1"],
          }),
      },
      {
        id: 3,
        title: "Caracteres con scale",
        instructions:
          'Divide `\".box\"` en **caracteres** y anímalos con `gsap.from()`: **scale: 0**, **opacity: 0**, **stagger: 0.02**, **duration: 0.3**. Usa **SplitText.create({ type: "chars" })**.',
        hint: "scale: 0 hace que los caracteres aparezcan desde un tamaño 0 hasta su tamaño normal.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["SplitText.create", '".box"', 'type:', '"chars"', "gsap.from", "split.chars", "scale:", "0", "stagger:", "0.02"],
          }),
      },
    ],
    references: [
      { signature: 'SplitText.create(target, { type: "chars, words, lines" })', description: 'Divide el texto del target en los tipos especificados' },
      { signature: 'split.chars', description: 'Array de elementos, uno por cada caracter' },
      { signature: 'split.words', description: 'Array de elementos, uno por cada palabra' },
      { signature: 'stagger: número', description: 'Retraso escalonado entre cada elemento del array (en segundos)' },
      { signature: 'split.revert()', description: 'Restaura el HTML original del elemento' },
    ],
  },
  {
    id: 15,
    moduleId: 5,
    moduleTitle: "Plugins avanzados",
    title: "Draggable",
    order: 3,
    concept: "Haz que los elementos se puedan arrastrar con el mouse o el dedo",
    explanation: `**Draggable** convierte cualquier elemento en arrastrable con mouse o touch. Puedes arrastrar en horizontal (x), vertical (y), en ambas direcciones, o incluso en rotación.

\`\`\`js
Draggable.create(".box", {
  type: "x,y",         // ← arrastre en ambas direcciones
  bounds: "#container" // ← límite: no sale del contenedor
});
\`\`\`

Opciones principales:
• **type** — qué movimiento permitir: \`"x"\`, \`"y"\`, \`"x,y"\`, \`"rotation"\`
• **bounds** — elemento o selector que limita el área de arrastre
• **inertia** — \`true\` para que el elemento siga deslizándose al soltarlo (requiere InertiaPlugin, ya registrado)
• **edgeResistance** — resistencia de 0 a 1 al llegar al borde`,
    structure: `// Arrastre libre en ambas direcciones
Draggable.create(".box", {
  type: "x,y"
});

// Arrastre limitado a un contenedor
Draggable.create(".box", {
  type: "x,y",
  bounds: "#container"
});

// Arrastre con inercia (deslizamiento al soltar)
Draggable.create(".box", {
  type: "x,y",
  inertia: true
});`,
    examples: [
      {
        description: "La caja se puede arrastrar libremente en todas direcciones",
        code: 'Draggable.create(".box", { type: "x,y" })',
        annotatedCode: `Draggable.create(".box", {
  type: "x,y"   // ← arrastre horizontal y vertical
});`,
      },
      {
        description: "La caja se arrastra pero no sale del contenedor",
        code: 'Draggable.create(".box", { type: "x,y", bounds: "#container" })',
        annotatedCode: `Draggable.create(".box", {
  type: "x,y",
  bounds: "#container"  // ← limitado al contenedor
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Arrastre básico",
        instructions:
          'Escribe un \`Draggable.create()\` que haga que \`".box"\` se pueda arrastrar en **ambas direcciones** (\`type: "x,y"\`).',
        hint: 'Solo necesitas type: "x,y" para que funcione en horizontal y vertical.',
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["Draggable.create", '".box"', 'type:', '"x,y"'],
          }),
      },
      {
        id: 2,
        title: "Arrastre con límites",
        instructions:
          'Escribe un \`Draggable.create()\` con \`type: "x,y"\` y \`bounds: "#container"\` para que la caja no pueda salirse del contenedor.',
        hint: "La propiedad bounds acepta un selector CSS del elemento que sirve como límite.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["Draggable.create", '".box"', 'type:', '"x,y"', 'bounds:', '#container'],
          }),
      },
      {
        id: 3,
        title: "Arrastre con inercia",
        instructions:
          'Escribe un \`Draggable.create()\` con \`type: "x"\` (solo horizontal) e \`inertia: true\` para que la caja se deslice al soltarla.',
        hint: "inertia: true añade un deslizamiento suave cuando sueltas el elemento.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["Draggable.create", '".box"', 'type:', '"x"', 'inertia:', 'true'],
          }),
      },
    ],
    references: [
      { signature: 'Draggable.create(target, config)', description: 'Convierte el elemento en arrastrable con la configuración dada' },
      { signature: 'type: "x" | "y" | "x,y" | "rotation"', description: 'Define el eje o ejes de arrastre permitidos' },
      { signature: 'bounds: selector', description: 'Elemento que limita el área de arrastre' },
      { signature: 'inertia: true', description: 'Añade deslizamiento con inercia al soltar el elemento' },
    ],
  },
  {
    id: 16,
    moduleId: 5,
    moduleTitle: "Plugins avanzados",
    title: "MotionPath",
    order: 4,
    concept: "Anima elementos a lo largo de un trayecto SVG",
    explanation: `**MotionPathPlugin** te permite animar un elemento a lo largo de cualquier trayecto definido en SVG. Es ideal para movimientos curvos, trayectorias personalizadas o animaciones que siguen un camino visual.

\`\`\`js
gsap.to(".box", {
  motionPath: {
    path: "#miCamino",    // ← selector del elemento SVG <path>
    align: "#miCamino",   // ← alinea el elemento al camino
    alignOrigin: [0.5, 0.5] // ← centro del elemento sobre el camino
  },
  duration: 2
});
\`\`\`

Opciones principales:
• **path** — selector o elemento SVG \`<path>\` que define el trayecto
• **align** — alinea el elemento al camino (opcional)
• **alignOrigin** — \`[x, y]\` qué punto del elemento se alinea (0-1)
• **autoRotate** — \`true\` para que el elemento gire siguiendo la dirección del camino
• **curviness** — suavizado de la curva (0-2)`,
    structure: `// Animación básica a lo largo de un path SVG
gsap.to(".box", {
  motionPath: {
    path: "#path",       // ← el camino a seguir
    align: "#path",
    alignOrigin: [0.5, 0.5]
  },
  duration: 2
});

// Con autoRotate: el elemento gira para seguir la curva
gsap.to(".box", {
  motionPath: {
    path: "#path",
    autoRotate: true
  },
  duration: 2
});`,
    examples: [
      {
        description: "La caja sigue un camino SVG con autoRotate",
        code: 'gsap.to(".box", { motionPath: { path: "#path", autoRotate: true }, duration: 2 })',
        annotatedCode: `gsap.to(".box", {
  motionPath: {
    path: "#path",       // ← sigue el trayecto SVG
    autoRotate: true     // ← rota para seguir la dirección
  },
  duration: 2
});`,
      },
      {
        description: "La caja se mueve por el camino con align y curviness",
        code: 'gsap.to(".box", { motionPath: { path: "#path", align: "#path", alignOrigin: [0.5, 0.5] }, duration: 3 })',
        annotatedCode: `gsap.to(".box", {
  motionPath: {
    path: "#path",
    align: "#path",              // ← alinea al camino
    alignOrigin: [0.5, 0.5]      // ← centro del elemento
  },
  duration: 3
});`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Primer MotionPath",
        instructions:
          'Escribe un \`gsap.to(".box", ...)\` que anime la caja a lo largo del path \`"#path"\` con **motionPath: { path: "#path" }** en **2 segundos**.',
        hint: 'El motionPath va dentro del objeto de vars. La propiedad path recibe el selector del elemento SVG.',
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ['gsap.to(', '".box"', 'motionPath:', 'path:', '"#path"', 'duration:', '2'],
          }),
      },
      {
        id: 2,
        title: "AutoRotate",
        instructions:
          'Escribe un gsap.to() que anime \`".box"\` con **motionPath: { path: "#path", autoRotate: true }** en **2 segundos** para que la caja gire siguiendo la curva.',
        hint: "autoRotate hace que el elemento se oriente según la dirección del camino en cada punto.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ['gsap.to(', '".box"', 'motionPath:', 'path:', '"#path"', 'autoRotate:', 'true', 'duration:', '2'],
          }),
      },
      {
        id: 3,
        title: "Align + curviness",
        instructions:
          'Escribe un gsap.to() que anime \`".box"\` con **motionPath** que tenga **path: "#path"**, **align: "#path"**, **alignOrigin: [0.5, 0.5]** y **duration: 3**.',
        hint: "alignOrigin controla qué punto del elemento se alinea al camino. [0.5, 0.5] es el centro.",
        initialCode: "",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ['gsap.to(', '".box"', 'motionPath:', 'path:', '"#path"', 'align:', '"#path"', 'alignOrigin:', '0.5', 'duration:', '3'],
          }),
      },
    ],
    references: [
      { signature: 'motionPath: { path: selector, ... }', description: 'Objeto de configuración para animar a lo largo de un trayecto' },
      { signature: 'path: "#id"', description: 'Selector del elemento SVG <path> que define el trayecto' },
      { signature: 'align: selector', description: 'Alinea el elemento al camino (opcional)' },
      { signature: 'alignOrigin: [x, y]', description: 'Punto de origen del elemento para alinearlo al camino (0-1)' },
      { signature: 'autoRotate: true', description: 'El elemento rota automáticamente para seguir la dirección del camino' },
    ],
  },
  // ═══════════════════════════════════════════
  // MÓDULO 6: PROYECTO FINAL
  // ═══════════════════════════════════════════
  {
    id: 18,
    moduleId: 6,
    moduleTitle: "Proyecto final",
    title: "Landing Page Animada",
    order: 1,
    concept: "Combina GSAP.to, timelines, easing, ScrollTrigger y plugins en una landing completa",
    explanation: `Bienvenido al **proyecto final**. Aquí tienes un preview de una landing page real con:

• **Header** — barra de navegación con logo y menú
• **Hero** — título, subtítulo y botón CTA  
• **Secciones** — cards con contenido
• **Footer** — pie de página

El preview tiene **muchos elementos** que puedes animar con GSAP:

\`.lp-header\` / \`.lp-logo\` / \`.lp-nav-item\` — navegación  
\`.lp-title\` / \`.lp-sub\` / \`.lp-cta\` — hero  
\`.lp-card\` / \`.lp-card-alt\` — cards de contenido  
\`.lp-footer\` / \`.lp-footer-text\` — pie de página  
\`.lp-bg\` — fondo parallax

Mira los **ejemplos** primero para ver lo que se puede lograr. Luego tendrás que **replicarlo** en los ejercicios.`,
    structure: `// ========== ENTRADA ==========
const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power3.out" } });
tl.from(".lp-header",  { opacity: 0 });                    // header aparece
tl.from(".lp-logo",    { opacity: 0 }, "-=0.3");
tl.from(".lp-nav-item",{ opacity: 0, x: -8, stagger: 0.08 }, "-=0.3");
tl.from(".lp-title",   { x: -80, opacity: 0 }, "-=0.2");   // título vuela
tl.from(".lp-sub",     { x: 80, opacity: 0 }, "-=0.3");    // subtítulo
tl.from(".lp-cta",     { scale: 0, ease: "back.out(2)" }, "-=0.2"); // CTA rebota
tl.from(".lp-card",    { y: 40, opacity: 0, rotation: 3, stagger: 0.1 }, "-=0.2");
tl.from(".lp-card-alt",{ y: 50, opacity: 0, stagger: 0.12 }, "-=0.2");
tl.from(".lp-footer",  { y: 30, opacity: 0 }, "-=0.3");

// ========== SCROLL PARALLAX ==========
gsap.to(".lp-bg",     { y: -50,  scrollTrigger: { ... } });
gsap.to(".lp-header", { y: -80,  scrollTrigger: { ... } });
gsap.to(".lp-hero",   { y: -150, scrollTrigger: { ... } });
gsap.to(".lp-card",   { y: -200, scrollTrigger: { ... } });
gsap.to(".lp-footer", { y: -100, opacity: 0, scrollTrigger: { ... } });`,
    examples: [
      {
        description: "🎬 Secuencia completa: header aparece, título vuela desde la izquierda, cards entran con stagger, footer sube, y al scrollear 5 capas parallax",
        code: 'const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power3.out" } }); tl.from(".lp-header", { opacity: 0 }); tl.from(".lp-logo", { opacity: 0 }, "-=0.3"); tl.from(".lp-nav-item", { opacity: 0, x: -8, stagger: 0.08 }, "-=0.3"); tl.from(".lp-title", { x: -80, opacity: 0 }, "-=0.2"); tl.from(".lp-sub", { x: 80, opacity: 0 }, "-=0.3"); tl.from(".lp-cta", { scale: 0, ease: "back.out(2)" }, "-=0.2"); tl.from(".lp-card", { y: 40, opacity: 0, rotation: 3, stagger: 0.1 }, "-=0.2"); tl.from(".lp-card-alt", { y: 50, opacity: 0, stagger: 0.12 }, "-=0.2"); tl.from(".lp-footer", { y: 30, opacity: 0 }, "-=0.3"); gsap.to(".lp-bg", { y: -50, scrollTrigger: { trigger: ".lp-bg", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".lp-header", { y: -80, scrollTrigger: { trigger: ".lp-header", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".lp-hero", { y: -150, scrollTrigger: { trigger: ".lp-hero", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".lp-card", { y: -200, scrollTrigger: { trigger: ".lp-card", start: "top bottom", end: "bottom top", scrub: true } }); gsap.to(".lp-footer", { y: -100, opacity: 0, scrollTrigger: { trigger: ".lp-footer", start: "top bottom", end: "bottom top", scrub: true } });',
        annotatedCode: `// 🎬 TIMELINE DE ENTRADA — 9 animaciones
const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power3.out" } });
tl.from(".lp-header",   { opacity: 0 });                       // aparece
tl.from(".lp-logo",     { opacity: 0 }, "-=0.3");
tl.from(".lp-nav-item", { opacity: 0, x: -8, stagger: 0.08 }, "-=0.3"); // 1 a 1
tl.from(".lp-title",    { x: -80, opacity: 0 }, "-=0.2");     // desde izquierda
tl.from(".lp-sub",      { x: 80, opacity: 0 }, "-=0.3");      // desde derecha
tl.from(".lp-cta",      { scale: 0, ease: "back.out(2)" }, "-=0.2"); // rebota
tl.from(".lp-card",     { y: 40, opacity: 0, rotation: 3, stagger: 0.1 }, "-=0.2");
tl.from(".lp-card-alt", { y: 50, opacity: 0, stagger: 0.12 }, "-=0.2");
tl.from(".lp-footer",   { y: 30, opacity: 0 }, "-=0.3");

// 🌊 PARALLAX — 5 velocidades distintas
gsap.to(".lp-bg",     { y: -50,  scrollTrigger: { ... } });  // lentísimo
gsap.to(".lp-header", { y: -80,  scrollTrigger: { ... } });  // lento
gsap.to(".lp-hero",   { y: -150, scrollTrigger: { ... } });  // medio
gsap.to(".lp-card",   { y: -200, scrollTrigger: { ... } });  // rápido
gsap.to(".lp-footer", { y: -100, opacity: 0, scrollTrigger: { ... } }); // se va`,
      },
      {
        description: "🌀 Grid explosivo: cards desde direcciones opuestas con stagger, giran y se escalonan, mientras el background respira con scrub",
        code: 'gsap.from(".lp-title", { scale: 0.8, opacity: 0, duration: 0.8, ease: "elastic.out(1, 0.5)" }); gsap.from(".lp-sub", { y: 40, opacity: 0, duration: 0.6, ease: "power2.out", delay: 0.3 }); gsap.from(".lp-cta", { scale: 0, duration: 0.5, ease: "back.out(2)", delay: 0.5 }); gsap.from(".lp-card:nth-child(1)", { x: -60, opacity: 0, rotation: -5, duration: 0.5, ease: "power2.out", delay: 0.6 }); gsap.from(".lp-card:nth-child(2)", { y: 60, opacity: 0, rotation: 5, duration: 0.5, ease: "power2.out", delay: 0.7 }); gsap.from(".lp-card:nth-child(3)", { x: 60, opacity: 0, rotation: -3, duration: 0.5, ease: "power2.out", delay: 0.8 }); gsap.from(".lp-card-alt", { scale: 0.5, opacity: 0, duration: 0.6, stagger: 0.15, ease: "back.out(1.5)", delay: 0.9 }); gsap.from(".lp-footer", { y: 40, opacity: 0, duration: 0.5, delay: 1.1 }); gsap.to(".lp-bg", { scale: 1.1, scrollTrigger: { trigger: ".lp-bg", start: "top bottom", end: "bottom top", scrub: 1 } }); gsap.to(".lp-card", { y: -100, rotation: 5, scrollTrigger: { trigger: ".lp-card", start: "top bottom", end: "bottom top", scrub: 1 } }); gsap.to(".lp-card-alt", { y: -150, scrollTrigger: { trigger: ".lp-card-alt", start: "top bottom", end: "bottom top", scrub: 1 } });',
        annotatedCode: `// 🌀 ENTRADA: cada elemento desde una dirección distinta
gsap.from(".lp-title", {
  scale: 0.8, opacity: 0, duration: 0.8, ease: "elastic.out(1, 0.5)"  // ← rebota elástico
});
gsap.from(".lp-sub", { y: 40, opacity: 0, duration: 0.6, delay: 0.3 });
gsap.from(".lp-cta", { scale: 0, duration: 0.5, ease: "back.out(2)", delay: 0.5 });

// Cada card viene de una dirección distinta
gsap.from(".lp-card:nth-child(1)", { x: -60, opacity: 0, rotation: -5, delay: 0.6 }); // ← izquierda
gsap.from(".lp-card:nth-child(2)", { y: 60, opacity: 0, rotation: 5, delay: 0.7 });    // ← abajo
gsap.from(".lp-card:nth-child(3)", { x: 60, opacity: 0, rotation: -3, delay: 0.8 });   // ← derecha

gsap.from(".lp-card-alt", { scale: 0.5, opacity: 0, stagger: 0.15, delay: 0.9 }); // ← aparecen
gsap.from(".lp-footer", { y: 40, opacity: 0, delay: 1.1 });

// 🌊 SCROLL: fondo respira + cards giran y suben
gsap.to(".lp-bg",       { scale: 1.1, scrollTrigger: { ... scrub: 1 } });
gsap.to(".lp-card",     { y: -100, rotation: 5, scrollTrigger: { ... scrub: 1 } });
gsap.to(".lp-card-alt", { y: -150, scrollTrigger: { ... scrub: 1 } });`,
      },
    ],
    exercises: [
      {
        id: 1,
        title: "Entrada completa",
        instructions:
          "**Replica la entrada del Ejemplo 1**. Crea una timeline con defaults, y agrega estos `.from()` en orden: header (solo \`opacity: 0\`), logo (\`opacity: 0\`), nav-items (\`opacity: 0, x: -8, stagger: 0.08\`), title (\`x: -80, opacity: 0\`), sub (\`x: 80, opacity: 0\`), cta (\`scale: 0, ease: \"back.out(2)\"\`), cards (\`y: 40, opacity: 0, rotation: 3, stagger: 0.1\`), alt-cards (\`y: 50, opacity: 0, stagger: 0.12\`), footer (\`y: 30, opacity: 0\`). Usa defaults: duration 0.6, ease power3.out.",
        hint: "Los position parameters -=0.3, -=0.2 controlan el solapamiento entre animaciones. El header solo tiene opacity, sin y, para que no se superponga al hero.",
        initialCode: "",
        scrollPreview: true,
        customPreview: "landing",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline", "defaults", ".from(", ".lp-header", ".lp-logo", ".lp-nav-item", ".lp-title", ".lp-sub", ".lp-cta", ".lp-card", ".lp-card-alt", ".lp-footer", "stagger", "back.out"],
            minTweens: 9,
          }),
      },
      {
        id: 2,
        title: "Scroll Parallax completo",
        instructions:
          "**Replica el parallax del Ejemplo 1**. Usa \`gsap.to()\` con scrollTrigger en 5 elementos: fondo (\`.lp-bg\` con \`y: -50\`), header (\`.lp-header\` con \`y: -80\`), hero (\`.lp-hero\` con \`y: -150\`), cards (\`.lp-card\` con \`y: -200\`) y footer (\`.lp-footer\` con \`y: -100\` y \`opacity: 0\`). Todos con \`start: \"top bottom\"\`, \`end: \"bottom top\"\`, \`scrub: true\`. Fíjate como cada capa se mueve a velocidad distinta.",
        hint: "Cada gsap.to() con su propio scrollTrigger. El footer además de subir se desvanece con opacity: 0.",
        initialCode: "",
        scrollPreview: true,
        customPreview: "landing",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["scrollTrigger", "scrub", "y:", "-50", "y:", "-80", "y:", "-150", "y:", "-200", "y:", "-100", ".lp-bg", ".lp-header", ".lp-hero", ".lp-card", ".lp-footer", "start:", "end:"],
          }),
      },
      {
        id: 3,
        title: "Landing completa — réplica el ejemplo",
        instructions:
          "**Combina TODO**: la timeline de entrada (ejercicio 1) + el parallax scroll (ejercicio 2). Tu código debe tener: la timeline con los 9 \`.from()\` encadenados + los 5 \`gsap.to()\` con scrollTrigger. **Mira el Ejemplo 1** y trata de replicarlo exactamente. Al scrollear, todas las capas deben moverse a velocidades diferentes.",
        hint: "Primero la timeline completa con todos los from(), luego los 5 gsap.to() con scrollTrigger. Revisa el ejemplo 1 si te trabas.",
        initialCode: "",
        scrollPreview: true,
        customPreview: "landing",
        validateCode: (code: string) =>
          validateCodeHelper(code, {
            required: ["gsap.timeline", "defaults", ".from(", ".lp-header", ".lp-logo", ".lp-nav-item", ".lp-title", ".lp-sub", ".lp-cta", ".lp-card", ".lp-card-alt", ".lp-footer", "scrollTrigger", "scrub", "y:", "-50", "y:", "-80", "y:", "-150", "y:", "-200", ".lp-bg", ".lp-hero"],
            minTweens: 14, // 9 from + 5 to
          }),
      },
    ],
    references: [
      { signature: 'gsap.timeline({ defaults: {...} })', description: 'Timeline con valores por defecto para todos los tweens hijos' },
      { signature: '.from(target, vars)', description: 'Anima DESDE los valores dados HASTA el estado actual del elemento' },
      { signature: 'stagger: número', description: 'Retraso escalonado entre elementos de un array/selector' },
      { signature: 'scrollTrigger: { scrub: true }', description: 'Vincula el progreso de la animación al scroll del usuario' },
      { signature: '"back.out(2)"', description: 'Easing que sobrepasa el destino y regresa — efecto rebote' },
      { signature: '"power3.out"', description: 'Aceleración suave y natural al final de la animación' },
      { signature: '"elastic.out(1, 0.5)"', description: 'Easing elástico que rebota varias veces antes de posarse' },
      { signature: 'x / y: número', description: 'Movimiento horizontal/vertical en píxeles (negativo = izquierda/arriba)' },
      { signature: 'rotation: número', description: 'Rotación en grados. Combinado con stagger crea entradas dinámicas' },
      { signature: ':nth-child(n)', description: 'Selector CSS para apuntar a un elemento específico de una lista' },
    ],
  },
];

export default allLevels;

export function getLevelById(id: number): LevelConfig | undefined {
  return allLevels.find((l) => l.id === id);
}

export function getLevelsByModule(moduleId: number): LevelConfig[] {
  return allLevels.filter((l) => l.moduleId === moduleId);
}
