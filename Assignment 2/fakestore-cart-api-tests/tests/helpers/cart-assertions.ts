import { expect } from "vitest";
import type { Cart } from "../../src/schemas/cart.schema.js";
import { cartSchema } from "../../src/schemas/cart.schema.js";
import { assertSchema } from "../../src/utils/schema-validator.js";

export function expectCartShape(data: unknown): Cart {
  const cart = assertSchema(cartSchema, data);
  expect(cart.id).toBeTypeOf("number");
  expect(cart.userId).toBeTypeOf("number");
  expect(cart.date).toBeTypeOf("string");
  expect(cart.products.length).toBeGreaterThan(0);
  for (const item of cart.products) {
    expect(item.productId).toBeTypeOf("number");
    expect(item.quantity).toBeTypeOf("number");
    expect(item.quantity).toBeGreaterThan(0);
  }
  return cart;
}

export function expectCartReflectsPayload(
  cart: Cart,
  payload: { userId: number; products: { productId: number; quantity: number }[] }
): void {
  expect(cart.userId).toBe(payload.userId);
  expect(cart.products).toHaveLength(payload.products.length);
  for (let i = 0; i < payload.products.length; i++) {
    expect(cart.products[i].productId).toBe(payload.products[i].productId);
    expect(cart.products[i].quantity).toBe(payload.products[i].quantity);
  }
}
