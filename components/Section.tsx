import type { ReactNode } from "react";

/**
 * A titled page section. Stacked on small screens; from `lg` up the heading sits in
 * a narrow left column (sticky while its content scrolls past) and the content takes
 * the rest, so wide screens use the extra width without stretching line length.
 */
export function Section({
  id,
  title,
  children,
  className = "",
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`space-y-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12 lg:space-y-0 ${className}`}
    >
      <h2 id={id} className="text-xl font-semibold tracking-tight lg:sticky lg:top-8 lg:self-start lg:text-lg">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
