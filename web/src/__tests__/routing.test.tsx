import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import App from "../App";
import * as supabaseService from "../services/supabase";

vi.mock("../services/supabase", () => ({
  dispatchServerSos: vi.fn().mockResolvedValue({ success: true }),
  vaultIncident: vi.fn().mockResolvedValue({ success: true }),
  getOrCreateAnonymousSession: vi.fn().mockResolvedValue({
    access_token: "mock-token",
    user: { id: "routing-test-user" },
  }),
  isSupabaseConfigured: false,
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      signInAnonymously: vi.fn().mockResolvedValue({ data: { session: { access_token: "mock-token" } } }),
    },
  },
}));

describe("PWA Routing, Facade Query Params & Covert Shortcut Dispatch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("routes ?face=2 to Well of Christ Kingsmen Player without PowerCalc onboarding", () => {
    window.history.replaceState({}, "", "/?face=2");
    render(<App />);
    expect(screen.getByText("WELL OF CHRIST")).toBeInTheDocument();
    expect(screen.getByText(/Kingsmen Player • Kingdom Fellowship Audio/i)).toBeInTheDocument();
    expect(screen.queryByText(/Install Prepaid Meter Tool/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Safety Briefing/i)).not.toBeInTheDocument();
  });

  it("defers ?face=3 safely back to PowerCalc SA default facade", () => {
    window.history.replaceState({}, "", "/?face=3");
    render(<App />);
    expect(screen.getByText("Prepaid Electricity Portal")).toBeInTheDocument();
  });

  it("routes ?face=4 to App Launcher facade without PowerCalc onboarding", () => {
    window.history.replaceState({}, "", "/?face=4");
    render(<App />);
    expect(screen.getByTestId("android-clock-widget")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search Google or type URL.../i)).toBeInTheDocument();
    expect(screen.queryByText(/Install Prepaid Meter Tool/i)).not.toBeInTheDocument();
  });

  it("routes ?diag=support-desk directly to Safe Haven SOS tab and scrubs URL query string", () => {
    window.history.replaceState({}, "", "/?diag=support-desk");
    render(<App />);
    expect(screen.getByText(/Safe Haven Active/i)).toBeInTheDocument();
    expect(screen.getByText(/EMERGENCY DISTRESS BEACON/i)).toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("routes ?diag=meter-sync to covert SOS dispatch while staying on decoy calculator and scrubbing URL", async () => {
    window.history.replaceState({}, "", "/?diag=meter-sync");
    render(<App />);

    expect(screen.getByText("Prepaid Electricity Portal")).toBeInTheDocument();
    expect(window.location.search).toBe("");

    await waitFor(() => {
      expect(supabaseService.dispatchServerSos).toHaveBeenCalledWith(
        expect.objectContaining({
          isDuress: true,
          deviceModel: "PWA Native Shortcut",
        })
      );
    });
  });

  it("routes ?track=<token> to GuardianTrackerView in fail-closed unverified state", () => {
    window.history.replaceState({}, "", "/?track=not-a-valid-token");
    render(<App />);
    expect(screen.queryByText("Prepaid Electricity Portal")).not.toBeInTheDocument();
    expect(screen.queryByText(/Safe Haven Active/i)).not.toBeInTheDocument();
  });

  it("switches facades dynamically via 8421, 8422, and 8424 numeric keyboard sequences", () => {
    render(<App />);
    expect(screen.getByText("Prepaid Electricity Portal")).toBeInTheDocument();

    ["8", "4", "2", "2"].forEach((key) => fireEvent.keyDown(window, { key }));
    expect(screen.getByText("WELL OF CHRIST")).toBeInTheDocument();

    ["8", "4", "2", "1"].forEach((key) => fireEvent.keyDown(window, { key }));
    expect(screen.getByText("Prepaid Electricity Portal")).toBeInTheDocument();
  });
});
