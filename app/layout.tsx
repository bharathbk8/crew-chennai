import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/actions/Toast";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: `${config.appName}: run, ride, swim together`, template: `%s · ${config.appName}` },
  description: config.tagline,
};
export const viewport: Viewport = { themeColor: "#e2562b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
