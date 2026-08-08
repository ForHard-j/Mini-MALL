"use client";

import { useActionState } from "react";
import { createCategoryAction } from "@/features/admin/categories/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";

export function CategoryAddForm() {
  const [state, formAction] = useActionState(createCategoryAction, {
    error: "",
  });

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex gap-2">
        <Input name="name" placeholder="新分类名称" required />
        <Button type="submit">
          <Plus className="size-4" />
          添加
        </Button>
      </div>
    </form>
  );
}
