import { expect, test } from "@playwright/test";
import { createTranslator, testHeading } from "../../src/i18n.js";
import { SITE_NAME, TESTS } from "../../src/lib/tests.js";

const t = createTranslator("en");

/** Collects uncaught errors and console errors so each test can assert a clean page. */
function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

/** Opens a page and waits until its test code has loaded, so the first click or key press is handled. */
async function open(page, path) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/** Largest scroll offset of any element, to prove a test area did not scroll the page. */
const maxScroll = (page) =>
  page.evaluate(() => Math.max(window.scrollY, ...[...document.querySelectorAll("*")].map((element) => element.scrollTop)));

test.describe("every page", () => {
  for (const definition of TESTS) {
    test(`${definition.path} renders its heading and title without errors`, async ({ page }) => {
      const errors = watchErrors(page);
      const response = await page.goto(definition.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(`${definition.seoTitle} | ${SITE_NAME}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(testHeading(t, definition.id));
      await page.waitForTimeout(300);
      expect(errors).toEqual([]);
    });
  }

  test("the homepage shows the popular tests and the sidebar lists them all", async ({ page }) => {
    await open(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(t("home.title"));
    const featured = TESTS.filter((definition) => definition.isFeatured);
    await expect(page.getByRole("link", { name: t("home.open") })).toHaveCount(featured.length);
    for (const definition of TESTS) {
      await expect(page.getByRole("navigation").locator(`a[href="${definition.path}"]`)).toHaveCount(1);
    }
  });

  test("unknown pages return 404 with a way back", async ({ page }) => {
    const response = await page.goto("/not-a-real-test/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(t("notFound.title"));
    await expect(page.getByRole("link", { name: t("notFound.home") })).toHaveAttribute("href", "/");
  });

  test("the www and old workers.dev addresses forward to isdeviceworking.com", async ({ request }) => {
    for (const host of ["www.isdeviceworking.com", "peripheral-lab.anush360.workers.dev"]) {
      const response = await request.get("/mic/", { headers: { host }, maxRedirects: 0 });
      expect(response.status(), host).toBe(308);
      // The slash is re-added by the main domain; forcing it here would break files like /sitemap.xml.
      expect(response.headers().location, host).toBe("https://isdeviceworking.com/mic");
    }
    // The local address is left alone.
    expect((await request.get("/mic/", { maxRedirects: 0 })).status()).toBe(200);
  });

  test("alias addresses redirect permanently to the real test page", async ({ page, request }) => {
    for (const [alias, target] of [["/mic-test/", "/mic/"], ["/mic-check/", "/mic/"], ["/speedtest/", "/speed/"], ["/controller-tester/", "/gamepad/"]]) {
      const response = await request.get(alias, { maxRedirects: 0 });
      expect(response.status(), alias).toBe(308);
      expect(response.headers().location, alias).toBe(target);
    }
    // Without the slash, Next.js adds it first, then the alias rule applies.
    const bare = await request.get("/mic-test", { maxRedirects: 0 });
    expect(bare.headers().location).toBe("/mic-test/");
    await page.goto("/mic-check");
    await expect(page).toHaveURL(/\/mic\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(testHeading(t, "mic"));
  });

  test("the privacy page loads and is linked from the menu", async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, "/");
    await page.getByRole("link", { name: t("app.privacy") }).click();
    await expect(page).toHaveURL(/\/privacy\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy policy");
    expect(errors).toEqual([]);
  });

  test("icons, app manifest and link preview images are served", async ({ page, request }) => {
    for (const path of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/icons/icon-512.png", "/manifest.webmanifest"]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
    for (const path of ["/opengraph-image", "/mic/opengraph-image"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-type"], path).toContain("image/png");
    }
    await page.goto("/mic/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/mic\/opengraph-image/);
  });

  test("responses carry the security headers", async ({ page }) => {
    const response = await page.goto("/mic/");
    const headers = response?.headers() ?? {};
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    // Cloudflare Web Analytics: the beacon script it adds at the edge must be allowed to load and report.
    expect(headers["content-security-policy"]).toMatch(/script-src [^;]*https:\/\/static\.cloudflareinsights\.com/);
    expect(headers["content-security-policy"]).toMatch(/connect-src [^;]*https:\/\/cloudflareinsights\.com/);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["permissions-policy"]).toContain("camera=(self)");
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["strict-transport-security"]).toBe("max-age=31536000");
  });
});

test.describe("navigation and settings", () => {
  test("the sidebar opens a test without a full page reload", async ({ page }) => {
    await open(page, "/");
    await page.evaluate(() => {
      window.__sameDocument = true;
    });
    await page.getByRole("link", { name: "Key chatter" }).click();
    await expect(page).toHaveURL(/\/keyboard-chatter-test\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Keyboard chatter test");
    expect(await page.evaluate(() => window.__sameDocument)).toBe(true);
  });

  test("the chosen theme is remembered after a reload", async ({ page }) => {
    await open(page, "/mic/");
    await page.getByRole("button", { name: "Dark" }).click();
    await page.getByRole("menuitemradio", { name: "Light" }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: "Light" })).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("peripheral-lab:prefs")));
    expect(stored.mode).toBe("light");
  });

  test("feedback validates and confirms without writing to disk", async ({ page }) => {
    // Feedback goes to Web3Forms when the build has a key, otherwise to this site. Both are faked, so nothing is sent.
    let submitted = null;
    const answer = (body) => async (route) => {
      submitted = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body });
    };
    await page.route("**/api/feedback/", answer('{"ok":true}'));
    await page.route("https://api.web3forms.com/**", answer('{"success":true}'));
    await open(page, "/mic/");
    await page.getByRole("button", { name: t("app.feedback") }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: t("feedbackDialog.send") }).click();
    await expect(dialog.getByText(t("feedbackDialog.empty")).first()).toBeVisible();
    await dialog.getByRole("textbox").fill("The DPI test is great");
    await dialog.getByRole("button", { name: t("feedbackDialog.send") }).click();
    await expect(dialog.getByText(t("feedbackDialog.sent")).first()).toBeVisible();
    expect(submitted).toMatchObject({ message: "The DPI test is great", page: "/mic/" });
  });
});

test.describe("keyboard tests", () => {
  test("pressed keys are tracked, and Tab still leaves the test area", async ({ page }) => {
    await open(page, "/keyboard/");
    const surface = page.locator(".keyboard-surface");
    await surface.click();
    await expect(page.locator(".keyboard-prompt")).toHaveCount(0);
    await page.keyboard.press("a");
    await page.keyboard.press("s");
    await page.keyboard.press("d");
    await expect(page.locator(".key.is-tested")).toHaveCount(3);
    await page.keyboard.press("Tab");
    await expect(surface).not.toBeFocused();
  });

  test("the rollover test counts keys held together", async ({ page }) => {
    await open(page, "/keyboard-ghosting-test/");
    await page.locator(".keyboard-surface").click();
    for (const key of ["w", "a", "s", "d"]) await page.keyboard.down(key);
    await expect(page.locator(".key.is-pressed")).toHaveCount(4);
    for (const key of ["w", "a", "s", "d"]) await page.keyboard.up(key);
    await expect(page.locator(".key.is-pressed")).toHaveCount(0);
    await expect(page.locator(".key.is-tested")).toHaveCount(4);
  });
});

test.describe("mouse tests", () => {
  test("clicked buttons stay marked as tested", async ({ page }) => {
    await open(page, "/mouse/");
    const pad = page.locator(".mouse-pad");
    await pad.click({ button: "left" });
    await pad.click({ button: "right" });
    await expect(page.getByText("2 / 5")).toBeVisible();
    await expect(page.locator(".mouse-part.is-tested")).toHaveCount(2);
  });

  test("a press that repeats too fast is flagged as a double-click fault", async ({ page }) => {
    await open(page, "/mouse-double-click-test/");
    const box = await page.locator(".test-pad").boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.up();
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.getByText("Double-click faults found: 1")).toBeVisible();
    await expect(page.locator(".chip.is-bad")).toHaveCount(1);
  });

  test("a wrong-way scroll step is flagged and the page does not scroll", async ({ page }) => {
    await open(page, "/mouse-scroll-test/");
    const box = await page.locator(".test-pad").boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (const deltaY of [100, 100, 100, -100, 100]) await page.mouse.wheel(0, deltaY);
    await expect(page.getByText("Scroll skips found: 1")).toBeVisible();
    expect(await maxScroll(page)).toBe(0);
  });
});

test.describe("display tests", () => {
  test("the small screen steps through colors and a swatch picks one", async ({ page }) => {
    await open(page, "/dead-pixel-test/");
    const preview = page.locator(".pixel-screen");
    await expect(preview).toHaveCSS("background-color", "rgb(0, 0, 0)");
    await preview.click();
    await expect(preview).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await page.keyboard.press("ArrowRight");
    await expect(preview).toHaveCSS("background-color", "rgb(255, 0, 0)");
    await page.getByRole("button", { name: t("deadPixel.names.cyan") }).click();
    await expect(preview).toHaveCSS("background-color", "rgb(0, 255, 255)");
  });

  test("the pixel fixer flashes a square and stops", async ({ page }) => {
    await open(page, "/dead-pixel-test/");
    await page.getByRole("button", { name: t("deadPixel.fixer.start") }).click();
    await expect(page.locator(".pixel-screen .pixel-fixer")).toHaveCount(1);
    await page.getByRole("button", { name: t("deadPixel.fixer.stop") }).click();
    await expect(page.locator(".pixel-fixer")).toHaveCount(0);
  });

  test("full screen cycles colors and exits with Escape", async ({ page }) => {
    await open(page, "/dead-pixel-test/");
    await page.getByRole("radio", { name: t("deadPixel.start") }).click();
    const overlay = page.locator(".pixel-overlay");
    await expect(overlay).toBeVisible();
    await expect(overlay).toHaveCSS("background-color", "rgb(0, 0, 0)");
    await page.keyboard.press("ArrowRight");
    await expect(overlay).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await page.keyboard.press("Escape");
    await expect(overlay).toHaveCount(0);
  });

  test("the refresh rate test reports a frequency, tier and guide", async ({ page }) => {
    await open(page, "/refresh-rate-test/");
    await expect(page.locator("text=/^\\d+ Hz$/").first()).toBeVisible({ timeout: 10_000 });
    await expect(page.locator(".tone-pill")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Refresh rate guide" })).toBeVisible();
  });

  test("the ghosting test switches modes and pauses", async ({ page }) => {
    await open(page, "/monitor-ghosting-test/");
    const label = page.locator(".ghost-stage .pixel-label");
    await expect(label).toHaveText(`${t("ghosting.modes.chase")} · 960 px/s`);
    await page.getByRole("radio", { name: t("ghosting.modes.compare") }).click();
    await page.getByRole("radio", { name: t("ghosting.speeds.fast") }).click();
    await expect(label).toHaveText(`${t("ghosting.modes.compare")} · 1440 px/s`);
    await page.getByRole("button", { name: t("ghosting.pause") }).click();
    await expect(page.getByText(t("ghosting.paused")).first()).toBeVisible();
  });
});

test.describe("speed test", () => {
  /** Answers Cloudflare's endpoints locally so the test sends no real traffic and runs at a known speed. */
  async function fakeCloudflare(page, { isUploadBlocked = false } = {}) {
    const calls = { downloads: 0, cloudflareUploads: 0, siteUploads: 0 };
    await page.route("https://speed.cloudflare.com/cdn-cgi/trace", (route) =>
      route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: "ip=203.0.113.42\ncolo=SJC\nloc=US\n" })
    );
    await page.route("https://speed.cloudflare.com/__down**", (route) => {
      calls.downloads += 1;
      return route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: Buffer.alloc(200_000) });
    });
    await page.route("https://speed.cloudflare.com/__up**", (route) => {
      calls.cloudflareUploads += 1;
      if (isUploadBlocked) return route.abort("blockedbyclient");
      return route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: "" });
    });
    await page.route("**/api/speed-upload/", (route) => {
      calls.siteUploads += 1;
      return route.fulfill({ status: 200, contentType: "application/json", body: '{"bytes":2000000}' });
    });
    return calls;
  }

  test("uploads go to Cloudflare, not this site", async ({ page }) => {
    test.setTimeout(45_000);
    const calls = await fakeCloudflare(page);
    await open(page, "/speed/");
    await page.getByRole("button", { name: t("speed.start") }).click();
    await expect(page.getByText(t("status.complete"))).toBeVisible({ timeout: 30_000 });
    expect(calls.cloudflareUploads).toBeGreaterThan(0);
    expect(calls.siteUploads).toBe(0);
  });

  test("the dial shows the result and the server, with the IP hidden until asked", async ({ page }) => {
    test.setTimeout(45_000);
    await fakeCloudflare(page);
    await open(page, "/speed/");
    await expect(page.getByRole("img", { name: t("speed.dialIdle") })).toBeVisible();
    await page.getByRole("button", { name: t("speed.start") }).click();
    await expect(page.getByText(t("speed.server", { name: "San Jose (SJC)" }))).toBeVisible();
    await expect(page.getByText(t("speed.connectedVia", { version: "IPv4" }))).toBeVisible();
    await expect(page.getByText("203.0.113.42")).toHaveCount(0);
    await expect(page.getByText(t("status.complete"))).toBeVisible({ timeout: 30_000 });
    // Afterwards the dial rests on the download result.
    await expect(page.getByRole("img", { name: new RegExp(`^${t("speed.download")} speed: \\d+ Mbps$`) })).toBeVisible();
    await page.getByRole("button", { name: t("speed.showIp") }).click();
    await expect(page.getByText(t("speed.yourIp", { ip: "203.0.113.42" }))).toBeVisible();
    await page.getByRole("button", { name: t("speed.hideIp") }).click();
    await expect(page.getByText("203.0.113.42")).toHaveCount(0);
  });

  test("Cancel stops a running test right away", async ({ page }) => {
    const calls = await fakeCloudflare(page);
    await open(page, "/speed/");
    await page.getByRole("button", { name: t("speed.start") }).click();
    const cancel = page.getByRole("button", { name: t("speed.cancel") });
    await expect(cancel).toBeVisible();
    await cancel.click();
    await expect(page.getByText(t("status.cancelled")).first()).toBeVisible();
    await expect(cancel).toHaveCount(0);
    await expect(page.getByRole("button", { name: t("speed.again") })).toBeEnabled();
    // No more traffic once cancelled.
    const atCancel = { ...calls };
    await page.waitForTimeout(1500);
    expect(calls).toEqual(atCancel);
  });

  test("falls back to this site when Cloudflare uploads are blocked", async ({ page }) => {
    test.setTimeout(45_000);
    const calls = await fakeCloudflare(page, { isUploadBlocked: true });
    await open(page, "/speed/");
    await page.getByRole("button", { name: t("speed.start") }).click();
    await expect(page.getByText(t("status.complete"))).toBeVisible({ timeout: 30_000 });
    // Cloudflare is tried once; after the fallback works, the run sticks with it.
    expect(calls.cloudflareUploads).toBe(1);
    expect(calls.siteUploads).toBeGreaterThan(0);
  });
});

test.describe("bass test", () => {
  test("a preset plays its tone, a sweep runs, and Stop ends both", async ({ page }) => {
    await open(page, "/bass-test/");
    await page.getByRole("button", { name: "80 Hz" }).click();
    await expect(page.locator(".bass-dial")).toContainText("80");
    await expect(page.locator(".bass-dial.is-playing")).toHaveCount(1);
    await expect(page.locator(".tone-pill")).toHaveText(t("bass.bands.bass"));
    await page.getByRole("button", { name: t("audio.stop") }).click();
    await expect(page.locator(".bass-dial.is-playing")).toHaveCount(0);

    await page.getByRole("button", { name: t("bass.sweep") }).click();
    await expect(page.getByText(t("bass.sweeping")).first()).toBeVisible();
    await page.getByRole("button", { name: t("bass.stopSweep") }).click();
    await expect(page.locator(".bass-dial.is-playing")).toHaveCount(0);
  });
});

test.describe("audio test", () => {
  test("playing a channel lights that ear cup and Stop ends it", async ({ page }) => {
    await open(page, "/audio/");
    await page.getByRole("button", { name: t("audio.playLeft") }).click();
    await expect(page.locator(".hp-cup.is-active")).toHaveCount(1);
    await page.getByRole("button", { name: t("audio.stop") }).click();
    await expect(page.locator(".hp-cup.is-active")).toHaveCount(0);
  });
});
