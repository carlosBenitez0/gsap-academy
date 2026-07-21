"use client";

import { useState } from "react";

interface Props {
  methods: { signature: string; description: string }[];
}

export default function ReferencePanel({ methods }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-xl border transition-all duration-300 ${
        open
          ? "border-indigo-500/20 bg-indigo-500/[0.04]"
          : "border-white/5 glass"
      }`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-2">
          <span className="text-xs text-indigo-400">&#9881;</span>
          Referencia rápida
        </span>
        <span
          className={`transform transition-transform duration-300 text-zinc-500 ${
            open ? "rotate-180" : ""
          }`}
        >
          &#9660;
        </span>
      </button>
      {open && (
        <div className="border-t border-white/5 px-4 py-3 space-y-3">
          {methods.map((m, i) => (
            <div key={i}>
              <code className="text-sm font-mono text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
                {m.signature}
              </code>
              <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">
                {m.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
