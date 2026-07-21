export default function LevelLoading() {
  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-6 animate-pulse">
        <div className="h-12 bg-zinc-800/50 rounded-xl mb-8" />
        <div className="text-center">
          <div className="h-4 w-40 bg-zinc-800 rounded-lg mx-auto" />
          <div className="h-10 w-96 bg-zinc-800 rounded-xl mx-auto mt-2" />
          <div className="h-4 w-64 bg-zinc-800/50 rounded-lg mx-auto mt-3" />
        </div>
        <div className="mt-8 space-y-4">
          <div className="h-4 bg-zinc-800/30 rounded-lg w-full" />
          <div className="h-4 bg-zinc-800/30 rounded-lg w-5/6" />
          <div className="h-4 bg-zinc-800/30 rounded-lg w-4/6" />
        </div>
      </div>
    </div>
  );
}
