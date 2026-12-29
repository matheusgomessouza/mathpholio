/**
 * @vitest-environment jsdom
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CityProvider } from "@/context/CityContext";
import { FormComponent } from "./FormComponent";

const { sendForm } = vi.hoisted(() => ({ sendForm: vi.fn() }));
vi.mock("@emailjs/browser", () => ({ default: { sendForm } }));

function setup() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { mutations: { retry: false } } })
      }
    >
      <CityProvider>
        <FormComponent />
      </CityProvider>
    </QueryClientProvider>
  );
  const field = (name: string) => screen.getByLabelText(name, { exact: false });
  const fill = (name: string, value: string) =>
    fireEvent.change(field(name), { target: { value } });
  const submit = () =>
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  return { field, fill, submit };
}

describe("FormComponent", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_EMAILJS_SERVICE_ID", "service");
    vi.stubEnv("NEXT_PUBLIC_EMAILJS_TEMPLATE_ID", "template");
    vi.stubEnv("NEXT_PUBLIC_EMAILJS_PUBLIC_KEY", "key");
    sendForm.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it("sums up the invalid fields in one line and focuses the first", async () => {
    const { field, submit } = setup();
    submit();
    const alert = screen.getByRole("alert");
    await waitFor(() =>
      expect(alert.textContent).toBe("Name, Email, Message need a valid value.")
    );
    expect(document.activeElement).toBe(field("Name"));
    expect(field("Name").getAttribute("aria-invalid")).toBe("true");
    expect(field("Company").getAttribute("aria-invalid")).toBe("false");
    expect(sendForm).not.toHaveBeenCalled();
  });

  it("uses the singular for one invalid field and needs 10 message characters", async () => {
    const { fill, submit } = setup();
    fill("Name", "Ana");
    fill("Email", "ana@example.com");
    fill("Message", "too short");
    submit();
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe(
        "Message needs a valid value."
      )
    );
  });

  it("trims the name and the message before it checks them", async () => {
    const { fill, submit } = setup();
    fill("Name", "   ");
    fill("Email", "ana@example.com");
    fill("Message", `     ${"m".repeat(9)}     `);
    submit();
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe(
        "Name, Message need a valid value."
      )
    );
    expect(sendForm).not.toHaveBeenCalled();
  });

  it("caps every text field in the browser", () => {
    const { field } = setup();
    const caps = ["Name", "Email", "Company", "Message"].map((name) =>
      field(name).getAttribute("maxlength")
    );
    expect(caps).toEqual(["100", "254", "100", "5000"]);
  });

  it("refuses every field one character over the cap and names them all", async () => {
    const { field, fill, submit } = setup();
    fill("Name", "n".repeat(101));
    fill("Email", `${"e".repeat(243)}@example.com`);
    fill("Company", "c".repeat(101));
    fill("Message", "m".repeat(5001));
    submit();
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe(
        "Name, Email, Company, Message need a valid value."
      )
    );
    expect(field("Company").getAttribute("aria-invalid")).toBe("true");
    expect(sendForm).not.toHaveBeenCalled();
  });

  it("sends every field at the exact cap", async () => {
    sendForm.mockResolvedValue({ status: 200 });
    const { fill, submit } = setup();
    fill("Name", "n".repeat(100));
    fill("Email", `${"e".repeat(242)}@example.com`);
    fill("Company", "c".repeat(100));
    fill("Message", "m".repeat(5000));
    submit();
    await screen.findByText("Message sent.");
    expect(sendForm).toHaveBeenCalledTimes(1);
  });

  it("sends every field, then resets the form", async () => {
    sendForm.mockResolvedValue({ status: 200 });
    const { field, fill, submit } = setup();
    fill("Name", "Ana");
    fill("Email", "ana@example.com");
    fill("Company", "Acme");
    fill("What's it about?", "A freelance project");
    fill("Message", "Let us build something.");
    submit();
    await screen.findByText("Message sent.");
    const form = sendForm.mock.calls[0][2] as HTMLFormElement;
    expect(form.tagName).toBe("FORM");
    expect(sendForm.mock.calls[0].slice(0, 2)).toEqual(["service", "template"]);
    expect((field("Name") as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("alert").textContent).toBe("");
  });

  it("reports a failed send", async () => {
    sendForm.mockRejectedValue(new Error("down"));
    const { fill, submit } = setup();
    fill("Name", "Ana");
    fill("Email", "ana@example.com");
    fill("Message", "Let us build something.");
    submit();
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe(
        "Error on sending message, please try again."
      )
    );
  });
});
