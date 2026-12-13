import { z } from "zod";
import { blocked } from "./blocklist";
import { canonicalSlug } from "./slug";
const segment = new Intl.Segmenter("en", { granularity: "grapheme" });
const emoji = new RegExp("^\\p{RGI_Emoji}$", "v");
const schema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(24)
    .regex(/^[A-Za-z0-9 '-]+$/)
    .refine(
      (s) =>
        !!canonicalSlug(s) && !blocked.test(s) && s.split(/\s+/).length <= 3,
    ),
  emoji: z
    .string()
    .max(32)
    .refine((s) => [...segment.segment(s)].length === 1 && emoji.test(s)),
});
export function parseInvention(raw: string) {
  try {
    return (
      schema.safeParse(
        JSON.parse(
          raw.trim().replace(/^```(?:json)?\s*([\s\S]+?)\s*```$/i, "$1"),
        ),
      ).data ?? null
    );
  } catch {
    return null;
  }
}
