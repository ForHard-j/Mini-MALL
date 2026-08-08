import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { CART_COOKIE_NAME } from "@/lib/constants";
import {
  cartTotals,
  parseCartCookie,
} from "@/features/cart/cart-cookie";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const cookieStore = await cookies();
  const cart = parseCartCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  if (cart.length === 0) {
    redirect("/cart");
  }

  const products = await db.product.findMany({
    where: { id: { in: cart.map((item) => item.productId) } },
  });
  const productById = new Map(products.map((product) => [product.id, product]));
  const lines = cart.map((item) => {
    const product = productById.get(item.productId);
    return {
      ...item,
      priceCents: product?.priceCents ?? item.priceCents,
      stock: product?.stock ?? 0,
    };
  });
  const { totalCents, count } = cartTotals(lines);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">确认订单</h1>

      <div className="divide-y rounded-lg border bg-card">
        {lines.map((item) => (
          <div key={item.productId} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{item.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatPrice(item.priceCents)} × {item.quantity}
              </p>
            </div>
            <div className="shrink-0 font-medium">
              {formatPrice(item.priceCents * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <Separator className="my-6" />

      <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3 text-sm">
        <span className="text-muted-foreground">登录账号</span>
        <span>{session.user.email}</span>
      </div>

      <div className="mt-6">
        <CheckoutForm totalCents={totalCents} itemCount={count} />
      </div>

      <Link href="/cart" className="mt-4 inline-block">
        <Button variant="ghost">返回购物车</Button>
      </Link>
    </div>
  );
}
