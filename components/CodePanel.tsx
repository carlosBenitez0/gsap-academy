"use client";

import { Highlight, themes } from "prism-react-renderer";

interface Props {
  code: string;
  language?: string;
}

export default function CodePanel({ code, language = "js" }: Props) {
  return (
    <div className="rounded-lg overflow-hidden border border-zinc-300 dark:border-zinc-700">
      <div className="bg-zinc-100 dark:bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-500 border-b border-zinc-300 dark:border-zinc-700">
        Código GSAP equivalente
      </div>
      <Highlight
        theme={themes.nightOwl}
        code={code.trim()}
        language={language}
      >
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="p-4 text-sm overflow-x-auto leading-relaxed m-0">
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line, key: i })}>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token, key: j })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
