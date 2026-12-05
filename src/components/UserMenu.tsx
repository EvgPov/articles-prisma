import Link from "next/link";
import { getSession } from "@/lib/session";
import SignOutButton from "./SignOutButton";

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
