import { profile } from "@/content/profile";
import { SocialLinks } from "./SocialLinks";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-2xl flex-col gap-4 border-t border-line px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
      <SocialLinks />
      <p className="text-sm text-muted">
        © {new Date().getFullYear()} {profile.name}
      </p>
    </footer>
  );
}
