import { privatePage } from "../site";
export const metadata = privatePage("Shopping bag");
import { Basket } from "../storefront";
export default function Page() {
  return <Basket checkout={false} />;
}
