describe("WCAG 2.2 AA Accessibility, Keyboard Navigation & PWA Manifest QA", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("provides semantic landmarks, accessible form labels, skip link, and ArrowRight tablist navigation", () => {
    cy.setDeviceProfile("desktop");
    cy.visit("/");

    cy.get('a[href="#main-calculator"]').should("exist");
    cy.get("main#main-calculator").should("exist");
    cy.get("header").should("exist");
    cy.get("footer").should("exist");

    cy.get('label[for="muniSelect"]').should("exist");
    cy.get('label[for="meterNumberInput"]').should("exist");
    cy.get('label[for="amountInput"]').should("exist");

    cy.get("#utility-tab-electricity")
      .focus()
      .should("have.attr", "aria-selected", "true")
      .trigger("keydown", { key: "ArrowRight" });
    cy.get("#utility-tab-water").should("have.attr", "aria-selected", "true");
  });

  it("enforces 44px+ mobile touch targets on quick-amount presets", () => {
    cy.setDeviceProfile("android");
    cy.visit("/");

    cy.contains("button", "R50")
      .invoke("outerHeight")
      .should("be.at.least", 44);
  });

  it("serves hardened manifest.webmanifest without covert_sos or distress_hotline leaks", () => {
    cy.request("/manifest.webmanifest").then((res) => {
      expect(res.status).to.eq(200);
      const raw = typeof res.body === "string" ? res.body : JSON.stringify(res.body);
      expect(raw).to.include("PowerCalc SA");
      expect(raw).to.include("diag=meter-sync");
      expect(raw).to.include("diag=support-desk");
      expect(raw).not.to.include("covert_sos");
      expect(raw).not.to.include("distress_hotline");
    });
  });
});
