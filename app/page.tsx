import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <section className="space-y-10 pt-8 sm:pt-16">
      <header className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{profile.name}</h1>
        <p className="text-lg text-muted">
          {profile.title} · {profile.location}
        </p>
      </header>

      <div className="space-y-4 text-lg leading-relaxed">
        {profile.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/experience/"
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          Experience →
        </Link>
        <Link
          href="/projects/"
          className="rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
        >
          Projects
        </Link>
      </div>

      <SocialLinks showLabels />
    </section>
  );
}
