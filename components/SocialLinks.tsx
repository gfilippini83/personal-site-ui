import { profile } from "@/content/profile";
import { Icon } from "./Icon";

export function SocialLinks({ showLabels = false }: { showLabels?: boolean }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-3">
      {profile.links.map((link) => {
        const external = link.href.startsWith("http");
        return (
          <li key={link.label}>
            <a
              href={link.href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={showLabels ? undefined : link.label}
              className="inline-flex items-center gap-2 text-muted transition-colors hover:text-accent focus-visible:text-accent"
            >
              <Icon name={link.icon} />
              {showLabels && <span className="text-sm font-medium">{link.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
