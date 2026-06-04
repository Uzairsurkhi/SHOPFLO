import "dotenv/config";

export const config = {
  baseUrl: process.env.FAKESTORE_BASE_URL ?? "https://fakestoreapi.com",
  auth: {
    username: process.env.FAKESTORE_USERNAME ?? "mor_2314",
    password: process.env.FAKESTORE_PASSWORD ?? "83r5^_",
  },
  /** Known seeded cart IDs from Fake Store API */
  seededCartIds: [1, 2, 3, 5, 7] as const,
  /** Product IDs used in data-driven scenarios */
  productIds: [1, 2, 3, 4, 5] as const,
  invalidCartId: 99_999,
  invalidProductId: 99_999,
} as const;
