import { configured } from "../auth-server";
import { listings, shipments } from "./data";
import Dashboard from "./view";
export default async function Page() {
  return (
    <Dashboard
      server={
        configured ? await Promise.all([listings(), shipments()]) : undefined
      }
    />
  );
}
