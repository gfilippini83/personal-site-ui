import Image from "next/image";
import Link from "next/link";
import { PhotoStrip } from "@/components/PhotoStrip";
import { SocialLinks } from "@/components/SocialLinks";
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <div className="space-y-16 pt-8 sm:pt-16">
      <section className="space-y-8">
        <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
          <header className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{profile.name}</h1>
            <p className="text-lg text-muted">
              {profile.title} · {profile.location}
            </p>
          </header>
          {profile.portrait && (
            <Image
              src={profile.portrait.src}
              alt={profile.portrait.alt}
              width={profile.portrait.width}
              height={profile.portrait.height}
              sizes="128px"
              preload
              className="size-28 shrink-0 rounded-full border border-line object-cover sm:size-32"
            />
          )}
        </div>

        <p className="text-xl leading-relaxed">{profile.lede}</p>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/experience/"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Experience →
          </Link>
          <Link
            href="/architecture/"
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
          >
            How this site is built
          </Link>
        </div>

        <SocialLinks showLabels />
      </section>

      <section className="space-y-4" aria-labelledby="about">
        <h2 id="about" className="text-xl font-semibold tracking-tight">
          About
        </h2>
        <div className="space-y-4 leading-relaxed">
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section className="space-y-6" aria-labelledby="how-i-work">
        <h2 id="how-i-work" className="text-xl font-semibold tracking-tight">
          How I work
        </h2>
        <dl className="grid gap-6 sm:grid-cols-2">
          {profile.principles.map((p) => (
            <div key={p.title} className="space-y-1.5 rounded-xl border border-line bg-card p-5">
              <dt className="font-medium">{p.title}</dt>
              <dd className="text-sm leading-relaxed text-muted">{p.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-6" aria-labelledby="why-the-name">
        <h2 id="why-the-name" className="text-xl font-semibold tracking-tight">
          Why &ldquo;Fairway Fish Fusion&rdquo;?
        </h2>
        <div className="space-y-4 leading-relaxed">
          {profile.origin.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <PhotoStrip photos={profile.photos} />
      </section>
    </div>
  );
}
