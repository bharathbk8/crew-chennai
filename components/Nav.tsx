"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { config } from "@/lib/config";
import { useUser } from "./actions/useAuth";
import { supabase } from "@/lib/supabase-browser";

const links = [
  { href: "/map", label: "Map" },
  { href: "/groups", label: "Groups" },
  { href: "/sessions", label: "This week" },
  { href: "/races", label: "Races" },
  { href: "/routes", label: "Routes" },
  { href: "/beginners", label: "Beginners" },
];
const more = [
  { href: "/buddies", label: "🌙 Night-run buddies" },
  { href: "/coaches", label: "🎓 Coaches & physios" },
  { href: "/places", label: "🔧 Shops & pools" },
  { href: "/people", label: "👋 People" },
  { href: "/safety", label: "🛡️ Safety" },
];

export function Nav() {
  const path = usePathname();
  const { user, demo } = useUser();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-[1000] border-b border-black/5 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">C</span>
          {config.appName}
        </Link>
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${path.startsWith(l.href) ? "bg-ink text-white" : "hover:bg-sand-100"}`}
            >
              {l.label}
            </Link>
          ))}
          <details className="relative">
            <summary className={`cursor-pointer list-none rounded-full px-3 py-1.5 text-sm font-medium hover:bg-sand-100 ${more.some((m) => path.startsWith(m.href)) ? "bg-ink text-white hover:bg-ink" : ""}`}>More ▾</summary>
            <div className="card absolute left-0 top-10 z-50 flex w-56 flex-col p-2 shadow-lg">
              {more.map((m) => (
                <Link key={m.href} href={m.href} className="rounded-lg px-3 py-2 text-sm hover:bg-sand-100" onClick={(e) => (e.currentTarget.closest("details") as HTMLDetailsElement).open = false}>{m.label}</Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link href="/me" className="btn-ghost">My account</Link>
              <button className="text-sm text-muted hover:text-ink" onClick={() => supabase()?.auth.signOut()}>Sign out</button>
            </>
          ) : (
            <Link href="/login" className="btn-primary">{demo ? "Sign in (demo)" : "Sign in"}</Link>
          )}
        </div>
        <button className="ml-auto text-2xl md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      {open && (
        <nav className="flex flex-col border-t border-black/5 px-4 py-2 md:hidden">
          {[...links, ...more].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-2 font-medium">{l.label}</Link>
          ))}
          <Link href={user || demo ? "/me" : "/login"} onClick={() => setOpen(false)} className="py-2 font-semibold text-brand">{user || demo ? "My account" : "Sign in"}</Link>
        </nav>
      )}
    </header>
  );
}
