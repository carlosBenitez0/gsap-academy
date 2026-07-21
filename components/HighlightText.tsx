interface Props {
  text: string;
}

const GSAP_KEYWORDS = new Set([
  "gsap.to()",
  "gsap.from()",
  "gsap.fromTo()",
  "gsap.set()",
  "gsap.to",
  "gsap.from",
  "gsap.fromTo",
  "gsap.set",
  "gsap.timeline",
  "gsap.matchMedia",
  "gsap.registerPlugin",
  "gsap.utils",
]);

const CSS_PROPS = new Set([
  "x",
  "y",
  "rotation",
  "scale",
  "opacity",
  "duration",
  "delay",
  "ease",
  "repeat",
  "yoyo",
  "stagger",
  "scrollTrigger",
  "toggleActions",
  "start",
  "end",
  "scrub",
  "markers",
  "pinned",
  "pinSpacing",
  "anticipatePin",
  "onComplete",
  "onStart",
  "onUpdate",
  "overwrite",
  "immediateRender",
  "clearProps",
]);

function tokenize(text: string): { type: "word" | "keyword" | "prop" | "string" | "number"; value: string }[] {
  const tokens: { type: "word" | "keyword" | "prop" | "string" | "number"; value: string }[] = [];
  const re = /(gsap\.\w+\(\)|gsap\.\w+)|"([^"]*)"|'([^']*)'|(\b\d+(?:\.\d+)?)|(\w+(?:-\w+)*)/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      tokens.push({ type: "word", value: text.slice(last, match.index) });
    }

    if (match[1]) {
      tokens.push({ type: "keyword", value: match[1] });
    } else if (match[2] || match[3]) {
      tokens.push({ type: "string", value: match[2] ?? match[3] });
    } else if (match[4]) {
      tokens.push({ type: "number", value: match[4] });
    } else if (match[5]) {
      const word = match[5];
      if (GSAP_KEYWORDS.has(word)) {
        tokens.push({ type: "keyword", value: word });
      } else if (CSS_PROPS.has(word)) {
        tokens.push({ type: "prop", value: word });
      } else {
        tokens.push({ type: "word", value: word });
      }
    }
    last = re.lastIndex;
  }

  if (last < text.length) {
    tokens.push({ type: "word", value: text.slice(last) });
  }

  return tokens;
}

export default function HighlightText({ text }: Props) {
  const lines = text.split("\n");

  return (
    <span className="leading-relaxed">
      {lines.map((line, li) => {
        const tokens = tokenize(line);
        return (
          <span key={li}>
            {li > 0 && <br />}
            {tokens.map((t, ti) => {
              switch (t.type) {
                case "keyword":
                  return (
                    <code
                      key={ti}
                      className="inline text-indigo-300 bg-indigo-500/10 px-1 rounded border border-indigo-500/15 font-mono text-[0.875em]"
                    >
                      {t.value}
                    </code>
                  );
                case "prop":
                  return (
                    <span
                      key={ti}
                      className="inline text-purple-300 font-medium"
                    >
                      {t.value}
                    </span>
                  );
                case "string":
                  return (
                    <span key={ti} className="inline text-emerald-300">
                      &quot;{t.value}&quot;
                    </span>
                  );
                case "number":
                  return (
                    <span key={ti} className="inline text-amber-300">
                      {t.value}
                    </span>
                  );
                default:
                  return <span key={ti}>{t.value}</span>;
              }
            })}
          </span>
        );
      })}
    </span>
  );
}
