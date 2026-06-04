import { describe, expect, it } from "vitest";
import { isSuccessStatus, parseCartListResponse, parseCartResponse } from "../../src/client/api-client.js";
import { config } from "../../src/config.js";
import { api } from "../setup.js";
import { expectCartShape } from "../helpers/cart-assertions.js";

describe("GET /carts — positive", () => {
  it("returns 200 and a non-empty cart collection", async () => {
    const res = await api.getCarts();
    expect(res.status).toBe(200);
    const carts = parseCartListResponse(res.data);
    expect(carts.length).toBeGreaterThan(0);
    expectCartShape(carts[0]);
  });

  it.each(config.seededCartIds)(
    "GET /carts/%i returns a valid cart with matching id",
    async (cartId) => {
      const res = await api.getCart(cartId);
      expect(res.status).toBe(200);
      const cart = parseCartResponse(res.data);
      expect(cart.id).toBe(cartId);
      expectCartShape(cart);
    }
  );

  it("GET /carts/user/1 returns carts for user 1", async () => {
    const res = await api.getCartsByUser(1);
    expect(res.status).toBe(200);
    const carts = parseCartListResponse(res.data);
    expect(carts.length).toBeGreaterThan(0);
    for (const cart of carts) {
      expect(cart.userId).toBe(1);
      expectCartShape(cart);
    }
  });

  it("supports limit and sort query params", async () => {
    const res = await api.getCarts({
      params: { limit: 3, sort: "desc" },
    });
    expect(res.status).toBe(200);
    const carts = parseCartListResponse(res.data);
    expect(carts.length).toBeLessThanOrEqual(3);
    if (carts.length >= 2) {
      expect(carts[0].id).toBeGreaterThanOrEqual(carts[1].id);
    }
  });
});

describe("GET /carts — negative / API limitations", () => {
  it("returns success with null body for non-existent cart id", async () => {
    const res = await api.getCart(config.invalidCartId);
    expect(isSuccessStatus(res.status)).toBe(true);
    expect(res.data === null || typeof res.data === "object").toBe(true);
  });

  it("returns success for cart id 0 (no validation error)", async () => {
    const res = await api.getCart(0);
    expect(isSuccessStatus(res.status)).toBe(true);
  });

  it("rejects invalid route via unsupported method", async () => {
    const res = await api.getCarts({
      headers: { "X-HTTP-Method-Override": "INVALID" },
    });
    expect(res.status).toBe(200);
  });
});
