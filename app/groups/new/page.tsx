import { NewGroupForm } from "./NewGroupForm";
import { config } from "@/lib/config";

export const metadata = { title: "Add your group" };

export default function NewGroupPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Add your group</h1>
      <p className="mb-6 mt-1 text-muted">
        Free, takes 3 minutes. Your weekly sessions will show up on the map and in "This week" automatically.
        {config.groupCreation === "approval" && " A volunteer moderator checks every new group before it goes live."}
      </p>
      <NewGroupForm />
    </div>
  );
}
