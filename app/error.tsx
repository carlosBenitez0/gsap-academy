"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">
          <span className="inline-block w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center text-4xl shadow-[0_0_40px_rgba(245,158,11,0.2)]">
            !
          </span>
        </div>
        <h1 className="text-2xl font-bold text-zinc-200">
          Algo salió mal
        </h1>
        <p className="text-zinc-500 mt-2 text-sm">
          {error.message || "Ocurrió un error inesperado al cargar esta página."}
        </p>
        <button
          onClick={reset}
          className="inline-block mt-8 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-3 text-sm font-semibold text-white transition-all duration-300 hover:from-indigo-500 hover:to-purple-500 shadow-[0_0_30px_rgba(99,102,241,0.2)] hover:shadow-[0_0_50px_rgba(99,102,241,0.35)] hover:scale-[1.02] active:scale-[0.98]"
        >
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}
