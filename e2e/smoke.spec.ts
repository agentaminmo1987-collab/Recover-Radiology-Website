import { test, expect, type Page } from "@playwright/test";

/**
 * Smoke tests for every route, plus the checks that are easy to break and hard
 * to notice: one h1 per page, keyboard reachability, the form's no-JS path, and
 * the facts that must never drift (phone, address, the bulk billing exception).
 */

const ROUTES = [
  "/",
  "/ultrasound",
  "/ct",
  "/x-ray",
  "/interventional",
  "/interventional/cortisone-injection",
  "/interventional/nerve-root-block",
  "/our-clinic",
  "/our-team",
  "/patient-information",
  "/billing",
  "/referrers",
  "/about",
  "/contact",
  "/insights",
  "/legal/privacy",
];

const PHONE = "08 7081 3078";

test.describe("every route", () => {
  for (const path of ROUTES) {
    test(`${path} renders and is well formed`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status(), `${path} should be 200`).toBe(200);

      // Exactly one h1. More than one breaks the document outline; none breaks
      // it worse.
      await expect(page.locator("h1")).toHaveCount(1);

      // Title and description are what search and assistants quote.
      await expect(page).toHaveTitle(/Recover Radiology/);
      const desc = page.locator('meta[name="description"]');
      await expect(desc).toHaveAttribute("content", /.{60,}/);

      // NAP must be crawlable text on every page: the whole commercial value
      // of this site is local search.
      await expect(page.locator("footer")).toContainText(PHONE);
      await expect(page.locator("footer")).toContainText("Morphett Vale");

      // Landmarks.
      await expect(page.locator("main#main")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
    });
  }
});

test("heading order never skips a level", async ({ page }) => {
  // Walks every route in one body, so it needs more than the default budget
  // when the screenshot tests are saturating the machine alongside it.
  test.setTimeout(120_000);
  for (const path of ROUTES) {
    await page.goto(path);
    const levels = await page
      .locator("h1,h2,h3,h4")
      .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    for (let i = 1; i < levels.length; i++) {
      expect(
        levels[i] - levels[i - 1],
        `${path} jumps from h${levels[i - 1]} to h${levels[i]}`,
      ).toBeLessThanOrEqual(1);
    }
  }
});

test("skip link is the first thing keyboard focus reaches", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.textContent);
  expect(focused).toContain("Skip to content");
});

test("every interactive target clears 44px, inline links excepted", async ({
  page,
}) => {
  await page.goto("/");
  const small = await page.evaluate(() => {
    const out: { tag: string; text: string; h: number }[] = [];
    document
      .querySelectorAll("a[href],button,summary,input,select,textarea")
      .forEach((el) => {
        const e = el as HTMLElement;
        if (!e.offsetParent || e.closest(".sr-only")) return;
        // WCAG 2.5.8 exempts targets inline in a sentence.
        if (e.tagName === "A" && e.closest("p")) return;
        const h = e.getBoundingClientRect().height;
        if (h > 1 && h < 44)
          out.push({ tag: e.tagName, text: (e.textContent ?? "").trim().slice(0, 24), h });
      });
    return out;
  });
  expect(small, JSON.stringify(small)).toHaveLength(0);
});

test("the bulk billing exception is never separated from the claim", async ({
  page,
}) => {
  // The single most compliance-sensitive statement on the site. The billing
  // page must state the exceptions beside the claim.
  await page.goto("/billing");
  const body = await page.locator("main").innerText();
  expect(body).toContain("Most services are bulk billed");
  expect(body.toLowerCase()).toContain("obstetric");

  // The home page was simplified by the owner (30 Nov 2026) after this was
  // flagged: no exceptions listed there. It must still qualify the claim with
  // "most", say the fee is confirmed at booking, and link to the full detail.
  await page.goto("/");
  const home = page.locator("#billing");
  await expect(home).toContainText("Most services are bulk billed");
  await expect(home).toContainText("any fee when you book");
  await expect(home.locator('a[href="/billing"]')).toBeVisible();
});

test("enquiry form works with JavaScript disabled", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/contact");
  // Server-rendered, real form element, real inputs. Progressive enhancement is
  // the point: the client bundle adds inline errors, not the ability to submit.
  await expect(page.locator("form")).toBeVisible();
  await expect(page.locator('input[name="name"]')).toBeVisible();
  await expect(page.locator('input[name="phone"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
  await ctx.close();
});

test("every form field has a real label", async ({ page }) => {
  await page.goto("/contact");
  const unlabelled = await page.evaluate(() =>
    [...document.querySelectorAll("input:not([type=hidden]),select,textarea")]
      .filter((el) => {
        const e = el as HTMLElement;
        if (!e.offsetParent) return false;
        return !document.querySelector(`label[for="${e.id}"]`);
      })
      .map((e) => (e as HTMLInputElement).name),
  );
  expect(unlabelled).toHaveLength(0);
});

test("honeypot stays hidden from everyone", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator('input[name="website"]')).toBeHidden();
});

test("SEO endpoints serve", async ({ page }) => {
  for (const [path, must] of [
    ["/sitemap.xml", "<urlset"],
    ["/robots.txt", "Sitemap:"],
    ["/llms.txt", "# Recover Radiology"],
  ] as const) {
    const res = await page.request.get(path);
    expect(res.status(), path).toBe(200);
    expect(await res.text(), path).toContain(must);
  }
});

test("structured data is valid JSON and names the right type", async ({
  page,
}) => {
  await page.goto("/");
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(blocks.length).toBeGreaterThan(0);
  const types = blocks.map((b) => JSON.parse(b)["@type"]);
  expect(types).toContain("MedicalBusiness");
});

test("404 returns a real page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("does not exist");
});

async function shoot(page: Page, path: string, name: string, w: number, h: number) {
  await page.setViewportSize({ width: w, height: h });
  // Not networkidle: the hero video loops, so the network never goes idle and
  // the wait always burns its full timeout.
  await page.goto(path, { waitUntil: "domcontentloaded" });
  // Wait for images to actually decode rather than guessing with a fixed
  // delay. Image-heavy pages at 2560 full-page were timing out on the guess.
  await page
    .waitForFunction(
      () => [...document.images].every((i) => i.complete),
      undefined,
      { timeout: 15_000 },
    )
    .catch(() => {});
  await page.waitForTimeout(300);
  await page.screenshot({
    path: `screenshots/${name}-${w}.png`,
    fullPage: true,
    animations: "disabled",
  });
}

const WIDTHS: [number, number][] = [
  [390, 844],
  [768, 1024],
  [1440, 900],
  [2560, 1440],
];

