import { expect, test } from "@playwright/test";

test.describe("INFOVERSE Live App Inspection & End-to-End Catalog", () => {
  test("all key public and auth pages render with zero runtime errors, broken images, or overflow", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const routes = [
      "/",
      "/insurance",
      "/compare",
      "/calculator",
      "/claims",
      "/contact",
      "/faq",
      "/login",
      "/register",
    ];

    for (const route of routes) {
      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status(), `Unexpected HTTP status on ${route}`).toBeLessThan(400);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow, `Horizontal overflow detected on ${route}`).toBe(false);

      const brokenImages = await page.evaluate(() =>
        Array.from(document.images)
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute("src") ?? img.alt)
      );
      expect(brokenImages, `Broken images on ${route}`).toEqual([]);
    }

    expect(pageErrors, `Uncaught page errors: ${pageErrors.join("; ")}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join("; ")}`).toEqual([]);
  });

  test("homepage loads live seeded Supabase plans and routes search bar to /compare", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Featured Insurance Plans" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Two-Wheeler Protect (Demo)" })).toBeVisible();

    await page.getByLabel("Select insurance category").selectOption("bike");
    await page.getByLabel("Search insurance plans or coverage needs").fill("Two-Wheeler");
    await page.getByRole("button", { name: "Search Plans" }).click();

    await expect(page).toHaveURL(/\/compare\?category=bike&q=Two-Wheeler/);
    await expect(page.getByText("Two-Wheeler Protect (Demo)").first()).toBeVisible();
  });

  test("compare workbench lets users select two compatible Supabase plans and renders comparison matrix", async ({
    page,
  }) => {
    await page.goto("/compare?category=health");

    const addButtons = page.getByRole("button", { name: "Add to Compare" });
    await expect(addButtons.first()).toBeVisible();
    await addButtons.nth(0).click();
    await addButtons.nth(0).click();

    await expect(page.getByText("Sum Insured / Coverage")).toBeVisible();
    await expect(page.getByText("Lowest Displayed Annual Premium")).toBeVisible();
  });

  test("auth routes display Sign In, Mobile OTP, and Renewals cleanly", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Welcome Back" })).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();

    await page.getByRole("button", { name: "Mobile OTP" }).click();
    await expect(page.getByLabel(/Mobile Number/i)).toBeVisible();

    await page.goto("/renewals");
    await expect(page.getByRole("heading", { name: "Policy Renewals Center" })).toBeVisible();

    await page.goto("/register");
    await expect(page.getByLabel(/Email/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Create Account" })).toBeVisible();
  });
});
