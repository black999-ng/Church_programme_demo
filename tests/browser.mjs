import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:5000";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await fs.mkdir("test-results", { recursive: true });
const settled = async () => {
  await expect(page.locator(".route-page")).toHaveCSS("opacity", "1");
  await page.evaluate(() => document.fonts.ready);
};
try {
  await page.goto(base);
  await settled();
  await expect(page.locator(".hero-actions").locator("..")).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(page.locator(".event-row")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Gather in faith. Grow in grace." }),
  ).toBeVisible();
  await page.evaluate(() => (window.__navigationMarker = "persistent-shell"));
  await page
    .locator('nav[aria-label="Main navigation"]')
    .getByRole("link", { name: "Programme", exact: true })
    .click();
  await expect(page).toHaveURL(base + "/programme");
  await settled();
  await expect(page.locator(".event-row")).toHaveCount(8);
  expect(await page.evaluate(() => window.__navigationMarker)).toBe(
    "persistent-shell",
  );
  await page
    .getByRole("button", {
      name: "View details for Welcome & opening prayer",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Welcome & opening prayer" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save this moment", exact: true })
    .click();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Saved", exact: false })
    .filter({ hasText: "Saved" })
    .click();
  await expect(page.locator(".event-row")).toHaveCount(1);
  await page.reload();
  await settled();
  await expect(
    page.getByRole("button", {
      name: "Unsave Welcome & opening prayer",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Search programme", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Search events" }).fill("choir");
  await expect(page.locator(".event-row")).toHaveCount(1);
  await page
    .getByRole("textbox", { name: "Search events" })
    .fill("not-a-real-moment");
  await expect(
    page.getByRole("heading", { name: "No moments found." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "View all moments", exact: false })
    .click();
  await page.getByRole("button", { name: "Grid view", exact: true }).click();
  await expect(page.locator(".event-list")).toHaveClass(/grid-view/);
  await page.getByRole("button", { name: "List view", exact: true }).click();
  let download = page.waitForEvent("download");
  await page
    .getByRole("link", { name: "Download programme", exact: false })
    .click();
  await (await download).saveAs("test-results/programme.pdf");
  expect(
    (await fs.readFile("test-results/programme.pdf")).subarray(0, 4).toString(),
  ).toBe("%PDF");
  download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Add to calendar", exact: true })
    .click();
  await (await download).saveAs("test-results/service.ics");
  expect(await fs.readFile("test-results/service.ics", "utf8")).toContain(
    "BEGIN:VCALENDAR",
  );
  await page
    .locator('nav[aria-label="Main navigation"]')
    .getByRole("link", { name: "About", exact: true })
    .click();
  await settled();
  await expect(
    page.getByRole("heading", { name: "Rooted in Christ. Growing in love." }),
  ).toBeVisible();
  await expect(page.locator(".event-row")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(base + "/programme");
  await settled();
  await expect(page.locator(".event-row")).toHaveCount(8);
  await page.goto(base + "/community");
  await settled();
  await page
    .getByRole("button", { name: "Find your next step" })
    .first()
    .click();
  await expect(page.locator("#opportunity-worship")).toBeVisible();
  await page.goto(base + "/visit");
  await settled();
  await page
    .getByRole("button", { name: "Where is the church, and is it accessible?" })
    .click();
  await expect(page.locator("#faq-3")).toContainText("confirmed address");
  await page
    .getByRole("button", { name: "Check the service time", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Check the service time", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const audits = {};
  for (const route of [
    "/",
    "/programme",
    "/about",
    "/community",
    "/visit",
    "/admin/upload",
  ]) {
    const response = await page.goto(base + route);
    expect(response.status()).toBe(200);
    await settled();
    // Reveal scroll-triggered content before auditing or capturing the full page.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 550) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 70));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(700);
    await page.screenshot({
      path:
        "test-results/" +
        (route === "/" ? "home" : route.replaceAll("/", "-").slice(1)) +
        ".png",
      fullPage: true,
    });
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    audits[route] = result.violations;
    for (const width of [360, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        .toBe(true);
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await settled();
  await page
    .getByRole("button", { name: "Toggle navigation", exact: true })
    .click();
  await expect(page.locator(".main-nav")).toHaveClass(/open/);
  await page
    .locator(".main-nav")
    .getByRole("link", { name: "Community", exact: true })
    .click();
  await expect(page).toHaveURL(base + "/community");
  await settled();
  await expect(page.locator(".main-nav")).not.toHaveClass(/open/);
  await page.screenshot({
    path: "test-results/community-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/admin/upload");
  await settled();
  await page.locator("#workbook").setInputFiles({
    name: "bad.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.getByRole("alert")).toContainText(".xlsx");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page
    .getByLabel("Admin password", { exact: true })
    .fill("wrong-test-password");
  await page.locator("#workbook").setInputFiles("data/program.xlsx");
  await page
    .getByRole("button", { name: "Publish programme", exact: false })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Incorrect admin password",
  );
  await page.goto(base + "/programme");
  await settled();
  await page
    .getByRole("button", { name: "Notification settings", exact: true })
    .click();
  await expect(page.locator(".modal-inner")).toHaveCSS("opacity", "1");
  audits["notification-dialog"] = (
    await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()
  ).violations;
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".grace-field canvas")).toHaveCount(0);
  await fs.writeFile(
    "test-results/accessibility.json",
    JSON.stringify(audits, null, 2),
  );
  for (const [route, issues] of Object.entries(audits)) {
    console.log(
      route,
      "axe violations:",
      issues.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })),
    );
    expect(issues).toEqual([]);
  }
  expect(errors).toEqual([]);
  // Controlled browser API mock verifies scheduling, not physical OS delivery.
  const nc = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const np = await nc.newPage();
  const moment = {
    id: "notification-fixture",
    date: new Date().toISOString().slice(0, 10),
    time: new Date(Date.now() + 8 * 60000).toISOString(),
    time_str: "test",
    event: "Cross-page reminder test",
    details: "Browser-only fixture",
    more_details: "",
  };
  await np.route("**/events.json", (route) =>
    route.fulfill({ json: [moment] }),
  );
  await np.addInitScript(() => {
    let permission =
      localStorage.getItem("alheri-reminders") === "on" ? "granted" : "default";
    window.__notifications = [];
    window.Notification = class {
      static get permission() {
        return permission;
      }
      static async requestPermission() {
        permission = "granted";
        return permission;
      }
      constructor(title, options) {
        window.__notifications.push({ title, options });
      }
    };
  });
  await np.clock.install();
  await np.goto(base);
  await expect(np.locator(".route-page")).toHaveCSS("opacity", "1");
  await np
    .getByRole("button", { name: "Notification settings", exact: true })
    .click();
  await np
    .getByRole("switch", { name: "Service notifications", exact: true })
    .click();
  await expect(
    np.getByRole("switch", { name: "Service notifications", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await np
    .getByRole("switch", { name: "Notification sound", exact: true })
    .click();
  await expect(
    np.getByRole("switch", { name: "Notification sound", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await np
    .getByRole("button", { name: "Test notification ping", exact: true })
    .click();
  await expect
    .poll(() => np.evaluate(() => window.__notifications.length))
    .toBe(1);
  await np.keyboard.press("Escape");
  await np
    .locator('nav[aria-label="Main navigation"]')
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(np).toHaveURL(base + "/about");
  await np.clock.fastForward(190000);
  await expect
    .poll(() =>
      np.evaluate(
        () =>
          window.__notifications.filter(
            (n) => n.title === "Coming up at Alheri",
          ).length,
      ),
    )
    .toBe(1);
  await np
    .locator('nav[aria-label="Main navigation"]')
    .getByRole("link", { name: "Community", exact: true })
    .click();
  await np.clock.fastForward(30000);
  expect(
    await np.evaluate(
      () =>
        window.__notifications.filter((n) => n.title === "Coming up at Alheri")
          .length,
    ),
  ).toBe(1);
  await np.reload();
  await np
    .getByRole("button", { name: "Notification settings", exact: true })
    .click();
  await expect(
    np.getByRole("switch", { name: "Service notifications", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(
    np.getByRole("switch", { name: "Notification sound", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  expect(await np.evaluate(() => window.__notifications.length)).toBe(0);
  await np.keyboard.press("Escape");
  await np
    .getByRole("button", { name: "Notification settings", exact: true })
    .click();
  await np
    .getByRole("switch", { name: "Service notifications", exact: true })
    .click();
  await expect(
    np.getByRole("switch", { name: "Service notifications", exact: true }),
  ).toHaveAttribute("aria-checked", "false");
  await nc.close();
  for (const state of ["denied", "unsupported"]) {
    const fallbackContext = await browser.newContext();
    const fallbackPage = await fallbackContext.newPage();
    await fallbackPage.addInitScript((state) => {
      if (state === "unsupported") delete window.Notification;
      else
        window.Notification = class {
          static permission = "denied";
          static async requestPermission() {
            return "denied";
          }
        };
    }, state);
    await fallbackPage.goto(base);
    await fallbackPage
      .getByRole("button", { name: "Notification settings", exact: true })
      .click();
    await fallbackPage
      .getByRole("switch", { name: "Service notifications", exact: true })
      .click();
    await expect(
      fallbackPage.getByRole("switch", {
        name: "Service notifications",
        exact: true,
      }),
    ).toHaveAttribute("aria-checked", "false");
    await expect(fallbackPage.locator(".settings-feedback")).toContainText(
      state === "denied" ? "blocked" : "not supported",
    );
    await fallbackContext.close();
  }
  console.log(
    "PASS: separate routes, browser history, direct URLs, event flows, downloads, admin validation, visit checklist/FAQ, mobile menu, overflow, reduced motion, accessibility, simulated cross-page notifications, sound test, preference persistence and reminder deduplication.",
  );
} finally {
  await browser.close();
}
