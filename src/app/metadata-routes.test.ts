import { describe, expect, it } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

describe("metadata routes", () => {
  it("lets every crawler in and points it at the production sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://mathpholio.vercel.app/sitemap.xml",
    });
  });

  it("lists the production home page as the only URL", () => {
    expect(sitemap()).toEqual([{ url: "https://mathpholio.vercel.app/" }]);
  });
});
