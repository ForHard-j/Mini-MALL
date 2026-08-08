import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { CategoryEditForm } from "@/features/admin/categories/components/category-edit-form";
import { Button } from "@/components/ui/button";

type EditCategoryPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { id } = await params;
  const category = await db.category.findUnique({ where: { id } });
  if (!category) {
    notFound();
  }

  return (
    <div className="max-w-md">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">编辑分类</h1>
        <Link href="/admin/categories">
          <Button variant="ghost">返回列表</Button>
        </Link>
      </div>
      <div className="rounded-lg border bg-card p-5">
        <CategoryEditForm
          categoryId={category.id}
          initialName={category.name}
        />
      </div>
    </div>
  );
}
