import { describe, expect, it } from "vitest";
import { isSuccessStatus, parseCartResponse } from "../../src/client/api-client.js";
import { config } from "../../src/config.js";
import { buildCartPayload } from "../../src/fixtures/cart-payloads.js";
import { api } from "../setup.js";
import { expectCartReflectsPayload, expectCartShape } from "../helpers/cart-assertions.js";

describe("PUT /carts/:id — positive", () => {
  it("updates an existing seeded cart via PUT", async () => {
    const cartId = config.seededCartIds[0];
    const payload = buildCartPayload(3, 5, 1);
    const res = await api.updateCart(cartId, payload, "PUT", {
      authenticated: true,
    });
    expect(res.status).toBe(200);
    const cart = parseCartResponse(res.data);
    expect(cart.id).toBe(cartId);
    expectCartShape(cart);
    expectCartReflectsPayload(cart, payload);
  });

  it("partially updates via PATCH", async () => {
    const cartId = config.seededCartIds[1];
    const payload = buildCartPayload(2, 1, 2);
    const res = await api.updateCart(cartId, payload, "PATCH", {
      authenticated: true,
    });
    expect(res.status).toBe(200);
    const cart = parseCartResponse(res.data);
    expect(cart.id).toBe(cartId);
    expectCartReflectsPayload(cart, payload);
  });
});

describe("PUT /carts/:id — negative", () => {
  it("mock API returns 200 for update on non-existent cart id", async () => {
    const payload = buildCartPayload(1);
    const res = await api.updateCart(
      config.invalidCartId,
      payload,
      "PUT",
      { authenticated: true }
    );
    expect(isSuccessStatus(res.status)).toBe(true);
    const cart = parseCartResponse(res.data);
    expect(cart.id).toBe(config.invalidCartId);
  });

  it("rejects invalid product quantity at client validation", async () => {
    await expect(
      api.updateCart(config.seededCartIds[0], {
        userId: 1,
        date: "2024-01-01",
        products: [{ productId: 1, quantity: 0 }],
      })
    ).rejects.toThrow();
  });
});
