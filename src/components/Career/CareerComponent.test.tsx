/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CityProvider, idleCityApi, useCity } from "@/context/CityContext";
import { jobs, stats } from "@/variables/data";
import { useEffect } from "react";
import { CareerComponent } from "./CareerComponent";

const pulse = vi.fn();

function FakeCity() {
  const { setApi } = useCity();
  useEffect(() => setApi({ ...idleCityApi, pulse }), [setApi]);
  return null;
}

function setup() {
  return render(
    <CityProvider>
      <FakeCity />
      <CareerComponent />
    </CityProvider>
  );
}

const dossier = (company: string) =>
  screen.getByText(company, { selector: "span" }).closest("article")!;

describe("CareerComponent", () => {
  afterEach(() => {
    cleanup();
    pulse.mockReset();
  });

  it("renders every role and stat from data.ts", () => {
    const { container } = setup();
    expect(container.querySelector('[data-spec="career"]')?.id).toBe("career");
    expect(container.querySelectorAll("article")).toHaveLength(jobs.length);
    stats.forEach((stat) => expect(screen.getByText(stat.value)).toBeTruthy());
    jobs.forEach((job) => expect(screen.getByText(job.head)).toBeTruthy());
  });

  it("dims the roles outside the chosen area and pulses the city", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Mobile" }));
    const dimmed = (company: string) =>
      dossier(company).className.includes("dim");
    expect(dimmed("Linx")).toBe(false);
    expect(dimmed("Cognizant")).toBe(false);
    expect(dimmed("Marvee")).toBe(true);
    expect(dimmed("W3midia")).toBe(true);
    expect(pulse).toHaveBeenCalledTimes(1);
    expect(
      screen
        .getByRole("button", { name: "Mobile" })
        .getAttribute("aria-pressed")
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")
    ).toBe("false");
  });

  it("shows every role again on All", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Backend" }));
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    jobs.forEach((job) =>
      expect(dossier(job.co).className.includes("dim")).toBe(false)
    );
  });

  it("puts the early roles in the smaller grid", () => {
    setup();
    const earlier = screen.getByText("Earlier roles").nextElementSibling!;
    expect(earlier.querySelectorAll("article")).toHaveLength(
      jobs.filter((job) => job.early).length
    );
  });
});
