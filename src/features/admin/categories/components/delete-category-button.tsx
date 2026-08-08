"use client";

import { useRouter } from "next/navigation";
import { deleteCategoryAction } from "@/features/admin/categories/actions";
import { Button } from "@/components/ui/button";

export function DeleteCategoryButton({
  categoryId,
  categoryName,
}: {
  categoryId: string;
  categoryName: string;
}) {
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm(`确定删除分类「${categoryName}」吗？`)) {
      return;
    }
    const result = await deleteCategoryAction(categoryId);
    if (result.error) {
      window.alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleDelete}>
      删除
    </Button>
  );
}
