// app/page.tsx
import { redirect } from "next/navigation";

export default function Home() {
  // direct to /tasks (main app) — user will be redirected to /login if not authenticated
  redirect("/tasks");
}
