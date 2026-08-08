"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { slugify } from "@/lib/format";

export type CategoryActionState = { error?: string };

export async function createCategoryAction(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 1 || name.length > 20) {
    return { error: "分类名称需为 1-20 个字符" };
  }

  const slug = slugify(name);
  const existing = await db.category.findFirst({
    where: { OR: [{ name }, { slug }] },
  });
  if (existing) {
    return { error: "分类名称或链接已存在" };
  }

  try {
    await db.category.create({ data: { name, slug } });
  } catch {
    return { error: "创建分类失败" };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
  return {};
}

export async function renameCategoryAction(values: {
  id: string;
  name: string;
}): Promise<CategoryActionState> {
  await requireAdmin();

  const name = values.name.trim();
  if (name.length < 1 || name.length > 20) {
    return { error: "分类名称需为 1-20 个字符" };
  }

  const slug = slugify(name);
  const existing = await db.category.findFirst({
    where: {
      OR: [{ name }, { slug }],
      NOT: { id: values.id },
    },
  });
  if (existing) {
    return { error: "分类名称或链接已存在" };
  }

  try {
    await db.category.update({
      where: { id: values.id },
      data: { name, slug },
    });
  } catch {
    return { error: "保存分类失败" };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
  return {};
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<CategoryActionState> {
  await requireAdmin();

  try {
    await db.category.delete({ where: { id: categoryId } });
  } catch {
    return { error: "该分类下仍有商品，无法删除" };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
  return {};
}
