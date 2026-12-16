import { configured } from "../../../auth-server";
import { DemoEditor } from "../editor";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireSeller, listings } from "../../data";
import { Editor } from "../editor";
export default async function Edit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!configured) return <DemoEditor id={(await params).id} />;
  const { db } = await requireSeller();
  const { id } = await params;
  const item =
    id === "new"
      ? undefined
      : (await listings()).find((p) => String(p.id) === id);
  if (id !== "new" && !item) notFound();
  const { data } = await db.from("categories").select("id,name").order("name");
  if (!data) throw Error("Categories unavailable");
  return (
    <>
      <Link className="back" href="/seller/products">
        <ArrowLeft />
        Products
      </Link>
      <h1>{item ? "Edit product" : "New product"}</h1>
      <Editor item={item} categories={data} />
    </>
  );
}
