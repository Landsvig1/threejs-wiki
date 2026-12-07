import { expect, test } from "@playwright/test";

test("course progress persists across reload and updates overview", async ({
  page,
}) => {
  await page.goto("/courses/foundations");

  await expect(page.getByTestId("course-progress-count")).toHaveText("0/2");

  await page.getByRole("link", { name: /Scene graph and transforms/i }).click();
  await expect(page).toHaveURL("/courses/foundations/scene-graph");

  const markDoneButton = page.getByTestId("mark-done-button");
  await expect(markDoneButton).toHaveText("Mark done");
  await markDoneButton.click();
  await expect(markDoneButton).toHaveText("✓ Done");

  await page.reload();
  await expect(page.getByTestId("mark-done-button")).toHaveText("✓ Done");

  const stored = await page.evaluate(() =>
    window.localStorage.getItem("threejs-wiki:progress:v1")
  );
  expect(stored).toBeTruthy();
  const parsed = JSON.parse(stored ?? "{}");
  expect(typeof parsed["foundations/scene-graph"]).toBe("string");

  await page.goto("/courses/foundations");
  await expect(page.getByTestId("course-progress-count")).toHaveText("1/2");
  await expect(page.getByTestId("lesson-tick-scene-graph")).toHaveText("✓");
  await expect(page.getByTestId("lesson-tick-color-management")).toHaveText("");
});