// One test per route, so a single slow page cannot take the whole capture down
// with it and the failure names the page.
for (const path of ROUTES) {
  const name = path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "-");
  test(`screenshots: ${name}`, async ({ page }) => {
    test.setTimeout(180_000);
    for (const [w, h] of WIDTHS) await shoot(page, path, name, w, h);
  });
}

test("button hover: lift, ghost fill, and an echo that leaves nothing behind", async ({
  page,
}) => {
  // Samples an animation mid-flight, so it is sensitive to a loaded machine.
  test.setTimeout(60_000);
  await page.goto("/");
  const cta = page.locator('main a[href="#book-now"]').first();
  // Selected by the class under test, not by a route. An earlier version of
  // this test named a[href="/x-ray"], which was the hero's ghost button until
  // that CTA changed; the selector then quietly resolved to a plain service
  // card and asserted the card's background instead of a button's.
  // :visible, as the hero's ghost Call button is hidden on desktop (owner,
  // 30 Nov 2026: a computer cannot dial).
  const ghost = page.locator("main a.btn-ghost:visible").first();

  // The echo must be invisible at rest. An earlier version used a transition,
  // which needed a visible resting state to travel from and left a permanent
  // second outline around the button.
  await page.mouse.move(0, 0);
  const restOpacity = await cta.evaluate(
    (e) => +getComputedStyle(e, "::after").opacity,
  );
  expect(restOpacity).toBe(0);

  await cta.hover();

  // POLLED, NOT SAMPLED AT A FIXED INSTANT. This previously waited 60ms and
  // took one reading, which meant it was really asserting "the machine ran the
  // animation on schedule". Under full parallel load, with screenshots being
  // captured at four widths alongside, that is not a safe assumption and it
  // failed intermittently while passing alone every time.
  //
  // The echo is a one-shot keyframe, so it rises and then settles back to 0.
  // Polling for the peak asserts what actually matters, that it fires at all,
  // without depending on when the frame lands.
  let peakEcho = 0;
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline) {
    const v = await cta.evaluate((e) => +getComputedStyle(e, "::after").opacity);
    if (v > peakEcho) peakEcho = v;
    if (peakEcho > 0.1) break;
  }
  expect(peakEcho, "echo should become visible after entry").toBeGreaterThan(0.1);

  // Lift and bloom are hover-state transitions, so they persist while hovered
  // and can be polled rather than caught at an instant.
  await expect
    .poll(
      () => cta.evaluate((e) => getComputedStyle(e).transform),
      { message: "button should lift", timeout: 3000 },
    )
    .not.toBe("none");
  await expect
    .poll(
      () => cta.evaluate((e) => getComputedStyle(e).boxShadow),
      { message: "button should bloom", timeout: 3000 },
    )
    .not.toBe("none");

  // Ghost fills rather than only recolouring its outline. Polled for the same
  // reason as the rest of this test: a fixed wait asserts that the machine ran
  // the transition on schedule, which is not what we care about and is not
  // reliable while the screenshot tests are saturating it.
  await ghost.hover();
  await expect
    .poll(
      () => ghost.evaluate((e) => getComputedStyle(e).backgroundColor),
      { message: "ghost should fill with Dust 30", timeout: 3000 },
    )
    .toContain("245, 243, 228");
});

test("reduced motion removes the lift and the echo, keeps the colour", async ({
  browser,
}) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  const cta = page.locator('main a[href="#book-now"]').first();
  await cta.hover();
  await page.waitForTimeout(120);
  const s = await cta.evaluate((e) => ({
    transform: getComputedStyle(e).transform,
    echoDisplay: getComputedStyle(e, "::after").display,
    bg: getComputedStyle(e).backgroundColor,
  }));
  expect(s.transform, "no lift under reduced motion").toBe("none");
  expect(s.echoDisplay, "no echo under reduced motion").toBe("none");
  expect(s.bg, "colour feedback is kept").not.toBe("rgba(0, 0, 0, 0)");
  await ctx.close();
});

/* ------------------------------------------------- booking form and uploads */

test("the enquiry form asks for a preferred date and time", async ({ page }) => {
  await page.goto("/contact");

  const date = page.locator('input[name="preferredDate"]');
  await expect(date).toHaveAttribute("type", "date");
  // Bounds are applied after mount, so wait for the effect rather than racing it.
  await expect(date).toHaveAttribute("min", /^\d{4}-\d{2}-\d{2}$/);
  await expect(date).toHaveAttribute("max", /^\d{4}-\d{2}-\d{2}$/);

  // Time is a fixed set of options, never free text. A typed "10:15am" would
  // read to the patient as a slot they had secured. Since the journey redesign
  // (30 Nov 2026) these are radio choices, not a select.
  const time = page.locator('input[type="radio"][name="preferredTime"]');
  expect(await time.count()).toBeGreaterThan(3);
});

test("booking is a step-by-step journey: scan, when, details, referral, send", async ({
  page,
}) => {
  await page.goto("/contact");
  await expect(page.getByText("Step 1 of 5")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What scan are you looking to book?" })).toBeVisible();

  // Picking a scan is the answer, so the journey moves on by itself.
  await page.locator('label[for="service-ultrasound"]').click();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();

  // A preferred date is required once that option is chosen.
  await page.locator('label[for="when-date"]').click();
  await page.getByRole("button", { name: /Continue/ }).click();
  await expect(page.locator("#preferredDate-error")).toBeVisible();
  // "As soon as possible" needs nothing more, so it moves on with no Continue,
  // including when picked again after going back.
  await page.locator('label[for="when-asap"]').click();
  await expect(page.getByText("Step 3 of 5")).toBeVisible();
  await page.getByRole("button", { name: /Back/ }).click();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();
  await page.locator('label[for="when-asap"]').click();

  await expect(page.getByText("Step 3 of 5")).toBeVisible();
  await page.fill('input[name="name"]', "Test Person");
  await page.fill('input[name="phone"]', "0400000000");
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByText("Step 4 of 5")).toBeVisible();
  await page.getByRole("button", { name: /Skip/ }).click();

  await expect(page.getByText("Step 5 of 5")).toBeVisible();
  await expect(page.locator("form dl")).toContainText("As soon as possible");
  await expect(page.locator("form dl")).toContainText("Bringing it on the day");
});

