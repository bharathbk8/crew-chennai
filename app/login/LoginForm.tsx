"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase-browser";
import { config } from "@/lib/config";
import { useUser } from "@/components/actions/useAuth";

export function LoginForm() {
  const sb = supabase();
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/";
  const { user } = useUser();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"phone" | "code">("phone");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!sb) {
    return (
      <div className="card p-6 text-sm">
        <h2 className="text-lg font-bold">Demo mode</h2>
        <p className="mt-2 text-muted">
          Sign-in switches on once Supabase keys are added (see SETUP.md in the repo). Until then you can still try joining groups, RSVPs,
          race posts and "Say hi": they are saved in this browser only.
        </p>
        <Link href={next} className="btn-primary mt-4">Continue exploring</Link>
      </div>
    );
  }
  if (user) {
    return (
      <div className="card p-6 text-sm">
        <p>Signed in as <b>{user.email ?? user.phone}</b>.</p>
        <div className="mt-4 flex gap-2">
          <Link href={next} className="btn-primary">Continue</Link>
          <button className="btn-ghost" onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </div>
    );
  }

  const google = async () => {
    setBusy(true);
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) setMsg(error.message);
    setBusy(false);
  };
  const normalised = () => {
    const digits = phone.replace(/\D/g, "");
    return digits.length === 10 ? `+91${digits}` : `+${digits}`;
  };
  const sendOtp = async () => {
    setBusy(true);
    setMsg(null);
    const { error } = await sb.auth.signInWithOtp({ phone: normalised() });
    if (error) setMsg(error.message);
    else setStage("code");
    setBusy(false);
  };
  const verify = async () => {
    setBusy(true);
    const { error } = await sb.auth.verifyOtp({ phone: normalised(), token: code, type: "sms" });
    if (error) setMsg(error.message);
    else router.push(next);
    setBusy(false);
  };

  return (
    <div className="card flex flex-col gap-4 p-6">
      <button className="btn-ghost py-3" onClick={google} disabled={busy}>
        <span className="text-lg">G</span> Continue with Google
      </button>
      {config.phoneLogin && <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-black/10" />or use your phone<span className="h-px flex-1 bg-black/10" /></div>}
      {!config.phoneLogin ? null : stage === "phone" ? (
        <>
          <input className="input" inputMode="tel" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button className="btn-primary" disabled={busy || phone.replace(/\D/g, "").length < 10} onClick={sendOtp}>Send code</button>
        </>
      ) : (
        <>
          <input className="input tracking-widest" inputMode="numeric" placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn-primary" disabled={busy || code.length < 6} onClick={verify}>Verify and sign in</button>
          <button className="text-xs text-muted underline" onClick={() => setStage("phone")}>Use a different number</button>
        </>
      )}
      {msg && <p className="text-sm text-red-700">{msg}</p>}
      <p className="text-xs text-muted">
        We only use sign-in to keep out spam and fake profiles. Your phone number is never shown to anyone on {config.appName}.
      </p>
    </div>
  );
}
