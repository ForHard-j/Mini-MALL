export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
  stock: number;
};

const MAX_CART_ITEMS = 50;

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number" &&
    typeof item.imageUrl === "string" &&
    typeof item.quantity === "number" &&
    typeof item.stock === "number"
  );
}

export function parseCartCookie(value: string | undefined): CartItem[] {
  if (!value) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(isCartItem)
      .filter((item) => item.quantity > 0)
      .slice(0, MAX_CART_ITEMS);
  } catch {
    return [];
  }
}

export function addItemToCart(
  items: CartItem[],
  product: Omit<CartItem, "quantity">,
  quantity: number,
): CartItem[] {
  const safeQuantity = Math.max(1, Math.floor(quantity));
  const existing = items.find((item) => item.productId === product.productId);

  if (existing) {
    return items.map((item) =>
      item.productId === product.productId
        ? {
            ...item,
            quantity: Math.min(product.stock, item.quantity + safeQuantity),
          }
        : item,
    );
  }

  const next = [
    ...items,
    { ...product, quantity: Math.min(product.stock, safeQuantity) },
  ];
  return next.slice(0, MAX_CART_ITEMS);
}

export function updateItemInCart(
  items: CartItem[],
  productId: string,
  quantity: number,
): CartItem[] {
  const safeQuantity = Math.max(1, Math.floor(quantity));
  return items.map((item) =>
    item.productId === productId
      ? { ...item, quantity: Math.min(item.stock, safeQuantity) }
      : item,
  );
}

export function removeItemFromCart(
  items: CartItem[],
  productId: string,
): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}

export function cartTotals(items: CartItem[]): {
  count: number;
  totalCents: number;
} {
  return items.reduce(
    (totals, item) => ({
      count: totals.count + item.quantity,
      totalCents: totals.totalCents + item.priceCents * item.quantity,
    }),
    { count: 0, totalCents: 0 },
  );
}
