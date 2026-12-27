/**
 * @vitest-environment jsdom
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContactComponent } from "./ContactComponent";

describe("ContactComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <ContactComponent />
      </QueryClientProvider>
    );
    const area = container.querySelector('[data-spec="contact"]');
    expect(area).not.toBeNull();
    expect(area?.id).toBe("contact");
  });
});
