// =============================================
// Scraper: Mega Leilões (megaleiloes.com.br)
// Extrai dados de imóveis da plataforma Mega Leilões
// Usa Puppeteer para renderizar JavaScript
// =============================================

import puppeteer from 'puppeteer';

/**
 * Configuração do Puppeteer
 */
const BROWSER_CONFIG = {
  headless: 'new',
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-accelerated-2d-canvas',
    '--disable-gpu',
    '--window-size=1920x1080',
  ],
};

const PAGE_TIMEOUT = 30000; // 30 segundos

/**
 * Extrai texto de um seletor CSS, retornando null se não encontrar
 * @param {object} page - Página do Puppeteer
 * @param {string} selector - Seletor CSS
 * @returns {Promise<string|null>}
 */
async function safeExtract(page, selector) {
  try {
    const element = await page.$(selector);
    if (!element) return null;
    const text = await page.evaluate(el => el.textContent, element);
    return text ? text.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Extrai atributo de um elemento, retornando null se não encontrar
 * @param {object} page - Página do Puppeteer
 * @param {string} selector - Seletor CSS
 * @param {string} attribute - Nome do atributo
 * @returns {Promise<string|null>}
 */
async function safeExtractAttr(page, selector, attribute) {
  try {
    const element = await page.$(selector);
    if (!element) return null;
    const value = await page.evaluate((el, attr) => el.getAttribute(attr), element, attribute);
    return value || null;
  } catch {
    return null;
  }
}

/**
 * Scraper principal do Mega Leilões
 * @param {string} url - URL do lote no Mega Leilões
 * @returns {Promise<object>} Dados brutos extraídos
 */
export async function scrapeMegaLeiloes(url) {
  let browser = null;

  try {
    // Inicia o navegador
    browser = await puppeteer.launch(BROWSER_CONFIG);
    const page = await browser.newPage();

    // Configura timeout e user agent
    await page.setDefaultTimeout(PAGE_TIMEOUT);
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Navega até a página
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: PAGE_TIMEOUT,
    });

    // Aguarda o conteúdo principal carregar
    await page.waitForSelector('body', { timeout: 10000 });

    // Tenta aguardar elementos específicos do Mega Leilões
    try {
      await page.waitForSelector('.lot-title, .lote-titulo, h1, .property-title', { timeout: 5000 });
    } catch {
      // Continua mesmo se não encontrar o seletor específico
    }

    // ========================================
    // EXTRAÇÃO DE DADOS
    // Múltiplos seletores por campo (fallback)
    // ========================================

    // Título
    const title = await safeExtract(page, '.lot-title') 
      || await safeExtract(page, '.lote-titulo')
      || await safeExtract(page, '.property-title')
      || await safeExtract(page, 'h1.title')
      || await safeExtract(page, 'h1');

    // Valor de avaliação
    const appraisalValue = await safeExtract(page, '.appraisal-value')
      || await safeExtract(page, '.valor-avaliacao')
      || await safeExtract(page, '[data-avaliacao]')
      || await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll('*'));
        for (const el of elements) {
          const text = el.textContent || '';
          if (text.toLowerCase().includes('avaliação') || text.toLowerCase().includes('avaliado')) {
            const valueMatch = text.match(/R\$\s*[\d.,]+/);
            if (valueMatch) return valueMatch[0];
          }
        }
        return null;
      });

    // Valor mínimo / lance inicial
    const minimumBid = await safeExtract(page, '.minimum-bid')
      || await safeExtract(page, '.lance-inicial')
      || await safeExtract(page, '.valor-minimo')
      || await safeExtract(page, '.initial-bid')
      || await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll('*'));
        for (const el of elements) {
          const text = el.textContent || '';
          if (
            text.toLowerCase().includes('lance inicial') ||
            text.toLowerCase().includes('valor mínimo') ||
            text.toLowerCase().includes('lance mínimo')
          ) {
            const valueMatch = text.match(/R\$\s*[\d.,]+/);
            if (valueMatch) return valueMatch[0];
          }
        }
        return null;
      });

    // Localização
    const location = await safeExtract(page, '.lot-location')
      || await safeExtract(page, '.lote-endereco')
      || await safeExtract(page, '.property-location')
      || await safeExtract(page, '.address')
      || await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll('*'));
        for (const el of elements) {
          const text = el.textContent || '';
          if (
            text.toLowerCase().includes('endereço') ||
            text.toLowerCase().includes('localização')
          ) {
            return text.replace(/endereço|localização/gi, '').trim();
          }
        }
        return null;
      });

    // Descrição
    const description = await safeExtract(page, '.lot-description')
      || await safeExtract(page, '.lote-descricao')
      || await safeExtract(page, '.property-description')
      || await safeExtract(page, '.description');

    // Data do leilão
    const auctionDate = await safeExtract(page, '.auction-date')
      || await safeExtract(page, '.data-leilao')
      || await safeExtract(page, '.lot-date')
      || await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll('*'));
        for (const el of elements) {
          const text = el.textContent || '';
          if (text.toLowerCase().includes('data') && text.match(/\d{2}\/\d{2}\/\d{4}/)) {
            const dateMatch = text.match(/\d{2}\/\d{2}\/\d{4}(?:\s+\d{2}:\d{2})?/);
            if (dateMatch) return dateMatch[0];
          }
        }
        return null;
      });

    // Status de ocupação
    const occupationStatus = await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll('*'));
      for (const el of elements) {
        const text = (el.textContent || '').toLowerCase();
        if (text.includes('ocupado') || text.includes('desocupado') || text.includes('ocupação')) {
          if (text.includes('desocupado')) return 'Desocupado';
          if (text.includes('ocupado')) return 'Ocupado';
        }
      }
      return null;
    });

    // Imagem principal
    const imageUrl = await safeExtractAttr(page, '.lot-image img', 'src')
      || await safeExtractAttr(page, '.lote-imagem img', 'src')
      || await safeExtractAttr(page, '.property-image img', 'src')
      || await safeExtractAttr(page, '.carousel img, .slider img, .gallery img', 'src')
      || await safeExtractAttr(page, 'img[alt*="lote"], img[alt*="imóvel"]', 'src');

    // Tipo de imóvel
    const propertyType = await page.evaluate(() => {
      const text = document.body.textContent.toLowerCase();
      const types = ['apartamento', 'casa', 'terreno', 'sala comercial', 'galpão', 'fazenda', 'sítio', 'loja'];
      for (const type of types) {
        if (text.includes(type)) return type.charAt(0).toUpperCase() + type.slice(1);
      }
      return null;
    });

    // Monta o objeto de resultado
    const result = {
      title: title || 'Título não encontrado',
      appraisalValue,
      minimumBid,
      location,
      description,
      auctionDate,
      occupationStatus,
      imageUrl,
      propertyType,
    };

    return result;
  } catch (error) {
    throw new Error(`Falha no scraping do Mega Leilões: ${error.message}`);
  } finally {
    // Sempre fecha o browser
    if (browser) {
      try {
        await browser.close();
      } catch {
        // Ignora erro ao fechar
      }
    }
  }
}
