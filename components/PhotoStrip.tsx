"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/content/profile";

/**
 * Thumbnail grid with a click-to-enlarge viewer. The viewer is a native <dialog>,
 * so Esc, focus trapping and returning focus to the thumbnail come from the browser.
 * Arrow keys / buttons step through photos; clicking outside the photo closes it.
 */
export function PhotoStrip({ photos }: { photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  if (photos.length === 0) return null;

  const step = (delta: number) =>
    setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length));

  const current = index === null ? null : photos[index];
  const full = current?.large ?? current;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.src}>
            <figure className="space-y-1.5">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Enlarge photo: ${p.caption ?? p.alt}`}
                className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-line transition-opacity hover:opacity-90"
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  sizes="(min-width: 640px) 170px, 45vw"
                  className="aspect-[4/5] w-full object-cover"
                />
              </button>
              {p.caption && <figcaption className="text-xs text-muted">{p.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Photo viewer"
        onClose={() => setIndex(null)}
        onClick={(e) => {
          // Clicks on the backdrop land on the <dialog> itself.
          if (e.target === e.currentTarget) setIndex(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-none max-w-none bg-transparent p-0 text-white backdrop:bg-black/85"
      >
        {current && full && (
          <figure className="flex flex-col items-center gap-3" onClick={(e) => e.target === e.currentTarget && setIndex(null)}>
            <Image
              key={full.src}
              src={full.src}
              alt={current.alt}
              width={full.width}
              height={full.height}
              sizes="92vw"
              className="h-auto max-h-[82vh] w-auto max-w-[92vw] rounded-lg object-contain"
            />
            <figcaption className="flex items-center gap-4 text-sm">
              {photos.length > 1 && (
                <ViewerButton label="Previous photo" onClick={() => step(-1)}>
                  ←
                </ViewerButton>
              )}
              <span>
                {current.caption ?? current.alt}
                {photos.length > 1 && (
                  <span className="ml-2 text-white/60">
                    {index! + 1} / {photos.length}
                  </span>
                )}
              </span>
              {photos.length > 1 && (
                <ViewerButton label="Next photo" onClick={() => step(1)}>
                  →
                </ViewerButton>
              )}
              <ViewerButton label="Close" onClick={() => setIndex(null)}>
                ✕
              </ViewerButton>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}

function ViewerButton({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full border border-white/30 text-base hover:bg-white/10"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}
