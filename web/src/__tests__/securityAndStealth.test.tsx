import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import fs from "node:fs";
import path from "node:path";
import App from "../App";
import { MunicipalPrepaidCalculator } from "../components/MunicipalPrepaidCalculator";
import { DISGUISE_STORAGE_KEY } from "../services/disguiseManager";

vi.mock("../services/supabase", () => ({
  dispatchServerSos: vi.fn().mockResolvedValue({ success: true }),
  vaultIncident: vi.fn().mockResolvedValue({ success: true }),
  getOrCreateAnonymousSession: vi.fn().mockResolvedValue({
    access_token: "mock-token",
    user: { id: "stealth-test-user" },
  }),
  isSupabaseConfigured: false,
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      signInAnonymously: vi.fn().mockResolvedValue({ data: { session: { access_token: "mock-token" } } }),
    },
  },
}));

describe("Security, Cold-Start Stealth & Forensic Storage Hygiene", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("never renders SafetyBriefingLoader or distress/Umkhuseli text on cold landing", () => {
    const { container } = render(<App />);

    expect(screen.getByText("Prepaid Electricity Portal")).toBeInTheDocument();
    expect(screen.queryByText(/Safety Briefing/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Distress Codes/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Distress Numbers Guide/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Quick Exit/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Access cheatsheet/i)).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/umkhuseli/i);
    expect(container.textContent).not.toMatch(/No Johannesburg default is applied/i);
  });

  it("treats R30 as a normal everyday prepaid purchase and NEVER triggers duress", () => {
    const onUnlock = vi.fn();
    const onDuress = vi.fn();
    render(
      <MunicipalPrepaidCalculator
        onUnlockSafeHaven={onUnlock}
        onDuressTrigger={onDuress}
      />
    );

    const amountInput = screen.getByLabelText(/Purchase Amount/i);
    fireEvent.change(amountInput, { target: { value: "30" } });
    fireEvent.submit(amountInput.closest("form")!);

    expect(onDuress).not.toHaveBeenCalled();
    expect(onUnlock).not.toHaveBeenCalled();
    expect(screen.getByText("11.8")).toBeInTheDocument();
    expect(screen.queryByText(/STS DIAGNOSTIC — ERROR 30/i)).not.toBeInTheDocument();
  });

  it("displays mathematically coherent Purchase Amount R200 on PIN 9999 duress receipt", () => {
    const onDuress = vi.fn();
    render(
      <MunicipalPrepaidCalculator
        onUnlockSafeHaven={vi.fn()}
        onDuressTrigger={onDuress}
      />
    );

    const amountInput = screen.getByLabelText(/Purchase Amount/i);
    fireEvent.change(amountInput, { target: { value: "9999" } });
    fireEvent.submit(amountInput.closest("form")!);

    expect(onDuress).toHaveBeenCalledTimes(1);
    expect(screen.getByText("78.3")).toBeInTheDocument();
    expect(screen.getByText("Purchase Amount").parentElement).toHaveTextContent("R200");
    expect(screen.queryByText("R9999")).not.toBeInTheDocument();
  });

  it("scrubs pcalc_last_beacon on 0ms panic camouflage and never persists umkhuseli_active_disguise", () => {
    localStorage.setItem("pcalc_last_beacon", JSON.stringify({ latitude: -26.2, longitude: 28.0 }));
    render(<App />);

    expect(localStorage.getItem("umkhuseli_active_disguise")).toBeNull();
    expect(DISGUISE_STORAGE_KEY).toBe("pcalc_display_profile");

    const amountInput = screen.getByLabelText(/Purchase Amount/i);
    fireEvent.change(amountInput, { target: { value: "8426" } });
    fireEvent.submit(amountInput.closest("form")!);

    fireEvent.click(screen.getByRole("button", { name: /Panic Hide/i }));
    expect(localStorage.getItem("pcalc_last_beacon")).toBeNull();
  });

  it("enforces hardened security headers, SW no-cache headers, and safe rewrite ordering in root and web vercel.json without deprecated X-XSS-Protection", () => {
    for (const relPath of ["../vercel.json", "vercel.json"]) {
      const vercelPath = path.resolve(process.cwd(), relPath);
      const vercelConfig = JSON.parse(fs.readFileSync(vercelPath, "utf-8"));
      const headerMap = Object.fromEntries(
        vercelConfig.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value])
      );

      expect(headerMap["X-Frame-Options"]).toBe("DENY");
      expect(headerMap["X-Content-Type-Options"]).toBe("nosniff");
      expect(headerMap["Referrer-Policy"]).toBe("no-referrer");
      expect(headerMap["Strict-Transport-Security"]).toContain("max-age=31536000");
      expect(headerMap["Cross-Origin-Opener-Policy"]).toBe("same-origin-allow-popups");
      expect(headerMap["Permissions-Policy"]).toContain("geolocation=(self)");
      expect(headerMap["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
      expect(headerMap["Content-Security-Policy"]).toContain("object-src 'none'");
      expect(headerMap["X-XSS-Protection"]).toBeUndefined();

      const swRule = vercelConfig.headers.find((r: { source: string }) => r.source === "/sw.js");
      expect(swRule).toBeDefined();
      const swHeaders = Object.fromEntries(
        swRule.headers.map((h: { key: string; value: string }) => [h.key, h.value])
      );
      expect(swHeaders["Cache-Control"]).toContain("no-cache");
      expect(swHeaders["Service-Worker-Allowed"]).toBe("/");

      const rewrites = vercelConfig.rewrites as Array<{ source: string; destination: string }>;
      const apiIdx = rewrites.findIndex((rw) => rw.source === "/api/(.*)");
      const swIdx = rewrites.findIndex((rw) => rw.source === "/sw.js");
      const catchAllIdx = rewrites.findIndex((rw) => rw.source === "/(.*)");
      expect(apiIdx).toBeGreaterThanOrEqual(0);
      expect(swIdx).toBeGreaterThanOrEqual(0);
      expect(catchAllIdx).toBeGreaterThan(apiIdx);
      expect(catchAllIdx).toBeGreaterThan(swIdx);
    }
  });
});
