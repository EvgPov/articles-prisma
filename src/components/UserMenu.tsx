import { headers } from "next/headers";
import Link from "next/link";
import { getAuth } from "@/lib/auth";
import SignOutButton from "./SignOutButton";
import { getSession } from "@/lib/session";

export default async function UserMenu() {
  const session = await getSession();

  if (!session) {
    return <Link href="/login">Войти</Link>;
  }

  return (
    <>
      <Link href="/me">{session.user.name}</Link>
      <SignOutButton />
    </>
  );
}
