import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageCheck } from "lucide-react";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/features/catalog/queries";
import { formatPrice } from "@/lib/format";
import { addToCartAction } from "@/features/cart/actions";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(
    product.id,
    product.categoryId,
    4,
  );
  const maxQuantity = Math.max(1, Math.min(product.stock, 5));
  const soldOut = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="mb-5 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        <ChevronRight className="size-4" />
        <Link href={`/?category=${product.category.slug}`} className="hover:underline">
          {product.category.name}
        </Link>
        <ChevronRight className="size-4" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <Badge variant="outline">{product.category.name}</Badge>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-3 text-3xl font-semibold">
              {formatPrice(product.priceCents)}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <PackageCheck className="size-4 text-emerald-600" />
            {soldOut ? (
              <span className="text-rose-600">暂时缺货</span>
            ) : (
              <span>现货 {product.stock} 件</span>
            )}
          </div>

          <p className="whitespace-pre-line text-muted-foreground">
            {product.description}
          </p>

          <form
            action={addToCartAction.bind(null, product.id)}
            className="flex items-center gap-3"
          >
            <label htmlFor="quantity" className="text-sm text-muted-foreground">
              数量
            </label>
            <select
              id="quantity"
              name="quantity"
              defaultValue={1}
              className="h-10 rounded-lg border bg-background px-3 text-sm"
            >
              {Array.from({ length: maxQuantity }, (_, index) => index + 1).map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ),
              )}
            </select>
            <Button type="submit" size="lg" disabled={soldOut}>
              加入购物车
            </Button>
          </form>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">同类推荐</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
