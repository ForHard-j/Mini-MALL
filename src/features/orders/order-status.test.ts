import { describe, expect, it } from "vitest";
import {
  canTransition,
  userCanCancel,
} from "@/features/orders/order-status";

describe("order status machine", () => {
  it("allows the intended forward transitions", () => {
    expect(canTransition("PENDING", "PAID")).toBe(true);
    expect(canTransition("PENDING", "CANCELLED")).toBe(true);
    expect(canTransition("PAID", "SHIPPED")).toBe(true);
    expect(canTransition("PAID", "CANCELLED")).toBe(true);
    expect(canTransition("SHIPPED", "COMPLETED")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(canTransition("PENDING", "COMPLETED")).toBe(false);
    expect(canTransition("PAID", "PENDING")).toBe(false);
    expect(canTransition("COMPLETED", "SHIPPED")).toBe(false);
    expect(canTransition("CANCELLED", "PAID")).toBe(false);
  });

  it("lets users cancel only pending orders", () => {
    expect(userCanCancel("PENDING")).toBe(true);
    expect(userCanCancel("PAID")).toBe(false);
    expect(userCanCancel("SHIPPED")).toBe(false);
  });
});
