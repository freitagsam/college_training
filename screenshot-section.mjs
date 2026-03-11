import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotDir = path.join(__dirname, 'temporary screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

const url = process.argv[2] || 'http://localhost:3000';
const scrollY = parseInt(process.argv[3] || '0');
const label = process.argv[4] || 'section';

const browser = await puppeteer.launch({
  executablePath: 'C:/Users/samfr/.cache/puppeteer/chrome/win64-146.0.7680.31/chrome-win64/chrome.exe',
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 800));

// Scroll through to trigger reveals
const pageHeight = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < pageHeight; y += 500) {
  await page.evaluate(yPos => window.scrollTo(0, yPos), y);
  await new Promise(r => setTimeout(r, 60));
}
// Disable transitions and force-reveal all elements instantly
await page.evaluate(() => {
  const style = document.createElement('style');
  style.textContent = '.reveal { transition: none !important; transition-delay: 0s !important; }';
  document.head.appendChild(style);
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
});
await page.evaluate(yPos => window.scrollTo(0, yPos), scrollY);
await new Promise(r => setTimeout(r, 300));

let n = 1;
while (fs.existsSync(path.join(screenshotDir, `screenshot-${n}-${label}.png`))) n++;
const outPath = path.join(screenshotDir, `screenshot-${n}-${label}.png`);
await page.screenshot({ path: outPath });
await browser.close();
console.log(`Saved: ${outPath}`);
