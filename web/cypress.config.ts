import { defineConfig } from "cypress";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  e2e: {
    baseUrl: "http://127.0.0.1:4173",
    specPattern: "cypress/e2e/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    video: false,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 8000,
    viewportWidth: 360,
    viewportHeight: 800,
    setupNodeEvents(on) {
      on("after:run", (results) => {
        if (!results || ("status" in results && results.status === "failed")) {
          // Even on failure, attempt to record available summary
        }
        const outDir = path.resolve(currentDir, "cypress/results");
        fs.mkdirSync(outDir, { recursive: true });
        const summary = {
          generatedAt: new Date().toISOString(),
          totalSuites: "totalSuites" in results ? results.totalSuites : 0,
          totalTests: "totalTests" in results ? results.totalTests : 0,
          totalPassed: "totalPassed" in results ? results.totalPassed : 0,
          totalFailed: "totalFailed" in results ? results.totalFailed : 0,
          totalDuration: "totalDuration" in results ? results.totalDuration : 0,
          browserName: "browserName" in results ? results.browserName : "electron",
          runs: "runs" in results
            ? results.runs.map((r) => ({
                spec: r.spec.relative,
                stats: r.stats,
              }))
            : [],
        };
        fs.writeFileSync(
          path.join(outDir, "latest-report.json"),
          JSON.stringify(summary, null, 2),
          "utf-8"
        );
      });
    },
  },
});
