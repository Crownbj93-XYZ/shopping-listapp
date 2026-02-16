import { chromium } from '@playwright/test';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_URL = `file://${join(__dirname, 'index.html')}`;
const SHOT_DIR = join(__dirname, 'screenshots');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 520, height: 700 } });

  // Clear state
  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  const shot = (name) => ({ path: join(SHOT_DIR, name), fullPage: true });

  // 1. Initial empty state
  await page.screenshot(shot('1-empty.png'));
  console.log('1. 초기 빈 화면 캡처');

  // 2. Add items
  for (const name of ['우유', '계란', '식빵', '사과', '치즈']) {
    await page.fill('#itemInput', name);
    await page.press('#itemInput', 'Enter');
  }
  await page.screenshot(shot('2-items-added.png'));
  console.log('2. 아이템 5개 추가 완료');

  // 3. Check some items
  await page.click('li:nth-child(1) .checkbox');
  await page.click('li:nth-child(3) .checkbox');
  await page.screenshot(shot('3-items-checked.png'));
  console.log('3. "우유", "식빵" 체크 완료');

  // 4. Delete an item
  await page.click('li:nth-child(4) .delete-btn');
  await page.screenshot(shot('4-item-deleted.png'));
  console.log('4. "사과" 삭제 완료');

  // 5. Uncheck an item
  await page.click('li:nth-child(1) .checkbox');
  await page.screenshot(shot('5-item-unchecked.png'));
  console.log('5. "우유" 체크 해제 완료');

  // 6. Reload — verify persistence
  await page.reload();
  await page.screenshot(shot('6-after-reload.png'));
  console.log('6. 새로고침 후 데이터 유지 확인');

  await browser.close();
  console.log('\n모든 시각 테스트 완료! screenshots/ 폴더를 확인하세요.');
}

run().catch(e => { console.error(e); process.exit(1); });