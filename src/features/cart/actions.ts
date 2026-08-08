"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { CART_COOKIE_NAME } from "@/lib/constants";
import {
  addItemToCart,
  parseCartCookie,
  removeItemFromCart,
  updateItemInCart,
  type CartItem,
} from "@/features/cart/cart-cookie";

async function readCart(): Promise<CartItem[]> {
  const cookieStore = await cookies();
  return parseCartCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
}

async function saveCart(items: CartItem[]) {
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE_NAME, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function addToCartAction(productId: string, formData: FormData) {
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product || !product.published) {
    throw new Error("商品不存在或已下架");
  }

  const rawQuantity = Number(formData.get("quantity")) || 1;
  const quantity = Math.max(1, Math.floor(rawQuantity));
  const current = await readCart();
  const next = addItemToCart(
    current,
    {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      imageUrl: product.imageUrl,
      stock: product.stock,
    },
    quantity,
  );
  await saveCart(next);
  revalidatePath("/", "layout");
}

export async function updateCartItemAction(
  productId: string,
  formData: FormData,
) {
  const quantity = Number(formData.get("quantity")) || 1;
  const current = await readCart();
  const next = updateItemInCart(current, productId, quantity);
  await saveCart(next);
  revalidatePath("/", "layout");
}

export async function removeCartItemAction(productId: string) {
  const current = await readCart();
  const next = removeItemFromCart(current, productId);
  await saveCart(next);
  revalidatePath("/", "layout");
}
