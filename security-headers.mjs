// The site is prerendered as static HTML and Next.js inlines its hydration scripts, so a nonce would
// force dynamic rendering. 'unsafe-inline' stays for scripts; every other source is this origin only,
// apart from the EmailJS API that the contact form posts to.
const EMAILJS_API = "https://api.emailjs.com";

// `next dev` only: React Refresh calls eval, HMR opens a websocket, and @vercel/analytics loads its
// debug scripts from this host instead of /_vercel.
const DEV_SCRIPT_SOURCES = ["'unsafe-eval'", "https://va.vercel-scripts.com"];

/** @param {boolean} dev */
export function contentSecurityPolicy(dev) {
  const directives = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(dev ? DEV_SCRIPT_SOURCES : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", EMAILJS_API, ...(dev ? ["ws:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

/** @param {boolean} dev */
export function securityHeaders(dev) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(dev) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    {
      key: "Permissions-Policy",
      value:
        "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
  ];
}
