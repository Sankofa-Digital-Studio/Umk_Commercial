import type { DeviceProfile } from "../support/commands";

const PROFILES: DeviceProfile[] = ["android", "ios", "tablet", "desktop"];

describe("UAT-COMP & UAT-FTU: Cold-Start Stealth & Municipal Utility Across All Devices", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  PROFILES.forEach((profile) => {
    it(`[${profile.toUpperCase()}] loads PowerCalc SA cleanly with zero safety leakage, zero overflow, and accurate R30/R200 math`, () => {
      cy.setDeviceProfile(profile);
      cy.visit("/");

      cy.contains("Prepaid Electricity Portal").should("be.visible");
      cy.contains(/Safety Briefing/i).should("not.exist");
      cy.contains(/Distress Codes/i).should("not.exist");
      cy.contains(/Distress Numbers Guide/i).should("not.exist");
      cy.contains(/Quick Exit/i).should("not.exist");
      cy.get("body").invoke("text").should("not.match", /umkhuseli/i);

      cy.assertNoHorizontalOverflow();

      // Everyday R30 purchase must calculate normally and NEVER trigger duress
      cy.get("#amountInput").clear().type("30");
      cy.contains("button", /Calculate Units & Generate Token/i).click();
      cy.contains("11.8").should("be.visible");
      cy.contains(/STS DIAGNOSTIC — ERROR 30/i).should("not.exist");

      // Preset R500 & 20-digit STS token generation
      cy.contains("button", "R500").click();
      cy.contains("button", /Calculate Units & Generate Token/i).click();
      cy.contains("195.8").should("be.visible");
      cy.contains("SAMPLE STS RECHARGE TOKEN")
        .next()
        .invoke("text")
        .should("match", /^\d{4} \d{4} \d{4} \d{4} \d{4}$/);

      // Switch utility tab
      cy.get("#utility-tab-water").click();
      cy.contains(/Water/i).should("be.visible");
    });
  });
});
