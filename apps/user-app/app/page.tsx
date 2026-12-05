import { redirect } from 'next/navigation'
import { requireUser } from "./lib/data";

export default async function Page() {
  await requireUser();
  redirect('/dashboard')
}