test("the hero copy fades in after the video, and a touch shows it at once", async ({
  page,
}) => {
  // Owner, 30 Nov 2026: video first, then the title and services appear;
  // touching or scrolling shows everything immediately.
  await page.goto("/");
  const h1 = page.locator("h1");
  const early = Number(await h1.evaluate((e) => getComputedStyle(e).opacity));
  expect(early, "hidden while the video has the screen").toBeLessThan(0.5);
  await expect
    .poll(async () => Number(await h1.evaluate((e) => getComputedStyle(e).opacity)), {
      timeout: 4000,
    })
    .toBe(1);

  await page.goto("/");
  await page.mouse.wheel(0, 10);
  await expect
    .poll(async () => Number(await h1.evaluate((e) => getComputedStyle(e).opacity)), {
      timeout: 400,
    })
    .toBe(1);
});

test("the hero line under the title is a static bulk billing line", async ({ page }) => {
  // Owner, 1 Dec 2026: with the title rotating, this line stopped rotating.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-hero-billing]")).toHaveText("Bulk billing available");
  await expect(page.locator("[data-ticker]")).toHaveCount(0);
  await expect(page.locator("main").getByText("Open Monday to Friday, 8:30am to 5:30pm").first()).toBeVisible();
});

test("the hero title rotates its services without moving the page", async ({ page }) => {
  // Owner, 1 Dec 2026: "Radiology Services" cycles through the services.
  test.setTimeout(60_000);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const h1 = page.locator("h1");
    await expect(h1).toHaveText(/Radiology Services for Adelaide's southern suburbs/);
    const phrase = page.locator("[data-hero-phrase]");
    const height = await h1.evaluate((e) => e.getBoundingClientRect().height);
    for (const p of ["Ultrasound Scans", "CT Scans", "X-rays", "Pain Management", "Interventional Procedures"]) {
      await expect(phrase).toHaveText(p, { timeout: 6_000 });
      await page.waitForTimeout(1_000); // let the roll settle before measuring
      // Same height every phrase, and never wider than the column.
      expect(await h1.evaluate((e) => e.getBoundingClientRect().height)).toBeCloseTo(height, 0);
      expect(
        await phrase.evaluate((e) => e.getBoundingClientRect().right <= e.parentElement!.getBoundingClientRect().right + 1),
        `${p} fits at ${width}`,
      ).toBe(true);
    }
  }
});

test("booking offers just the four scans", async ({ page }) => {
  // Owner, 1 Dec 2026: "Not sure yet" and "General enquiry" removed.
  await page.goto("/contact");
  const options = page.locator('input[name="service"]');
  await expect(options).toHaveCount(4);
  await expect(page.locator('label[for="service-general"]')).toHaveCount(0);
  await expect(page.locator('label[for="service-not-sure"]')).toHaveCount(0);
});

test("the referral upload accepts documents and photos, not scripts", async ({
  page,
}) => {
  await page.goto("/contact");
  const input = page.locator('input[name="referral"]');
  await expect(input).toHaveAttribute("type", "file");
  await expect(input).toHaveAttribute("multiple", "");

  const accept = (await input.getAttribute("accept")) ?? "";
  for (const ext of [".pdf", ".jpg", ".png", ".heic"]) {
    expect(accept, `${ext} should be offered`).toContain(ext);
  }
  // SVG is script. It must never appear in the picker, and the server sniff
  // rejects it regardless of what the picker allows.
  expect(accept.toLowerCase()).not.toContain("svg");
});

test("every form control still has its own visible label", async ({ page }) => {
  await page.goto("/contact");
  const orphans = await page.evaluate(() => {
    const out: string[] = [];
    document
      .querySelectorAll<HTMLElement>("form input, form select, form textarea")
      .forEach((el) => {
        const name = el.getAttribute("name") ?? "";
        if (name === "website" || el.getAttribute("type") === "hidden") return;
        if (!el.id || !document.querySelector(`label[for="${el.id}"]`)) out.push(name);
      });
    return out;
  });
  expect(orphans, JSON.stringify(orphans)).toHaveLength(0);
});

test("the privacy notice covers uploaded referrals", async ({ page }) => {
  await page.goto("/legal/privacy");
  const body = (await page.locator("main").innerText()).toLowerCase();

  // The site now solicits health information, so the old "do not send clinical
  // information" framing must not survive anywhere on this page.
  expect(body).toContain("referral");
  expect(body).not.toContain("not a secure channel");
});

/* ----------------------------------------------------------- call to action */

test("every phone button carries the number, never just 'call us'", async ({
  page,
}) => {
  for (const path of ["/", "/x-ray", "/ct", "/billing", "/our-team"]) {
    await page.goto(path);
    const labels = await page
      .locator('a[href^="tel:"]')
      // The phone bar's "Call us" is the owner's exception (1 Dec 2026); its
      // accessible name still carries the number.
      .evaluateAll((els) =>
        els.map((e) =>
          e.hasAttribute("data-call-us") ? (e.getAttribute("aria-label") ?? "") : (e.textContent ?? "").trim(),
        ),
      );

    expect(labels.length, `${path} should offer a phone link`).toBeGreaterThan(0);
    for (const label of labels) {
      // Anything that reads as a button must state the number. A bare "Call us"
      // two sections below the number makes a visitor stop and reconcile them.
      expect(label, `${path}: "${label}"`).toContain(PHONE);
    }
  }
});

test("service pages name the scan in their booking CTA", async ({ page }) => {
  const expected: [string, string][] = [
    ["/x-ray", "Book an X-ray"],
    ["/ct", "Book a CT scan"],
    ["/ultrasound", "Book an ultrasound"],
    ["/interventional", "Book a procedure"],
  ];
  for (const [path, label] of expected) {
    await page.goto(path);
    await expect(
      page.locator("main a", { hasText: label }).first(),
      `${path} should say "${label}"`,
    ).toBeVisible();
  }
});

/* --------------------------------------------------- interventional details */

test("each procedure links to a page that states risks and aftercare", async ({
  page,
}) => {
  await page.goto("/interventional");
  const links = page.locator('main a[href^="/interventional/"]');
  expect(await links.count(), "every procedure should link out").toBeGreaterThan(4);

  await page.goto("/interventional/cortisone-injection");
  const body = await page.locator("main").innerText();
  for (const heading of [
    "What it is",
    "How it is performed",
    "Benefits",
    "Risks",
    "Afterwards",
  ]) {
    expect(body, `missing "${heading}"`).toContain(heading);
  }
});

test("the blood thinner warning appears on every procedure page", async ({
  page,
}) => {
  // The single most consequential thing a patient can fail to mention, and
  // someone arriving from a search may never see /interventional itself.
  for (const slug of ["", "/cortisone-injection", "/epidural-injection"]) {
    await page.goto(`/interventional${slug}`);
    const body = (await page.locator("main").innerText()).toLowerCase();
    expect(body, `/interventional${slug}`).toContain("blood thinning");
  }
});

