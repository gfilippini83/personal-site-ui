import type { Metadata } from "next";
import { RoleCard } from "@/components/RoleCard";
import { credentials, roles, skills } from "@/content/experience";

export const metadata: Metadata = {
  title: "Experience",
  description: "Roles, skills and certifications.",
};

export default function ExperiencePage() {
  return (
    <div className="space-y-16 pt-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Experience</h1>
        <p className="text-muted">7+ years of backend and platform engineering, most of it on AWS.</p>
      </header>

      <div className="space-y-14">
        {roles.map((role) => (
          <RoleCard key={role.company} role={role} />
        ))}
      </div>

      <section className="space-y-5" aria-labelledby="skills">
        <h2 id="skills" className="text-xl font-semibold tracking-tight">
          Skills
        </h2>
        <dl className="space-y-4">
          {skills.map((s) => (
            <div key={s.group} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-8">
              <dt className="text-sm text-muted">{s.group}</dt>
              <dd className="leading-relaxed">{s.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-4" aria-labelledby="credentials">
        <h2 id="credentials" className="text-xl font-semibold tracking-tight">
          Certifications &amp; education
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-line">
          {credentials.certifications.map((c) => (
            <li key={c}>{c}</li>
          ))}
          <li>{credentials.education}</li>
        </ul>
      </section>
    </div>
  );
}
