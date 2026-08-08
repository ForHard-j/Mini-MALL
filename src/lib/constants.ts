export const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  COMPLETED: "已完成",
  CANCELLED: "已取消",
};

export const ORDER_STATUS_STYLES: Record<OrderStatusValue, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-300",
  PAID: "bg-emerald-100 text-emerald-800 border-emerald-300",
  SHIPPED: "bg-sky-100 text-sky-800 border-sky-300",
  COMPLETED: "bg-slate-100 text-slate-700 border-slate-300",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-300",
};

export const CART_COOKIE_NAME = "mini-mall-cart";
