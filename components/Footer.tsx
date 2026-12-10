import Link from "next/link";
import { config, isSupabaseConfigured } from "@/lib/config";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-black/5 bg-sand-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-4">
        <div className="sm:col-span-2">
          <div className="font-extrabold">{config.appName}</div>
          <p className="mt-2 max-w-sm text-muted">
            A free, open community for runners, cyclists, swimmers and triathletes in Chennai. No ads, no fees, no selling your data.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="font-semibold">Explore</div>
          <Link href="/groups" className="text-muted hover:text-ink">Groups</Link>
          <Link href="/sessions" className="text-muted hover:text-ink">Sessions this week</Link>
          <Link href="/races" className="text-muted hover:text-ink">Race buddies</Link>
          <Link href="/places" className="text-muted hover:text-ink">Shops &amp; pools</Link>
          <Link href="/coaches" className="text-muted hover:text-ink">Coaches &amp; physios</Link>
          <Link href="/groups/new" className="text-muted hover:text-ink">Start a group</Link>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="font-semibold">Community</div>
          <Link href="/safety" className="text-muted hover:text-ink">Safety</Link>
          <Link href="/buddies" className="text-muted hover:text-ink">Night-run buddies</Link>
          <Link href="/about" className="text-muted hover:text-ink">About</Link>
          <Link href="/beginners" className="text-muted hover:text-ink">New here? Start here</Link>
        </div>
      </div>
      {!isSupabaseConfigured && (
        <div className="border-t border-black/5 py-3 text-center text-xs text-muted">
          Preview mode: showing sample groups and people. Connect Supabase to go live.
        </div>
      )}
    </footer>
  );
}
