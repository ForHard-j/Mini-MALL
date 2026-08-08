"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/features/admin/products/schema";

export type ProductActionState = { error?: string };

export async function saveProductAction(
  values: ProductFormValues,
): Promise<ProductActionState> {
  await requireAdmin();

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "参数错误" };
  }

  const data = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    priceCents: Math.round(parsed.data.price * 100),
    stock: parsed.data.stock,
    imageUrl: parsed.data.imageUrl,
    categoryId: parsed.data.categoryId,
    published: parsed.data.published,
  };

  const slugWhere = parsed.data.id
    ? { slug: parsed.data.slug, NOT: { id: parsed.data.id } }
    : { slug: parsed.data.slug };
  const slugExists = await db.product.findFirst({ where: slugWhere });
  if (slugExists) {
    return { error: "商品链接已被其他商品使用" };
  }

  try {
    if (parsed.data.id) {
      await db.product.update({
        where: { id: parsed.data.id },
        data,
      });
    } else {
      await db.product.create({ data });
    }
  } catch {
    return { error: "保存失败，请检查输入后重试" };
  }

  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
  return {};
}

export async function deleteProductAction(
  productId: string,
): Promise<ProductActionState> {
  await requireAdmin();

  try {
    await db.product.delete({ where: { id: productId } });
  } catch {
    return { error: "该商品已有订单记录，无法删除" };
  }

  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
  return {};
}
