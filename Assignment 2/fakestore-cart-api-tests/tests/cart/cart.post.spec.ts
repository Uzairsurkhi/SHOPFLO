import { describe, expect, it } from "vitest";
import { isSuccessStatus, parseCartResponse } from "../../src/client/api-client.js";
import { buildCartPayload, multiProductCartPayload } from "../../src/fixtures/cart-payloads.js";
import { api } from "../setup.js";
import { expectCartReflectsPayload, expectCartShape } from "../helpers/cart-assertions.js";

describe("POST /carts — positive", () => {
  it("creates a cart and returns 201 with schema-valid body", async () => {
    const payload = buildCartPayload(1, 2, 2);
    const res = await api.createCart(payload, { authenticated: true });
    expect([200, 201]).toContain(res.status);
    const cart = parseCartResponse(res.data);
    expectCartShape(cart);
    expectCartReflectsPayload(cart, payload);
    expect(cart.id).toBeTypeOf("number");
  });

  it("creates a cart with multiple line items", async () => {
    const res = await api.createCart(multiProductCartPayload, {
      authenticated: true,
    });
    expect([200, 201]).toContain(res.status);
    const cart = parseCartResponse(res.data);
    expectCartReflectsPayload(cart, multiProductCartPayload);
  });
});

describe("POST /carts — negative", () => {
  it("rejects empty products at client validation layer", async () => {
    await expect(
      api.createCart({ userId: 1, date: "2024-01-01", products: [] })
    ).rejects.toThrow(/products/i);
  });

  it("rejects payload missing required userId at client validation", async () => {
    await expect(
      api.createCart(
        // @ts-expect-error intentional invalid payload
        { date: "2024-01-01", products: [{ productId: 1, quantity: 1 }] }
      )
    ).rejects.toThrow();
  });

  it("sends empty products to API via raw request (server accepts mock success)", async () => {
    const res = await api.createCartRaw(
      { userId: 1, date: "2024-01-01", products: [] },
      { authenticated: true }
    );
    expect(isSuccessStatus(res.status)).toBe(true);
  });

  it("documents permissive API: malformed body still returns success", async () => {
    const res = await api.createCartRaw("not-json", {
      authenticated: true,
      headers: { "Content-Type": "text/plain" },
      json: false,
    });
    expect(isSuccessStatus(res.status)).toBe(true);
  });
});
