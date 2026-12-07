import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { calculateMunicipalUnits, MUNICIPAL_TARIFFS } from "../services/tariffs/municipalTariffEngine";

describe("PWA Manifest Quality & Offline Loadshedding Resilience (QA)", () => {
  const originalOnLine = navigator.onLine;

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: originalOnLine,
    });
  });

  it("verifies vite.config.ts PWA manifest has neutral shortcuts, orientation any, and split any/maskable icons", () => {
    const viteCfg = fs.readFileSync(path.resolve(process.cwd(), "vite.config.ts"), "utf-8");

    expect(viteCfg).toContain("orientation: 'any'");
    expect(viteCfg).toContain("purpose: 'any'");
    expect(viteCfg).toContain("purpose: 'maskable'");
    expect(viteCfg).toContain("url: '/?diag=meter-sync'");
    expect(viteCfg).toContain("url: '/?diag=support-desk'");
    expect(viteCfg).not.toContain("covert_sos");
    expect(viteCfg).not.toContain("distress_hotline");
    expect(viteCfg).not.toContain("purpose: 'any maskable'");
  });

  it("verifies index.html contains mobile-web-app-capable and no-referrer metadata", () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf-8");

    expect(html).toContain('name="mobile-web-app-capable" content="yes"');
    expect(html).toContain('name="apple-mobile-web-app-capable" content="yes"');
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).toContain("PowerCalc SA");
  });

  it("computes all 6 municipal electricity tariffs deterministically when browser is offline", () => {
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });

    for (const muni of MUNICIPAL_TARIFFS) {
      const calc = calculateMunicipalUnits(muni.id, 150);
      expect(calc.unitsKwh).toBeGreaterThan(0);
      expect(calc.vat).toBeCloseTo((150 * 0.15) / 1.15, 4);
      expect(calc.net + calc.vat).toBeCloseTo(150, 4);
    }
  });
});
