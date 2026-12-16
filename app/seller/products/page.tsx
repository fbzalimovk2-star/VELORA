import { configured } from "../../auth-server";
import { listings } from "../data";
import Products from "./view";
export default async function Page() {
  return <Products server={configured ? await listings() : undefined} />;
}
