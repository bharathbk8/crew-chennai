import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Sign in</h1>
      <p className="mb-6 mt-1 text-muted">Needed only to join groups, RSVP or message. Browsing is always open.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
