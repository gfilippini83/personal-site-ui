import type { Material } from "@/content/clickhouse-pipeline";

/** Sidebar box of downloads and links that go with a post. */
export function ProjectMaterials({ groups }: { groups: { heading: string; items: Material[] }[] }) {
  return (
    <section
      id="project-materials"
      aria-labelledby="project-materials-title"
      className="scroll-mt-8 space-y-5 rounded-xl border border-line bg-card p-5"
    >
      <div className="space-y-1.5">
        <h2 id="project-materials-title" className="font-semibold tracking-tight">
          Project materials
        </h2>
        <p className="text-sm leading-relaxed text-muted">
          What I studied from, written with Claude. Free to use if you want to learn the same things.
        </p>
      </div>
      {groups.map((g) => (
        <div key={g.heading} className="space-y-3">
          <h3 className="text-xs font-medium text-muted">{g.heading}</h3>
          <ul className="space-y-3">
            {g.items.map((m) => (
              <li key={m.title} className="space-y-0.5 text-sm">
                {m.href ? (
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-accent hover:underline"
                  >
                    {m.title}
                  </a>
                ) : (
                  <span className="font-medium">{m.title}</span>
                )}
                {m.meta && <span className="text-xs text-muted"> ({m.meta})</span>}
                <p className="leading-snug text-muted">{m.description}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
