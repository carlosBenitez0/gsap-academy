/**
 * Extrae los valores de animación del código GSAP escrito por el usuario.
 * Soporta: gsap.to(), gsap.from(), gsap.fromTo()
 * En fromTo(), solo extrae el último objeto (el "to").
 */
export function extractTweenValues(
  code: string
): Record<string, number | string | boolean> | null {
  const trimmed = code.trim();
  if (!trimmed.startsWith("gsap.")) return null;

  // Encontrar el paréntesis de apertura después de gsap.to/from/fromTo
  const parenStart = trimmed.indexOf("(");
  if (parenStart === -1) return null;

  // Encontrar el paréntesis de cierre correspondiente
  const parenEnd = findMatchingParen(trimmed, parenStart);
  if (parenEnd === -1) return null;

  const argsStr = trimmed.slice(parenStart + 1, parenEnd);

  // Encontrar todos los objetos literales {...} dentro de los argumentos
  const objects = extractObjects(argsStr);

  if (objects.length === 0) return null;

  // En fromTo() usamos el último objeto; en to/from el único
  const targetObj = objects[objects.length - 1];

  return parseKeyValuePairs(targetObj);
}

function findMatchingParen(str: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    if (ch === "(" || ch === "{" || ch === "[") depth++;
    else if (ch === ")" || ch === "}" || ch === "]") {
      depth--;
      if (ch === ")" && depth === 0) return i;
    }
  }
  return -1;
}

function extractObjects(str: string): string[] {
  const objects: string[] = [];
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "{") {
      const end = findMatchingBrace(str, i);
      if (end !== -1) {
        objects.push(str.slice(i + 1, end));
        i = end;
      }
    }
  }
  return objects;
}

function findMatchingBrace(str: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function parseKeyValuePairs(
  objStr: string
): Record<string, number | string | boolean> | null {
  const result: Record<string, number | string | boolean> = {};
  let found = false;

  // State machine: char by char
  let i = 0;
  while (i < objStr.length) {
    // Skip whitespace and commas
    while (i < objStr.length && /[\s,]/.test(objStr[i])) i++;
    if (i >= objStr.length) break;

    // Read key (identifier)
    const keyStart = i;
    while (i < objStr.length && /[\w$]/.test(objStr[i])) i++;
    if (keyStart === i) {
      i++;
      continue;
    }
    const key = objStr.slice(keyStart, i);

    // Skip whitespace and colon
    while (i < objStr.length && /[\s:]/.test(objStr[i])) i++;

    // Read value
    if (i >= objStr.length) break;

    const parsedVal = readValue(objStr, i);
    if (parsedVal !== undefined) {
      result[key] = parsedVal.value;
      found = true;
      i += parsedVal.rawLength;
    } else {
      i++;
    }
  }

  return found ? result : null;
}

function readValue(
  str: string,
  start: number
): { value: number | string | boolean; rawLength: number } | undefined {
  let i = start;

  // Skip whitespace
  while (i < str.length && /\s/.test(str[i])) i++;

  if (i >= str.length) return undefined;

  const ch = str[i];

  // String (single or double quoted)
  if (ch === '"' || ch === "'") {
    const quote = ch;
    i++;
    let val = "";
    while (i < str.length && str[i] !== quote) {
      val += str[i];
      i++;
    }
    if (i < str.length) i++; // skip closing quote
    return { value: val, rawLength: i - start };
  }

  // Number (including negative and decimals)
  if (ch === "-" || ch === "+" || /\d/.test(ch)) {
    let numStr = "";
    if (ch === "-" || ch === "+") {
      numStr += ch;
      i++;
    }
    while (i < str.length && /[\d.]/.test(str[i])) {
      numStr += str[i];
      i++;
    }
    if (numStr.length > 0 && numStr !== "-" && numStr !== "+") {
      const num = Number(numStr);
      if (!isNaN(num)) {
        return { value: num, rawLength: i - start };
      }
    }
    // If it wasn't a valid number, continue parsing from start
    // But we need to return something for the advance
    i = start;
  }

  // Boolean or word (ease names, etc.)
  if (/[a-zA-Z_]/.test(ch)) {
    let word = "";
    while (i < str.length && /[\w.]/.test(str[i])) {
      word += str[i];
      i++;
    }
    if (word === "true") return { value: true, rawLength: i - start };
    if (word === "false") return { value: false, rawLength: i - start };
    // For named eases like "power2.out", return as string
    // (they appear unquoted in user code)
    return { value: word, rawLength: i - start };
  }

  return undefined;
}
