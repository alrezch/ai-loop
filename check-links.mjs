// The smallest useful check: every link and button at least 44 pixels tall, on a phone and on a laptop.
import { chromium } from "playwright-core";

export async function checkLinks(html) {
  const browser = await chromium.launch({ channel: "chrome" }), problems = [];
  for (const width of [375, 1440]) { // on a phone and on a laptop
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.setContent(html); // open the page in a real browser
    for (const link of await page.$$("a, button")) { // find every link and every button
      const box = await link.boundingBox(); // ask for the size of each one
      const name = (await link.textContent()).trim(), height = Math.round(box?.height ?? 0);
      if (height > 0 && height < 44) problems.push(`"${name}" is ${height} pixels tall on a ${width} pixel screen. It must be at least 44.`); // too small: into the list
    }
  }
  await browser.close();
  return problems; // give back the list; empty means the work is right
}
