const KEYWORDS =
  /\b(CREATE|TABLE|MATERIALIZED|VIEW|INSERT|INTO|SELECT|FROM|WHERE|AND|OR|AS|TO|GROUP|ORDER|PRIMARY|PARTITION|BY|KEY|ENGINE|TTL|INTERVAL|DAY|INDEX|TYPE|GRANULARITY|CODEC|DEFAULT|FINAL|DESC|EXPLAIN|NULL)\b/g;

/** Splits a line into plain, keyword and comment pieces. Runs at build time only. */
function highlight(line: string, lang: string) {
  const marker = lang === "sql" ? "--" : "#";
  const at = line.indexOf(marker);
  const body = at === -1 ? line : line.slice(0, at);
  const comment = at === -1 ? "" : line.slice(at);
  const parts = lang === "sql" ? body.split(KEYWORDS) : [body];
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-accent">
            {p}
          </span>
        ) : (
          p
        ),
      )}
      {comment && <span className="text-muted">{comment}</span>}
    </>
  );
}

export function CodeBlock({ code, lang = "sql", label }: { code: string; lang?: "sql" | "hcl" | "sh"; label?: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-card">
      {label && (
        <figcaption className="border-b border-line px-4 py-2 font-mono text-xs text-muted">{label}</figcaption>
      )}
      <pre tabIndex={0} aria-label={label} className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:var(--line)_transparent] p-4 font-mono text-[0.8125rem] leading-relaxed">
        <code>
          {code.split("\n").map((line, i) => (
            <span key={i} className="block min-h-[1lh]">
              {highlight(line, lang)}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
