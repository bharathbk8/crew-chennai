import { config } from "@/lib/config";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold tracking-tight">About {config.appName}</h1>
      <div className="mt-6 flex flex-col gap-4 leading-relaxed">
        <p>
          Chennai has dozens of brilliant running, cycling, swimming and triathlon groups, but they're scattered across WhatsApp groups and
          word of mouth. If you're new to the city, or new to the sport, it's hard to know where to start.
        </p>
        <p>
          {config.appName} puts them all in one place: who meets where, when, at what pace, and who else is going to the next race. It's
          free, it's open, and it always will be. No ads, no fees, no selling your data.
        </p>
        <h2 className="pt-4 text-xl font-bold">Our principles</h2>
        <ul className="list-disc pl-5">
          <li><b>Open.</b> Anyone can browse everything without an account.</li>
          <li><b>Light sign-in.</b> Google or phone, only to join, RSVP or message, to keep out spam and fakes.</li>
          <li><b>Safe by default.</b> Public meeting points, women-only groups, reporting on every profile.</li>
          <li><b>Community-run.</b> Group coordinators own their listings. Volunteers moderate.</li>
        </ul>
        <h2 className="pt-4 text-xl font-bold">Coming next</h2>
        <p>We're starting with Chennai. A physical home for the community, a café and recovery space on ECR, is a dream for later.</p>
      </div>
    </div>
  );
}
