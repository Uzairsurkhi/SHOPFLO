/**
 * Strips response values to a stable type contract for snapshot comparison.
 * Arrays use the shape of the first element; empty arrays are typed as [].
 */
export type ResponseShape =
  | string
  | number
  | boolean
  | null
  | ResponseShape[]
  | { [key: string]: ResponseShape };

const IGNORED_SHAPE_KEYS = new Set(["__v"]);

export function extractResponseShape(value: unknown): ResponseShape {
  if (value === null) return null;
  if (Array.isArray(value)) {
    if (value.length === 0) return [];
    return [extractResponseShape(value[0])];
  }
  if (typeof value === "object") {
    const shape: Record<string, ResponseShape> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      if (IGNORED_SHAPE_KEYS.has(key)) continue;
      shape[key] = extractResponseShape(
        (value as Record<string, unknown>)[key]
      );
    }
    return shape;
  }
  return typeof value as ResponseShape;
}

export function shapesMatch(
  actual: ResponseShape,
  expected: ResponseShape,
  path = ""
): string[] {
  const mismatches: string[] = [];

  if (actual === expected) return mismatches;

  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length === 0 && expected.length === 0) return mismatches;
    const a = actual[0] ?? null;
    const e = expected[0] ?? null;
    return shapesMatch(a, e, `${path}[]`);
  }

  if (
    actual !== null &&
    expected !== null &&
    typeof actual === "object" &&
    typeof expected === "object" &&
    !Array.isArray(actual) &&
    !Array.isArray(expected)
  ) {
    const actualKeys = Object.keys(actual).sort();
    const expectedKeys = Object.keys(expected).sort();
    if (actualKeys.join(",") !== expectedKeys.join(",")) {
      mismatches.push(
        `${path || "(root)"}: keys differ — actual [${actualKeys}] vs expected [${expectedKeys}]`
      );
    }
    for (const key of new Set([...actualKeys, ...expectedKeys])) {
      mismatches.push(
        ...shapesMatch(
          (actual as Record<string, ResponseShape>)[key] ?? "undefined",
          (expected as Record<string, ResponseShape>)[key] ?? "undefined",
          path ? `${path}.${key}` : key
        )
      );
    }
    return mismatches;
  }

  mismatches.push(
    `${path || "(root)"}: type ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`
  );
  return mismatches;
}
