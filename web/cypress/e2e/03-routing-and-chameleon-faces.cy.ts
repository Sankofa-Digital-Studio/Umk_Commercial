describe("Routing & Chameleon Multi-Face Architecture", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.setDeviceProfile("ios");
  });

  it("renders all 4 Chameleon facades via ?face=1..4", () => {
    cy.visit("/?face=1");
    cy.contains("Prepaid Electricity Portal").should("be.visible");

    cy.visit("/?face=2");
    cy.contains(/Coco Bongo Beats/i).should("be.visible");

    cy.visit("/?face=3");
    cy.contains(/Daily Verse SA/i).should("be.visible");

    cy.visit("/?face=4");
    cy.get('[data-testid="android-clock-widget"]').should("be.visible");
    cy.get('input[placeholder*="Search Google or type URL"]').should("be.visible");
  });

  it("routes ?diag=support-desk to Safe Haven SOS tab and scrubs URL query parameters", () => {
    cy.visit("/?diag=support-desk");
    cy.contains(/Safe Haven Active/i).should("be.visible");
    cy.contains(/EMERGENCY DISTRESS BEACON/i).should("be.visible");
    cy.location("search").should("eq", "");
  });

  it("routes ?track=<invalid> to Guardian Tracker in fail-closed unverified state", () => {
    cy.visit("/?track=invalid-token-check");
    cy.contains("Prepaid Electricity Portal").should("not.exist");
    cy.contains(/Safe Haven Active/i).should("not.exist");
  });
});
