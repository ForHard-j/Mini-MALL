import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/permissions";
import { getOrderById } from "@/features/orders/queries";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { OrderActions } from "@/features/orders/components/order-actions";
import { Button } from "@/components/ui/button";

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;
  const session = await requireUser();
  const order = await getOrderById(id);

  if (!order || order.userId !== session.user.id) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/orders" className="mb-4 inline-block">
        <Button variant="ghost">返回我的订单</Button>
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            订单 {order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <span
          className={`w-fit rounded-full border px-3 py-1 text-sm font-medium ${ORDER_STATUS_STYLES[order.status]}`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      <div className="mt-6 divide-y rounded-lg border bg-card">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatPrice(item.priceCents)} × {item.quantity}
              </p>
            </div>
            <div className="shrink-0 font-medium">
              {formatPrice(item.priceCents * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-muted px-4 py-3">
        <span className="text-muted-foreground">订单金额</span>
        <span className="text-lg font-semibold">
          {formatPrice(order.totalCents)}
        </span>
      </div>

      <div className="mt-6 max-w-xs">
        <OrderActions orderId={order.id} status={order.status} />
      </div>
    </div>
  );
}
