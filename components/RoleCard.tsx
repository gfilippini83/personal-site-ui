import type { Role } from "@/content/experience";

export function RoleCard({ role }: { role: Role }) {
  return (
    <article className="grid gap-4 sm:grid-cols-[9rem_1fr] sm:gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
      <p className="text-sm text-muted sm:pt-1">
        {role.start} – {role.end}
      </p>
      <div className="space-y-4">
        <header>
          <h2 className="text-lg font-semibold tracking-tight">{role.company}</h2>
          <p className="text-muted">
            {role.title}
            {role.team && <> · {role.team}</>} · {role.location}
          </p>
        </header>
        {role.sections.map((section, i) => (
          <section key={section.heading ?? i} className="space-y-2">
            {section.heading && <h3 className="text-sm font-medium text-accent">{section.heading}</h3>}
            <ul className="list-disc space-y-1.5 pl-5 marker:text-line">
              {section.bullets.map((b) => (
                <li key={b} className="leading-relaxed">
                  {b}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
