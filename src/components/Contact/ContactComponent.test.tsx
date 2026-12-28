/**
 * @vitest-environment jsdom
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CityProvider } from "@/context/CityContext";
import { ContactComponent } from "./ContactComponent";

describe("ContactComponent", () => {
  afterEach(cleanup);

  it("marks its area for the visual diff", () => {
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <CityProvider>
          <ContactComponent />
        </CityProvider>
      </QueryClientProvider>
    );
    const area = container.querySelector('[data-spec="contact"]');
    expect(area).not.toBeNull();
    expect(area?.id).toBe("contact");
  });

  it("links the email address and the profiles", () => {
    const { getByRole } = render(
      <QueryClientProvider client={new QueryClient()}>
        <CityProvider>
          <ContactComponent />
        </CityProvider>
      </QueryClientProvider>
    );
    expect(
      getByRole("link", { name: "matheuscoworking@outlook.com" }).getAttribute(
        "href"
      )
    ).toBe("mailto:matheuscoworking@outlook.com");
    expect(
      getByRole("link", { name: "Download CV ↗" }).getAttribute("href")
    ).toBe("https://mathpholio.vercel.app/api/download");
  });
});
