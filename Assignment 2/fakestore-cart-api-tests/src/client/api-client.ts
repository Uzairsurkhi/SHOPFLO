import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  isAxiosError,
} from "axios";
import { config } from "../config.js";
import {
  loginPayloadSchema,
  loginResponseSchema,
  type LoginResponse,
} from "../schemas/auth.schema.js";
import {
  cartListSchema,
  cartSchema,
  createCartPayloadSchema,
  type Cart,
  type CreateCartPayload,
} from "../schemas/cart.schema.js";
import { assertSchema } from "../utils/schema-validator.js";

export type ApiResult<T> = {
  status: number;
  data: T;
  headers: Record<string, string>;
};

export class FakeStoreApiClient {
  private readonly http: AxiosInstance;
  private authToken: string | null = null;

  constructor(baseURL = config.baseUrl) {
    this.http = axios.create({
      baseURL,
      timeout: 25_000,
      validateStatus: () => true,
      headers: { Accept: "application/json" },
    });
  }

  setAuthToken(token: string | null): void {
    this.authToken = token;
  }

  async login(
    username = config.auth.username,
    password = config.auth.password
  ): Promise<ApiResult<LoginResponse>> {
    const payload = loginPayloadSchema.parse({ username, password });
    return this.request("POST", "/auth/login", { data: payload });
  }

  async getCart(id: number, options?: RequestOptions): Promise<ApiResult<Cart>> {
    return this.request("GET", `/carts/${id}`, options);
  }

  async getCarts(options?: RequestOptions): Promise<ApiResult<Cart[]>> {
    return this.request("GET", "/carts", options);
  }

  async getCartsByUser(
    userId: number,
    options?: RequestOptions
  ): Promise<ApiResult<Cart[]>> {
    return this.request("GET", `/carts/user/${userId}`, options);
  }

  async createCart(
    payload: CreateCartPayload,
    options?: RequestOptions
  ): Promise<ApiResult<Cart>> {
    const body = createCartPayloadSchema.parse(payload);
    return this.request("POST", "/carts", { data: body, ...options });
  }

  /** Bypasses client validation — for negative / malformed payload tests */
  async createCartRaw(
    payload: unknown,
    options?: RequestOptions
  ): Promise<ApiResult<unknown>> {
    return this.request("POST", "/carts", { data: payload, ...options });
  }

  async updateCart(
    id: number,
    payload: CreateCartPayload,
    method: "PUT" | "PATCH" = "PUT",
    options?: RequestOptions
  ): Promise<ApiResult<Cart>> {
    const body = createCartPayloadSchema.parse(payload);
    return this.request(method, `/carts/${id}`, { data: body, ...options });
  }

  async deleteCart(
    id: number,
    options?: RequestOptions
  ): Promise<ApiResult<Cart>> {
    return this.request("DELETE", `/carts/${id}`, options);
  }

  private async request<T>(
    method: AxiosRequestConfig["method"],
    url: string,
    options: RequestOptions = {}
  ): Promise<ApiResult<T>> {
    const headers: Record<string, string> = {
      ...(options.headers ?? {}),
    };

    if (options.json !== false && options.data !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const useAuth = options.authenticated ?? Boolean(this.authToken);
    if (useAuth && this.authToken) {
      headers.Authorization = `Bearer ${this.authToken}`;
    }

    const response: AxiosResponse<T> = await this.http.request({
      method,
      url,
      data: options.data,
      headers,
      params: options.params,
    });

    return {
      status: response.status,
      data: response.data,
      headers: flattenHeaders(response.headers),
    };
  }
}

export type RequestOptions = {
  data?: unknown;
  headers?: Record<string, string>;
  params?: Record<string, string | number>;
  authenticated?: boolean;
  json?: boolean;
};

export function parseCartResponse(data: unknown): Cart {
  return assertSchema(cartSchema, data, "cart");
}

export function isSuccessStatus(status: number): boolean {
  return status >= 200 && status < 300;
}

export function parseCartResponseIfPresent(data: unknown): Cart | null {
  if (data === null || data === undefined) return null;
  return parseCartResponse(data);
}

export function parseCartListResponse(data: unknown): Cart[] {
  return assertSchema(cartListSchema, data, "cart list");
}

export function parseLoginResponse(data: unknown): LoginResponse {
  return assertSchema(loginResponseSchema, data, "login");
}

export function isClientError(status: number): boolean {
  return status >= 400 && status < 500;
}

export function isServerError(status: number): boolean {
  return status >= 500;
}

export function getAxiosErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return String(error);
}

function flattenHeaders(
  headers: AxiosResponse["headers"]
): Record<string, string> {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) continue;
    flat[key] = Array.isArray(value) ? value.join(", ") : String(value);
  }
  return flat;
}
