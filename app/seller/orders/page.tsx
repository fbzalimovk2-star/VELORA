import { configured } from "../../auth-server";
import { shipments } from "../data";
import Orders from "./view";
export default async function Page() {
  return <Orders server={configured ? await shipments() : undefined} />;
}
