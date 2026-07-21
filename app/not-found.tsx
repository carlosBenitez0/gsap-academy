import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h1 className="text-8xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          404
        </h1>
        <p className="text-zinc-400 mt-4 text-lg">
          Este nivel no existe en el campus
        </p>
        <Link
          href="/mapa"
          className="inline-block mt-8 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-3 text-sm font-semibold text-white transition-all duration-300 hover:from-indigo-500 hover:to-purple-500 shadow-[0_0_30px_rgba(99,102,241,0.2)] hover:shadow-[0_0_50px_rgba(99,102,241,0.35)] hover:scale-[1.02] active:scale-[0.98]"
        >
          Volver al mapa del campus
        </Link>
      </div>
    </div>
  );
}
