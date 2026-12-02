/*
 * Regenerates the README screenshots in docs/screenshots/.
 *
 *   npm run build && npm run screenshots
 *
 * Needs Playwright with Chromium (`npm i -D playwright && npx playwright install chromium`).
 * Only the bundled demo track is shown; requests to other hosts are blocked so
 * the screenshots don't depend on the network.
 */
const { spawn } = require("node:child_process");
const path = require("node:path");
const { chromium, devices } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "docs", "screenshots");
const PORT = 4173;
const APP_URL = `http://localhost:${PORT}/`;

async function waitForServer(url, tries = 50) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Server at ${url} did not start`);
}

async function openPlayer(browser, contextOptions) {
  const context = await browser.newContext(contextOptions);
  await context.route("**/*", (route) => {
    const host = new URL(route.request().url()).hostname;
    return host === "localhost" || host.endsWith("fonts.googleapis.com") || host.endsWith("fonts.gstatic.com")
      ? route.continue()
      : route.abort();
  });
  const page = await context.newPage();
  await page.goto(APP_URL);
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

/** Jump to a lyric line, play from there, then pause mid-line. */
async function showLine(page, text, playFor = 1800) {
  await page.getByRole("button", { name: text }).click();
  await page.waitForTimeout(playFor);
  await page.keyboard.press("k");
  await page.mouse.move(2, 2);
  await page.waitForTimeout(900); // let the scroll and transitions settle
}

(async () => {
  const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], {
    cwd: ROOT,
    stdio: "ignore",
  });
  try {
    await waitForServer(APP_URL);
    const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });

    const desktop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" };

    let { context, page } = await openPlayer(browser, desktop);
    await showLine(page, "Keep on driving till the morning comes");
    await page.screenshot({ path: path.join(OUT, "player.png") });

    await page.keyboard.press("q");
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "playlist.png") });
    await context.close();

    ({ context, page } = await openPlayer(browser, { ...devices["iPhone 13"] }));
    await showLine(page, "Hold the wheel, let the night roll by");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "mobile.png"), fullPage: true });
    await context.close();

    await browser.close();
    console.log(`Screenshots written to ${path.relative(ROOT, OUT)}/`);
  } finally {
    server.kill();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
