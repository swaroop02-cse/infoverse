import { expect, test } from "@playwright/test";

test.describe("INFOVERSE Public Catalog, Calculators & Fail-Safe Auth Flows", () => {
  test("homepage renders brand identity, hero, categories, and has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Protect What Matters/i })).toBeVisible();
    await expect(page.getByText("Find the Right Insurance for You")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Health Insurance" })).toBeVisible();

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 2;
    });
    expect(overflow).toBe(false);
  });

  test("navigates category pages and 19-section product detail page", async ({ page }) => {
    await page.goto("/health-insurance");
    await expect(page.getByRole("heading", { name: "Health Insurance", exact: true })).toBeVisible();

    await page.goto("/insurance/health/super-top-up-insurance");
    await expect(page.getByRole("heading", { name: "Super Top-up Insurance", exact: true })).toBeVisible();
    await expect(page.getByText("Plain-Language Product Overview")).toBeVisible();
    await expect(page.getByText("Exclusions & Limitations")).toBeVisible();
    await expect(page.getByText("Claim Process Steps")).toBeVisible();
  });

  test("calculates interactive health and car estimates with demo disclosures", async ({ page }) => {
    await page.goto("/calculator?category=health");
    await page.getByRole("button", { name: /Calculate Estimated Premium/i }).click();
    await expect(page.getByText(/DEMO ESTIMATE/i).first()).toBeVisible();
    await expect(page.getByText(/Calculation Breakdown/i)).toBeVisible();

    await page.getByRole("button", { name: "Car", exact: true }).click();
    await page.getByRole("button", { name: /Calculate Estimated Premium/i }).click();
    await expect(page.getByText("Own-Damage (IDV & Zone Adjusted)")).toBeVisible();
  });

  test("compare, claims center, and legal compliance pages load cleanly", async ({ page }) => {
    await page.goto("/compare");
    await expect(page.getByRole("heading", { name: /Compare Insurance Plans Side-by-Side/i })).toBeVisible();

    await page.goto("/claims");
    await expect(page.getByText(/Insurer Authority Disclosure/i)).toBeVisible();

    await page.goto("/insurance-disclaimer");
    await expect(page.getByText(/Not an Insurer or IRDAI-Authorized Intermediary/i)).toBeVisible();
  });

  test("private customer and admin routes fail safely when Supabase is unconfigured", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText(/Supabase Backend Configuration Required|Welcome Back/i)).toBeVisible();

    await page.goto("/admin");
    await expect(page.getByText(/Supabase Backend Configuration Required|Welcome Back/i)).toBeVisible();
  });
});
