"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap-config";
import { useProgressStore } from "@/lib/store";
import { getLevelsByModule } from "@/lib/levels-data";
import { MODULES } from "@/types/level";

function LevelCard({
  level,
  done,
  order,
}: {
  level: { id: number; order: number; title: string };
  done: boolean;
  order: number;
}) {
  return (
    <Link
      href={`/level/${level.id}`}
      className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 text-center transition-shadow duration-300 ${
        done
          ? "border-emerald-500/20 bg-emerald-500/[0.04] hover:shadow-[0_0_40px_rgba(52,211,153,0.1)]"
          : "border-white/5 glass hover:border-indigo-500/20 hover:shadow-[0_0_40px_rgba(99,102,241,0.08)]"
      }`}
    >
      <span
        className={`text-lg font-bold ${
          done ? "text-emerald-400" : "text-zinc-500"
        }`}
      >
        {order}
      </span>
      <span
        className="text-sm font-medium text-zinc-500 mt-1"
      >
        {level.title}
      </span>
    </Link>
  );
}

export default function MapaPage() {
  const completedLevels = useProgressStore((s) => s.completedLevels);
  const clearProgress = useProgressStore((s) => s.clear);
  const headerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const modulesRef = useRef<(HTMLElement | null)[]>([]);

  useGSAP(() => {
    if (headerRef.current) {
      gsap.from(headerRef.current, {
        opacity: 0,
        y: -20,
        duration: 0.7,
        ease: "power3.out",
      });
    }

    const modules = pageRef.current?.querySelectorAll(".module-section");
    if (modules) {
      gsap.from(modules, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
      });
    }
  });

  return (
    <div ref={pageRef} className="flex flex-col gap-10 py-12 px-4 max-w-4xl mx-auto w-full">
      <div ref={headerRef} className="text-center">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          GSAP Academy
        </h1>
        <p className="text-zinc-500 mt-2">
          Campus interactivo para aprender GSAP desde cero
        </p>
        <button
          onClick={clearProgress}
          className="mt-3 text-xs text-zinc-600 hover:text-red-400 transition-colors"
        >
          Borrar progreso
        </button>
      </div>

      <div className="flex items-center gap-2 self-center text-sm text-zinc-500">
        <span className="inline-block w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(52,211,153,0.3)]" />
        Completado
        <span className="inline-block w-3 h-3 rounded-full border border-white/10 glass ml-3" />
        Pendiente
      </div>

      {MODULES.map((mod, modIdx) => {
        const levels = getLevelsByModule(mod.id);
        const completed = levels.filter((l) =>
          completedLevels.includes(l.id)
        ).length;

        return (
          <section
            key={mod.id}
            ref={(el) => {
              modulesRef.current[modIdx] = el;
            }}
            className="module-section glass rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-zinc-200">
                Módulo {mod.id}: {mod.title}
              </h2>
              <span className="text-sm text-zinc-500">
                {completed}/{levels.length}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {levels.map((level) => {
                const done = completedLevels.includes(level.id);
                return (
                  <LevelCard
                    key={level.id}
                    level={level}
                    done={done}
                    order={level.order}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
