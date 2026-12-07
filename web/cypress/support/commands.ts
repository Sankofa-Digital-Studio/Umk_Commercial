export type DeviceProfile = "android" | "ios" | "tablet" | "desktop";

const DEVICE_VIEWPORTS: Record<DeviceProfile, [number, number]> = {
  android: [360, 800],
  ios: [390, 844],
  tablet: [768, 1024],
  desktop: [1440, 900],
};

declare global {
  namespace Cypress {
    interface Chainable {
      setDeviceProfile(profile: DeviceProfile): Chainable<void>;
      assertNoHorizontalOverflow(): Chainable<void>;
    }
  }
}

Cypress.Commands.add("setDeviceProfile", (profile: DeviceProfile) => {
  const [width, height] = DEVICE_VIEWPORTS[profile];
  cy.viewport(width, height);
});

Cypress.Commands.add("assertNoHorizontalOverflow", () => {
  cy.window().then((win) => {
    const docWidth = win.document.documentElement.scrollWidth;
    expect(docWidth).to.be.at.most(win.innerWidth + 1);
  });
});
