// =============================================
// Módulo de Cálculos Financeiros
// Desconto, ROI e Score de oportunidade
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
 * Classifica a oportunidade com base no desconto e ROI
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
 * @returns {object} Objeto com desconto, ROI, score e label
 */
export function analyzeProperty(appraisalValue, minimumBid) {
  const discountPercent = calcDiscount(appraisalValue, minimumBid);
  const estimatedROI = calcEstimatedROI(appraisalValue, minimumBid);
  const { score, label } = calcScore(discountPercent, estimatedROI, appraisalValue, minimumBid);

  return {
    discountPercent,
    estimatedROI,
    score,
    scoreLabel: label,
  };
}
