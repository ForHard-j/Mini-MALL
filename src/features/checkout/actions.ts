"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { CART_COOKIE_NAME } from "@/lib/constants";
import { parseCartCookie } from "@/features/cart/cart-cookie";
import type { OrderActionState } from "@/features/orders/actions";

export async function createOrderAction(): Promise<OrderActionState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "请先登录后再下单" };
  }

  const cookieStore = await cookies();
  const cart = parseCartCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  if (cart.length === 0) {
    return { error: "购物车是空的" };
  }

  const productIds = cart.map((item) => item.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds }, published: true },
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  for (const item of cart) {
    const product = productById.get(item.productId);
    if (!product) {
      return { error: `「${item.name}」已下架，请从购物车移除` };
    }
    if (product.stock < item.quantity) {
      return { error: `「${item.name}」库存不足，剩余 ${product.stock} 件` };
    }
  }

  const totalCents = cart.reduce(
    (sum, item) =>
      sum + (productById.get(item.productId)?.priceCents ?? 0) * item.quantity,
    0,
  );

  try {
    await db.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId: session.user.id,
          status: "PENDING",
          totalCents,
          items: {
            create: cart.map((item) => {
              const product = productById.get(item.productId);
              if (!product) {
                throw new Error("商品不存在");
              }
              return {
                productId: product.id,
                name: product.name,
                priceCents: product.priceCents,
                quantity: item.quantity,
                imageUrl: product.imageUrl,
              };
            }),
          },
        },
        include: { items: true },
      });

      for (const item of cart) {
        const product = productById.get(item.productId);
        if (!product) {
          continue;
        }
        const result = await tx.product.updateMany({
          where: {
            id: product.id,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });
        if (result.count === 0) {
          throw new Error(`「${product.name}」库存不足`);
        }
      }

      return created;
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "下单失败，请重试" };
  }

  cookieStore.set(CART_COOKIE_NAME, "[]", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  redirect("/orders");
}
