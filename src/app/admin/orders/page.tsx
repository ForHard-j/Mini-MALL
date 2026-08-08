import { getAllOrders } from "@/features/orders/queries";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/constants";
import {
  canTransition,
  type OrderStatus,
} from "@/features/orders/order-status";
import { AdminOrderActionButton } from "@/features/admin/orders/components/admin-order-action-button";
import { formatDate, formatPrice } from "@/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const adminActions = [
  { status: "PAID", label: "标记已支付" },
  { status: "SHIPPED", label: "标记发货" },
  { status: "COMPLETED", label: "标记完成" },
  { status: "CANCELLED", label: "取消订单" },
] as const;

export default async function AdminOrdersPage() {
  const orders = await getAllOrders();

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-semibold">订单管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          共 {orders.length} 笔订单
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>订单</TableHead>
              <TableHead>用户</TableHead>
              <TableHead className="text-right">金额</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">
                  {order.id.slice(-8).toUpperCase()}
                </TableCell>
                <TableCell>
                  <p>{order.user.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.user.email}
                  </p>
                </TableCell>
                <TableCell className="text-right">
                  {formatPrice(order.totalCents)}
                </TableCell>
                <TableCell>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(order.createdAt)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {adminActions
                      .filter((action) =>
                        canTransition(
                          order.status as OrderStatus,
                          action.status as OrderStatus,
                        ),
                      )
                      .map((action) => (
                        <AdminOrderActionButton
                          key={action.status}
                          orderId={order.id}
                          status={action.status}
                        >
                          {action.label}
                        </AdminOrderActionButton>
                      ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
