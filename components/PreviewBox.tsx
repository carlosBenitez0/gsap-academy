"use client";

import { forwardRef, useEffect } from "react";
import { gsap } from "@/lib/gsap-config";

interface Props {
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "box" | "text";
}

const sizeMap = { sm: "w-16 h-16", md: "w-24 h-24", lg: "w-32 h-32" };

const PreviewBox = forwardRef<HTMLDivElement, Props>(
  ({ label = "GSAP", size = "md", variant = "box" }, ref) => {
    useEffect(() => {
      const el = (ref as React.RefObject<HTMLDivElement | null>).current;
      if (!el || variant === "text") return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(el, {
          y: -6,
          rotateX: 2,
          duration: 2.5,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });
      return () => mm.revert();
    }, [ref, variant]);

    if (variant === "text") {
      return (
        <div
          ref={ref}
          className="w-full py-16 flex items-center justify-center select-none text-6xl font-bold text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] tracking-tight"
        >
          {label}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={`${sizeMap[size]} rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl flex items-center justify-center text-white font-bold select-none relative overflow-hidden`}
        style={{
          transformStyle: "preserve-3d",
          perspective: "500px",
          boxShadow:
            "0 0 40px rgba(99, 102, 241, 0.2), 0 0 80px rgba(168, 85, 247, 0.1), inset 0 1px 0 rgba(255,255,255,0.2)",
        }}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 50%)",
            transform: "translateZ(1px)",
          }}
        />
        <span
          className="relative text-sm drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
          style={{ transform: "translateZ(2px)" }}
        >
          {label}
        </span>
      </div>
    );
  }
);

PreviewBox.displayName = "PreviewBox";

export default PreviewBox;
