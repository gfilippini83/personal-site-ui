import Link from "next/link";
import type { Metadata } from "next";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've built outside of work.",
};

export default function ProjectsPage() {
  return (
    <div className="space-y-12 pt-8 lg:pt-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
        <p className="text-muted">Things I&apos;ve built outside of work.</p>
      </header>
      <ul className="grid gap-6 lg:grid-cols-2 lg:[&>li:last-child:nth-child(odd)]:col-span-2">
        {projects.map((p) => (
          <li key={p.name} className="space-y-2 rounded-xl border border-line bg-card p-6">
            <h2 className="text-lg font-semibold tracking-tight">
              {p.href ? (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  {p.name} ↗
                </a>
              ) : p.detailsHref ? (
                <Link href={p.detailsHref} className="hover:text-accent">
                  {p.name}
                </Link>
              ) : (
                p.name
              )}
            </h2>
            <p className="max-w-3xl leading-relaxed">{p.description}</p>
            <p className="text-sm text-muted">{p.tags.join(" · ")}</p>
            {p.detailsHref && (
              <Link href={p.detailsHref} className="inline-block text-sm font-medium text-accent hover:underline">
                {p.detailsLabel ?? "See how it's built"} →
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
