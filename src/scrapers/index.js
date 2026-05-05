// =============================================
// Registro de Scrapers v2.0
// Orquestra qual scraper usar com base na URL
// =============================================

import { scrapeGeneric } from './generic';
import { scrapeZuk } from './zuk';
import { scrapeMegaLeiloes } from './megaleiloes';

/**
 * Orquestrador de Scraping
 * @param {string} url - URL do imóvel
 * @returns {Promise<object>} Dados brutos do imóvel
 */
export async function scrapeProperty(url) {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname.toLowerCase();
  
  let rawData = null;

  try {
    // 1. Tenta scrapers especializados
    if (hostname.includes('portalzuk.com.br')) {
      console.log('[Scraper] Usando scraper especializado: ZUK');
      rawData = await scrapeZuk(url);
    } 
    else if (hostname.includes('megaleiloes.com.br')) {
      console.log('[Scraper] Usando scraper especializado: MEGA LEILÕES');
      rawData = await scrapeMegaLeiloes(url);
    }
    
    // 2. Fallback para Scraper Genérico com IA
    if (!rawData || !rawData.title) {
      console.log('[Scraper] Usando fallback: GENERIC IA');
      rawData = await scrapeGeneric(url);
    }

    // Garante que o domínio esteja presente
    rawData.domain = hostname;
    
    return rawData;
  } catch (error) {
    console.error(`[Scraper Index] Erro ao processar URL ${url}:`, error);
    // Se tudo falhar, tenta o genérico uma última vez ou propaga o erro
    if (rawData) return rawData; 
    return await scrapeGeneric(url);
  }
}
