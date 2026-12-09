# Open decisions and the defaults chosen

Each of these is a one-line switch, mostly in `lib/config.ts`.

| Decision | Default now | Why | How to change |
| --- | --- | --- | --- |
| **Final name** | "Crew Chennai" | Working name until the café brand is decided | Set `NEXT_PUBLIC_APP_NAME` in your hosting env (no code change) |
| **In-app messages vs WhatsApp** | In-app ("Say hi") | Keeps phone numbers private, which matters for safety and for women-only groups. Messages are rate-limited to 20 new per day | `contactMode: "whatsapp"` in `lib/config.ts` (the WhatsApp reveal flow still needs building) |
| **Who can create groups** | Anyone signed in can *propose*; a moderator approves | Stops spam and fake groups early, when there are few moderators | `groupCreation: "open"`, plus change the `propose a group` policy in `supabase/schema.sql` to allow `status = 'approved'` |
| **Chennai only vs multi-city** | Chennai only | Depth in one city beats thin coverage in many | Data model already has a `city` column on groups; add cities to `config.cities` and areas to `lib/seed/areas.ts` |
| **Phone sign-in** | Off; Google only | Supabase phone OTP needs a paid SMS provider (Twilio, MessageBird, Textlocal, Vonage), and Indian SMS needs DLT registration | Configure a provider in Supabase, then `NEXT_PUBLIC_ENABLE_PHONE_LOGIN=true` |
| **Women-only groups** | Joining creates a *request*; a coordinator approves. Member lists are hidden | Safety | `group_member_status` trigger in the schema |
| **Hosting** | Vercel Hobby | Simplest Next.js hosting. Hobby is for non-commercial use, which fits now; if the café brand makes it commercial, move to Vercel Pro or Netlify | — |

## Moderation

Make yourself a moderator after signing in once: in Supabase → Table editor → `profiles`, set `is_moderator = true` on your row.
Moderators can see reports (`reports` table), approve groups (`groups.status = 'approved'`), mark people `verified`, give `women_only_access`, and `hidden` a profile.
A proper moderator screen in the app is a good next step.
