"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { slugify } from "@/lib/format";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/features/admin/products/schema";
import { saveProductAction } from "@/features/admin/products/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ProductFormProps = {
  categories: { id: string; name: string }[];
  initial?: ProductFormValues;
};

export function ProductForm({ categories, initial }: ProductFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initial ?? {
      name: "",
      slug: "",
      description: "",
      price: 0,
      stock: 0,
      imageUrl: "",
      categoryId: categories[0]?.id ?? "",
      published: true,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setPending(true);
    setError("");
    const result = await saveProductAction(values);
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  function autoFillSlug() {
    const slug = slugify(
      (document.getElementById("name") as HTMLInputElement | null)?.value ?? "",
    );
    if (slug) {
      setValue("slug", slug, { shouldValidate: true });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">商品名称</Label>
          <Input id="name" {...register("name")} onBlur={autoFillSlug} />
          {errors.name ? (
            <p className="text-sm text-rose-600">{errors.name.message}</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">商品链接</Label>
          <Input id="slug" {...register("slug")} />
          {errors.slug ? (
            <p className="text-sm text-rose-600">{errors.slug.message}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">商品描述</Label>
        <Textarea id="description" rows={4} {...register("description")} />
        {errors.description ? (
          <p className="text-sm text-rose-600">{errors.description.message}</p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="price">价格（元）</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0.01"
            {...register("price", { valueAsNumber: true })}
          />
          {errors.price ? (
            <p className="text-sm text-rose-600">{errors.price.message}</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="stock">库存</Label>
          <Input
            id="stock"
            type="number"
            min="0"
            {...register("stock", { valueAsNumber: true })}
          />
          {errors.stock ? (
            <p className="text-sm text-rose-600">{errors.stock.message}</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="categoryId">分类</Label>
          <select id="categoryId" className="h-9 rounded-lg border bg-background px-2 text-sm" {...register("categoryId")}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId ? (
            <p className="text-sm text-rose-600">{errors.categoryId.message}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="imageUrl">商品图片地址</Label>
        <Input id="imageUrl" {...register("imageUrl")} placeholder="https://..." />
        {errors.imageUrl ? (
          <p className="text-sm text-rose-600">{errors.imageUrl.message}</p>
        ) : null}
      </div>

      <label className="flex w-fit items-center gap-2 text-sm">
        <input type="checkbox" {...register("published")} className="size-4" />
        上架销售
      </label>

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "保存中..." : "保存商品"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
