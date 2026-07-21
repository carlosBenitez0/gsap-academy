"use client";

import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap-config";

interface EntranceOptions {
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  delay?: number;
  disabled?: boolean;
}

export function useGsapEntrance<T extends HTMLElement = HTMLDivElement>(
  options: EntranceOptions = {}
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || options.disabled) return;

    gsap.set(el, { opacity: 0, y: 20, ...options.from });

    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      delay: options.delay ?? 0,
      ease: "power3.out",
      ...options.to,
    });

    return () => {
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "all" });
    };
  }, [options.delay, options.disabled, options.from, options.to]);

  return ref;
}
