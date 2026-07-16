import type { Metadata } from "next";
import { headers } from "next/headers";
import { Toaster } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  return {
    metadataBase: base,
    title: { default: "Code Race Arena", template: "%s · Code Race Arena" },
    description: "A programming language race lab with real browser CPU calibration and reproducible runtime projections.",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: { title: "Code Race Arena", description: "Run a real browser stress workload, then watch 15 programming languages race through reproducible projections.", type: "website", images: [{ url: new URL("/og.png", base).toString(), width: 1662, height: 946, alt: "Code Race Arena runtime race" }] },
    twitter: { card: "summary_large_image", title: "Code Race Arena", description: "A telemetry-rich programming language runtime race lab.", images: [new URL("/og.png", base).toString()] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="dark" suppressHydrationWarning><body><AppShell>{children}</AppShell><Toaster theme="dark" position="bottom-right" richColors /></body></html>;
}
