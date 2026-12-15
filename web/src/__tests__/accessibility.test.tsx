import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import axe from "axe-core";
import { MunicipalPrepaidCalculator } from "../components/MunicipalPrepaidCalculator";
import { StsError30Terminal } from "../components/calculator/StsError30Terminal";
import { SafeHavenDashboard } from "../components/SafeHavenDashboard";

vi.mock("../services/supabase", () => ({
  dispatchServerSos: vi.fn().mockResolvedValue({ success: true }),
  vaultIncident: vi.fn().mockResolvedValue({ success: true }),
  getOrCreateAnonymousSession: vi.fn().mockResolvedValue({
    access_token: "mock-token",
    user: { id: "a11y-test-user" },
  }),
  isSupabaseConfigured: false,
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      signInAnonymously: vi.fn().mockResolvedValue({ data: { session: { access_token: "mock-token" } } }),
    },
  },
}));

async function assertNoSeriousAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // JSDOM does not compute CSS background/color contrast reliably
      "color-contrast": { enabled: false },
    },
  });
  const blocking = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious"
  );
  expect(
    blocking,
    blocking.map((v) => `${v.id} (${v.impact}): ${v.help}`).join("\n")
  ).toHaveLength(0);
}

describe("WCAG 2.2 AA Accessibility & Keyboard Ergonomics", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("MunicipalPrepaidCalculator passes axe-core critical/serious accessibility checks", async () => {
    const { container } = render(
      <MunicipalPrepaidCalculator
        onUnlockSafeHaven={vi.fn()}
        onDuressTrigger={vi.fn()}
      />
    );
    await assertNoSeriousAxeViolations(container);
  }, 20000);

  it("exposes skip link, semantic landmarks, and WAI-ARIA tablist with ArrowRight/ArrowLeft keyboard navigation", () => {
    render(
      <MunicipalPrepaidCalculator
        onUnlockSafeHaven={vi.fn()}
        onDuressTrigger={vi.fn()}
      />
    );

    const skipLink = screen.getByRole("link", { name: /Skip to calculator/i });
    expect(skipLink).toHaveAttribute("href", "#main-calculator");
    expect(document.getElementById("main-calculator")?.tagName).toBe("MAIN");

    const tablist = screen.getByRole("tablist", { name: /Municipal utility sections/i });
    expect(tablist).toBeInTheDocument();

    const elecTab = screen.getByRole("tab", { name: /Electricity Vending & STS/i });
    const waterTab = screen.getByRole("tab", { name: /Water Conservation & Tariffs/i });
    expect(elecTab).toHaveAttribute("aria-selected", "true");
    expect(waterTab).toHaveAttribute("aria-selected", "false");

    fireEvent.keyDown(elecTab, { key: "ArrowRight" });
    expect(waterTab).toHaveAttribute("aria-selected", "true");
    expect(elecTab).toHaveAttribute("aria-selected", "false");
  });

  it("renders 44px+ mobile touch targets on quick-amount presets and reduced-motion classes on animations", () => {
    const { container } = render(
      <MunicipalPrepaidCalculator
        onUnlockSafeHaven={vi.fn()}
        onDuressTrigger={vi.fn()}
      />
    );

    const preset50 = screen.getByRole("button", { name: "R50" });
    expect(preset50.className).toContain("min-h-[44px]");
    expect(container.innerHTML).toContain("motion-reduce:animate-none");
  });

  it("StsError30Terminal modal passes axe-core critical/serious checks when open", async () => {
    const { container } = render(
      <StsError30Terminal
        isOpen
        onClose={vi.fn()}
        meterNumber="04182948192"
        municipalityName="Eskom Direct Residential"
      />
    );
    await assertNoSeriousAxeViolations(container);
  }, 20000);

  it("SafeHavenDashboard passes axe-core critical/serious checks", async () => {
    const { container } = render(
      <SafeHavenDashboard onPanicLock={vi.fn()} />
    );
    await assertNoSeriousAxeViolations(container);
  }, 20000);
});
