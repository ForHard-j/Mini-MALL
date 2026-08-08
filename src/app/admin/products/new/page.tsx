import Link from "next/link";
import { getCategories } from "@/features/catalog/queries";
import { ProductForm } from "@/features/admin/products/components/product-form";
import { Button } from "@/components/ui/button";

export default async function AdminNewProductPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-2xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">新增商品</h1>
        <Link href="/admin/products">
          <Button variant="ghost">返回列表</Button>
        </Link>
      </div>
      <div className="rounded-lg border bg-card p-5">
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
