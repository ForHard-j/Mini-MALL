"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import {
  canTransition,
  userCanCancel,
  type OrderStatus,
} from "@/features/orders/order-status";

export type OrderActionState = { error?: string };

export async function payOrderAction(
  orderId: string,
): Promise<OrderActionState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "请先登录" };
  }

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== session.user.id) {
    return { error: "无权操作该订单" };
  }
  if (!canTransition(order.status as OrderStatus, "PAID")) {
    return { error: "当前订单状态无法支付" };
  }

  await db.order.update({
    where: { id: orderId },
    data: { status: "PAID" },
  });
  revalidatePath(`/orders/${orderId}`);
  return {};
}

export async function cancelOrderAction(
  orderId: string,
): Promise<OrderActionState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "请先登录" };
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.userId !== session.user.id) {
    return { error: "无权操作该订单" };
  }
  if (!userCanCancel(order.status as OrderStatus)) {
    return { error: "只有待支付订单可以取消" };
  }

  await db.$transaction([
    db.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    }),
    ...order.items.map((item) =>
      db.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      }),
    ),
  ]);
  revalidatePath(`/orders/${orderId}`);
  return {};
}
