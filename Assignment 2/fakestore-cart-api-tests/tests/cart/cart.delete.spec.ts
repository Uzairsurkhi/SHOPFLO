import { describe, expect, it } from "vitest";
import {
  isSuccessStatus,
  parseCartResponse,
  parseCartResponseIfPresent,
} from "../../src/client/api-client.js";
import { config } from "../../src/config.js";
import { buildCartPayload } from "../../src/fixtures/cart-payloads.js";
import { deleteCartResponseSchema } from "../../src/schemas/cart.schema.js";
import { assertSchema } from "../../src/utils/schema-validator.js";
import { api } from "../setup.js";
import { expectCartShape } from "../helpers/cart-assertions.js";

describe("DELETE /carts/:id — positive", () => {
  it("deletes a newly created cart (body may be null)", async () => {
    const created = await api.createCart(buildCartPayload(4, 1, 5), {
      authenticated: true,
    });
    expect([200, 201]).toContain(created.status);
    const { id } = parseCartResponse(created.data);

    const deleted = await api.deleteCart(id, { authenticated: true });
    expect(isSuccessStatus(deleted.status)).toBe(true);
    const body = assertSchema(deleteCartResponseSchema, deleted.data, "delete");
    if (body !== null) {
      expect(body.id).toBe(id);
      expectCartShape(body);
    }
  });

  it("DELETE on seeded cart returns 200 with cart or null body", async () => {
    const cartId = config.seededCartIds[2];
    const res = await api.deleteCart(cartId, { authenticated: true });
    expect(res.status).toBe(200);
    const cart = parseCartResponseIfPresent(res.data);
    if (cart) {
      expect(cart.id).toBe(cartId);
    }
  });
});

describe("DELETE /carts/:id — negative", () => {
  it("mock API returns 200 even for non-existent cart id", async () => {
    const res = await api.deleteCart(config.invalidCartId, {
      authenticated: true,
    });
    expect(isSuccessStatus(res.status)).toBe(true);
  });
});
