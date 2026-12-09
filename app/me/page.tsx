import { MyAccount } from "./MyAccount";
export const metadata = { title: "My account" };
export default function MePage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">My account</h1>
      <MyAccount />
    </>
  );
}
