import { privatePage } from "../site";
import { configured, currentUser } from "../auth-server";
import { redirect } from "next/navigation";
import SignIn from "./sign-in";
export const metadata = privatePage("Sign in");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ confirmation?: string }>;
}) {
  if (!configured || (await currentUser())) redirect("/account");
  return (
    <SignIn
      confirmationFailed={(await searchParams).confirmation === "failed"}
    />
  );
}
