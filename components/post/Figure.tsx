import Image from "next/image";
import type { ReactNode } from "react";

/**
 * A picture in a post. Put the file in /public/images/<post>/ and pass its pixel size.
 * Clicking it opens the full-size file in a new tab.
 */
export function Figure({
  src,
  alt,
  width,
  height,
  children,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Caption. */
  children?: ReactNode;
}) {
  return (
    <figure className="space-y-2">
      <a href={src} target="_blank" rel="noopener noreferrer" className="block cursor-zoom-in">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(min-width: 1024px) 700px, 92vw"
          className="h-auto w-full rounded-xl border border-line"
        />
      </a>
      {children && <figcaption className="text-sm text-muted">{children}</figcaption>}
    </figure>
  );
}
