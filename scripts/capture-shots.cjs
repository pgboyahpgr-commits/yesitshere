// Temporary: capture README screenshots from the local dev server.
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const BASE = "https://yesitshere.vercel.app";
const OUT = path.join(__dirname, "..", "docs", "screenshots");
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    args: ["--hide-scrollbars", "--force-color-profile=srgb"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1100 },
    deviceScaleFactor: 1.5,
    colorScheme: "light",
  });

  async function shot(name, url, prepare) {
    await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    if (prepare) await prepare();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, name), fullPage: false });
    console.log("saved", name);
  }

  await shot("feed.png", "/feed", async () => {
    await page.getByText("Milo slipped his lead", { exact: false }).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(800);
  });

  await shot("proof-room.png", "/proof/wallet-cedar", async () => {
    await page.getByText("PROOF ROOM", { exact: false }).first().waitFor({ timeout: 30000 });
    await page.getByText("Recorded statements", { exact: false }).first().waitFor({ timeout: 30000 });
    const run = page.getByRole("button", { name: /run the evidence review|re-run review/i });
    if (await run.count()) {
      await run.first().click();
      await page.waitForTimeout(3000);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  await shot("settings.png", "/settings", async () => {
    await page.getByText("bring your own key", { exact: false }).waitFor({ timeout: 20000 });
    await page.waitForTimeout(1500);
  });

  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
