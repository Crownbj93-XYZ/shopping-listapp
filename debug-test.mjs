import { chromium } from '@playwright/test';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_URL = `file://${join(__dirname, 'index.html')}`;
const SHOT_DIR = join(__dirname, 'screenshots');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 520, height: 900 } });

  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // Add items
  for (const name of ['우유', '계란', '식빵']) {
    await page.fill('#itemInput', name);
    await page.press('#itemInput', 'Enter');
  }

  // Debug: check DOM
  const listHTML = await page.locator('#list').innerHTML();
  console.log('List innerHTML:', listHTML);

  const itemCount = await page.locator('li').count();
  console.log('Item count:', itemCount);

  const boundingBox = await page.locator('#list').boundingBox();
  console.log('List bounding box:', boundingBox);

  for (let i = 0; i < itemCount; i++) {
    const box = await page.locator('li').nth(i).boundingBox();
    const text = await page.locator('li').nth(i).textContent();
    console.log(`Item ${i}: text="${text}", box=`, box);
  }

  await page.screenshot({ path: join(SHOT_DIR, 'debug.png'), fullPage: true });
  await browser.close();
}

run().catch(e => { console.error(e); process.exit(1); });