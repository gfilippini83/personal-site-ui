import Image from "next/image";
import Link from "next/link";
import { PhotoStrip } from "@/components/PhotoStrip";
import { Section } from "@/components/Section";
import { SocialLinks } from "@/components/SocialLinks";
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <div className="space-y-16 pt-8 sm:pt-16 lg:space-y-24 lg:pt-20">
      <section className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:justify-between lg:gap-16">
        <div className="space-y-8">
          <header className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">{profile.name}</h1>
            <p className="text-lg text-muted lg:text-xl">
              {profile.title} · {profile.location}
            </p>
          </header>

          <p className="max-w-3xl text-xl leading-relaxed lg:text-2xl lg:leading-relaxed">{profile.lede}</p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/experience/"
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Experience →
            </Link>
            <Link
              href="/architecture/"
              className="rounded-full border border-line bg-background/60 px-5 py-2.5 text-sm font-medium backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
            >
              How this site is built
            </Link>
          </div>

          <SocialLinks showLabels />
        </div>

        {profile.portrait && (
          <Image
            src={profile.portrait.src}
            alt={profile.portrait.alt}
            width={profile.portrait.width}
            height={profile.portrait.height}
            sizes="(min-width: 1024px) 240px, 128px"
            preload
            className="size-28 shrink-0 rounded-full border border-line object-cover shadow-[0_0_0_8px_var(--texture-glow)] sm:size-32 lg:size-52"
          />
        )}
      </section>

      <Section id="about" title="About">
        <div className="space-y-4 leading-relaxed lg:text-lg lg:leading-relaxed">
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      <Section id="how-i-work" title="How I work">
        <dl className="grid gap-4 sm:grid-cols-2 sm:[&>div:last-child:nth-child(odd)]:col-span-2">
          {profile.principles.map((p) => (
            <div
              key={p.title}
              className="space-y-1.5 rounded-xl border border-line bg-card p-5 transition-colors hover:border-accent/40"
            >
              <dt className="font-medium">{p.title}</dt>
              <dd className="text-sm leading-relaxed text-muted">{p.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="why-the-name" title={<>Why &ldquo;Fairway Fish Fusion&rdquo;?</>}>
        <div className="space-y-8">
          <div className="space-y-4 leading-relaxed lg:text-lg lg:leading-relaxed">
            {profile.origin.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <PhotoStrip photos={profile.photos} />
        </div>
      </Section>
    </div>
  );
}
