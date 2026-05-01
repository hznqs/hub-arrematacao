// =============================================
// Router de Scrapers
// Detecta o domínio e direciona para o parser correto
// Estrutura modular: adicione novos scrapers facilmente
// =============================================

import { scrapeMegaLeiloes } from './megaLeiloes';
import { scrapeGeneric } from './generic';

/**
 * Mapa de scrapers registrados
 * Chave: substring do domínio
 * Valor: função de scraping
 */
const SCRAPERS = {
  'megaleiloes': scrapeMegaLeiloes,
  'mega-leiloes': scrapeMegaLeiloes,
  // Adicione novos scrapers aqui:
  // 'zukerman': scrapeZukerman,
  // 'sodresantoro': scrapeSodreSantoro,
  // 'lancenoleilao': scrapeLanceNoLeilao,
};

/**
 * Detecta o domínio de uma URL e retorna a chave do scraper correspondente
 * @param {string} url - URL do imóvel
 * @returns {{ domain: string, scraperKey: string|null }}
 */
export function detectDomain(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    // Procura correspondência no mapa de scrapers
    for (const key of Object.keys(SCRAPERS)) {
      if (hostname.includes(key)) {
        return { domain: hostname, scraperKey: key };
      }
    }

    return { domain: hostname, scraperKey: 'generic' };
  } catch {
    return { domain: 'unknown', scraperKey: 'generic' };
  }
}

/**
 * Lista os sites suportados nativamente
 * @returns {string[]} Nomes dos sites suportados
 */
export function getSupportedSites() {
  return Object.keys(SCRAPERS);
}

/**
 * Executa o scraping da URL usando o parser apropriado
 * @param {string} url - URL do imóvel em leilão
 * @returns {Promise<object>} Dados brutos extraídos
 * @throws {Error} Se a URL for inválida ou ocorrer erro
 */
export async function scrapeProperty(url) {
  // Valida URL
  if (!url || typeof url !== 'string') {
    throw new Error('URL inválida');
  }

  // Detecta o domínio
  const { domain, scraperKey } = detectDomain(url);

  // Executa o scraper correspondente (ou genérico se não achou)
  const scraperFn = scraperKey === 'generic' ? scrapeGeneric : SCRAPERS[scraperKey];

  try {
    const rawData = await scraperFn(url);
    return {
      ...rawData,
      domain,
      sourceUrl: url,
    };
  } catch (error) {
    throw new Error(`Erro ao analisar ${domain}: ${error.message}`);
  }
}

