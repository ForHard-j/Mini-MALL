import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { ShoppingCart, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { CART_COOKIE_NAME } from "@/lib/constants";
import {
  cartTotals,
  parseCartCookie,
} from "@/features/cart/cart-cookie";
import {
  removeCartItemAction,
  updateCartItemAction,
} from "@/features/cart/actions";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default async function CartPage() {
  const cookieStore = await cookies();
  const cart = parseCartCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const productIds = cart.map((item) => item.productId);
  const products =
    productIds.length > 0
      ? await db.product.findMany({ where: { id: { in: productIds } } })
      : [];
  const stockById = new Map(products.map((product) => [product.id, product.stock]));

  const lines = cart.map((item) => ({
    ...item,
    stock: stockById.get(item.productId) ?? item.stock,
  }));
  const { totalCents, count } = cartTotals(lines);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">购物车</h1>

      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <ShoppingCart className="size-10 text-muted-foreground" />
          <p className="font-medium">购物车还是空的</p>
          <Link href="/">
            <Button variant="secondary">去逛逛</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="divide-y rounded-lg border bg-card">
            {lines.map((item) => (
              <div key={item.productId} className="flex gap-4 p-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="line-clamp-1 font-medium hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      单价 {formatPrice(item.priceCents)}
                      {item.stock <= 0 ? (
                        <span className="ml-2 text-rose-600">已无库存</span>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <form
                      action={updateCartItemAction.bind(null, item.productId)}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="number"
                        name="quantity"
                        min={1}
                        max={Math.max(1, item.stock)}
                        defaultValue={item.quantity}
                        className="h-9 w-20 rounded-lg border bg-background px-2 text-sm"
                      />
                      <Button type="submit" variant="secondary" size="sm">
                        更新
                      </Button>
                    </form>
                    <form action={removeCartItemAction.bind(null, item.productId)}>
                      <Button type="submit" variant="ghost" size="sm">
                        <Trash2 className="size-4" />
                        <span className="ml-1 hidden sm:inline">删除</span>
                      </Button>
                    </form>
                  </div>
                </div>

                <div className="shrink-0 font-semibold">
                  {formatPrice(item.priceCents * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-lg border bg-card p-5">
            <h2 className="font-semibold">订单小结</h2>
            <Separator className="my-4" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>共 {count} 件商品</span>
              <span>{formatPrice(totalCents)}</span>
            </div>
            <div className="mt-4 flex justify-between text-base font-semibold">
              <span>合计</span>
              <span>{formatPrice(totalCents)}</span>
            </div>
            <Link href="/checkout" className="mt-5 block">
              <Button className="w-full" size="lg">
                去结算
              </Button>
            </Link>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              结算时需登录，支付为模拟流程。
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
