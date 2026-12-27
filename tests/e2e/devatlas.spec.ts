import { expect, test } from '@playwright/test';

const ALL_LESSON_PATHS = [
  '/mindset/problem-solving/',
  '/mindset/debugging/',
  '/mindset/reading-docs/',
  '/developer-tools/terminal/',
  '/developer-tools/linux/',
  '/developer-tools/editors/',
  '/developer-tools/packages/',
  '/git-github/basics/',
  '/git-github/branches/',
  '/git-github/pull-requests/',
  '/git-github/reviews/',
  '/open-source/discovery/',
  '/open-source/contributing/',
  '/open-source/maintaining/',
  '/technology-stacks/architecture/',
  '/engineering/testing/',
  '/engineering/ci-cd/',
  '/engineering/deployment/',
  '/ai/coding-agents/',
  '/ai/mcp/',
];

const APP_ROUTES = [
  '/',
  '/practice/first-pr/',
  '/practice/simulator/',
  '/mentor/',
  '/explorer/',
  '/progress/',
  '/privacy/',
];

test('home and all 20 published lessons load cleanly with one h1 and no placeholders (T01, T15)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Learn how developers think/i })).toBeVisible();
  expect(await page.locator('h1').count()).toBe(1);

  for (const route of ALL_LESSON_PATHS) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBe(200);
    expect(await page.locator('h1').count(), `h1 count on ${route}`).toBe(1);
    const bodyText = await page.locator('main').innerText();
    expect(bodyText.length, route).toBeGreaterThan(200);
    expect(bodyText, route).not.toMatch(/\[TODO\]|lorem ipsum|coming soon/i);
  }
});

test('first PR practice flow: 0/3 -> open views -> 3/3 -> compare -> persist -> reset (T03, T04, T10)', async ({ page }) => {
  await page.goto('/practice/first-pr/');

  const verOptionC = page.locator('input[name="check-verification"][value="c"]');
  await expect(verOptionC).toBeDisabled();

  await page.getByRole('button', { name: /Try weak sample/i }).click();
  await page.getByRole('button', { name: /Check my draft/i }).click();
  await expect(page.getByText(/Result: 0\/3 checks passed/i)).toBeVisible();

  await page.getByRole('button', { name: /Open diff/i }).click();
  await page.getByRole('button', { name: /Open file tree/i }).click();
  await expect(verOptionC).toBeEnabled();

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

  await page.goto('/progress/');
  await expect(page.getByText(/3\/3 best check score/i)).toBeVisible();

  await page.getByRole('button', { name: /^Reset progress$/i }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: /^Reset progress$/i }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /^Reset progress$/i }).click();
  await expect(page.getByText(/Not started yet/i)).toBeVisible();
});

test('engineering simulator: hint on wrong choice, pass updates progress and persists (R9, T10)', async ({ page }) => {
  await page.goto('/practice/simulator/');
  await page.locator('input[name="sim-prod-500"][value="a"]').check();
  await page.getByRole('button', { name: /Check decision/i }).click();
  await expect(page.getByText(/Not quite the safest first move/i)).toBeVisible();

  await page.locator('input[name="sim-prod-500"][value="b"]').check();
  await page.getByRole('button', { name: /Check decision/i }).click();
  await expect(page.getByText(/Good engineering call!/i)).toBeVisible();
  await expect(page.getByText(/Scenarios solved: 1\/4/i)).toBeVisible();

  await page.goto('/progress/');
  await expect(page.getByText(/Simulator scenarios:\s*1 of 4/i)).toBeVisible();
  await expect(page.getByText(/Production API returns 500 errors/i)).toBeVisible();
});

test('corrupted localStorage recovers gracefully on /progress/ (T10)', async ({ page }) => {
  await page.goto('/progress/');
  await page.evaluate(() => {
    window.localStorage.setItem('devatlas.progress.v1', '{"version":99,"corrupt":true}');
  });
  await page.reload();
  await expect(page.getByText(/corrupted and was safely reset/i)).toBeVisible();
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

test('repo explorer sample badge and quick orientation signals work cleanly (T09)', async ({ page }) => {
  await page.goto('/explorer/');
  await page.getByRole('button', { name: /Open Issue 17 sample/i }).click();
  await expect(page.getByText(/Bundled sample fixture/i)).toBeVisible();
  await expect(page.getByText(/sample\/greeting/i)).toBeVisible();
  await expect(page.getByText(/Quick orientation/i)).toBeVisible();
});

test('responsive app routes have no horizontal overflow and a single h1 (T12)', async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of APP_ROUTES) {
      await page.goto(route);
      expect(await page.locator('h1').count(), `h1 count on ${route} at ${width}px`).toBe(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(overflow, `overflow on ${route} at ${width}px`).toBe(false);
    }
  }
});
