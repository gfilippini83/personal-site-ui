import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { profile, site } from "@/content/profile";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description = `${profile.name}: ${profile.title} in ${profile.location}. Distributed systems, AWS and Terraform.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${profile.name} · ${profile.title}`, template: `%s · ${profile.name}` },
  description,
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: profile.name,
    description,
  },
  twitter: { card: "summary", title: profile.name, description },
  // Stamped at build time by scripts/deploy.sh so a deploy can verify what's live.
  other: { "site-release": process.env.SITE_RELEASE ?? "local" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-texture="topo" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 lg:px-10 pb-24">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
