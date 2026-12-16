import { configured } from "../../auth-server";
import { requireSeller } from "../data";
import Settings from "./view";
export default async function Page() {
  return (
    <Settings server={configured ? (await requireSeller()).brand : undefined} />
  );
}
