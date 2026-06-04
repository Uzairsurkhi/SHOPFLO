import { describe, expect, it } from "vitest";
import {
  isSuccessStatus,
  parseCartResponse,
  parseCartResponseIfPresent,
} from "../../src/client/api-client.js";
import { buildCartPayload } from "../../src/fixtures/cart-payloads.js";
import { api } from "../setup.js";
import { expectCartReflectsPayload, expectCartShape } from "../helpers/cart-assertions.js";

describe("Cart CRUD lifecycle (POST → GET → PUT → DELETE)", () => {
  it("runs full create-read-update-delete flow with schema checks at each step", async () => {
    const createPayload = buildCartPayload(6, 3, 4);

    const created = await api.createCart(createPayload, { authenticated: true });
    expect([200, 201]).toContain(created.status);
    const createdCart = parseCartResponse(created.data);
    expectCartShape(createdCart);
    expectCartReflectsPayload(createdCart, createPayload);

    const fetched = await api.getCart(createdCart.id);
    expect(isSuccessStatus(fetched.status)).toBe(true);
    const fetchedCart = parseCartResponseIfPresent(fetched.data);
    if (fetchedCart) {
      expect(fetchedCart.id).toBe(createdCart.id);
      expectCartShape(fetchedCart);
    }

    const updatePayload = buildCartPayload(7, 1, 4);
    const updated = await api.updateCart(
      createdCart.id,
      updatePayload,
      "PUT",
      { authenticated: true }
    );
    expect(updated.status).toBe(200);
    const updatedCart = parseCartResponse(updated.data);
    expectCartReflectsPayload(updatedCart, updatePayload);

    const removed = await api.deleteCart(createdCart.id, {
      authenticated: true,
    });
    expect(isSuccessStatus(removed.status)).toBe(true);
    const removedCart = parseCartResponseIfPresent(removed.data);
    if (removedCart) {
      expectCartShape(removedCart);
    }
  });
});
