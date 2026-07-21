"use client";

import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap-config";

const ORBS = [
  { size: 600, color: "rgba(99,102,241,0.15)", blur: 120, startX: -0.1, startY: 0.2 },
  { size: 450, color: "rgba(168,85,247,0.12)", blur: 100, startX: 0.8, startY: -0.1 },
  { size: 350, color: "rgba(236,72,153,0.10)", blur: 80, startX: 0.3, startY: 0.7 },
  { size: 500, color: "rgba(52,211,153,0.08)", blur: 110, startX: 0.9, startY: 0.4 },
];

export default function BackgroundOrbs() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const orbs = container.querySelectorAll<HTMLDivElement>(".orb");
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      orbs.forEach((orb, i) => {
        gsap.set(orb, { x: 0, y: 0 });
        gsap.to(orb, {
          x: "random(-40, 40)",
          y: "random(-30, 30)",
          duration: "random(8, 14)",
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: i * 1.5,
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {ORBS.map((orb, i) => (
        <div
          key={i}
          className="orb absolute rounded-full"
          style={{
            width: orb.size,
            height: orb.size,
            left: `${orb.startX * 100}%`,
            top: `${orb.startY * 100}%`,
            marginLeft: -orb.size / 2,
            marginTop: -orb.size / 2,
            background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
            filter: `blur(${orb.blur}px)`,
          }}
        />
      ))}
    </div>
  );
}
