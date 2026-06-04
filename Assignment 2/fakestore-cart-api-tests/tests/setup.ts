import { beforeAll } from "vitest";
import { FakeStoreApiClient, parseLoginResponse } from "../src/client/api-client.js";
import { config } from "../src/config.js";

export const api = new FakeStoreApiClient();

beforeAll(async () => {
  const login = await api.login();
  if (login.status === 200) {
    const { token } = parseLoginResponse(login.data);
    api.setAuthToken(token);
  }
}, 30_000);

export { config };
