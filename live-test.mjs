import { chromium } from '@playwright/test';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_URL = `file://${join(__dirname, 'index.html')}`;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function run() {
  const browser = await chromium.launch({ headless: false, slowMo: 300 });
  const page = await browser.newPage({ viewport: { width: 480, height: 700 } });

  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(1000);

  // 1. Add items one by one
  console.log('아이템 추가 테스트...');
  for (const name of ['우유', '계란', '식빵', '사과', '치즈']) {
    await page.fill('#itemInput', name);
    await sleep(300);
    await page.press('#itemInput', 'Enter');
    await sleep(400);
  }
  console.log('아이템 5개 추가 완료');
  await sleep(1000);

  // 2. Check items
  console.log('체크 테스트...');
  await page.click('li:nth-child(1) .checkbox');
  await sleep(500);
  await page.click('li:nth-child(3) .checkbox');
  await sleep(500);
  console.log('"우유", "식빵" 체크 완료');
  await sleep(1000);

  // 3. Uncheck
  console.log('체크 해제 테스트...');
  await page.click('li:nth-child(1) .checkbox');
  console.log('"우유" 체크 해제 완료');
  await sleep(1000);

  // 4. Delete item
  console.log('삭제 테스트...');
  await page.click('li:nth-child(4) .delete-btn');
  console.log('"사과" 삭제 완료');
  await sleep(1000);

  // 5. Reload to verify persistence
  console.log('새로고침 후 데이터 유지 테스트...');
  await page.reload();
  await sleep(1500);

  const count = await page.locator('li').count();
  console.log(`새로고침 후 아이템 ${count}개 유지 확인`);

  await sleep(2000);
  console.log('\n모든 테스트 완료!');
  await browser.close();
}

run().catch(e => { console.error(e); process.exit(1); });