import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { requireUser } from "@/lib/permissions";
import { getOrdersForUser } from "@/features/orders/queries";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default async function OrdersPage() {
  const session = await requireUser();
  const orders = await getOrdersForUser(session.user.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">我的订单</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <PackageOpen className="size-10 text-muted-foreground" />
          <p className="font-medium">还没有订单</p>
          <Link href="/">
            <Button variant="secondary">去逛逛</Button>
          </Link>
        </div>
      ) : (
        <div className="divide-y rounded-lg border bg-card">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center justify-between gap-4 p-4 hover:bg-muted/50"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">
                  订单号 {order.id.slice(-8).toUpperCase()}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDate(order.createdAt)} · {order.items.length} 种商品
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <span className="font-semibold">
                  {formatPrice(order.totalCents)}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
