// =============================================
// Módulo de Normalização de Dados v2.0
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
 * Converte string de área para número
 * Ex: "120,5 m²" → 120.5, "120.5m2" → 120.5
 * @param {string|number} areaStr
 * @returns {number|null}
 */
export function parseArea(areaStr) {
  if (areaStr === null || areaStr === undefined) return null;
  if (typeof areaStr === 'number') return areaStr;

  const str = String(areaStr);
  // Remove "m²", "m2", "metros", e espaços extras
  let cleaned = str
    .replace(/m[²2]/gi, '')
    .replace(/metros?\s*(quadrados?)?/gi, '')
    .replace(/\s/g, '')
    .trim();

  // Formato BR: 120,50 → 120.50
  if (cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  }

  const value = parseFloat(cleaned);
  return isNaN(value) || value <= 0 ? null : value;
}

/**
 * Normaliza inteiro (quartos, vagas, etc)
 * @param {string|number} val
 * @returns {number|null}
 */
export function parseIntSafe(val) {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return Math.max(0, Math.floor(val));
  const parsed = parseInt(String(val).replace(/\D/g, ''), 10);
  return isNaN(parsed) || parsed < 0 ? null : parsed;
}

/**
 * Normaliza array de imagens — garante array de strings válidas
 * @param {any} images
 * @param {string|null} coverImage - Imagem de capa (fallback)
 * @returns {string[]}
 */
export function normalizeImages(images, coverImage) {
  let result = [];

  if (Array.isArray(images)) {
    result = images.filter(img => typeof img === 'string' && img.startsWith('http'));
  }

  // Adiciona cover image se não existir no array
  if (coverImage && typeof coverImage === 'string' && coverImage.startsWith('http')) {
    if (!result.includes(coverImage)) {
      result.unshift(coverImage);
    }
  }

  return result;
}

/**
 * Normaliza todos os dados extraídos pelo scraping
 * @param {object} rawData - Dados brutos do scraping
 * @returns {object} Dados normalizados
 */
export function normalizePropertyData(rawData) {
  const { city, state } = extractCityState(rawData.location);
  const auctionDate = parseDate(rawData.auctionDate);
  const images = normalizeImages(rawData.images, rawData.coverImage || rawData.imageUrl);

  return {
    title: cleanHtml(rawData.title) || 'Imóvel sem título',
    location: cleanHtml(rawData.location) || null,
    city: rawData.city || city,
    state: rawData.state || state,
    description: cleanHtml(rawData.description) || null,
    appraisalValue: parseMoneyBR(rawData.appraisalValue),
    minimumBid: parseMoneyBR(rawData.minimumBid),
    auctionDate,
    auctionDateStr: rawData.auctionDate || null,
    occupationStatus: parseOccupation(rawData.occupationStatus || rawData.description),
    imageUrl: images[0] || null,
    propertyType: rawData.propertyType || null,

    // Novos campos v2.0
    area: parseArea(rawData.area),
    bedrooms: parseIntSafe(rawData.bedrooms),
    bathrooms: parseIntSafe(rawData.bathrooms),
    parkingSpaces: parseIntSafe(rawData.parkingSpaces),
    auctionType: rawData.auctionType || null,
    auctioneerName: rawData.auctioneerName || null,
    images,
  };
}
