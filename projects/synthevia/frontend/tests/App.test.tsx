import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { App, fetchWorkspace, type WorkspaceSummary } from "../src/App";

const demoWorkspace = {
  id: "demo-workspace-01",
  name: "Northstar Demo",
  account_email: "alex@example.com",
  document_count: 2,
  financial_activity: "simulated",
  storage: "in-memory-sqlite",
} satisfies WorkspaceSummary;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("App", () => {
  it("labels every financial result as simulated", async () => {
    render(<App loadWorkspace={async () => demoWorkspace} />);

    expect(screen.getByRole("heading", { name: "Demo workspace" })).toBeInTheDocument();
    expect(screen.getByText("Simulated activity only")).toBeInTheDocument();
    expect(screen.getByText("No production account is connected.")).toBeInTheDocument();
    expect(await screen.findByText("Northstar Demo")).toBeInTheDocument();
  });

  it("renders the workspace returned by the local API contract", async () => {
    render(
      <App
        loadWorkspace={async () => ({
          ...demoWorkspace,
          name: "Orion Review",
          document_count: 3,
        })}
      />,
    );

    expect(await screen.findByText("Orion Review")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows a bounded failure when the local API has no record", async () => {
    render(<App loadWorkspace={async () => null} />);

    expect(await screen.findByText("Local API unavailable")).toBeInTheDocument();
  });

  it("converts a local API network failure into an unavailable result", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));

    await expect(fetchWorkspace()).resolves.toBeNull();
  });
});

describe("workspace response validation", () => {
  it.each([null, {}, { ...demoWorkspace, id: "another" },
    { ...demoWorkspace, document_count: -1 }, { ...demoWorkspace, document_count: 0.1 },
    { ...demoWorkspace, name: " " }, { ...demoWorkspace, financial_activity: "live" }])
    ("rejects an invalid successful response %j", async (body) => {
      vi.stubGlobal("fetch", async () => ({ ok: true, json: async () => body }));
      await expect(fetchWorkspace()).resolves.toBeNull();
    });

  it("accepts a known workspace with no documents", async () => {
    const body = { ...demoWorkspace, document_count: 0 };
    vi.stubGlobal("fetch", async () => ({ ok: true, json: async () => body }));
    await expect(fetchWorkspace()).resolves.toEqual(body);
  });
});

it("clears a previous workspace on reload and recovers after a rejection", async () => {
  const { rerender } = render(<App loadWorkspace={async () => demoWorkspace} />);
  expect(await screen.findByText(demoWorkspace.name)).toBeInTheDocument();

  const load = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(demoWorkspace);
  rerender(<App loadWorkspace={load} />);
  expect(screen.queryByText(demoWorkspace.name)).not.toBeInTheDocument();
  expect(await screen.findByText("Local API unavailable")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText(demoWorkspace.name)).toBeInTheDocument();
  expect(load).toHaveBeenCalledTimes(2);
});
