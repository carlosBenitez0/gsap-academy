"use client";

import { forwardRef } from "react";

interface Props {
  titleRef: React.RefObject<HTMLDivElement | null>;
}

const LandingPreview = forwardRef<HTMLDivElement, Props>(({ titleRef }, containerRef) => {
  return (
    <div
      ref={containerRef}
      className="scroll-container overflow-y-auto h-[700px] rounded-xl border-2 border-dashed border-white/5 glass-strong relative"
    >
      <div className="lp-bg absolute top-0 left-0 w-full h-[400%] bg-gradient-to-br from-indigo-500/12 via-purple-500/6 to-pink-500/12 pointer-events-none" />

      <div className="flex items-center justify-center h-[650px] text-zinc-700 select-none">
        <div className="flex flex-col items-center gap-6">
          <div className="text-5xl font-black text-white/5 select-none">GSAP</div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-zinc-600">Desplázate hacia abajo</div>
          <div className="flex flex-col items-center gap-1">
            <div className="w-px h-12 bg-gradient-to-b from-zinc-700/0 via-zinc-700 to-zinc-700/0" />
            <div className="text-zinc-700 text-lg animate-bounce">↓</div>
          </div>
        </div>
      </div>

      <div className="lp-header sticky top-0 z-20 flex items-center justify-between px-5 py-2.5 border-b border-white/5 bg-zinc-950/60 backdrop-blur-sm">
        <div className="lp-logo text-sm font-bold text-indigo-400 tracking-wider">GSAP</div>
        <div className="flex gap-4">
          <div className="lp-nav-item text-[11px] text-zinc-500 uppercase tracking-widest">Inicio</div>
          <div className="lp-nav-item text-[11px] text-zinc-500 uppercase tracking-widest">Cursos</div>
          <div className="lp-nav-item text-[11px] text-zinc-500 uppercase tracking-widest">Contacto</div>
        </div>
      </div>

      <div className="lp-hero relative z-10 flex flex-col items-center justify-center min-h-[360px] px-8 pt-10 text-center">
        <div ref={titleRef}>
          <div className="lp-title text-4xl font-black text-white tracking-tight drop-shadow-[0_0_40px_rgba(255,255,255,0.12)]">
            GSAP Academy
          </div>
        </div>
        <div className="lp-sub mt-3 text-base text-white/35 font-medium tracking-wide max-w-md">
          Domina la animación web con el motor más potente
        </div>
        <div className="lp-cta mt-6 px-7 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm tracking-wide shadow-[0_0_30px_rgba(99,102,241,0.3)] select-none">
          Comenzar ahora
        </div>
      </div>

      <div className="flex items-center justify-center h-[200px] text-zinc-800 select-none">
        <div className="text-[10px] uppercase tracking-[0.25em]">— Continuar —</div>
      </div>

      <div className="lp-section relative z-10 px-8 pb-6">
        <div className="text-[11px] text-zinc-600 uppercase tracking-[0.2em] mb-4">Secciones</div>
        <div className="grid grid-cols-3 gap-3">
          <div className="lp-card h-32 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-600 text-xs">Card 1</div>
          <div className="lp-card h-32 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-600 text-xs">Card 2</div>
          <div className="lp-card h-32 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-600 text-xs">Card 3</div>
        </div>
      </div>

      <div className="flex items-center justify-center h-[200px] text-zinc-800 select-none">
        <div className="text-[10px] uppercase tracking-[0.25em]">— Más contenido —</div>
      </div>

      <div className="lp-section-alt relative z-10 px-8 pb-8">
        <div className="text-[11px] text-zinc-600 uppercase tracking-[0.2em] mb-4">Destacados</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="lp-card-alt h-40 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-600 text-xs">Proyecto A</div>
          <div className="lp-card-alt h-40 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-600 text-xs">Proyecto B</div>
        </div>
      </div>

      <div className="flex items-center justify-center h-[200px] text-zinc-800 select-none">
        <div className="text-[10px] uppercase tracking-[0.25em]">— Final —</div>
      </div>

      <div className="lp-footer relative z-10 border-t border-white/5 px-8 py-5">
        <div className="lp-footer-text text-[11px] text-zinc-600 text-center tracking-wide">
          &copy; 2026 GSAP Academy — Hecho con GSAP
        </div>
      </div>

      <div className="h-[800px]" />
    </div>
  );
});

LandingPreview.displayName = "LandingPreview";

export default LandingPreview;
