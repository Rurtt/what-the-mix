import { test, expect } from "vitest";
import { svg, metadata } from "@/lib/chain/metadata";
test("escaped SVG and public attributes", () => {
  const item = {
    name: "Rock'n Roll",
    emoji: "🎶",
    handle: "Fox",
    a: "Rock",
    b: "Roll",
    depth: 4,
  };
  expect(svg(item)).toContain("Rock&apos;n Roll");
  expect(svg({ ...item, name: "<bad>&" })).toContain("&lt;bad&gt;&amp;");
  expect(metadata(item, "https://test.invalid", 1)).toMatchObject({
    image: "https://test.invalid/api/nft/1/image",
    attributes: [{ value: "Fox" }, { value: "Rock + Roll" }, { value: 4 }],
  });
});
