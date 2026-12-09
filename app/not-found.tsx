import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 pt-16 lg:pt-24">
      <p className="text-sm font-medium text-accent">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted">That page doesn&apos;t exist, or it moved.</p>
      <Link href="/" className="inline-block text-accent hover:underline">
        ← Back home
      </Link>
    </div>
  );
}
