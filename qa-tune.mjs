export default async function run(page, ui) {
  // Tune to the worn mark (40.4 MHz) — the signal should lock and decode
  await page.locator('#dial').evaluate((el) => { el.value = 404; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(1200);
  const locked = await page.evaluate(() => ({
    lockedClass: document.body.classList.contains('locked'),
    signal: document.getElementById('signal').textContent,
    freq: document.getElementById('frequency').textContent,
    heard: document.querySelectorAll('#groups .heard').length,
  }));
  await page.waitForTimeout(4500);
  await page.locator('.slip').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.screenshot({ path: '404-locked.png' });
  return locked;
}
