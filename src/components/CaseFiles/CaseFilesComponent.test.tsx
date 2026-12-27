/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CaseFilesComponent } from "./CaseFilesComponent";

describe("CaseFilesComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(<CaseFilesComponent />);
    const area = container.querySelector('[data-spec="work"]');
    expect(area).not.toBeNull();
    expect(area?.id).toBe("work");
  });
});
