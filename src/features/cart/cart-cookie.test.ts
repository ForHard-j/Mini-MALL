import { describe, expect, it } from "vitest";
import {
  addItemToCart,
  cartTotals,
  parseCartCookie,
  removeItemFromCart,
  updateItemInCart,
  type CartItem,
} from "@/features/cart/cart-cookie";

const baseProduct = {
  productId: "p1",
  slug: "headphones",
  name: "耳机",
  priceCents: 69900,
  imageUrl: "https://example.com/headphones.jpg",
  stock: 10,
};

function item(overrides: Partial<CartItem> = {}): CartItem {
  return { ...baseProduct, quantity: 1, ...overrides };
}

describe("cart cookie helpers", () => {
  it("parses a valid cookie and ignores invalid entries", () => {
    const value = JSON.stringify([item(), { bad: true }, item({ productId: "p2" })]);
    const parsed = parseCartCookie(value);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].productId).toBe("p1");
  });

  it("returns an empty array for malformed cookies", () => {
    expect(parseCartCookie(undefined)).toEqual([]);
    expect(parseCartCookie("not-json")).toEqual([]);
    expect(parseCartCookie("{}")).toEqual([]);
  });

  it("adds a new item and merges quantity for an existing item", () => {
    const one = addItemToCart([], baseProduct, 2);
    expect(one[0].quantity).toBe(2);

    const two = addItemToCart(one, baseProduct, 3);
    expect(two).toHaveLength(1);
    expect(two[0].quantity).toBe(5);
  });

  it("clamps quantity to available stock", () => {
    const result = addItemToCart([], { ...baseProduct, stock: 4 }, 9);
    expect(result[0].quantity).toBe(4);

    const updated = updateItemInCart(result, "p1", 100);
    expect(updated[0].quantity).toBe(4);
  });

  it("updates, removes, and totals items", () => {
    const items = [
      item({ productId: "p1", priceCents: 100, quantity: 2 }),
      item({ productId: "p2", priceCents: 300, quantity: 1 }),
    ];
    expect(updateItemInCart(items, "p1", 3)[0].quantity).toBe(3);
    expect(removeItemFromCart(items, "p1")).toHaveLength(1);
    expect(cartTotals(items)).toEqual({ count: 3, totalCents: 500 });
  });
});
