import { describe, expect, it } from "vitest";
import nextConfig from "./next.config.mjs";
import { contentSecurityPolicy, securityHeaders } from "./security-headers.mjs";

const directive = (policy: string, name: string) =>
  policy
    .split("; ")
    .find((part) => part.startsWith(`${name} `))
    ?.split(" ")
    .slice(1);

describe("security headers", () => {
  it("keeps eval, websockets and the analytics debug host out of production", () => {
    const policy = contentSecurityPolicy(false);
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).not.toContain("ws:");
    expect(policy).not.toContain("va.vercel-scripts.com");
  });

  it("lets the dev server run React Refresh, HMR and the analytics debug scripts", () => {
    const policy = contentSecurityPolicy(true);
    expect(directive(policy, "script-src")).toEqual(
      expect.arrayContaining(["'unsafe-eval'", "https://va.vercel-scripts.com"])
    );
    expect(directive(policy, "connect-src")).toContain("ws:");
  });

  it.each([false, true])(
    "limits sources to this origin and the EmailJS API (dev: %s)",
    (dev) => {
      const policy = contentSecurityPolicy(dev);
      expect(directive(policy, "default-src")).toEqual(["'self'"]);
      expect(directive(policy, "connect-src")?.slice(0, 2)).toEqual([
        "'self'",
        "https://api.emailjs.com",
      ]);
      expect(directive(policy, "object-src")).toEqual(["'none'"]);
      expect(directive(policy, "frame-ancestors")).toEqual(["'none'"]);
      expect(directive(policy, "base-uri")).toEqual(["'self'"]);
      expect(directive(policy, "form-action")).toEqual(["'self'"]);
    }
  );

  it("sends every header once", () => {
    const keys = securityHeaders(false).map((header) => header.key);
    expect(keys).toEqual([
      "Content-Security-Policy",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Cross-Origin-Opener-Policy",
      "Permissions-Policy",
    ]);
  });

  it("applies the production headers to every path in the Next.js config", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toEqual([
      { source: "/:path*", headers: securityHeaders(false) },
    ]);
  });
});
