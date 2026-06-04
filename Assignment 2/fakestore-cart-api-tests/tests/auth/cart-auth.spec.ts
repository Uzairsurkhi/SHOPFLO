import { describe, expect, it, beforeEach } from "vitest";
import {
  FakeStoreApiClient,
  isSuccessStatus,
  parseCartResponse,
  parseLoginResponse,
} from "../../src/client/api-client.js";
import { config } from "../../src/config.js";
import { buildCartPayload } from "../../src/fixtures/cart-payloads.js";
import { loginResponseSchema } from "../../src/schemas/auth.schema.js";
import { assertSchema } from "../../src/utils/schema-validator.js";

describe("Authentication — POST /auth/login", () => {
  const authClient = new FakeStoreApiClient();

  it("returns success and JWT token for valid credentials", async () => {
    const res = await authClient.login();
    expect([200, 201]).toContain(res.status);
    const body = assertSchema(loginResponseSchema, res.data, "login");
    expect(body.token.split(".").length).toBeGreaterThanOrEqual(2);
  });

  it("returns 401 for invalid credentials", async () => {
    const res = await authClient.login("invalid_user", "wrong_pass");
    expect(res.status).toBe(401);
  });

  it("login works with Content-Type application/json header", async () => {
    const res = await authClient.login();
    expect([200, 201]).toContain(res.status);
    assertSchema(loginResponseSchema, res.data);
  });
});

describe("Authentication — cart mutations with Bearer token", () => {
  let authenticatedClient: FakeStoreApiClient;
  let unauthenticatedClient: FakeStoreApiClient;

  beforeEach(async () => {
    authenticatedClient = new FakeStoreApiClient();
    unauthenticatedClient = new FakeStoreApiClient();

    const login = await authenticatedClient.login();
    expect([200, 201]).toContain(login.status);
    const { token } = parseLoginResponse(login.data);
    authenticatedClient.setAuthToken(token);
  });

  it("creates cart with valid Bearer token", async () => {
    const payload = buildCartPayload(1, 1, 1);
    const res = await authenticatedClient.createCart(payload, {
      authenticated: true,
    });
    expect([200, 201]).toContain(res.status);
    parseCartResponse(res.data);
  });

  it("creates cart without token (public mock API)", async () => {
    const payload = buildCartPayload(2, 2, 2);
    const res = await unauthenticatedClient.createCart(payload, {
      authenticated: false,
    });
    expect([200, 201]).toContain(res.status);
  });

  it("creates cart with invalid Bearer token (API does not enforce)", async () => {
    const client = new FakeStoreApiClient();
    client.setAuthToken("invalid.jwt.token");
    const res = await client.createCart(buildCartPayload(3), {
      authenticated: true,
    });
    expect([200, 201]).toContain(res.status);
  });

  it("GET seeded cart does not require authentication", async () => {
    const res = await unauthenticatedClient.getCart(config.seededCartIds[0], {
      authenticated: false,
    });
    expect(res.status).toBe(200);
    parseCartResponse(res.data);
  });
});
