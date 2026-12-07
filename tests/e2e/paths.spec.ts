import { expect, test } from "@playwright/test";

test("paths share course progress and continue link advances", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("path-card-starter")).toBeVisible();
  await expect(page.getByTestId("path-card-full-stack")).toBeVisible();

  await page.goto("/paths/full-stack");
  await expect(page.getByTestId("path-progress-full-stack-foundations")).toHaveText("0/2");
  await expect(page.getByTestId("path-continue")).toHaveAttribute(
    "href",
    "/courses/foundations/scene-graph"
  );

  await page.goto("/courses/foundations/scene-graph");
  await page.getByTestId("mark-done-button").click();
  await expect(page.getByTestId("mark-done-button")).toHaveText("✓ Done");

  await page.goto("/paths/starter");
  await expect(page.getByTestId("path-progress-starter-foundations")).toHaveText("1/2");
  await expect(page.getByTestId("path-continue")).toHaveAttribute(
    "href",
    "/courses/foundations/color-management"
  );

  await page.goto("/paths/full-stack");
  await expect(page.getByTestId("path-progress-full-stack-foundations")).toHaveText("1/2");
  await expect(page.getByTestId("path-continue")).toHaveAttribute(
    "href",
    "/courses/foundations/color-management"
  );

  await page.goto("/courses/foundations");
  await expect(page.getByTestId("part-of")).toContainText("Starter path");
  await expect(page.getByTestId("part-of")).toContainText("Full path");

  await page.goto("/");
  await expect(
    page.getByTestId("path-progress-full-stack-foundations")
  ).toHaveText("1/2");
});
