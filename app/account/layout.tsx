import { privatePage } from "../site";
export const metadata = privatePage("My account");
import { redirect } from "next/navigation";
import { configured, currentUser } from "../auth-server";
export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (configured && !(await currentUser())) redirect("/sign-in");
  return children;
}