test("procedure pages are in search", async ({ page, request }) => {
  // Owner, 1 Dec 2026: the procedure pages are general information and need no
  // radiologist sign-off, so all of them are indexed. The old site's injection
  // pages redirect here and must land on indexable pages.
  await page.goto("/interventional/cortisone-injection");
  // No robots tag, or one without noindex, both mean indexable.
  const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((e) => e.getAttribute("content") ?? "").join(" "));
  expect(robots, "procedure page should be indexable").not.toContain("noindex");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/interventional/cortisone-injection");
  expect(sitemap).toContain("/interventional/osteoarthritis-injection");
});

/* --------------------------------------------------------------- navigation */

test("the main nav is grouped, not a flat list of everything", async ({ page }) => {
  await page.goto("/");
  const top = page.locator('nav[aria-label="Main"] > ul > li');
  const count = await top.count();
  // Past about seven, a nav stops being scannable and becomes a list you read.
  expect(count, "top level nav should stay short").toBeLessThanOrEqual(6);

  // Grouping must not cost reachability: every destination still has a link in
  // the header markup, open or not.
  const hrefs = await page
    .locator('nav[aria-label="Main"] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const href of [
    "/ultrasound",
    "/ct",
    "/x-ray",
    "/interventional",
    "/patient-information",
    "/billing",
    "/contact",
    "/our-clinic",
    "/our-team",
    "/about",
    "/referrers",
  ]) {
    expect(hrefs, `${href} should be reachable from the header`).toContain(href);
  }
});

test("nav menus open on keyboard focus, not hover alone", async ({ page }) => {
  await page.goto("/");
  const panel = page
    .locator('nav[aria-label="Main"] > ul > li')
    .first()
    .locator("div")
    .first();

  await page.mouse.move(0, 0);
  expect(await panel.evaluate((e) => getComputedStyle(e).visibility)).toBe("hidden");

  await page.locator('nav[aria-label="Main"] a').first().focus();
  await page.waitForTimeout(120);
  expect(
    await panel.evaluate((e) => getComputedStyle(e).visibility),
    "focus-within must open the menu, or keyboard users cannot reach it",
  ).toBe("visible");
});

test("procedures are named by what they treat, not by product brand", async ({
  page,
}) => {
  // Dropped 2026-08-12 at the practice's direction. A brand name is not what a
  // patient with an arthritic knee searches for, and advertising a therapeutic
  // product by brand is its own regulatory problem.
  for (const path of ["/interventional", "/interventional/osteoarthritis-injection"]) {
    await page.goto(path);
    const body = (await page.locator("main").innerText()).toLowerCase();
    expect(body, `${path} still names the brand`).not.toContain("euflexxa");
  }
});

test("the interventional page covers every procedure the practice performs", async ({
  page,
}) => {
  await page.goto("/interventional");
  const body = await page.locator("main").innerText();
  for (const name of [
    "Cortisone Injection",
    "Osteoarthritis Injection",
    "Hydrodilatation",
    "Facet Joint Injection",
    "Nerve Root Block",
    "Epidural Injection",
    "Medial Branch Block",
    "Fine Needle Aspiration and Core Biopsy",
  ]) {
    expect(body, `missing ${name}`).toContain(name);
  }
});

test("billing covers work and motor vehicle claims, not private health", async ({
  page,
}) => {
  await page.goto("/billing");
  const body = (await page.locator("main").innerText()).toLowerCase();
  expect(body).toContain("returntoworksa");
  expect(body).toContain("motor vehicle");
  // Removed at the practice's direction 2026-08-12.
  expect(body).not.toContain("private health insurance");
});

test("the team page names radiographers as well as sonographers", async ({
  page,
}) => {
  await page.goto("/our-team");
  const body = await page.locator("main").innerText();
  for (const name of ["Matt", "David", "Laura", "Binh", "Marlon", "Brandon"]) {
    expect(body, `missing ${name}`).toContain(name);
  }
  expect(body).toContain("Radiography");

  // AHPRA s133: no superlatives about a regulated health service.
  const lower = body.toLowerCase();
  for (const word of ["highly talented", "best ", "leading ", "expert", "world class"]) {
    expect(lower, `superlative "${word.trim()}" must not ship`).not.toContain(word);
  }
});

test("no procedure page points at a service the practice does not offer", async ({
  page,
}) => {
  // The practice confirmed 2026-08-12 that it does not perform radiofrequency
  // ablation. A page that gestures at a next step we do not provide sets up a
  // conversation the referring doctor then has to unwind.
  const absent = ["radiofrequency", "ablation", "longer lasting treatment"];
  for (const slug of [
    "medial-branch-block",
    "facet-joint-injection",
    "nerve-root-block",
  ]) {
    await page.goto(`/interventional/${slug}`);
    const body = (await page.locator("main").innerText()).toLowerCase();
    for (const term of absent) {
      expect(body, `${slug} mentions "${term}"`).not.toContain(term);
    }
  }
});

test("map links point at the practice's own listing, and no rating is quoted", async ({
  page,
}) => {
  for (const path of ["/", "/contact"]) {
    await page.goto(path);
    const hrefs = await page
      .locator('main a[href*="maps"], main a[href*="google"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    expect(hrefs.length, `${path} should link to Maps`).toBeGreaterThan(0);
    for (const href of hrefs) {
      // cid resolves to the Business Profile, which carries the hours, photos
      // and directions. A lat/lng search just drops an anonymous pin. "Leave
      // a review" links go to the listing's write-a-review box by Place ID.
      expect(href, `${path}: ${href}`).toMatch(/cid=|writereview\?placeid=ChIJ/);
    }
  }

  // The Google score appears once, on the home page, at the owner's request
  // (29 Nov 2026), and only from clinic.googleRating. Other pages must not
  // quote it, and no page may emit it as review markup.
  for (const path of ["/contact", "/about", "/our-team"]) {
    await page.goto(path);
    const body = await page.locator("body").innerText();
    expect(body, `${path} quotes a star rating`).not.toMatch(
      /\b[1-5]\.\d\s*(stars?|\/\s*5|out of 5)/i,
    );
    // Was `not.toContain("google review")`, which was too blunt: it banned the
    // words rather than the thing. ASKING for a review is permitted, PUBLISHING
    // one is not, and the site now legitimately asks. What must never appear is
    // a rating, a quoted review, or review markup.
    const html = await page.content();
    expect(html, `${path} publishes review markup`).not.toContain("aggregateRating");
    expect(html, `${path} publishes review markup`).not.toMatch(/"@type":\s*"Review"/);
  }
});

/* -------------------------------------------------------------- mobile hero */

test("the booking CTA is on screen without scrolling, on a phone", async ({
  browser,
}) => {
  // On phones the hero has no Call/Book buttons (30 Nov 2026: the fixed bottom
  // bar already carries both), so the booking CTA is the bar's own link. It
  // must be on screen at load, and the hero must not repeat it.
  const sizes: [number, number, string][] = [
    [320, 568, "small phone"],
    [390, 664, "iPhone"],
    [412, 839, "large android"],
  ];
  for (const [width, height, label] of sizes) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);

    const r = await page.evaluate(() => {
      const bar = document.querySelector(".fixed.inset-x-0.bottom-0")!;
      const rect = bar.querySelector('a[href="/contact"]')!.getBoundingClientRect();
      const heroCta = document.querySelector('main section a[href="#book-now"]');
      const heroShown = !!heroCta && (heroCta as HTMLElement).offsetParent !== null;
      return { top: rect.top, bottom: rect.bottom, heroShown };
    });

    expect(r.top, `${label}: bar CTA above the viewport`).toBeGreaterThanOrEqual(0);
    expect(r.bottom, `${label}: bar CTA below the viewport`).toBeLessThanOrEqual(height);
    expect(r.heroShown, `${label}: hero repeats the bar's Book button`).toBe(false);
    await ctx.close();
  }
});

