import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCategories } from "@/features/catalog/queries";
import { ProductForm } from "@/features/admin/products/components/product-form";
import { Button } from "@/components/ui/button";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id } }),
    getCategories(),
  ]);
  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">编辑商品</h1>
        <Link href="/admin/products">
          <Button variant="ghost">返回列表</Button>
        </Link>
      </div>
      <div className="rounded-lg border bg-card p-5">
        <ProductForm
          categories={categories}
          initial={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: product.priceCents / 100,
            stock: product.stock,
            imageUrl: product.imageUrl,
            categoryId: product.categoryId,
            published: product.published,
          }}
        />
      </div>
    </div>
  );
}
