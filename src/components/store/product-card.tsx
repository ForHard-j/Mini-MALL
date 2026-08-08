import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { addToCartAction } from "@/features/cart/actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type ProductWithCategory = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
  category: { name: string };
};

export function ProductCard({
  product,
}: {
  product: ProductWithCategory;
}) {
  const soldOut = product.stock <= 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border bg-card">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {soldOut ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 text-sm font-medium">
            暂时缺货
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Badge variant="outline" className="w-fit text-xs">
          {product.category.name}
        </Badge>
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 text-sm font-medium leading-snug hover:underline"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="font-semibold">
            {formatPrice(product.priceCents)}
          </span>
          <form action={addToCartAction.bind(null, product.id)}>
            <input type="hidden" name="quantity" value="1" />
            <Button
              type="submit"
              size="sm"
              variant="outline"
              disabled={soldOut}
              aria-label={`将 ${product.name} 加入购物车`}
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">加入</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
