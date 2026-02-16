import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_URL = `file://${join(__dirname, 'index.html')}`;

test.describe('Shopping List App', () => {

  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto(APP_URL);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  // =============================================
  // TEST 1: Initial state
  // =============================================
  test('shows empty state on first load', async ({ page }) => {
    const empty = page.locator('.empty');
    await expect(empty).toBeVisible();
    await expect(empty).toHaveText('No items yet');

    // Stats should not be visible
    const stats = page.locator('#stats');
    await expect(stats).toBeEmpty();
  });

  // =============================================
  // TEST 2: Add item via button click
  // =============================================
  test('adds an item by clicking Add button', async ({ page }) => {
    await page.fill('#itemInput', 'Milk');
    await page.click('.input-row button');

    const item = page.locator('.item-name');
    await expect(item).toHaveCount(1);
    await expect(item).toHaveText('Milk');

    // Empty message should disappear
    await expect(page.locator('.empty')).toHaveCount(0);

    // Stats should update
    await expect(page.locator('#stats')).toContainText('1');
  });

  // =============================================
  // TEST 3: Add item via Enter key
  // =============================================
  test('adds an item by pressing Enter', async ({ page }) => {
    await page.fill('#itemInput', 'Eggs');
    await page.press('#itemInput', 'Enter');

    await expect(page.locator('.item-name')).toHaveText('Eggs');
  });

  // =============================================
  // TEST 4: Add multiple items
  // =============================================
  test('adds multiple items in order', async ({ page }) => {
    const items = ['Bread', 'Butter', 'Cheese'];

    for (const name of items) {
      await page.fill('#itemInput', name);
      await page.press('#itemInput', 'Enter');
    }

    const names = page.locator('.item-name');
    await expect(names).toHaveCount(3);
    await expect(names.nth(0)).toHaveText('Bread');
    await expect(names.nth(1)).toHaveText('Butter');
    await expect(names.nth(2)).toHaveText('Cheese');

    // Stats: Total 3, Done 0
    const stats = page.locator('#stats');
    await expect(stats).toContainText('3');
    await expect(stats).toContainText('0');
  });

  // =============================================
  // TEST 5: Empty input should not add item
  // =============================================
  test('does not add empty items', async ({ page }) => {
    await page.fill('#itemInput', '');
    await page.click('.input-row button');

    await expect(page.locator('.empty')).toBeVisible();
    await expect(page.locator('.item-name')).toHaveCount(0);
  });

  // =============================================
  // TEST 6: Whitespace-only input should not add item
  // =============================================
  test('does not add whitespace-only items', async ({ page }) => {
    await page.fill('#itemInput', '   ');
    await page.press('#itemInput', 'Enter');

    await expect(page.locator('.empty')).toBeVisible();
  });

  // =============================================
  // TEST 7: Check (toggle) an item
  // =============================================
  test('checks an item on checkbox click', async ({ page }) => {
    await page.fill('#itemInput', 'Apple');
    await page.press('#itemInput', 'Enter');

    // Click checkbox
    await page.click('.checkbox');

    const li = page.locator('li');
    await expect(li).toHaveClass(/checked/);

    // Item name should have line-through (via CSS class)
    const itemName = page.locator('.item-name');
    await expect(itemName).toBeVisible();

    // Stats: Done 1
    await expect(page.locator('#stats')).toContainText('1');
  });

  // =============================================
  // TEST 8: Uncheck a checked item
  // =============================================
  test('unchecks a checked item on second click', async ({ page }) => {
    await page.fill('#itemInput', 'Banana');
    await page.press('#itemInput', 'Enter');

    // Check then uncheck
    await page.click('.checkbox');
    await expect(page.locator('li')).toHaveClass(/checked/);

    await page.click('.checkbox');
    const liClass = await page.locator('li').getAttribute('class');
    expect(liClass).not.toContain('checked');
  });

  // =============================================
  // TEST 9: Delete an item
  // =============================================
  test('deletes an item on X button click', async ({ page }) => {
    await page.fill('#itemInput', 'Juice');
    await page.press('#itemInput', 'Enter');

    await expect(page.locator('.item-name')).toHaveCount(1);

    await page.click('.delete-btn');

    await expect(page.locator('.item-name')).toHaveCount(0);
    await expect(page.locator('.empty')).toBeVisible();
  });

  // =============================================
  // TEST 10: Delete specific item from multiple
  // =============================================
  test('deletes only the targeted item', async ({ page }) => {
    for (const name of ['A', 'B', 'C']) {
      await page.fill('#itemInput', name);
      await page.press('#itemInput', 'Enter');
    }

    await expect(page.locator('.item-name')).toHaveCount(3);

    // Delete the second item (B)
    await page.click('li:nth-child(2) .delete-btn');

    const names = page.locator('.item-name');
    await expect(names).toHaveCount(2);
    await expect(names.nth(0)).toHaveText('A');
    await expect(names.nth(1)).toHaveText('C');
  });

  // =============================================
  // TEST 11: Check multiple items and verify stats
  // =============================================
  test('stats update correctly with multiple checks', async ({ page }) => {
    for (const name of ['X', 'Y', 'Z']) {
      await page.fill('#itemInput', name);
      await page.press('#itemInput', 'Enter');
    }

    // Check first and third items
    await page.click('li:nth-child(1) .checkbox');
    await page.click('li:nth-child(3) .checkbox');

    const stats = page.locator('#stats');
    await expect(stats).toContainText('3');  // Total
    await expect(stats).toContainText('2');  // Done
  });

  // =============================================
  // TEST 12: Data persists after reload (localStorage)
  // =============================================
  test('persists items across page reload', async ({ page }) => {
    await page.fill('#itemInput', 'Persisted Item');
    await page.press('#itemInput', 'Enter');

    // Check the item
    await page.click('.checkbox');

    // Reload
    await page.reload();

    const names = page.locator('.item-name');
    await expect(names).toHaveCount(1);
    await expect(names).toHaveText('Persisted Item');

    // Check state should persist
    await expect(page.locator('li')).toHaveClass(/checked/);
  });

  // =============================================
  // TEST 13: Input clears after adding an item
  // =============================================
  test('clears the input field after adding', async ({ page }) => {
    await page.fill('#itemInput', 'Clear me');
    await page.press('#itemInput', 'Enter');

    await expect(page.locator('#itemInput')).toHaveValue('');
  });

  // =============================================
  // TEST 14: XSS prevention
  // =============================================
  test('escapes HTML in item names', async ({ page }) => {
    await page.fill('#itemInput', '<script>alert("xss")</script>');
    await page.press('#itemInput', 'Enter');

    const itemText = await page.locator('.item-name').textContent();
    expect(itemText).toBe('<script>alert("xss")</script>');

    // Ensure no script was executed
    const scriptCount = await page.locator('li script').count();
    expect(scriptCount).toBe(0);
  });
});