import { IoHeart } from "react-icons/io5";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-auto">
      <div className="max-w-6xl mx-auto flex items-center justify-center px-4 h-12">
        <p className="text-xs text-zinc-600 flex items-center gap-1.5">
          Hecho por Carlos Benitez
          <IoHeart className="w-3 h-3 text-emerald-400" />
          &copy; 2026
        </p>
      </div>
    </footer>
  );
}
