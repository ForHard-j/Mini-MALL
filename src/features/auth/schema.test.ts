import { describe, expect, it } from "vitest";
import { registerSchema } from "@/features/auth/schema";

describe("register schema", () => {
  it("accepts a valid registration", () => {
    const result = registerSchema.safeParse({
      name: "小明",
      email: "Xiao@Example.com ",
      password: "password123",
      confirmPassword: "password123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("xiao@example.com");
    }
  });

  it("rejects mismatched passwords and short passwords", () => {
    expect(
      registerSchema.safeParse({
        name: "小明",
        email: "xiao@example.com",
        password: "password123",
        confirmPassword: "different",
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: "小明",
        email: "xiao@example.com",
        password: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);
  });
});
