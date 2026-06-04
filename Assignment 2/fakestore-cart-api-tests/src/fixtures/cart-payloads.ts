import type { CreateCartPayload } from "../schemas/cart.schema.js";

export function buildCartPayload(
  productId: number,
  quantity = 2,
  userId = 1
): CreateCartPayload {
  return {
    userId,
    date: new Date().toISOString().slice(0, 10),
    products: [{ productId, quantity }],
  };
}

export const multiProductCartPayload: CreateCartPayload = {
  userId: 3,
  date: "2024-06-01",
  products: [
    { productId: 1, quantity: 1 },
    { productId: 2, quantity: 3 },
    { productId: 5, quantity: 2 },
  ],
};

export const invalidCartPayloads = {
  missingUserId: { date: "2024-01-01", products: [{ productId: 1, quantity: 1 }] },
  emptyProducts: { userId: 1, date: "2024-01-01", products: [] },
  negativeQuantity: {
    userId: 1,
    date: "2024-01-01",
    products: [{ productId: 1, quantity: -1 }],
  },
  stringProductId: {
    userId: 1,
    date: "2024-01-01",
    products: [{ productId: "one", quantity: 1 }],
  },
} as const;
