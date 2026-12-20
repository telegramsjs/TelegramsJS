import { deepStrictEqual } from "node:assert";
import { Collection } from "@telegram.ts/collection";

const isObject = (obj: any): obj is Record<string, any> =>
  !!obj && obj !== null && typeof obj === "object";

/**
 * Flatten an object. Any properties that are collections will get converted to an array of keys.
 * @param obj The object to flatten.
 * @param propsRecursive Optional. If true, calls toJSON method on nested objects.
 * @param props Optional. Specific properties to include/exclude, or rename.
 * @returns Flattened object.
 */
function flatten(
  obj: Record<string, any>,
  propsRecursive: boolean = false,
  ...props: Record<string, boolean | string>[]
): Record<string, any> {
  if (!isObject(obj)) return obj;

  const mergedProps: Record<string, boolean | string> = Object.assign(
    {},
    ...props,
  );

  const defaultProps: Record<string, boolean> = Object.keys(obj)
    .filter((key) => !key.startsWith("_"))
    .reduce((acc, key) => ({ ...acc, [key]: true }), {});

  const finalProps = { ...defaultProps, ...mergedProps };

  const out: Record<string, any> = {};

  function format(value: any): any {
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return value;
    } else if (value instanceof Collection) {
      return [...value.values()];
    } else if (Array.isArray(value)) {
      return value.map(format);
    } else if (isObject(value)) {
      if (typeof value.toJSON === "function") {
        return value.toJSON(propsRecursive, finalProps);
      } else if (Symbol.iterator in Object(value)) {
        return [...(value as Iterable<any>)];
      }
      return flatten(value, propsRecursive, finalProps);
    } else {
      return null;
    }
  }

  for (const [key, value] of Object.entries(obj)) {
    const propValue = finalProps[key];
    if (propValue === false) continue;
    if (propValue === true || propValue === undefined) {
      out[key] = format(value);
    } else {
      out[propValue] = format(value);
    }
  }

  return out;
}

/**
 * Compares two values for deep strict equality.
 *
 * Returns `true` if the values are deeply equal, otherwise `false`.
 *
 * @param current - The first value to compare.
 * @param expect - The second value to compare against.
 * @returns `true` if values are deeply equal, otherwise `false`.
 */
function isDeepStrictEqual(current: unknown, expect: unknown): boolean {
  try {
    deepStrictEqual(current, expect);
    return true;
  } catch {
    return false;
  }
}

/**
 * Replaces bot tokens in API and file URLs with `bot***`.
 * @param text - The text that may contain a URL with the token.
 * @returns The text without the token.
 */
function redactToken(text: string): string {
  return text.replace(/bot\d+:[\w-]+/g, "bot***");
}

/**
 * Removes the bot token from the message and the stack of an error in place.
 * @param err - The error to clean.
 * @returns The same error.
 */
function redactError<T>(err: T): T {
  if (err instanceof Error) {
    err.message = redactToken(err.message);
    if (err.stack) err.stack = redactToken(err.stack);
  }
  return err;
}

export { flatten, isDeepStrictEqual, redactToken, redactError };
