import { beforeAll, describe, expect, it } from "vitest";
import {
  isSuccessStatus,
  parseCartListResponse,
  parseCartResponse,
  parseCartResponseIfPresent,
} from "../../src/client/api-client.js";
import { config } from "../../src/config.js";
import {
  extractResponseShape,
  shapesMatch,
  type ResponseShape,
} from "../../src/utils/response-shape.js";
import { api } from "../setup.js";

const CART_ENTITY_SHAPE: ResponseShape = {
  date: "string",
  id: "number",
  products: [{ productId: "number", quantity: "number" }],
  userId: "number",
};

/**
 * Senior contract test: snapshot the structural shape of API responses
 * (field names + value types) and assert future responses conform.
 */
describe("Cart API response contract (shape snapshots)", () => {
  let singleCartShape!: ResponseShape;
  let cartListShape!: ResponseShape;
  let createCartShape!: ResponseShape;

  beforeAll(async () => {
    const single = await api.getCart(config.seededCartIds[0]);
    expect(single.status).toBe(200);
    singleCartShape = extractResponseShape(single.data);

    const list = await api.getCarts({ params: { limit: 1 } });
    expect(list.status).toBe(200);
    cartListShape = extractResponseShape(list.data);

    const created = await api.createCart(
      {
        userId: 1,
        date: "2024-01-15",
        products: [{ productId: 1, quantity: 1 }],
      },
      { authenticated: true }
    );
    expect([200, 201]).toContain(created.status);
    createCartShape = extractResponseShape(created.data);
  });

  it("GET /carts/:id shape matches contract snapshot", async () => {
    const res = await api.getCart(config.seededCartIds[0]);
    const actual = extractResponseShape(res.data);
    expect(actual).toMatchSnapshot("cart-single-get");
    expect(shapesMatch(actual, CART_ENTITY_SHAPE)).toEqual([]);
    expect(shapesMatch(actual, singleCartShape)).toEqual([]);
  });

  it("GET /carts list shape matches contract snapshot", async () => {
    const res = await api.getCarts({ params: { limit: 2 } });
    const actual = extractResponseShape(res.data);
    expect(actual).toMatchSnapshot("cart-list-get");
    expect(shapesMatch(actual, cartListShape)).toEqual([]);
  });

  it("POST /carts response shape matches contract snapshot", async () => {
    const res = await api.createCart(
      {
        userId: 2,
        date: "2024-02-20",
        products: [{ productId: 2, quantity: 2 }],
      },
      { authenticated: true }
    );
    const actual = extractResponseShape(res.data);
    expect(actual).toMatchSnapshot("cart-create-post");
    expect(shapesMatch(actual, createCartShape)).toEqual([]);
    expect(shapesMatch(actual, CART_ENTITY_SHAPE)).toEqual([]);
  });

  it("PUT /carts/:id preserves cart entity shape", async () => {
    const cartId = config.seededCartIds[0];
    const res = await api.updateCart(
      cartId,
      {
        userId: 1,
        date: "2024-03-01",
        products: [{ productId: 5, quantity: 1 }],
      },
      "PUT",
      { authenticated: true }
    );
    const actual = extractResponseShape(res.data);
    expect(actual).toMatchSnapshot("cart-update-put");
    expect(shapesMatch(actual, CART_ENTITY_SHAPE)).toEqual([]);
  });

  it("DELETE /carts/:id response shape is cart entity or null", async () => {
    const created = await api.createCart(
      {
        userId: 1,
        date: "2024-04-01",
        products: [{ productId: 3, quantity: 1 }],
      },
      { authenticated: true }
    );
    const { id } = parseCartResponse(created.data);
    const res = await api.deleteCart(id, { authenticated: true });
    const actual = extractResponseShape(res.data);
    expect(actual).toMatchSnapshot("cart-delete");
    if (actual !== null) {
      expect(shapesMatch(actual, CART_ENTITY_SHAPE)).toEqual([]);
    }
    expect(isSuccessStatus(res.status)).toBe(true);
    parseCartResponseIfPresent(res.data);
  });

  it("Zod schema and shape contract stay aligned", async () => {
    const res = await api.getCart(1);
    const cart = parseCartResponse(res.data);
    const fromZod = extractResponseShape(cart);
    expect(shapesMatch(fromZod, CART_ENTITY_SHAPE)).toEqual([]);
  });

  it("cart list elements share the canonical cart entity shape", async () => {
    const res = await api.getCarts({ params: { limit: 3 } });
    const carts = parseCartListResponse(res.data);
    const listElementShape = extractResponseShape(carts[0]);
    expect(shapesMatch(listElementShape, CART_ENTITY_SHAPE)).toEqual([]);
    expect(shapesMatch(listElementShape, singleCartShape)).toEqual([]);
  });
});
