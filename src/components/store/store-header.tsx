import Link from "next/link";
import { cookies } from "next/headers";
import { ShoppingBag, ShoppingCart, UserRound } from "lucide-react";
import { auth } from "@/lib/auth";
import { CART_COOKIE_NAME } from "@/lib/constants";
import {
  cartTotals,
  parseCartCookie,
} from "@/features/cart/cart-cookie";
import { logoutAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

export async function StoreHeader() {
  const [session, cookieStore] = await Promise.all([auth(), cookies()]);
  const cart = parseCartCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const { count } = cartTotals(cart);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="size-5" />
          </span>
          <span className="hidden sm:inline">Mini Mall</span>
        </Link>

        <form action="/" method="get" className="flex min-w-0 flex-1 gap-2">
          <input
            name="q"
            placeholder="搜索商品"
            className="h-9 w-full min-w-0 rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring"
          />
          <Button type="submit" variant="secondary" className="shrink-0">
            搜索
          </Button>
        </form>

        <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link href="/?sort=newest">
            <Button variant="ghost" className="hidden md:inline-flex">
              全部商品
            </Button>
          </Link>
          <Link href="/cart" aria-label="购物车">
            <Button variant="ghost" className="relative">
              <ShoppingCart className="size-5" />
              {count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {count}
                </span>
              ) : null}
            </Button>
          </Link>

          {session?.user ? (
            <>
              <Link href="/orders">
                <Button variant="ghost" className="hidden sm:inline-flex">
                  我的订单
                </Button>
              </Link>
              {session.user.role === "ADMIN" ? (
                <Link href="/admin">
                  <Button variant="ghost" className="hidden lg:inline-flex">
                    后台管理
                  </Button>
                </Link>
              ) : null}
              <form action={logoutAction}>
                <Button variant="ghost">退出</Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost">
                  <UserRound className="size-4 sm:hidden" />
                  <span className="hidden sm:inline">登录</span>
                </Button>
              </Link>
              <Link href="/register">
                <Button>注册</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
