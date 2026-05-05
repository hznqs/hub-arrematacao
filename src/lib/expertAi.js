// =============================================
// Expert AI v2.0 — Consultor de Investimento Profissional
// Usa Gemini para gerar relatório estruturado + Score 0-10
// Migrado para @google/genai (novo SDK)
// =============================================

import { GoogleGenAI } from '@google/genai';

/**
 * Gera um relatório de especialista com base nos dados do imóvel
 * @param {object} propertyData - Dados estruturados do imóvel
 * @param {object} metrics - Métricas calculadas (desconto, ROI)
 * @returns {Promise<{ markdown: string, structured: object }>}
 */
export async function generateExpertReport(propertyData, metrics = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return {
      markdown: '⚠️ *Chave da API do Gemini não configurada. Configure o GEMINI_API_KEY no .env para habilitar a Consultoria Especializada.*',
      structured: null,
    };
  }

  const ai = new GoogleGenAI({ apiKey });

  const formatCurrency = (val) => {
    if (!val) return 'Não informado';
    return `R$ ${Number(val).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  const inputData = `
TÍTULO: ${propertyData.title || 'Não informado'}
LOCALIZAÇÃO: ${propertyData.city || ''} ${propertyData.state || ''} - ${propertyData.location || 'Não informado'}
VALOR DE AVALIAÇÃO: ${formatCurrency(propertyData.appraisalValue)}
VALOR MÍNIMO (LANCE): ${formatCurrency(propertyData.minimumBid)}
DESCONTO CALCULADO: ${metrics.discountPercent ? metrics.discountPercent + '%' : 'N/A'}
ROI ESTIMADO: ${metrics.estimatedROI ? metrics.estimatedROI + '%' : 'N/A'}
DESCRIÇÃO: ${propertyData.description || 'Não informado'}
STATUS DE OCUPAÇÃO: ${propertyData.occupationStatus || 'Não informado'}
TIPO DE IMÓVEL: ${propertyData.propertyType || 'Não informado'}
ÁREA: ${propertyData.area ? propertyData.area + ' m²' : 'Não informado'}
QUARTOS: ${propertyData.bedrooms || 'Não informado'}
BANHEIROS: ${propertyData.bathrooms || 'Não informado'}
VAGAS: ${propertyData.parkingSpaces || 'Não informado'}
TIPO DE LEILÃO: ${propertyData.auctionType || 'Não informado'}
LEILOEIRO: ${propertyData.auctioneerName || 'Não informado'}
`;

  const prompt = `
Você é um consultor de investimentos imobiliários com 20 anos de experiência em arrematação de imóveis em leilão no Brasil.

Analise o imóvel abaixo e gere uma resposta em DUAS partes separadas pelo marcador "===STRUCTURED_JSON===".

PARTE 1: Relatório em Markdown (para exibição ao usuário)
PARTE 2: JSON estruturado (após o marcador ===STRUCTURED_JSON===)

---

DADOS DO IMÓVEL:
${inputData}

---

PARTE 1 — RELATÓRIO MARKDOWN:

Gere um relatório profissional e completo com as seguintes seções:

## 📊 Resumo Executivo
Análise geral em 2-3 linhas diretas. Inclua o desconto e a avaliação imediata.

## 💰 Análise Financeira
- Desconto real (percentual + classificação)
- Margem de lucro estimada (considere custos de 15%)
- Preço por m² (se tiver a área) e comparação com média regional estimada

## ⚠️ Análise de Riscos
- **Ocupação**: Risco associado ao status de ocupação
- **Jurídico**: Riscos legais (tipo de leilão, possíveis contestações)
- **Dívidas**: Alertas sobre possíveis débitos (IPTU, condomínio)
- **Documentação**: Itens que devem ser verificados no edital

## 📍 Análise da Região
Análise baseada na cidade/estado informado: potencial de valorização, liquidez do mercado local, demanda.

## 🎯 Estratégia de Arrematação
- Lance ideal sugerido
- Timing (participar da 1ª ou 2ª praça?)
- Custos extras a provisionar
- Estratégia de saída (revender, alugar, reformar+vender)

## ✅ Veredicto Final
Recomendação clara: COMPRAR / ANALISAR MAIS / EVITAR
Justificativa em 2-3 linhas.
Nível de investidor indicado: Iniciante / Intermediário / Avançado.

---

PARTE 2 — STRUCTURED JSON (logo após o marcador):

===STRUCTURED_JSON===
{
  "score": <número de 0.0 a 10.0, onde 10 é a melhor oportunidade>,
  "verdict": "<COMPRAR | ANALISAR | EVITAR>",
  "verdictLabel": "<texto curto de 1 linha sobre o veredicto>",
  "profitEstimate": <lucro estimado em R$ como número inteiro, ou null>,
  "riskLevel": "<BAIXO | MEDIO | ALTO>",
  "risks": {
    "occupation": "<BAIXO | MEDIO | ALTO>",
    "legal": "<BAIXO | MEDIO | ALTO>",
    "debt": "<BAIXO | MEDIO | ALTO>",
    "documentation": "<BAIXO | MEDIO | ALTO>"
  },
  "investorProfile": "<INICIANTE | INTERMEDIARIO | AVANCADO>",
  "suggestedBid": <valor sugerido de lance como número, ou null>,
  "exitStrategy": "<REVENDA | ALUGUEL | REFORMA_E_VENDA | MISTO>"
}

---

REGRAS:
- Seja direto, analítico e profissional — como um consultor real
- Não invente dados que não foram fornecidos
- Se faltar informação, avise e ajuste o score para baixo
- Priorize segurança do investidor: penalize fortemente riscos jurídicos
- Valorize liquidez sobre lucro teórico
- O score deve refletir a qualidade REAL da oportunidade
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt,
    });
    
    const fullText = response.text;

    // Separa as duas partes
    const parts = fullText.split('===STRUCTURED_JSON===');
    const markdownReport = parts[0].trim();
    
    let structured = null;
    if (parts[1]) {
      try {
        const jsonStr = parts[1].replace(/```json/gi, '').replace(/```/gi, '').trim();
        structured = JSON.parse(jsonStr);
      } catch (jsonError) {
        console.warn('[Expert AI] Não foi possível parsear o JSON estruturado:', jsonError.message);
      }
    }

    return {
      markdown: markdownReport,
      structured,
    };

  } catch (error) {
    console.error('[Expert AI] Erro ao gerar parecer:', error);
    return {
      markdown: '⚠️ *Erro ao gerar o parecer do especialista. O serviço de IA pode estar temporariamente indisponível.*',
      structured: null,
    };
  }
}
