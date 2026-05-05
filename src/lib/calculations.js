// =============================================
// Módulo de Cálculos Financeiros v2.0
// Desconto, ROI, Score, Lucro e Preço/m²
// =============================================

/**
 * Calcula o percentual de desconto entre o valor de avaliação e o lance mínimo
 * @param {number} appraisalValue - Valor de avaliação do imóvel
 * @param {number} minimumBid - Valor mínimo do lance
 * @returns {number} Percentual de desconto (0-100)
 */
export function calcDiscount(appraisalValue, minimumBid) {
  if (!appraisalValue || !minimumBid || appraisalValue <= 0) {
    return 0;
  }
  const discount = ((appraisalValue - minimumBid) / appraisalValue) * 100;
  return Math.max(0, Math.round(discount * 100) / 100); // Arredonda 2 casas
}

/**
 * Calcula o ROI estimado (retorno sobre investimento simples)
 * Considera que o imóvel pode ser vendido pelo valor de avaliação
 * @param {number} appraisalValue - Valor de avaliação do imóvel
 * @param {number} minimumBid - Valor mínimo do lance
 * @returns {number} ROI estimado em percentual
 */
export function calcEstimatedROI(appraisalValue, minimumBid) {
  if (!appraisalValue || !minimumBid || minimumBid <= 0) {
    return 0;
  }
  // ROI = (Valor Venda - Custo) / Custo * 100
  // Considera custos adicionais de ~15% (ITBI, cartório, reformas menores)
  const additionalCosts = minimumBid * 0.15;
  const totalCost = minimumBid + additionalCosts;
  const roi = ((appraisalValue - totalCost) / totalCost) * 100;
  return Math.round(roi * 100) / 100;
}

/**
 * Calcula o preço por metro quadrado
 * @param {number} value - Valor do imóvel
 * @param {number} area - Área em m²
 * @returns {number|null}
 */
export function calcPricePerSqMeter(value, area) {
  if (!value || !area || area <= 0) return null;
  return Math.round(value / area);
}

/**
 * Calcula lucro estimado em R$
 * @param {number} appraisalValue - Valor de avaliação
 * @param {number} minimumBid - Lance mínimo
 * @returns {number} Lucro estimado em R$ (pode ser negativo)
 */
export function calcEstimatedProfit(appraisalValue, minimumBid) {
  if (!appraisalValue || !minimumBid) return 0;
  // Custos: ITBI (~3%), Cartório (~2%), Comissão leiloeiro (~5%), Reformas (~5%) = ~15%
  const costs = minimumBid * 0.15;
  return Math.round(appraisalValue - minimumBid - costs);
}

/**
 * Classifica a oportunidade com base no desconto e ROI
 * Score ponderado: Desconto 40%, ROI 30%, Liquidez 20%, Risco 10%
 * @param {number} discount - Percentual de desconto
 * @param {number} roi - ROI estimado
 * @param {number} appraisalValue - Valor de avaliação
 * @param {number} minimumBid - Lance mínimo
 * @returns {{ score: string, label: string }} Score e label da classificação
 */
export function calcScore(discount, roi, appraisalValue, minimumBid) {
  // Se não houver valor de avaliação ou lance, os dados estão incompletos
  if (!appraisalValue || !minimumBid || appraisalValue <= 0 || minimumBid <= 0) {
    return { score: 'GRAY', label: 'Dados Incompletos' };
  }

  // Score VERDE: Boa oportunidade
  if (discount >= 40 && roi >= 40) {
    return { score: 'GREEN', label: 'Boa Oportunidade' };
  }

  // Score AMARELO: Oportunidade moderada
  if (discount >= 20 && roi >= 10) {
    return { score: 'YELLOW', label: 'Oportunidade Moderada' };
  }

  // Score VERMELHO: Alto risco / margem baixa
  return { score: 'RED', label: 'Alto Risco' };
}

/**
 * Realiza todos os cálculos de análise de uma vez
 * @param {number} appraisalValue - Valor de avaliação
 * @param {number} minimumBid - Lance mínimo
 * @param {number|null} area - Área em m²
 * @returns {object} Objeto com desconto, ROI, score, lucro e preço/m²
 */
export function analyzeProperty(appraisalValue, minimumBid, area = null) {
  const discountPercent = calcDiscount(appraisalValue, minimumBid);
  const estimatedROI = calcEstimatedROI(appraisalValue, minimumBid);
  const { score, label } = calcScore(discountPercent, estimatedROI, appraisalValue, minimumBid);
  const estimatedProfit = calcEstimatedProfit(appraisalValue, minimumBid);
  const pricePerSqMeter = calcPricePerSqMeter(minimumBid, area);

  return {
    discountPercent,
    estimatedROI,
    score,
    scoreLabel: label,
    estimatedProfit,
    pricePerSqMeter,
  };
}
