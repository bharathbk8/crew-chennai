// One list of every place in the app, grouped by the job a person came to do.
// Nav, the Explore page, the home page and the footer all read from here.
export type Dest = { href: string; label: string; emoji: string; text: string };
export type SectionGroup = { title: string; items: Dest[] };

export const primary: Dest[] = [
  { href: "/groups", label: "Groups", emoji: "👥", text: "Find a run, ride or swim group near you" },
  { href: "/sessions", label: "This week", emoji: "📅", text: "Open sessions you can turn up to" },
  { href: "/races", label: "Races", emoji: "🏁", text: "Race calendar and who's going" },
  { href: "/beginners", label: "Start here", emoji: "🌱", text: "Your first 5K, first 100 km, first tri" },
];

export const sectionGroups: SectionGroup[] = [
  { title: "Find people to train with", items: [
    primary[0],
    { href: "/map", label: "Map", emoji: "🗺️", text: "Every group and meeting point on a map" },
    primary[1],
    { href: "/buddies", label: "Night-run buddies", emoji: "🌙", text: "Never run alone in the dark" },
    { href: "/people", label: "People", emoji: "👋", text: "Runners, riders and swimmers in Chennai" },
  ]},
  { title: "Plan and train", items: [
    primary[2],
    { href: "/routes", label: "Routes", emoji: "🛣️", text: "Popular loops with water stops and notes" },
    primary[3],
    { href: "/coaches", label: "Coaches & physios", emoji: "🎓", text: "Local experts, free listings" },
    { href: "/places", label: "Shops & pools", emoji: "🔧", text: "Bike service, running stores, pools" },
  ]},
  { title: "About this community", items: [
    { href: "/safety", label: "Safety", emoji: "🛡️", text: "How we keep sessions safe" },
    { href: "/groups/new", label: "Add your group", emoji: "➕", text: "List your group for free" },
    { href: "/about", label: "About", emoji: "ℹ️", text: "Free, open, no ads" },
  ]},
];
