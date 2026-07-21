const levelsMeta: { id: number; title: string }[] = [
  { id: 1, title: "gsap.to()" },
  { id: 2, title: "gsap.from() y gsap.fromTo()" },
  { id: 3, title: "Propiedades básicas" },
  { id: 4, title: "Duration y delay" },
  { id: 5, title: "Easing" },
  { id: 6, title: "Repeat y Yoyo" },
  { id: 7, title: "gsap.timeline()" },
  { id: 8, title: "Position Parameter" },
  { id: 9, title: "Nesting y control" },
  { id: 10, title: "ScrollTrigger básico" },
  { id: 11, title: "Scrub y Pin" },
  { id: 12, title: "Timeline + ScrollTrigger" },
  { id: 17, title: "Efecto Parallax" },
  { id: 13, title: "TextPlugin" },
  { id: 14, title: "SplitText" },
  { id: 15, title: "Draggable" },
  { id: 16, title: "MotionPath" },
  { id: 18, title: "Landing Page Animada" },
];

export function isValidLevel(id: number): boolean {
  return levelsMeta.some((l) => l.id === id);
}

export function getLevelNav(id: number): {
  prev: { id: number; title: string } | null;
  next: { id: number; title: string } | null;
} {
  const idx = levelsMeta.findIndex((l) => l.id === id);
  return {
    prev: idx > 0 ? levelsMeta[idx - 1] : null,
    next: idx < levelsMeta.length - 1 ? levelsMeta[idx + 1] : null,
  };
}
