"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import {
  canTransition,
  type OrderStatus,
} from "@/features/orders/order-status";

const VALID_STATUSES: OrderStatus[] = [
  "PENDING",
  "PAID",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
];

export async function adminUpdateOrderStatusAction(
  orderId: string,
  status: string,
): Promise<{ error?: string }> {
  await requireAdmin();

  if (!VALID_STATUSES.includes(status as OrderStatus)) {
    return { error: "无效的订单状态" };
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) {
    return { error: "订单不存在" };
  }

  const target = status as OrderStatus;
  if (!canTransition(order.status as OrderStatus, target)) {
    return { error: "当前订单状态不允许该操作" };
  }

  if (target === "CANCELLED") {
    await db.$transaction([
      db.order.update({
        where: { id: orderId },
        data: { status: target },
      }),
      ...order.items.map((item) =>
        db.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        }),
      ),
    ]);
  } else {
    await db.order.update({
      where: { id: orderId },
      data: { status: target },
    });
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${orderId}`);
  return {};
}
