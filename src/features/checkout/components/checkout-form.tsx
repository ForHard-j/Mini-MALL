"use client";

import { useActionState } from "react";
import { createOrderAction } from "@/features/checkout/actions";
import { formatPrice } from "@/lib/format";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type CheckoutFormProps = {
  totalCents: number;
  itemCount: number;
};

export function CheckoutForm({
  totalCents,
  itemCount,
}: CheckoutFormProps) {
  const [state, formAction] = useActionState(createOrderAction, {
    error: "",
  });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <div className="rounded-lg border bg-card p-5">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>商品件数</span>
          <span>{itemCount} 件</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-medium">应付金额</span>
          <span className="text-2xl font-semibold">
            {formatPrice(totalCents)}
          </span>
        </div>
      </div>
      <Button type="submit" size="lg" className="w-full">
        提交订单
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        模拟支付：提交后订单为待支付，可在订单页模拟付款。
      </p>
    </form>
  );
}
