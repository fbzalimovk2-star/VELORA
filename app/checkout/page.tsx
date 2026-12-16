import { privatePage } from "../site";
export const metadata = privatePage("Demo checkout");
import { Basket } from "../storefront";
export default function Page() {
  return <Basket checkout />;
}
