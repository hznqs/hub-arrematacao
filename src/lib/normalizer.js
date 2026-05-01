// =============================================
// Módulo de Normalização de Dados
// Padroniza os dados extraídos pelo scraping
// =============================================

/**
 * Converte string de valor monetário brasileiro para número
 * Ex: "R$ 350.000,00" → 350000
 * @param {string} valueStr - String com o valor monetário
 * @returns {number|null} Valor numérico ou null
 */
export function parseMoneyBR(valueStr) {
  if (valueStr === null || valueStr === undefined) return null;
  if (typeof valueStr === 'number') return valueStr;

  // Ensure it's a string before calling string methods
  const str = String(valueStr);

  // Remove tudo que não é dígito, ponto ou vírgula
  let cleaned = str
    .replace(/R\$\s*/gi, '')
    .replace(/\s/g, '')
    .trim();

  // Formato brasileiro: 350.000,00
  // Remove pontos de milhar e substitui vírgula por ponto decimal
  cleaned = cleaned.replace(/\./g, '').replace(',', '.');

  const value = parseFloat(cleaned);
  return isNaN(value) ? null : value;
}

/**
 * Extrai cidade e estado de uma string de localização
 * Ex: "Rua das Flores, 123 - São Paulo/SP" → { city: "São Paulo", state: "SP" }
 * @param {string} locationStr - String de localização
 * @returns {{ city: string|null, state: string|null }}
 */
export function extractCityState(locationStr) {
  if (!locationStr) return { city: null, state: null };

  // Tenta padrão "Cidade/UF" ou "Cidade - UF" ou "Cidade, UF"
  const patterns = [
    /([A-Za-zÀ-ú\s]+)\s*\/\s*([A-Z]{2})/,        // Cidade/UF
    /([A-Za-zÀ-ú\s]+)\s*-\s*([A-Z]{2})/,           // Cidade - UF
    /([A-Za-zÀ-ú\s]+),\s*([A-Z]{2})/,              // Cidade, UF
    /(?:em|município de)\s+([A-Za-zÀ-ú\s]+)\s*[-/]\s*([A-Z]{2})/i, // "em Cidade - UF"
  ];

  for (const pattern of patterns) {
    const match = locationStr.match(pattern);
    if (match) {
      return {
        city: match[1].trim(),
        state: match[2].trim(),
      };
    }
  }

  return { city: locationStr.trim(), state: null };
}

/**
 * Limpa texto HTML residual de uma string
 * @param {string} text - Texto com possível HTML
 * @returns {string} Texto limpo
 */
export function cleanHtml(text) {
  if (!text) return '';
  return text
    .replace(/<[^>]*>/g, '')       // Remove tags HTML
    .replace(/&nbsp;/g, ' ')       // Substitui &nbsp;
    .replace(/&amp;/g, '&')        // Substitui &amp;
    .replace(/&lt;/g, '<')         // Substitui &lt;
    .replace(/&gt;/g, '>')         // Substitui &gt;
    .replace(/&quot;/g, '"')       // Substitui &quot;
    .replace(/\s+/g, ' ')         // Normaliza espaços
    .trim();
}

/**
 * Tenta extrair a data do leilão a partir de uma string
 * @param {string} dateStr - String com data
 * @returns {Date|null} Objeto Date ou null
 */
export function parseDate(dateStr) {
  if (!dateStr) return null;

  // Tenta formato DD/MM/YYYY ou DD/MM/YYYY HH:mm
  const brMatch = dateStr.match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (brMatch) {
    const [, day, month, year, hour = '00', minute = '00'] = brMatch;
    return new Date(`${year}-${month}-${day}T${hour}:${minute}:00`);
  }

  // Tenta formato ISO
  const isoDate = new Date(dateStr);
  if (!isNaN(isoDate.getTime())) {
    return isoDate;
  }

  return null;
}

/**
 * Detecta o status de ocupação a partir de texto
 * @param {string} text - Texto contendo informação de ocupação
 * @returns {string} "Ocupado", "Desocupado" ou "Não informado"
 */
export function parseOccupation(text) {
  if (!text) return 'Não informado';

  const lower = text.toLowerCase();

  if (lower.includes('desocupado') || lower.includes('vazio') || lower.includes('livre')) {
    return 'Desocupado';
  }
  if (lower.includes('ocupado') || lower.includes('com morador') || lower.includes('habitado')) {
    return 'Ocupado';
  }

  return 'Não informado';
}

/**
 * Normaliza todos os dados extraídos pelo scraping
 * @param {object} rawData - Dados brutos do scraping
 * @returns {object} Dados normalizados
 */
export function normalizePropertyData(rawData) {
  const { city, state } = extractCityState(rawData.location);
  const auctionDate = parseDate(rawData.auctionDate);

  return {
    title: cleanHtml(rawData.title) || 'Imóvel sem título',
    location: cleanHtml(rawData.location) || null,
    city,
    state,
    description: cleanHtml(rawData.description) || null,
    appraisalValue: parseMoneyBR(rawData.appraisalValue),
    minimumBid: parseMoneyBR(rawData.minimumBid),
    auctionDate,
    auctionDateStr: rawData.auctionDate || null,
    occupationStatus: parseOccupation(rawData.occupationStatus || rawData.description),
    imageUrl: rawData.imageUrl || rawData.coverImage || null,
    propertyType: rawData.propertyType || null,
  };
}
