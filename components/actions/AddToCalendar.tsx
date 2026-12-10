"use client";
// Downloads a .ics file so the race lands in Google/Apple/Outlook calendars.
export function AddToCalendar({ title, date, location, url }: { title: string; date: string; location: string; url?: string }) {
  const download = () => {
    const d = date.replace(/-/g, "");
    const next = new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Crew Chennai//EN", "BEGIN:VEVENT",
      `UID:${d}-${title.replace(/\W+/g, "")}@crewchennai`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${title}`, `LOCATION:${location}`,
      url ? `URL:${url}` : "", "END:VEVENT", "END:VCALENDAR",
    ].filter(Boolean).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = `${title.replace(/\W+/g, "-").toLowerCase()}.ics`;
    a.click();
  };
  return <button className="btn-ghost" onClick={download}>📅 Add to calendar</button>;
}
