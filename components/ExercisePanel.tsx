"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap-config";
import { Draggable } from "gsap/Draggable";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Exercise } from "@/types/level";
import { extractTweenValues } from "@/lib/utils";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsapEntrance } from "@/hooks/useGsapEntrance";
import { IoBulbOutline } from "react-icons/io5";
import CodeEditor from "./CodeEditor";
import PreviewBox from "./PreviewBox";
import ParallaxPreview from "./ParallaxPreview";
import LandingPreview from "./LandingPreview";
import ReferencePanel from "./ReferencePanel";

interface Props {
  exercise: Exercise;
  index: number;
  total: number;
  methods: { signature: string; description: string }[];
  onComplete: () => void;
  wrapInContainer?: boolean;
}

export default function ExercisePanel({
  exercise,
  index,
  total,
  methods,
  onComplete,
  wrapInContainer,
}: Props) {
  const previewRef = useRef<HTMLDivElement>(null);
  const panelRef = useGsapEntrance<HTMLDivElement>({ delay: 0.1 });
  const feedbackRef = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const completedRef = useRef(false);

  const parsed = useMemo(() => {
    if (exercise.validateCode) {
      const valid = exercise.validateCode(code);
      if (!valid.passed) return { values: null, validation: valid };
      return { values: null, validation: valid };
    }
    if (!exercise.validate) return null;
    const result = extractTweenValues(code);
    if (!result) return null;
    const valid = exercise.validate(result);
    return { values: result, validation: valid };
  }, [code, exercise]);

  useEffect(() => {
    if (!parsed || !previewRef.current) return;
    const el = previewRef.current;
    const timer = setTimeout(() => {
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "all" });
      if (exercise.scrollPreview) {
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
      }
      if (parsed.values) {
        gsap.to(el, {
          ...parsed.values,
          duration: (parsed.values.duration as number) ?? 1,
          overwrite: "auto",
        });
      } else if (parsed.validation.passed) {
        let adapted = code.replace(/['"]\.box['"]/g, 'el');
        if (exercise.scrollPreview) {
          adapted = adapted.replace(/scrollTrigger:\s*\{/g, 'scrollTrigger: { scroller: ".scroll-container", ');
        }
        const fn = new Function("gsap", "el", "Draggable", "SplitText", "Flip", adapted);
        fn(gsap, el, Draggable, SplitText, Flip);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [parsed, code, exercise]);

  useEffect(() => {
    if (parsed?.validation.passed && !completedRef.current) {
      completedRef.current = true;
      setShowSuccess(true);
    }
  }, [parsed]);

  useEffect(() => {
    if (parsed && !parsed.validation.passed && feedbackRef.current) {
      gsap.fromTo(
        feedbackRef.current,
        { x: -4 },
        { x: 4, duration: 0.08, repeat: 3, yoyo: true, ease: "power1.inOut", clearProps: "x" }
      );
    }
  }, [parsed]);

  const handleNext = () => {
    setShowSuccess(false);
    completedRef.current = false;
    onComplete();
  };

  useGSAP(
    () => {
      return () => {
        if (previewRef.current) {
          gsap.killTweensOf(previewRef.current);
          gsap.set(previewRef.current, { clearProps: "all" });
        }
      };
    },
    { scope: previewRef }
  );

  return (
    <div ref={panelRef}>
      <div
        className="glass rounded-xl p-6 cursor-default transition-shadow duration-300 hover:shadow-[0_0_50px_rgba(255,255,255,0.02)]"
      >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-[0.15em]">
          Ejercicio {index + 1} / {total}
        </h3>
        {showSuccess && (
          <span className="text-sm font-medium text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
            Completado
          </span>
        )}
      </div>

      {exercise.validateCode && (
        <div className="mb-4 text-[11px] text-zinc-600 bg-zinc-900/50 rounded-lg px-3 py-2 border border-white/5 leading-relaxed">
          ⚡ El código se ejecuta en tu navegador. No incluyas información sensible.
        </div>
      )}

      <p className="text-sm text-zinc-300 mb-4 leading-relaxed text-[15px]">
        {exercise.instructions}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="flex flex-col gap-3">
          <CodeEditor value={code} onChange={setCode} />
          <ReferencePanel methods={methods} />
        </div>
        {exercise.customPreview === "parallax" ? (
          <ParallaxPreview boxRef={previewRef} />
        ) : exercise.customPreview === "landing" ? (
          <LandingPreview titleRef={previewRef} />
        ) : exercise.scrollPreview ? (
          <div className="scroll-container overflow-y-auto h-[500px] rounded-xl border-2 border-dashed border-white/5 glass-strong relative">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 pointer-events-none" />
            <div className="h-[420px]" />
            <div className="flex justify-center px-6">
              <PreviewBox ref={previewRef} size="lg" variant={exercise.previewType === "text" ? "text" : "box"} />
            </div>
            <div className="h-[500px]" />
          </div>
        ) : wrapInContainer ? (
          <div id="container" className="min-h-[300px] rounded-xl border-2 border-dashed border-white/5 glass-strong flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5" />
            <PreviewBox ref={previewRef} variant={exercise.previewType === "text" ? "text" : "box"} />
          </div>
        ) : (
          <div className="min-h-[200px] rounded-xl border-2 border-dashed border-white/5 glass-strong flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5" />
            <PreviewBox ref={previewRef} variant={exercise.previewType === "text" ? "text" : "box"} />
          </div>
        )}
      </div>

      <div
        ref={feedbackRef}
        className={`rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-500 mb-4 ${
          showSuccess
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 shadow-[0_0_30px_rgba(52,211,153,0.08)]"
            : code.trim() && parsed && !parsed.validation.passed
              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
              : "border-white/5 glass text-zinc-500"
        }`}
      >
        {showSuccess && (
          <span className="flex items-center gap-2">
            <span className="text-emerald-400">&#10003;</span>{" "}
            {parsed?.validation.message ?? "¡Ejercicio completado!"}
          </span>
        )}
        {!showSuccess && code.trim() && parsed && !parsed.validation.passed && (
          <span className="flex items-center gap-2">
            <span className="text-amber-400">&#9888;</span>{" "}
            {parsed.validation.message}
          </span>
        )}
        {!showSuccess && code.trim() === "" && (
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-pulse" />
            Escribe código GSAP para comenzar
          </span>
        )}
      </div>

      {exercise.hint && (
        <div className="mb-4">
          <button
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-amber-400 transition-colors group"
          >
            <span className={`flex items-center justify-center w-6 h-6 rounded-full border transition-all duration-300 ${
              showHint
                ? "bg-amber-500/20 border-amber-500/40 text-amber-400"
                : "border-zinc-600 text-zinc-500 group-hover:border-amber-500/30 group-hover:text-amber-400"
            }`}>
              <IoBulbOutline className="w-3 h-3" />
            </span>
            {showHint ? "Ocultar pista" : "Ver pista"}
          </button>
          {showHint && (
            <p className="mt-3 text-sm text-amber-300/80 glass rounded-lg px-4 py-3 leading-relaxed border border-amber-500/10">
              {exercise.hint}
            </p>
          )}
        </div>
      )}

      <button
        onClick={handleNext}
        disabled={!showSuccess}
        className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 ${
          showSuccess
            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 shadow-[0_0_30px_rgba(99,102,241,0.2)] hover:shadow-[0_0_50px_rgba(99,102,241,0.35)] hover:scale-[1.01] active:scale-[0.99]"
            : "glass text-zinc-600 cursor-not-allowed"
        }`}
      >
        {index < total - 1
          ? "Siguiente ejercicio →"
          : "¡Nivel completado!"}
      </button>
      </div>
    </div>
  );
}
