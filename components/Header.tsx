"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiGreensock } from "react-icons/si";
import { IoArrowBack } from "react-icons/io5";

export default function Header() {
  const pathname = usePathname();
  const isLevel = pathname?.startsWith("/level/");

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 h-14">
        <Link
          href="/mapa"
          className="flex items-center gap-2.5 group"
        >
          <SiGreensock className="w-5 h-5 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
          <span className="text-sm font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
            GSAP Academy
          </span>
        </Link>

        {isLevel && (
          <Link
            href="/mapa"
            className="flex items-center gap-2 text-sm font-medium text-zinc-300 glass rounded-lg px-3.5 py-1.5 border border-white/5 transition-all duration-300 hover:border-indigo-500/30 hover:bg-indigo-500/[0.04] hover:text-indigo-300 hover:shadow-[0_0_20px_rgba(99,102,241,0.08)] active:scale-[0.97]"
          >
            <IoArrowBack className="w-3.5 h-3.5" />
            Mapa del campus
          </Link>
        )}
      </div>
    </header>
  );
}
