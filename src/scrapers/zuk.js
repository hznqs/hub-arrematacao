// =============================================
// Scraper: Zuk (Leilão)
// Especializado para o portal portalzuk.com.br
// =============================================

import puppeteer from 'puppeteer';

export async function scrapeZuk(url) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    const data = await page.evaluate(() => {
      const getText = (sel) => document.querySelector(sel)?.innerText?.trim() || null;
      
      // Zuk usa classes específicas
      const title = getText('h1.title-leilao') || getText('.product-name');
      const appraisalValue = getText('.valor-avaliacao') || getText('.appraisal-value');
      const minimumBid = getText('.valor-lance') || getText('.price-current');
      const location = getText('.localizacao-imovel') || getText('.address');
      
      const images = Array.from(document.querySelectorAll('.gallery-image img, .product-images img'))
        .map(img => img.src || img.dataset.src)
        .filter(src => src && src.startsWith('http'));

      const description = getText('.descricao-leilao') || getText('.description-content');
      
      // Tenta extrair área e quartos de badges
      const badges = Array.from(document.querySelectorAll('.badge-item, .info-item')).map(el => el.innerText);
      const areaMatch = badges.find(b => b.includes('m²'))?.match(/(\d+)/);
      const roomsMatch = badges.find(b => b.includes('quarto'))?.match(/(\d+)/);

      return {
        title,
        appraisalValue,
        minimumBid,
        location,
        images,
        description,
        area: areaMatch ? areaMatch[1] : null,
        bedrooms: roomsMatch ? roomsMatch[1] : null,
        domain: 'portalzuk.com.br'
      };
    });

    return data;
  } finally {
    await browser.close();
  }
}
