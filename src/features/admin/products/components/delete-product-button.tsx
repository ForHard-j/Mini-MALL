"use client";

import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/features/admin/products/actions";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm(`确定删除「${productName}」吗？`)) {
      return;
    }
    const result = await deleteProductAction(productId);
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
