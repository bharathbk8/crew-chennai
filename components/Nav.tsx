"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { config } from "@/lib/config";
import { useUser } from "./actions/useAuth";
import { supabase } from "@/lib/supabase-browser";
import { primary } from "@/lib/sections";

const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");
const inPrimary = (path: string) => primary.some((p) => isActive(path, p.href));

export function Nav() {
  const path = usePathname();
  const { user, demo } = useUser();
  const moreActive = path !== "/" && !inPrimary(path) && !["/me", "/login"].includes(path);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[2000] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <header className="sticky top-0 z-[1000] border-b border-black/10 bg-sand-50/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link href="/" className="flex min-h-11 items-center gap-2 text-lg font-extrabold tracking-tight" aria-label={`${config.appName} home`}>
            <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-dark text-white">C</span>
            {config.appName}
          </Link>
          <nav aria-label="Main" className="hidden flex-1 items-center gap-1 md:flex">
            {primary.map((l) => {
              const on = isActive(path, l.href);
              return (
                <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold ${on ? "bg-ink text-white" : "hover:bg-sand-100"}`}>
                  {l.label}
                </Link>
              );
            })}
            <Link href="/explore" aria-current={moreActive ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold ${moreActive ? "bg-ink text-white" : "hover:bg-sand-100"}`}>
              More
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <Link href="/me" className="btn-ghost">My account</Link>
                <button className="hidden min-h-11 px-2 text-sm text-muted hover:text-ink md:block" onClick={() => supabase()?.auth.signOut()}>Sign out</button>
              </>
            ) : (
              <Link href={demo ? "/me" : "/login"} className="btn-primary">{demo ? "My account" : "Sign in"}</Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

const tabs = [
  { href: "/groups", label: "Groups", icon: "👥" },
  { href: "/sessions", label: "This week", icon: "📅" },
  { href: "/races", label: "Races", icon: "🏁" },
  { href: "/beginners", label: "Start here", icon: "🌱" },
];

/** Phone-only bottom tab bar: the four main jobs plus "More". */
export function BottomTabs() {
  const path = usePathname();
  const moreActive = path !== "/" && !inPrimary(path) && !["/me", "/login"].includes(path);
  const all = [...tabs, { href: "/explore", label: "More", icon: "☰" }];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-[1000] border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5">
        {all.map((t) => {
          const on = t.href === "/explore" ? moreActive : isActive(path, t.href);
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={on ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${on ? "text-brand-dark" : "text-ink/75"}`}>
                <span aria-hidden className="text-xl leading-none">{t.icon}</span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
