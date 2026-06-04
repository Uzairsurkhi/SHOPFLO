import { type ZodSchema, ZodError } from "zod";

export function assertSchema<T>(
  schema: ZodSchema<T>,
  data: unknown,
  label = "response"
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = formatZodError(result.error);
    throw new Error(`Schema validation failed for ${label}:\n${details}`);
  }
  return result.data;
}

export function formatZodError(error: ZodError): string {
  return error.issues
    .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");
}