test("the mobile menu closes itself when left alone", async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);

  const open = () =>
    page.evaluate(() => {
      const el = document.getElementById("mobile-menu");
      return el instanceof HTMLDetailsElement ? el.open : null;
    });
  const tapSummary = async () => {
    await page.locator("#mobile-menu > summary").tap();
    await page.waitForTimeout(200);
  };

  await tapSummary();
  expect(await open(), "menu should open").toBe(true);

  // Still open partway through: the timer measures idle time, so it must not
  // close in the face of someone still reading it.
  await page.waitForTimeout(3000);
  expect(await open(), "must not close early").toBe(true);

  await page.waitForTimeout(2800);
  expect(await open(), "should close once idle").toBe(false);

  // Escape and outside tap, neither of which a bare <details> gives you.
  await tapSummary();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  expect(await open(), "Escape should close it").toBe(false);

  await tapSummary();
  await page.touchscreen.tap(30, 400);
  await page.waitForTimeout(300);
  expect(await open(), "tapping outside should close it").toBe(false);

  await ctx.close();
});

test("the menu still opens with JavaScript disabled", async ({ browser }) => {
  // The auto-close is an enhancement. The menu itself is a native <details> and
  // must keep working without it.
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 664 },
    javaScriptEnabled: false,
  });
  const page = await ctx.newPage();
  await page.goto("/", { waitUntil: "domcontentloaded" });

  // Two disclosures deep by design: the sheet, then the group. That is what
  // keeps it to four rows instead of eleven, and both levels are native
  // <details>, so both work without a line of script.
  await page.locator("#mobile-menu > summary").click();
  await expect(
    page.locator("#mobile-menu summary", { hasText: "Services" }),
  ).toBeVisible();

  await page.locator("#mobile-menu summary", { hasText: "Services" }).click();
  await expect(page.locator('#mobile-menu a[href="/ultrasound"]')).toBeVisible();
  await ctx.close();
});

/* --------------------------------------------------------------- trust band */

test("each trust fact links to the page that substantiates it", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page
    .locator(".trust-item a")
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  // The third item became "Same day appointments" and now points at /contact,
  // because same day is booked by phone rather than being an X-ray-only fact.
  expect(hrefs).toEqual(["/billing", "/ultrasound", "/contact", "/contact"]);

  // The visible affordance is aria-hidden, so the accessible name has to carry
  // the destination itself or the link reads as a bare fact to a screen reader.
  const names = await page
    .locator(".trust-item a")
    .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
  expect(names[0]).toContain("What is covered");
  expect(names[2]).toContain("Call or book");
});

test("the trust highlight is driven by scroll position, not a timer", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForTimeout(800);

  const supported = await page.evaluate(() =>
    CSS.supports("animation-timeline: view()"),
  );
  test.skip(!supported, "no scroll-driven animation support in this browser");

  const read = () =>
    page.evaluate(() =>
      [...document.querySelectorAll(".trust-item")].map((it) => {
        const rule = it.querySelector(".trust-item__rule")!;
        return new DOMMatrixReadOnly(getComputedStyle(rule).transform).a;
      }),
    );

  const bandTop = await page.evaluate(() => {
    const s = document.querySelector(".trust-item")!.closest("section")!;
    return s.getBoundingClientRect().top + window.scrollY;
  });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const before = await read();
  expect(Math.max(...before), "nothing highlighted before the band arrives").toBeLessThan(0.1);

  // Partway: the point of the stagger is that the items are NOT in step.
  await page.evaluate((y) => window.scrollTo(0, y), bandTop - 520);
  await page.waitForTimeout(500);
  const mid = await read();
  expect(mid[0], "first item leads").toBeGreaterThan(mid[3]);

  await page.evaluate((y) => window.scrollTo(0, y), bandTop);
  await page.waitForTimeout(500);
  const after = await read();
  expect(Math.min(...after), "all highlighted once the band is up").toBeGreaterThan(0.9);

  // Scroll-linked, not fire-once: going back up must un-highlight.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  expect(Math.max(...(await read())), "must reverse on scroll up").toBeLessThan(0.1);
});

test("trust band text is never mid-fade unreadable, and reduced motion keeps meaning", async ({
  browser,
}) => {
  // Deliberately no opacity fade on the text: the colour travels between two
  // legible endpoints instead, so stopping mid-scroll never leaves it washed out.
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.waitForTimeout(800);

  const bandTop = await page.evaluate(() => {
    const s = document.querySelector(".trust-item")!.closest("section")!;
    return s.getBoundingClientRect().top + window.scrollY;
  });
  await page.evaluate((y) => window.scrollTo(0, y - 300), bandTop);
  await page.waitForTimeout(500);

  const state = await page.evaluate(() =>
    [...document.querySelectorAll(".trust-item")].map((it) => {
      const v = it.querySelector(".trust-item__value")!;
      const r = it.querySelector(".trust-item__rule")!;
      return {
        opacity: getComputedStyle(v).opacity,
        scaleX: new DOMMatrixReadOnly(getComputedStyle(r).transform).a,
      };
    }),
  );

  for (const s of state) {
    expect(s.opacity, "value text must never be faded out").toBe("1");
    // The wipe is decoration and is dropped; the colour change carries meaning
    // and is kept.
    expect(s.scaleX, "rule must not animate under reduced motion").toBe(1);
  }
  await ctx.close();
});

