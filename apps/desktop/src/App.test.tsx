import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Foundry desktop shell", () => {
  it("labels demo data and disables consequential commands when the control plane is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    render(<App />);
    expect(await screen.findByText("DEMO PROJECTION")).toBeVisible();
    expect(screen.getByRole("button", { name: /Merge/ })).toBeDisabled();
    expect(screen.getByText(/Actions disabled/)).toBeVisible();
  });

  it("provides an accessible list equivalent to the graph", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Accessible list/ }));
    expect(await screen.findByRole("region", { name: /Architecture graph accessible list/ })).toBeVisible();
    expect(screen.getByRole("button", { name: /AUTH FLOW/ })).toBeVisible();
    expect(screen.getByRole("button", { name: /Pairing broker/ })).toBeVisible();
  });

  it("keeps unfinished modes honest", () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Build" })[0]);
    expect(screen.getByText("This route is reserved by the product architecture. The M0 vertical slice implements the Universe control surface first.")).toBeVisible();
  });
});
