import { test, expect } from "vitest";
import { svg, metadata } from "@/lib/chain/metadata";
test("escaped SVG and public attributes", () => {
  const item = {
    name: "Rock'n Roll",
    emoji: "🎶",
    a: "Rock",
    b: "Roll",
    depth: 4,
  };
  expect(svg(item)).toContain("Rock&apos;n Roll");
  expect(svg({ ...item, name: "<bad>&" })).toContain("&lt;bad&gt;&amp;");
  const result = metadata(item, "https://test.invalid", 1);
  expect(result.image).toBe("https://test.invalid/api/nft/1/image");
  expect(result.attributes).toEqual([
    { trait_type: "Recipe", value: "Rock + Roll" },
    { trait_type: "Depth", value: 4 },
  ]);
});