test("each trust tile is one whole link, with its arrow visible on touch", async ({
  browser,
}) => {
  // The whole cell is the target (owner, 30 Nov 2026), so the link must fill
  // its tile. The arrow is the only visible cue, so it must show on a phone,
  // where hover never fires.
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const p1 = await touch.newPage();
  await p1.goto("/");
  await p1.waitForTimeout(600);
  const onTouch = await p1
    .locator(".trust-item__arrow")
    .evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(onTouch.length).toBe(4);
  expect(onTouch.every((o) => o === "1"), JSON.stringify(onTouch)).toBe(true);
  const fills = await p1.locator(".trust-item").evaluateAll((els) =>
    els.map((li) => {
      const a = li.querySelector("a")!;
      return Math.abs(a.getBoundingClientRect().height - li.getBoundingClientRect().height) < 2;
    }),
  );
  expect(fills.every(Boolean), JSON.stringify(fills)).toBe(true);
  await touch.close();

  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await desktop.newPage();
  await p2.goto("/");
  const link = p2.locator('.trust-item a[href="/billing"]');
  await link.scrollIntoViewIfNeeded();
  const arrow = p2.locator('.trust-item a[href="/billing"] .trust-item__arrow');
  expect(Number(await arrow.evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(1);
  await link.hover();
  await p2.waitForTimeout(400);
  expect(await arrow.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  await desktop.close();
});

test("the service cards are static: no scroll lines or reveal", async ({ page }) => {
  // Owner, 30 Nov 2026: static photos for now.
  await page.goto("/");
  await expect(page.locator("#services .rr-hl__rule")).toHaveCount(0);
  const anims = await page.locator("#services img").evaluateAll((els) =>
    els.map((e) => (e.parentElement ? getComputedStyle(e.parentElement).animationName : "none")),
  );
  expect(anims.every((a) => a === "none"), JSON.stringify(anims)).toBe(true);
});

test("no ancestor of a scroll timeline creates a scroll container", async ({
  page,
}) => {
  // overflow:hidden makes an element a scroll container, so view() on any
  // descendant resolves against IT and the timeline freezes at a fixed value
  // forever. It happened here: the service card list used overflow-hidden for
  // its rounded corners, the animations stayed attached with a real
  // ViewTimeline, and nothing in the markup or the keyframes looked wrong.
  // clip-path masks the same way without creating a scroll container.
  await page.goto("/");
  await page.waitForTimeout(600);

  const clipped = await page.evaluate(() => {
    const bad: string[] = [];
    document.querySelectorAll(".rr-hl__rule, .trust-item__rule").forEach((el) => {
      let n = el.parentElement;
      while (n && n !== document.documentElement) {
        const cs = getComputedStyle(n);
        if (cs.overflow !== "visible" && cs.overflow !== "") {
          bad.push(
            `${n.tagName}.${String(n.className).slice(0, 40)} -> overflow:${cs.overflow}`,
          );
          break;
        }
        n = n.parentElement;
      }
    });
    return [...new Set(bad)];
  });

  expect(clipped, JSON.stringify(clipped, null, 1)).toHaveLength(0);
});

/* --------------------------------------------------------- SEO and discovery */

test("every page below the root carries a breadcrumb trail", async ({ page }) => {
  // Google renders the trail instead of a raw URL when it can find one, and an
  // assistant retrieving a leaf page gets no hierarchy without it: "Nerve Root
  // Block" reads very differently when the retriever can see its parent.
  for (const path of [
    "/ultrasound",
    "/ct",
    "/x-ray",
    "/interventional",
    "/interventional/cortisone-injection",
  ]) {
    await page.goto(path);
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const crumbs = blocks.map((b) => JSON.parse(b)).find((o) => o["@type"] === "BreadcrumbList");
    expect(crumbs, `${path} has no BreadcrumbList`).toBeTruthy();
    expect(crumbs.itemListElement.length, `${path} trail too short`).toBeGreaterThan(1);
    // The current page is the last item and must not carry an item URL.
    const last = crumbs.itemListElement[crumbs.itemListElement.length - 1];
    expect(last.item, `${path}: current page should have no item URL`).toBeUndefined();

    // Visible too, not crawler-only markup that can drift unnoticed.
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible();
  }
});

test("the business entity carries the signals that resolve it to the real clinic", async ({
  page,
}) => {
  await page.goto("/");
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const biz = blocks.map((b) => JSON.parse(b)).find((o) => o["@type"] === "MedicalBusiness");
  expect(biz).toBeTruthy();

  // sameAs to the Google Business Profile is the strongest local signal.
  expect(JSON.stringify(biz.sameAs)).toContain("cid=");
  expect(biz.hasMap).toContain("cid=");
  expect(biz.geo.latitude).toBeCloseTo(-35.1366, 3);

  // AHPRA s133: never a rating.
  expect(biz.aggregateRating, "a rating must never be published").toBeUndefined();
  expect(biz.review, "reviews must never be published").toBeUndefined();
});

test("meta descriptions stay inside what Google will actually show", async ({
  page,
}) => {
  for (const path of ["/", "/billing", "/contact", "/our-team", "/ultrasound"]) {
    await page.goto(path);
    const d =
      (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
    expect(d.length, `${path} description is empty`).toBeGreaterThan(60);
    expect(d.length, `${path} description is ${d.length} chars, will be truncated`).toBeLessThanOrEqual(165);
  }
});

test("AI crawlers are named and allowed in robots.txt", async ({ request }) => {
  const txt = await (await request.get("/robots.txt")).text();
  for (const agent of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
    expect(txt, `${agent} not named`).toContain(agent);
  }
  expect(txt).toContain("Sitemap:");
});

test("the enquiry confirmation sends people somewhere useful", async ({ page }) => {
  // The confirmation is the moment a visitor is most engaged, and it used to be
  // a dead end. Rendered here by driving the real form.
  await page.goto("/contact");
  // Through the booking journey (30 Nov 2026).
  await page.locator('label[for="service-x-ray"]').click();
  await page.locator('label[for="when-asap"]').click();
  await page.fill('input[name="name"]', "Test Person");
  await page.fill('input[name="phone"]', "0400000000");
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: /Skip/ }).click();
  // The action rejects anything submitted faster than MIN_SUBMIT_MS.
  await page.waitForTimeout(3200);
  await page.click('button[type="submit"]');

  const panel = page.locator("[data-confirm-lede]");
  await expect(panel).toBeVisible({ timeout: 15_000 });

  // Matched to the scan booked (X-ray here). One article only, how to
  // prepare (owner, 1 Dec 2026), plus the radiography lead and "expect a call
  // from Emily's team".
  await expect(page.getByRole("heading", { name: "Thanks, Test." })).toBeVisible();
  await expect(panel).toContainText("Someone from my team will give you a call shortly");
  await expect(page.locator('a[href="/our-team#reception"]').last()).toBeVisible();
  await expect(page.getByText("radiography team and I look forward to meeting you")).toBeVisible();
  // The lead's card opens that team on the Our team page.
  await expect(page.locator('a[href="/our-team#radiography"]')).toBeVisible();
  await expect(page.locator('a[href="/insights/what-does-a-radiographer-do"]')).toHaveCount(0);
  for (const href of ["/x-ray#preparation"]) {
    await expect(
      page.locator(`a[href="${href}"]`).last(),
      `confirmation should link to ${href}`,
    ).toBeVisible();
  }
});

test("the team page shows the practice's own staff photography", async ({
  page,
}) => {
  await page.goto("/our-team");
  const srcs = await page
    .locator("main img")
    .evaluateAll((els) => els.map((e) => decodeURIComponent(e.getAttribute("src") ?? "")));
  const joined = srcs.join(" ");
  expect(joined, "reception team photo missing").toContain("reception-team");

  // Every image needs a real alt, not a filename and not empty.
  const alts = await page
    .locator("main img")
    .evaluateAll((els) => els.map((e) => e.getAttribute("alt") ?? ""));
  for (const a of alts) {
    expect(a.length, `weak alt text: "${a}"`).toBeGreaterThan(12);
    expect(a).not.toMatch(/\.(avif|jpg|png|webp)/i);
  }
});

test("same day appointments are stated, and always point at the phone", async ({
  page,
}) => {
  // High intent: someone searching "<scan> today" is ready to book now. The
  // claim is worth nothing if the page then sends them to a form nobody reads
  // in real time, so every mention has to sit beside the number.
  await page.goto("/");
  await expect(page.locator("main")).toContainText("Same day appointments");

  // The contact page's "Need to be seen today?" card was removed (owner, 30
  // Nov 2026); the claim stays on the home and service pages.

  // Answered on every service page, not just X-ray. Before this, the only
  // same-day promise on the site was the X-ray walk-in, so a patient needing an
  // ultrasound or CT concluded they had to wait.
  // Not interventional: procedures run on set days each fortnight, so that
  // page deliberately makes no same day promise (30 Nov 2026).
  for (const path of ["/ultrasound", "/ct", "/x-ray"]) {
    await page.goto(path);
    const body = await page.locator("main").innerText();
    expect(body.toLowerCase(), `${path} never mentions same day`).toContain(
      "appointment today",
    );
    expect(body, `${path}: same day claim without the number`).toContain(PHONE);
  }

  // Assistants answering "can I be seen today" read this file.
  const llms = await (await page.request.get("/llms.txt")).text();
  expect(llms).toContain("Same day appointments");
});

test("the injury and pain positioning is on the site and reachable", async ({
  page,
}) => {
  // The practice is called Recover and the tagline is about recovery, but a
  // visitor could previously read the whole home page without learning that
  // injury and pain is most of what the clinic does. The name was decorative.
  // Since 30 Nov 2026 the home page section under the tagline is "about us"
  // (owner); injury and pain is reached from the header, checked below.
  await page.goto("/");
  await expect(page.locator("#recovery")).toContainText("locally owned radiology practice");

  await page.goto("/injury-and-pain");
  const body = await page.locator("main").innerText();

  // Who it is for, in plain language rather than modality names.
  for (const reason of [
    "WorkCover",
    "Sporting and weekend injuries",
    "Pain that has not settled",
    "After a car accident",
  ]) {
    expect(body, `missing "${reason}"`).toContain(reason);
  }

  // Treatment, not just diagnosis: the commercially important half.
  expect(body).toContain("Cortisone Injection");
  expect(body).toContain("blood thinning");

  // Claims handling, the practical question for an injured worker.
  expect(body).toContain("ReturnToWorkSA");
  expect(body).toContain(PHONE);

  // The specialisation that makes the page credible.
  expect(body.toLowerCase()).toContain("musculoskeletal");

  // Reachable from the header, not just by URL.
  const inNav = await page
    .locator('nav[aria-label="Main"] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(inNav).toContain("/injury-and-pain");
});

test("the positioning never drifts into a superlative", async ({ page }) => {
  // The competitor leans on "excellence", "academic level" and "state of the
  // art". That is the register AHPRA s133 restricts, and copying it would
  // trade the one advantage this site has.
  for (const path of ["/", "/injury-and-pain", "/our-team", "/about"]) {
    await page.goto(path);
    const body = (await page.locator("main").innerText()).toLowerCase();
    for (const word of [
      "state of the art",
      "state-of-the-art",
      "world class",
      "best in",
      "leading provider",
      "excellence in",
      "unrivalled",
    ]) {
      expect(body, `${path} uses "${word}"`).not.toContain(word);
    }
  }
});

test("each kind of ultrasound has its own page, linked from the parent", async ({
  page,
}) => {
  // Ultrasound is the practice's specialty and it was one page with four
  // bullets, competing for a single ranking against clinics with a page per
  // study.
  await page.goto("/ultrasound");
  const links = await page
    .locator('main a[href^="/ultrasound/"]')
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const slug of ["musculoskeletal", "vascular", "obstetric", "general"]) {
    expect(links, `parent does not link ${slug}`).toContain(`/ultrasound/${slug}`);
  }

  // Preparation is read from clinic.ts rather than restated, so the sub-page
  // and the parent cannot give different instructions. Getting this wrong
  // costs the patient a second trip.
  await page.goto("/ultrasound/general");
  await expect(page.locator("main")).toContainText("Fast from food and drink for six hours");

  await page.goto("/ultrasound/musculoskeletal");
  const msk = await page.locator("main").innerText();
  expect(msk.toLowerCase()).toContain("tendon");
  expect(msk).toContain("Injury and pain");
});

test("obstetric ultrasound says it is not bulk billed, before booking", async ({
  page,
}) => {
  // The one ultrasound with a fee. Someone must not be able to book it
  // believing it is free, so it appears in the search result, in the cost row
  // and as a highlighted note.
  await page.goto("/ultrasound/obstetric");
  const desc =
    (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
  expect(desc.toLowerCase(), "search result must say it").toContain("not bulk billed");

  const body = await page.locator("main").innerText();
  expect(body).toContain("Not bulk billed");
  expect(body.toLowerCase()).toContain("tell you the fee when you book");

  // And the others must not have been mislabelled by the same logic.
  for (const slug of ["musculoskeletal", "vascular", "general"]) {
    await page.goto(`/ultrasound/${slug}`);
    const b = await page.locator("main").innerText();
    expect(b, `${slug} wrongly marked as chargeable`).not.toContain("Not bulk billed");
  }
});

test("no Tailwind arbitrary value silently generates nothing", async ({ page }) => {
  // `pt-[--token]` compiles to ZERO css in Tailwind v4 and fails silently, so
  // the class looks correct in the markup forever. It has bitten this project
  // three times: the original [--var] sweep, the hover media-query variant, and
  // then seventeen section paddings that shipped at 0px because a component was
  // written by hand.
  //
  // Measured rather than grepped: this asserts the padding actually resolves,
  // which is the thing that was broken.
  for (const path of ["/", "/referrers", "/our-team", "/injury-and-pain", "/insights"]) {
    await page.goto(path);
    const zero = await page.evaluate(() => {
      const bad: string[] = [];
      document.querySelectorAll("main section > div").forEach((el) => {
        const cls = String((el as HTMLElement).className);
        // Only inspect elements that ASK for token-based vertical padding.
        if (!/p[ty]?-\[/.test(cls)) return;
        const cs = getComputedStyle(el);
        if (cs.paddingTop === "0px" && cs.paddingBottom === "0px") {
          bad.push(cls.slice(0, 80));
        }
      });
      return bad;
    });
    expect(zero, `${path}: padding utilities resolved to nothing`).toHaveLength(0);
  }
});

test("My Health Record is explained before it can surprise anyone", async ({
  page,
}) => {
  // Reports upload by national default and the practice also reads the record
  // before a scan. A patient with alerts on may be notified that their record
  // was opened, sometimes before the appointment. Explaining that in advance is
  // the whole point; there is no version of explaining it afterwards that
  // lands as well.
  await page.goto("/legal/privacy");
  const privacy = await page.locator("main").innerText();

  // Both directions stated, not just the upload.
  expect(privacy).toContain("My Health Record");
  expect(privacy.toLowerCase()).toContain("upload");
  expect(privacy.toLowerCase(), "must say we also read it").toMatch(
    /read your my health record|we may also read/i,
  );
  // The notification warning, which is the part that prevents alarm.
  expect(privacy.toLowerCase()).toContain("notifications turned on");
  // The opt-out, and how to exercise it.
  expect(privacy.toLowerCase()).toContain("ask us not to upload");
  expect(privacy.toLowerCase()).toContain("reception");

  // And a plain-language version where patients actually look.
  await page.goto("/patient-information");
  const info = await page.locator("main").innerText();
  expect(info).toContain("My Health Record");
  expect(info.toLowerCase()).toContain("ask us not to upload");
  await expect(page.locator('main a[href="/legal/privacy"]').first()).toBeVisible();
});

test("home page reviews are service reviews, never clinical claims", async ({ page }) => {
  // AHPRA s133: a review about clinical outcomes is a testimonial; one about
  // service, staff, booking or the premises is not. Checks the published copy.
  const { googleReviews, CLINICAL_CLAIM } = await import("../src/lib/reviews");
  for (const r of googleReviews) {
    expect(r.text, `clinical claim in review ${r.id}`).not.toMatch(CLINICAL_CLAIM);
  }
  await page.goto("/");
  const section = page.locator("section[aria-labelledby=reviews-heading]");
  await expect(section).toContainText("Google reviews");
  expect(await page.content()).not.toContain("aggregateRating");
});

test("we ask for reviews, and only the home and referrers pages show any", async ({ page }) => {
  // Asking is always permitted. Since 29 Nov 2026 the home page also shows
  // service-only Google reviews and the listing score (owner's request), and
  // since 1 Dec 2026 so does Referrers ("Why refer to us"). The other pages
  // still quote neither. The contact page's review card was removed (owner,
  // 30 Nov 2026), so the ask is checked on the home page.
  await page.goto("/");
  // Straight to Google's write-a-review box (owner, 30 Nov 2026).
  const link = page.locator('main a[href*="writereview?placeid="]', { hasText: /review/i });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("rel", /noopener/);

  for (const path of ["/contact", "/our-team", "/about"]) {
    await page.goto(path);
    const body = await page.locator("body").innerText();
    expect(body, `${path} quotes a rating`).not.toMatch(
      /\b[1-5]\.\d\s*(stars?|\/\s*5|out of 5)/i,
    );
    const html = await page.content();
    expect(html, `${path} publishes aggregateRating`).not.toContain("aggregateRating");
  }
});

test("the privacy notice is reachable at the point of collection", async ({
  page,
}) => {
  // Not just in the footer. A referral is health information, and the Privacy
  // Act expects the notice at or before collection. A link under the submit
  // button is neither: by then the person has already handed it over.
  await page.goto("/contact");

  const links = page.locator('a[href="/legal/privacy"]');
  expect(await links.count(), "contact page should link it more than once").toBeGreaterThan(2);

  // Specifically beside the upload field. Since the booking journey (30 Nov
  // 2026) that is the referral step, which comes before the send step, so the
  // notice is always read before anything can be submitted.
  const referralStep = page.locator("fieldset", { has: page.locator('input[name="referral"]') });
  await expect(referralStep).toContainText("health information");
  await expect(referralStep.locator('a[href="/legal/privacy"]')).toHaveCount(1);

  const order = await page.evaluate(() => {
    const steps = [...document.querySelectorAll("form fieldset")];
    const ref = steps.findIndex((f) => f.querySelector('input[name="referral"]'));
    const send = steps.findIndex((f) => f.querySelector('button[type="submit"]'));
    return { ref, send };
  });
  expect(order.ref, "the referral step must come before the send step").toBeLessThan(order.send);
});

test("referrers have their own enquiry journey: pads, portal, visit, general", async ({ page }) => {
  // Owner, 1 Dec 2026: separate from a patient booking a scan.
  test.setTimeout(60_000);
  await page.goto("/referrers#enquire");
  for (const t of ["Request referral pads", "Request portal access", "Book a practice visit", "General enquiry"]) {
    await expect(page.locator("#enquire")).toContainText(t);
  }
  await page.click('label[for="topic-portal"]');
  await page.fill("#r-name", "Dr Test");
  await page.fill("#r-practice", "Test Practice");
  await page.fill("#r-phone", "0400000000");
  // Portal access needs an email for the login.
  await page.getByRole("button", { name: /Continue/ }).click();
  await expect(page.locator("#r-email-error")).toBeVisible();
  await page.fill("#r-email", "dr.test@example.com");
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.waitForTimeout(3200);
  await page.getByRole("button", { name: /Send to our practice manager/ }).click();
  await expect(page.locator("[data-referrer-confirm]")).toContainText("portal access", { timeout: 15_000 });
});
