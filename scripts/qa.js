// Responsive + theme QA over CDP. Usage:
//   node scripts/qa.js "/feed,/proof/wallet-cedar" 1440,390 light
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://127.0.0.1:3200";
const routeArg = process.argv[2] || "/feed";
const widthArg = process.argv[3] || "1440,390";
const theme = process.argv[4] || "light";
const OUT = path.join(process.env.TEMP || ".", "opencode", "qa-" + theme);
fs.mkdirSync(OUT, { recursive: true });

const routes = routeArg.split(",");
const widths = widthArg.split(",").map(Number);

(async () => {
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addInitScript((themeName) => {
    try {
      const current = JSON.parse(localStorage.getItem("yesitshere.state.v1") || "{}");
      current.settings = { ...(current.settings || {}), theme: themeName, ai: (current.settings || {}).ai || { enabled: false, provider: "gemini", model: "gemini-2.5-flash", apiKey: "" } };
      localStorage.setItem("yesitshere.state.v1", JSON.stringify(current));
    } catch {
      /* ignore */
    }
  }, theme);

  const report = [];
  for (const route of routes) {
    for (const width of widths) {
      const page = await context.newPage();
      const errors = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text().slice(0, 200));
      });
      page.on("pageerror", (error) => errors.push("PAGEERROR " + error.message.slice(0, 200)));
      await page.setViewportSize({ width, height: width < 500 ? 900 : 1100 });
      await page.goto(BASE + route, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(1100);

      const currentTheme = await page.evaluate(() => document.documentElement.dataset.theme);
      if (currentTheme !== theme) {
        const toggle = page.getByRole("button", { name: /Switch to (light|dark) theme/i });
        if (await toggle.count()) {
          await toggle.first().click();
          await page.waitForTimeout(500);
        }
      }

      const metrics = await page.evaluate(() => {
        const de = document.documentElement;
        const offenders = [];
        if (de.scrollWidth > de.clientWidth + 1) {
          for (const el of document.querySelectorAll("body *")) {
            const rect = el.getBoundingClientRect();
            if (rect.right > de.clientWidth + 2 || rect.left < -2) {
              if (getComputedStyle(el).position === "fixed") continue;
              offenders.push(
                el.tagName.toLowerCase() +
                  (typeof el.className === "string" && el.className
                    ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
                    : ""),
              );
            }
          }
        }
        return {
          scrollWidth: de.scrollWidth,
          clientWidth: de.clientWidth,
          overflow: de.scrollWidth > de.clientWidth + 1,
          offenders: [...new Set(offenders)].slice(0, 8),
          theme: de.dataset.theme,
          posts: document.querySelectorAll("article.post").length,
        };
      });

      const name = `${(route.replace(/[^a-z0-9]+/gi, "_") || "home").replace(/^_/, "")}-${width}.png`;
      await page.screenshot({ path: path.join(OUT, name), fullPage: width >= 900 });
      report.push({ route, width, ...metrics, errors: [...new Set(errors)].slice(0, 5) });
      await page.close();
    }
  }

  await browser.close();
  console.log(JSON.stringify(report, null, 2));
})();
