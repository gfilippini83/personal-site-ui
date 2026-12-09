import Link from "next/link";
import { profile } from "@/content/profile";

const nav = [
  { href: "/experience/", label: "Experience" },
  { href: "/projects/", label: "Projects" },
  { href: "/architecture/", label: "Architecture" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-6 py-8">
      <Link href="/" className="font-semibold tracking-tight hover:text-accent">
        {profile.name}
      </Link>
      <nav aria-label="Primary">
        <ul className="flex gap-6 text-sm text-muted">
          {nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="transition-colors hover:text-accent">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
