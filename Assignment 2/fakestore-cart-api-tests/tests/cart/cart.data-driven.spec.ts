import { describe, expect, it } from "vitest";
import { parseCartResponse } from "../../src/client/api-client.js";
import { config } from "../../src/config.js";
import { buildCartPayload } from "../../src/fixtures/cart-payloads.js";
import { api } from "../setup.js";
import { expectCartReflectsPayload, expectCartShape } from "../helpers/cart-assertions.js";

/**
 * Data-driven: same POST scenario exercised across multiple product IDs.
 */
describe.each(
  config.productIds.map((productId) => ({
    productId,
    quantity: productId,
    userId: (productId % 3) + 1,
  }))
)("POST /carts — data-driven productId=$productId", ({ productId, quantity, userId }) => {
  it(`creates cart line for product ${productId}`, async () => {
    const payload = buildCartPayload(productId, quantity, userId);
    const res = await api.createCart(payload, { authenticated: true });

    expect([200, 201]).toContain(res.status);
    const cart = parseCartResponse(res.data);
    expectCartShape(cart);
    expectCartReflectsPayload(cart, payload);
    expect(cart.products[0].productId).toBe(productId);
    expect(cart.products[0].quantity).toBe(quantity);
  });
});
