import { expect, test } from '@playwright/test';

const STARTER_PATHS = [
  '/mindset/problem-solving/',
  '/developer-tools/terminal/',
  '/git-github/branches/',
  '/open-source/contributing/',
  '/git-github/pull-requests/',
  '/git-github/reviews/',
];

test('home and all six starter lessons load cleanly without placeholders (T01)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Write your first pull request/i })).toBeVisible();

  for (const path of STARTER_PATHS) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    const bodyText = await page.locator('main').innerText();
    expect(bodyText.length, path).toBeGreaterThan(200);
    expect(bodyText).not.toMatch(/\[TODO\]|lorem ipsum|coming soon/i);
  }
});

test('first PR practice flow: 0/3 -> open views -> 3/3 -> compare -> persist -> reset (T03, T04, T10)', async ({ page }) => {
  await page.goto('/practice/first-pr/');

  // Before opening diff & tree, verification option C should be disabled
  const verOptionC = page.locator('input[name="check-verification"][value="c"]');
  await expect(verOptionC).toBeDisabled();

  // Weak draft attempt -> 0/3
  await page.getByRole('button', { name: /Try weak sample/i }).click();
  await page.getByRole('button', { name: /Check my draft/i }).click();
  await expect(page.getByText(/Result: 0\/3 checks passed/i)).toBeVisible();

  // Open both views
  await page.getByRole('button', { name: /Open diff/i }).click();
  await page.getByRole('button', { name: /Open file tree/i }).click();
  await expect(verOptionC).toBeEnabled();

  // Revise draft to 3/3
  await page.getByRole('button', { name: /Revise draft/i }).click();
  await page.getByLabel(/PR title/i).fill('Update README example path to examples/hello.py');
  await page.getByLabel(/Explanation/i).fill(
    'The old README pointed beginners to examples/start.py. Updated it to examples/hello.py and compared with the file tree.'
  );
  await page.locator('input[name="check-change"][value="b"]').check();
  await page.locator('input[name="check-impact"][value="a"]').check();
  await page.locator('input[name="check-verification"][value="c"]').check();
  await page.getByRole('button', { name: /Check my draft/i }).click();

  await expect(page.getByText(/Result: 3\/3 checks passed/i)).toBeVisible();
  await expect(page.getByText(/Attempt comparison/i)).toBeVisible();

  // Persist across reload
  await page.goto('/progress/');
  await expect(page.getByText(/3\/3 best check score/i)).toBeVisible();

  // Reset confirmation dialog
  await page.getByRole('button', { name: /^Reset progress$/i }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /^Reset progress$/i }).click();
  await expect(page.getByText(/Not started yet/i)).toBeVisible();
});

test('mentor drawer uses explicit fixture mode and returns focus on Escape (T02, T12)', async ({ page }) => {
  await page.goto('/git-github/pull-requests/');
  const trigger = page.getByRole('button', { name: /Ask mentor about this lesson/i });
  await trigger.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByLabel(/Your question/i).fill('Git ನಲ್ಲಿ branch ಯಾಕೆ ಬೇಕು?');
  await dialog.getByRole('button', { name: /Send question/i }).click();

  await expect(dialog.getByText(/Simulated local fixture/i)).toBeVisible();
  await expect(dialog.getByText(/MCP lesson lookup/i)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('repo explorer sample badge works cleanly (T09)', async ({ page }) => {
  await page.goto('/explorer/');
  await page.getByRole('button', { name: /Open Issue 17 sample/i }).click();
  await expect(page.getByText(/Bundled sample fixture/i)).toBeVisible();
  await expect(page.getByText(/sample\/greeting/i)).toBeVisible();
});

test('responsive viewports have no horizontal overflow (T12)', async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/practice/first-pr/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    );
    expect(overflow, `overflow at ${width}px`).toBe(false);
  }
});
