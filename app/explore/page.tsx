import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { sectionGroups } from "@/lib/sections";

export const metadata = { title: "Everything in the app" };

export default function ExplorePage() {
  return (
    <>
      <PageHeader title="Everything in one place" sub="Pick what you came to do." />
      <div className="flex flex-col gap-10">
        {sectionGroups.map((g) => (
          <section key={g.title} aria-labelledby={`h-${g.title}`}>
            <h2 id={`h-${g.title}`} className="mb-3 text-lg font-bold">{g.title}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="card flex min-h-16 items-center gap-4 p-4 hover:border-brand/40 hover:shadow-md">
                    <span aria-hidden className="text-2xl">{i.emoji}</span>
                    <span>
                      <span className="block font-bold">{i.label}</span>
                      <span className="block text-sm text-muted">{i.text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
