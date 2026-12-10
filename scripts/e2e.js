// End-to-end functional check: create a found report through the composer,
// confirm it appears in the feed, persists across a reload and is stored.
const { chromium } = require("playwright-core");

const BASE = process.argv[2] || "http://127.0.0.1:3200";

(async () => {
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto(BASE + "/feed", { waitUntil: "load" });
  await page.waitForTimeout(1200);

  const title = "Blue umbrella left on the 14 bus";
  await page.getByRole("button", { name: /Report an item/i }).first().click();
  await page.waitForTimeout(400);

  await page.getByRole("button", { name: "I found something" }).click();
  await page.getByPlaceholder("e.g. Camera found by the flower stall").fill(title);
  await page
    .getByPlaceholder("Colour, size, what makes it recognisable")
    .fill("Navy compact umbrella with a wooden handle, left on the seat by the back door. Keeping the handle detail private for the owner.");
  await page.getByPlaceholder("Landmark, street or area").fill("Route 14 · east end");

  const questions = page.getByPlaceholder("What colour is the card inside?");
  const secondQuestion = page.getByPlaceholder("What initials are embossed inside?");
  const answers = page.getByPlaceholder("Only the owner knows");
  await questions.nth(0).fill("What is engraved on the handle?");
  await answers.nth(0).fill("the letters RK");
  await secondQuestion.fill("What colour is the tie strap?");
  await answers.nth(1).fill("mustard yellow");

  await page.getByRole("button", { name: /Post to the neighbourhood/i }).click();
  await page.waitForTimeout(1200);

  const feedHasPost = await page.getByText(title, { exact: false }).count();
  const stored = await page.evaluate(() => {
    const raw = localStorage.getItem("yesitshere.state.v1");
    if (!raw) return null;
    const state = JSON.parse(raw);
    const post = state.posts.find((entry) => entry.title === "Blue umbrella left on the 14 bus");
    return post ? { id: post.id, clues: post.clues.length, status: post.status } : null;
  });

  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1200);
  const persisted = await page.getByText(title, { exact: false }).count();

  // The proof room for the new post should render.
  await page.goto(BASE + "/proof/" + (stored ? stored.id : "missing"), { waitUntil: "load" });
  await page.waitForTimeout(1000);
  const proofHeading = await page.getByText(/Recorded statements/i).count();

  console.log(
    JSON.stringify(
      { feedHasPost, stored, persisted, proofHeading, errors: [...new Set(errors)].slice(0, 5) },
      null,
      2,
    ),
  );
  await page.close();
  await browser.close();
})();
