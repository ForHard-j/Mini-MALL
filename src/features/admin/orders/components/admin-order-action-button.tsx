"use client";

import { useState } from "react";
import { adminUpdateOrderStatusAction } from "@/features/admin/orders/actions";
import { Button } from "@/components/ui/button";

export function AdminOrderActionButton({
  orderId,
  status,
  children,
}: {
  orderId: string;
  status: string;
  children: React.ReactNode;
}) {
  const [error, setError] = useState("");

  return (
    <div className="flex flex-col items-end gap-1">
      <form
        action={async () => {
          const result = await adminUpdateOrderStatusAction(orderId, status);
          setError(result.error ?? "");
        }}
      >
        <Button type="submit" variant="outline" size="sm">
          {children}
        </Button>
      </form>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
