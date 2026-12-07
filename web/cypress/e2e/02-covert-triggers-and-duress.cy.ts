describe("UAT-SURV: Covert Unlock, Mathematically Coherent Duress (9999) & 0ms Panic Scrub", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.setDeviceProfile("android");
    cy.visit("/");
  });

  it("unlocks Safe Haven via PIN 8426 and locks back to decoy in 0ms on Escape key", () => {
    cy.get("#amountInput").clear().type("8426");
    cy.contains("button", /Calculate Units & Generate Token/i).click();

    cy.contains(/Safe Haven Active/i).should("be.visible");
    cy.contains("Prepaid Electricity Portal").should("not.exist");

    cy.get("body").type("{esc}");
    cy.contains("Prepaid Electricity Portal").should("be.visible");
    cy.contains(/Safe Haven Active/i).should("not.exist");
    cy.window().then((win) => {
      expect(win.localStorage.getItem("pcalc_last_beacon")).to.be.null;
      expect(win.localStorage.getItem("umkhuseli_active_disguise")).to.be.null;
    });
  });

  it("unlocks Safe Haven via triple-tap on the Municipal Verification Shield", () => {
    const shield = cy.get('[title="Municipal Verification Shield"]');
    shield.click().click().click();
    cy.contains(/Safe Haven Active/i).should("be.visible");
  });

  it("triggers Error 30 terminal and coherent R200 receipt on duress PIN 9999", () => {
    cy.get("#amountInput").clear().type("9999");
    cy.contains("button", /Calculate Units & Generate Token/i).click();

    cy.contains(/STS DIAGNOSTIC — ERROR 30/i).should("be.visible");
    cy.contains("button", /Acknowledge & Close Diagnostic/i).click();

    cy.contains("78.3").should("be.visible");
    cy.contains("R200").should("be.visible");
    cy.contains("R9999").should("not.exist");
  });

  it("scrubs Safe Haven on background double-tap within 350ms", () => {
    cy.get("#amountInput").clear().type("8426");
    cy.contains("button", /Calculate Units & Generate Token/i).click();
    cy.contains(/Safe Haven Active/i).should("be.visible");

    cy.get('[data-testid="root-panic-container"]').dblclick("topLeft", { force: true });
    cy.contains("Prepaid Electricity Portal").should("be.visible");
  });
});
