"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap-config";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLevelById } from "@/lib/levels-data";
import { useProgressStore } from "@/lib/store";
import { useGsapEntrance } from "@/hooks/useGsapEntrance";
import ExercisePanel from "./ExercisePanel";
import PreviewBox from "./PreviewBox";
import ParallaxPreview from "./ParallaxPreview";
import LandingPreview from "./LandingPreview";
import HighlightText from "./HighlightText";

interface Props {
  levelId: number;
}

export default function PlaygroundLevel({ levelId }: Props) {
  const level = getLevelById(levelId);
  const [started, setStarted] = useState(false);
  const [currentExercise, setCurrentExercise] = useState(0);
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const examplePreviewRef = useRef<HTMLDivElement>(null);
  const exampleTweenRef = useRef<gsap.core.Tween | null>(null);
  const startBtnRef = useRef<HTMLButtonElement>(null);

  const headerRef = useGsapEntrance<HTMLDivElement>({});
  const structureRef = useGsapEntrance<HTMLDivElement>({ delay: 0.15 });
  const examplesRef = useGsapEntrance<HTMLDivElement>({ delay: 0.3 });
  const startBtnWrapperRef = useGsapEntrance<HTMLDivElement>({ delay: 0.45 });
  const startedHeaderRef = useRef<HTMLDivElement>(null);
  const startedStepperRef = useRef<HTMLDivElement>(null);
  const completionRef = useRef<HTMLDivElement>(null);

  const exercises = useMemo(() => level?.exercises ?? [], [level]);

  const needsContainer = useMemo(() => {
    if (!level) return false;
    return level.examples.some(e => e.code.includes("#container"));
  }, [level]);

  const [exampleIdx, setExampleIdx] = useState(0);

  const playExampleAnimation = useCallback((el: HTMLDivElement, idx?: number) => {
    if (!level || level.examples.length === 0) return;
    const i = idx ?? exampleIdx;
    const example = level.examples[i];
    if (!example) return;
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "all" });
    exampleTweenRef.current?.kill();
    const scrollContainer = el.closest?.('.scroll-container');
    if (scrollContainer) {
      scrollContainer.querySelectorAll('.parallax-bg, .parallax-fg, .lp-bg, .lp-title, .lp-sub, .lp-cta, .lp-header, .lp-logo, .lp-nav-item, .lp-hero, .lp-card, .lp-card-alt, .lp-footer, .lp-footer-text').forEach(l => {
        gsap.killTweensOf(l);
        gsap.set(l, { clearProps: "all" });
      });
      ScrollTrigger.getAll().forEach(st => {
        if (st.trigger && scrollContainer.contains(st.trigger)) st.kill(true);
      });
    } else {
      ScrollTrigger.getAll().forEach(st => {
        if (st.trigger === el) st.kill(true);
      });
    }

    const trimmedCode = example.code.trim();
    const isSimpleTween = /^gsap\.(to|from|fromTo)\(/.test(trimmedCode);
    const isMultiStatement = trimmedCode.includes(";");

    if (!isSimpleTween || isMultiStatement) {
      // Direct execution (handles timelines, ScrollTrigger, plugin code)
      try {
        let adapted = example.code.replace(/['"]\.box['"]/g, "el");
        if (example.code.includes("scrollTrigger")) {
          adapted = adapted.replace(/scrollTrigger:\s*\{/g, 'scrollTrigger: { scroller: ".scroll-container", ');
        }
        const fn = new Function("gsap", "el", adapted);
        fn(gsap, el);
      } catch {
        // Silently ignore execution errors for examples
      }
    } else {
      // Simple gsap.to/from/fromTo: extract values and animate
      const parsed = extractTweenValuesFromCode(example.code);
      if (parsed) {
        exampleTweenRef.current = gsap.to(el, {
          ...parsed,
          duration: (parsed.duration as number) ?? 1,
          onComplete: () => gsap.set(el, { clearProps: "all" }),
        });
      }
    }
  }, [level, exampleIdx]);

  useEffect(() => {
    if (started) return;
    const el = examplePreviewRef.current;
    if (!el || !level) return;
    const timer = setTimeout(() => playExampleAnimation(el), 500);
    return () => {
      clearTimeout(timer);
      exampleTweenRef.current?.kill();
      gsap.set(el, { clearProps: "all" });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, started]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const btn = startBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(btn, {
      x: x * 0.15,
      y: y * 0.15,
      duration: 0.4,
      ease: "power2.out",
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    const btn = startBtnRef.current;
    if (!btn) return;
    gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: "power2.out" });
  }, []);

  useGSAP(() => {
    if (!started) return;
    const ctx = gsap.context(() => {
      if (startedHeaderRef.current) {
        gsap.from(startedHeaderRef.current, { opacity: 0, y: -15, duration: 0.5, ease: "power2.out" });
      }
      const dots = startedStepperRef.current?.querySelectorAll(".step-dot");
      if (dots?.length) {
        gsap.from(dots, {
          opacity: 0, scale: 0.5, duration: 0.4, stagger: 0.1, ease: "back.out(1.7)"
        });
      }
      if (completionRef.current) {
        gsap.from(completionRef.current, { opacity: 0, y: 20, duration: 0.5, ease: "power2.out" });
      }
    });
    return () => ctx.revert();
  }, { dependencies: [started], scope: undefined });

  if (!level) {
    return (
      <div className="p-8 text-center text-zinc-500">Nivel no encontrado</div>
    );
  }

  const handleExerciseComplete = () => {
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise((prev) => prev + 1);
    } else {
      completeLevel(level.id);
    }
  };

  if (!started) {
    return (
      <div className="flex flex-col gap-8">
        <div className="text-center" ref={headerRef}>
          <span className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-400/80">
            Módulo {level.moduleId} &mdash; {level.moduleTitle}
          </span>
          <h2 className="text-4xl font-bold mt-2 mb-1 bg-gradient-to-r from-white via-indigo-100 to-zinc-400 bg-clip-text text-transparent">
            Nivel {level.order}: {level.title}
          </h2>
          <p className="text-sm text-zinc-500">
            {level.concept}
          </p>
        </div>

        <div className="text-sm leading-relaxed text-zinc-300 max-w-3xl">
          <HighlightText text={level.explanation} />
        </div>

        <div ref={structureRef}>
          <div
            className="glass-indigo rounded-xl p-5 cursor-default transition-shadow duration-300 hover:shadow-[0_0_40px_rgba(99,102,241,0.1)]"
          >
          <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-400/80 mb-3">
            Estructura
          </h3>
          <code className="block text-sm font-mono text-indigo-200/80 whitespace-pre-wrap leading-relaxed">
            {level.structure}
          </code>
          </div>
        </div>

        {level.examples.length > 0 && (
          <div ref={examplesRef}>
            <div
              className="glass rounded-xl p-5 cursor-default transition-shadow duration-300 hover:shadow-[0_0_40px_rgba(255,255,255,0.03)]"
            >
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-zinc-500 mb-4">
              Ejemplos
            </h3>
              <div className="space-y-6">
                {level.examples.map((ex, i) => (
                  <div key={i} className={`flex flex-col gap-3 p-4 rounded-xl cursor-pointer transition-all duration-300 ${
                    exampleIdx === i
                      ? "glass-indigo ring-1 ring-indigo-500/30"
                      : "glass hover:bg-white/[0.04]"
                  }`}
                    onClick={() => {
                      setExampleIdx(i);
                      const el = examplePreviewRef.current;
                      if (el) {
                        gsap.killTweensOf(el);
                        gsap.set(el, { clearProps: "all" });
                        ScrollTrigger.getAll().forEach(st => {
                          if (st.trigger === el) st.kill(true);
                        });
                        setTimeout(() => playExampleAnimation(el, i), 100);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-medium ${
                        exampleIdx === i ? "text-indigo-300" : "text-zinc-300"
                      }`}>
                        <span className="text-indigo-400/60 mr-2">#{i + 1}</span>
                        {ex.description}
                      </p>
                      {exampleIdx === i && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400/70">
                          Reproduciendo
                        </span>
                      )}
                    </div>
                    <code className="block text-sm font-mono text-zinc-400 glass rounded-lg px-3 py-2 whitespace-pre-wrap leading-relaxed">
                      {ex.annotatedCode}
                    </code>
                  </div>
                ))}
                <div className="mt-4">
                  {level.id === 18 ? (
                    <div className="rounded-xl border-2 border-dashed border-white/5 overflow-hidden">
                      <LandingPreview titleRef={examplePreviewRef} />
                    </div>
                  ) : level.id === 17 ? (
                    <div className="rounded-xl border-2 border-dashed border-white/5 overflow-hidden">
                      <ParallaxPreview boxRef={examplePreviewRef} />
                    </div>
                  ) : level.examples.some(e => e.code.includes("scrollTrigger")) ? (
                    <div className="scroll-container overflow-y-auto h-[500px] rounded-xl border-2 border-dashed border-white/5 glass-strong relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 pointer-events-none" />
                      <div className="h-[420px]" />
                      <div className="flex justify-center px-6">
                        <PreviewBox ref={examplePreviewRef} size="lg" label="Demo" />
                      </div>
                      <div className="h-[500px]" />
                    </div>
                  ) : level.examples.some(e => e.code.includes("text:")) ? (
                    <div className="min-h-[180px] rounded-xl border-2 border-dashed border-white/5 glass-strong flex items-center justify-center p-6 relative overflow-hidden mb-3">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5" />
                      <PreviewBox ref={examplePreviewRef} variant="text" label="GSAP" />
                    </div>
                  ) : (
                    <div className="min-h-[120px] rounded-xl border-2 border-dashed border-white/5 glass-strong flex items-center justify-center p-4 relative overflow-hidden mb-3">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5" />
                      <PreviewBox ref={examplePreviewRef} size="sm" label="Demo" />
                    </div>
                  )}
                  <button
                    onClick={() => {
                      const el = examplePreviewRef.current;
                      if (el) playExampleAnimation(el);
                    }}
                    className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    &#9654; Repetir animación
                  </button>
                </div>
              </div>
          </div>
        </div>
        )}


        <div className="flex justify-center" ref={startBtnWrapperRef}>
          <button
            ref={startBtnRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={() => setStarted(true)}
            className="relative rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-10 py-4 text-base font-semibold text-white transition-all duration-300 hover:from-indigo-500 hover:to-purple-500 shadow-[0_0_40px_rgba(99,102,241,0.2)] hover:shadow-[0_0_60px_rgba(99,102,241,0.4)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10">&#9654; Comenzar ejercicios</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center" ref={startedHeaderRef}>
        <span className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-400/80">
          Módulo {level.moduleId} &mdash; {level.moduleTitle}
        </span>
        <h2 className="text-2xl font-bold text-white mt-1">
          Nivel {level.order}: {level.title}
        </h2>
      </div>

      <div ref={startedStepperRef} className="flex items-center justify-center gap-3">
        {exercises.map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div
              className={`step-dot flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all duration-500 ${
                i < currentExercise
                  ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(52,211,153,0.3)]"
                  : i === currentExercise
                    ? "bg-indigo-600 text-white ring-2 ring-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]"
                    : "glass text-zinc-500"
              }`}
            >
              {i < currentExercise ? <span>&#10003;</span> : i + 1}
            </div>
            {i < exercises.length - 1 && (
              <div
                className={`w-8 h-0.5 rounded-full transition-all duration-500 ${
                  i < currentExercise
                    ? "bg-emerald-500/50"
                    : "bg-white/5"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {currentExercise < exercises.length && (
        <ExercisePanel
          key={currentExercise}
          exercise={exercises[currentExercise]}
          index={currentExercise}
          total={exercises.length}
          methods={level.references}
          onComplete={handleExerciseComplete}
          wrapInContainer={needsContainer}
        />
      )}

      {currentExercise >= exercises.length && (
        <div ref={completionRef} className="glass-indigo rounded-xl p-8 text-center shadow-[0_0_40px_rgba(52,211,153,0.05)]">
          <div className="text-5xl mb-4">🎉</div>
          <h3 className="text-xl font-bold text-emerald-300">
            ¡Nivel completado!
          </h3>
          <p className="text-sm text-emerald-400/70 mt-2">
            Dominaste {level.title}. Pasa al siguiente nivel.
          </p>
        </div>
        )}
    </div>
  );
}

function extractTweenValuesFromCode(
  code: string
): Record<string, number | string | boolean> | null {
  const trimmed = code.trim();
  const parenStart = trimmed.indexOf("(");
  if (parenStart === -1) return null;
  let depth = 0;
  let parenEnd = -1;
  for (let i = parenStart; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === "(" || ch === "{" || ch === "[") depth++;
    else if (ch === ")" || ch === "}" || ch === "]") {
      depth--;
      if (ch === ")" && depth === 0) { parenEnd = i; break; }
    }
  }
  if (parenEnd === -1) return null;
  const argsStr = trimmed.slice(parenStart + 1, parenEnd);
  let braceDepth = 0, braceStart = -1, braceEnd = -1;
  for (let i = 0; i < argsStr.length; i++) {
    if (argsStr[i] === "{") { if (braceDepth === 0) braceStart = i; braceDepth++; }
    else if (argsStr[i] === "}") { braceDepth--; if (braceDepth === 0) braceEnd = i; }
  }
  if (braceStart === -1 || braceEnd === -1) return null;
  return parseSimplePairs(argsStr.slice(braceStart + 1, braceEnd));
}

function parseSimplePairs(str: string): Record<string, number | string | boolean> | null {
  const result: Record<string, number | string | boolean> = {};
  let found = false, i = 0;
  while (i < str.length) {
    while (i < str.length && /[\s,]/.test(str[i])) i++;
    if (i >= str.length) break;
    const keyStart = i;
    while (i < str.length && /[\w$]/.test(str[i])) i++;
    if (keyStart === i) { i++; continue; }
    const key = str.slice(keyStart, i);
    while (i < str.length && /[\s:]/.test(str[i])) i++;
    if (i >= str.length) break;
    const ch = str[i];
    if (ch === '"' || ch === "'") {
      const quote = ch; i++;
      let val = "";
      while (i < str.length && str[i] !== quote) { val += str[i]; i++; }
      if (i < str.length) i++;
      result[key] = val; found = true;
    } else if (ch === "-" || /\d/.test(ch)) {
      let numStr = ch === "-" ? (i++, "-") : "";
      while (i < str.length && /[\d.]/.test(str[i])) { numStr += str[i]; i++; }
      const num = Number(numStr);
      if (!isNaN(num)) { result[key] = num; found = true; }
    } else if (/[a-zA-Z_]/.test(ch)) {
      let word = "";
      while (i < str.length && /[\w.]/.test(str[i])) { word += str[i]; i++; }
      if (word === "true") { result[key] = true; found = true; }
      else if (word === "false") { result[key] = false; found = true; }
      else { result[key] = word; found = true; }
    } else i++;
  }
  return found ? result : null;
}
