import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function reveal(page: Page, name: string) {
  const form = page.locator("#begin form");
  await form.getByLabel("Birth name", { exact: true }).fill(name);
  await form.getByLabel("Birth date", { exact: true }).fill("2000-01-02");
  await form.getByRole("button", { name: "Reveal my numbers" }).click();
  await expect(page.locator("#results")).toContainText(name);
}

test("previews and downloads just the checked values while offline", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await reveal(page, "Example One");
  const card = page.locator("#share");
  await context.setOffline(true);
  try {
    await card.getByRole("checkbox", { name: /Expression/ }).check();
    await expect(
      card.getByRole("button", { name: "Create safe share" }),
    ).toBeDisabled();
    await card.getByLabel("Card format").selectOption("9:16");
    await expect(card.getByRole("img")).toHaveAccessibleName(
      /Card preview. Expression/,
    );
    const png = page.waitForEvent("download");
    await card.getByRole("button", { name: "Download PNG" }).click();
    const image = await readFile(await (await png).path());
    expect(image.readUInt32BE(16)).toBe(1080);
    expect(image.readUInt32BE(20)).toBe(1920);
    const svg = page.waitForEvent("download");
    await card.getByRole("link", { name: "Download SVG" }).click();
    const source = await readFile(await (await svg).path(), "utf8");
    expect(source).toContain("Expression");
    expect(source).not.toMatch(/Life Path|Birthday|2000-01-02|Example One|→/);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  } finally {
    await context.setOffline(false);
  }
  await expect(
    card.getByRole("button", { name: "Create safe share" }),
  ).toBeEnabled();
  await card.getByLabel("Visibility").selectOption("public");
  await reveal(page, "Example Two");
  await expect(
    card.getByRole("checkbox", { name: /Expression/ }),
  ).not.toBeChecked();
  await expect(card.getByLabel("Visibility")).toHaveValue("private");
});

test("protects collections across tabs and when browser data cannot be parsed", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const other = await context.newPage();
  await other.goto("/");
  await reveal(page, "Example One");
  await reveal(other, "Example Two");
  const save = { name: "Save on this device", exact: true };
  await page.getByRole("button", save).click();
  await expect(other.locator("#saved")).toContainText("Example One");
  await other.getByRole("button", save).click();
  await expect(page.locator("#saved")).toContainText("Example Two");
  await page.getByRole("button", save).click();
  await expect(page.locator(".status")).toContainText("already saved");
  await expect(other.locator("#saved li")).toHaveCount(2);
  await other.evaluate(() =>
    localStorage.setItem("numera.profiles.v1", "{broken"),
  );
  await expect(page.locator(".status")).toContainText("left untouched");
  await page.getByRole("button", save).click();
  await expect(page.locator(".status")).toContainText("Could not update");
  expect(
    await page.evaluate(() => localStorage.getItem("numera.profiles.v1")),
  ).toBe("{broken");
});
