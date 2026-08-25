const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') console.log('PAGE ERROR LOG:', msg.text());
    else console.log('PAGE LOG:', msg.text());
  });
  page.on('pageerror', err => console.log('PAGE EXCEPTION:', err.message));

  console.log('Navigating...');
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle0' });
  console.log('Done.');
  await browser.close();
})();
