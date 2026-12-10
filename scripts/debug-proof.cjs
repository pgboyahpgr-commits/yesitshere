const { chromium } = require("playwright-core");
const path = require("path");
(async () => {
  const browser = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.on("console", (m) => console.log("CONSOLE", m.type(), m.text().slice(0, 300)));
  page.on("pageerror", (e) => console.log("PAGEERROR", String(e).slice(0, 500)));
  page.on("requestfailed", (r) => console.log("REQFAIL", r.url(), r.failure()?.errorText));
  await page.goto("http://127.0.0.1:3100/proof/wallet-cedar", { waitUntil: "networkidle" });
  await page.waitForTimeout(5000);
  const text = await page.locator("main").innerText().catch(() => "no main");
  console.log("BODY:", text.replace(/\s+/g, " ").slice(0, 600));
  await page.screenshot({ path: path.join(process.env.TEMP, "proof-debug.png") });
  await browser.close();
})();
