import Link from "next/link";
import { config, isSupabaseConfigured } from "@/lib/config";
import { sectionGroups } from "@/lib/sections";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-black/10 bg-sand-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="font-extrabold">{config.appName}</div>
          <p className="mt-2 max-w-xs text-muted">
            A free, open community for runners, cyclists, swimmers and triathletes in Chennai. No ads, no fees, no selling your data.
          </p>
        </div>
        {sectionGroups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="flex flex-col">
            <h2 className="mb-1 font-semibold">{g.title}</h2>
            {g.items.map((i) => (
              <Link key={i.href} href={i.href} className="py-1.5 text-muted hover:text-ink hover:underline">{i.label}</Link>
            ))}
          </nav>
        ))}
      </div>
      {!isSupabaseConfigured && (
        <div className="border-t border-black/10 py-3 text-center text-xs text-muted">
          Preview mode: showing sample groups and people. Connect Supabase to go live.
        </div>
      )}
    </footer>
  );
}
