export default function MapaLoading() {
  return (
    <div className="flex flex-col gap-10 py-12 px-4 max-w-4xl mx-auto w-full">
      <div className="text-center animate-pulse">
        <div className="h-12 w-64 bg-zinc-800 rounded-xl mx-auto" />
        <div className="h-4 w-48 bg-zinc-800/50 rounded-lg mx-auto mt-3" />
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="glass rounded-xl p-6 animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="h-5 w-40 bg-zinc-800 rounded-lg" />
            <div className="h-4 w-12 bg-zinc-800/50 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((j) => (
              <div key={j} className="h-20 bg-zinc-800/30 rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
