"use client";

import { useActionState } from "react";
import {
  cancelOrderAction,
  payOrderAction,
} from "@/features/orders/actions";
import { Button } from "@/components/ui/button";

export function OrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const [payState, payAction] = useActionState(
    payOrderAction.bind(null, orderId),
    { error: "" },
  );
  const [cancelState, cancelAction] = useActionState(
    cancelOrderAction.bind(null, orderId),
    { error: "" },
  );

  return (
    <div className="flex flex-col gap-3">
      {status === "PENDING" ? (
        <>
          <form action={payAction}>
            <Button type="submit" className="w-full" size="lg">
              模拟支付
            </Button>
          </form>
          {payState.error ? (
            <p className="text-sm text-rose-600">{payState.error}</p>
          ) : null}
          <form action={cancelAction}>
            <Button type="submit" variant="outline" className="w-full">
              取消订单
            </Button>
          </form>
          {cancelState.error ? (
            <p className="text-sm text-rose-600">{cancelState.error}</p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
