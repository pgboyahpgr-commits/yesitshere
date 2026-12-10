// Captures the README screenshots from a production build over CDP.
// Usage: node scripts/shots.js [baseUrl]
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "http://127.0.0.1:3200";
const OUT = path.join(process.cwd(), "docs", "screenshots");
fs.mkdirSync(OUT, { recursive: true });

const shots = [
  { route: "/", file: "home", width: 1440, height: 1000, fullPage: false },
  { route: "/feed", file: "feed", width: 1440, height: 1180, fullPage: false },
  { route: "/feed", file: "feed-mobile", width: 390, height: 844, fullPage: false, mobile: true },
  { route: "/feed", file: "feed-dark", width: 1440, height: 1180, fullPage: false, dark: true },
  { route: "/item/milo-found", file: "item", width: 1440, height: 1100, fullPage: false },
  { route: "/matches", file: "matches", width: 1440, height: 1050, fullPage: false },
  { route: "/settings", file: "settings", width: 1440, height: 1050, fullPage: false },
  { route: "/proof/wallet-cedar", file: "proof-room", width: 1440, height: 1850, fullPage: false, runReview: true },
  { route: "/about", file: "about", width: 1440, height: 950, fullPage: false },
  { route: "/definitely-not-a-page", file: "404", width: 1440, height: 950, fullPage: false },
];

(async () => {
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addInitScript(() => {
    try {
      const current = JSON.parse(localStorage.getItem("yesitshere.state.v1") || "{}");
      current.settings = {
        ...(current.settings || {}),
        theme: "light",
        ai: (current.settings || {}).ai || { enabled: false, provider: "gemini", model: "gemini-2.5-flash", apiKey: "" },
      };
      localStorage.setItem("yesitshere.state.v1", JSON.stringify(current));
    } catch {
      /* ignore */
    }
  });

  for (const shot of shots) {
    const page = await context.newPage();
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.goto(BASE + shot.route, { waitUntil: "load", timeout: 45000 });
    await page.waitForTimeout(1400);

    if (shot.runReview) {
      const button = page.getByRole("button", { name: /Run the evidence review/i });
      if (await button.count()) {
        await button.first().click();
        await page.waitForTimeout(1200);
      }
    }

    if (shot.dark) {
      const currentTheme = await page.evaluate(() => document.documentElement.dataset.theme);
      if (currentTheme !== "dark") {
        const toggle = page.getByRole("button", { name: /Switch to (light|dark) theme/i });
        if (await toggle.count()) {
          await toggle.first().click();
          await page.waitForTimeout(600);
        }
      }
    }

    await page.screenshot({
      path: path.join(OUT, shot.file + ".jpg"),
      type: "jpeg",
      quality: 82,
      fullPage: shot.fullPage,
    });
    console.log("shot", shot.file);
    await page.close();
  }

  await browser.close();
})();
