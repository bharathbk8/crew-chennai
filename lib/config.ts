// Product decisions that are still open. Each is a single switch here so it is
// easy to change later. See DECISIONS.md for the reasoning.
export const config = {
  // Working name. Change in one place.
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Crew Chennai",
  tagline: "Find your people. Run, ride, swim and tri together in Chennai.",

  // "in_app": people message each other inside the app; phone numbers stay hidden.
  // "whatsapp": show a WhatsApp link once both people have said hi.
  contactMode: "in_app" as "in_app" | "whatsapp",

  // "approval": anyone signed in can propose a group; it goes live after a moderator approves.
  // "open": new groups go live immediately.
  groupCreation: "approval" as "approval" | "open",

  // Start with Chennai only. Add cities here when ready; the data model already has a city field.
  cities: ["Chennai"],
  defaultCity: "Chennai",

  // Phone (SMS) sign-in needs a paid SMS provider in Supabase, so it's off until one is set up.
  phoneLogin: process.env.NEXT_PUBLIC_ENABLE_PHONE_LOGIN === "true",

  // Map centre and zoom for Chennai.
  map: { lat: 13.0, lng: 80.23, zoom: 11 },
};

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
