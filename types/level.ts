export interface ValidationResult {
  passed: boolean;
  message?: string;
}

export interface Example {
  description: string;
  code: string;
  annotatedCode: string;
}

export interface Exercise {
  id: number;
  title: string;
  instructions: string;
  hint?: string;
  initialCode: string;
  /** For value-based exercises (levels 1-6) */
  extractValues?: (
    code: string
  ) => Record<string, number | string | boolean> | null;
  expectedValues?: Record<string, number | string | boolean>;
  validate?: (
    parsed: Record<string, number | string | boolean>
  ) => ValidationResult;
  /** For code-based exercises (levels 7+) */
  validateCode?: (code: string) => ValidationResult;
  /** If true, preview renders a scrollable container instead of centered box */
  scrollPreview?: boolean;
  /** Preview display mode: "box" (gradient card) or "text" (large text for TextPlugin) */
  previewType?: "box" | "text";
  /** Custom rich preview layout: "parallax" or "landing" */
  customPreview?: "parallax" | "landing";
}

export interface LevelConfig {
  id: number;
  moduleId: number;
  moduleTitle: string;
  title: string;
  order: number;
  concept: string;
  explanation: string;
  structure: string;
  examples: Example[];
  exercises: Exercise[];
  references: { signature: string; description: string }[];
}

export const MODULES = [
  { id: 1, title: "Fundamentos" },
  { id: 2, title: "Control y easing" },
  { id: 3, title: "Timelines" },
  { id: 4, title: "ScrollTrigger" },
  { id: 5, title: "Plugins avanzados" },
  { id: 6, title: "Proyecto final" },
] as const;
