import Link from "next/link";
export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <div className="text-5xl">🧭</div>
      <h1 className="mt-3 text-2xl font-bold">Took a wrong turn</h1>
      <p className="mt-1 text-muted">That page doesn't exist. Let's get you back on route.</p>
      <Link href="/" className="btn-primary mt-5">Home</Link>
    </div>
  );
}
