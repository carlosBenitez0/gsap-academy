import { notFound } from "next/navigation";
import Link from "next/link";
import { isValidLevel, getLevelNav } from "@/lib/levels-nav";
import PlaygroundLevel from "@/components/PlaygroundLevel";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function LevelPage({ params }: Props) {
  const { id } = await params;
  const levelId = Number(id);

  if (!isValidLevel(levelId)) {
    notFound();
  }

  const { prev, next } = getLevelNav(levelId);

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <nav className="flex items-center justify-between mb-8 px-4 py-3 glass rounded-xl animate-fade-slide-down">
          <Link
            href="/mapa"
            className="group text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-all duration-300 flex items-center gap-1.5"
          >
            <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1">
              &larr;
            </span>
            Mapa del campus
          </Link>
          <div className="flex gap-4">
            {prev && (
              <Link
                href={`/level/${prev.id}`}
                className="group text-sm text-zinc-500 hover:text-zinc-300 transition-all duration-300 flex items-center gap-1"
              >
                <span className="inline-block transition-transform duration-300 group-hover:-translate-x-0.5">
                  &larr;
                </span>
                <span className="hidden sm:inline">{prev.title}</span>
              </Link>
            )}
            {next && (
              <Link
                href={`/level/${next.id}`}
                className="group text-sm text-zinc-500 hover:text-zinc-300 transition-all duration-300 flex items-center gap-1"
              >
                <span className="hidden sm:inline">{next.title}</span>
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5">
                  &rarr;
                </span>
              </Link>
            )}
          </div>
        </nav>

        <main>
          <PlaygroundLevel levelId={levelId} />
        </main>
      </div>
    </div>
  );
}
