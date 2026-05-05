// =============================================
// Scraper: Mega Leilões
// Especializado para megaleiloes.com.br
// =============================================

import puppeteer from 'puppeteer';

export async function scrapeMegaLeiloes(url) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    const data = await page.evaluate(() => {
      const getText = (sel) => document.querySelector(sel)?.innerText?.trim() || null;
      
      const title = getText('.title-property') || getText('h1');
      const appraisalValue = getText('.appraisal-value .value');
      const minimumBid = getText('.current-bid .value');
      const location = getText('.location-property');
      
      const images = Array.from(document.querySelectorAll('.carousel-images img'))
        .map(img => img.src)
        .filter(src => src && src.startsWith('http'));

      const description = getText('#description-tab');

      return {
        title,
        appraisalValue,
        minimumBid,
        location,
        images,
        description,
        domain: 'megaleiloes.com.br'
      };
    });

    return data;
  } finally {
    await browser.close();
  }
}
