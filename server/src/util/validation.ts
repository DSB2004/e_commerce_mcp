import z from "zod";

export const prefixedCuid = (prefix: string) =>
  z
    .string()
    .startsWith(`${prefix}_`)
    .refine((id) => {
      const suffix = id.slice(prefix.length + 1);
      return z.uuid().safeParse(suffix).success || z.cuid().safeParse(suffix).success;
    }, {
      message: `Invalid ${prefix} ID`,
    });
