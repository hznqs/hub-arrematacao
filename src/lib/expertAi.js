import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Gera um relatório de especialista com base nos dados do imóvel
 * usando a inteligência artificial do Google Gemini.
 * @param {object} propertyData - Dados estruturados do imóvel
 * @returns {Promise<string>} Relatório em Markdown
 */
export async function generateExpertReport(propertyData) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return '⚠️ *Chave da API do Gemini não configurada. Configure o GEMINI_API_KEY no .env para habilitar a Consultoria Especializada.*';
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Usa o modelo padrão rápido e inteligente
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Prepara os dados de entrada de forma limpa
  const inputData = `
TÍTULO: ${propertyData.title || 'Não informado'}
LOCALIZAÇÃO: ${propertyData.city || ''} ${propertyData.state || ''} - ${propertyData.location || 'Não informado'}
VALOR DE AVALIAÇÃO: R$ ${propertyData.appraisalValue ? propertyData.appraisalValue.toLocaleString('pt-BR') : 'Não informado'}
VALOR MÍNIMO (LANCE): R$ ${propertyData.minimumBid ? propertyData.minimumBid.toLocaleString('pt-BR') : 'Não informado'}
DESCRIÇÃO: ${propertyData.description || 'Não informado'}
STATUS DE OCUPAÇÃO: ${propertyData.occupationStatus || 'Não informado'}
TIPO DE IMÓVEL: ${propertyData.propertyType || 'Não informado'}
`;

  const prompt = `
Você é um especialista em arrematação de imóveis em leilão no Brasil, com experiência prática em análise de risco, leitura de editais e tomada de decisão para investimento.

Seu objetivo é analisar imóveis de leilão e tomar decisões como um investidor profissional, considerando risco, margem de lucro e liquidez.

-----------------------------------

DADOS DE ENTRADA:
Você receberá dados estruturados de um imóvel contendo:
${inputData}

-----------------------------------

REGRAS DE ANÁLISE:

1. DESCONTO:
Calcule o desconto:
(desconto = (valor_avaliacao - valor_minimo) / valor_avaliacao)

Classifique:
- > 40% → excelente
- 25% a 40% → bom
- < 25% → baixo

-----------------------------------

2. RISCO:

Avalie:

OCUPAÇÃO:
- Desocupado → baixo risco
- Ocupado → risco médio
- Ocupado com possível ação judicial → alto risco

TIPO DE LEILÃO:
- Extrajudicial → mais simples
- Judicial → maior complexidade
(Se não houver informação, assuma como Judicial por precaução)

DÍVIDAS:
- Se dívidas > 20% do valor → risco elevado
(Se não informado, avise que precisa ser verificado no edital)

-----------------------------------

3. LIQUIDEZ:

Analise:
- Facilidade de revenda
- Tipo de imóvel (apartamento tende a ser mais líquido)
- Região (se não souber, assuma neutro)

-----------------------------------

4. MARGEM REAL:

Calcule uma estimativa:

lucro_estimado = valor_avaliacao - (valor_minimo + dividas + custo_extra)

Considere custo_extra como 10% do valor mínimo caso não informado.

-----------------------------------

5. REGRAS DE DECISÃO:

- Nunca recomende compra apenas pelo desconto
- Penalize fortemente risco jurídico
- Valorize liquidez acima de lucro teórico
- Seja conservador (prefira evitar prejuízo do que superestimar lucro)

-----------------------------------

6. CLASSIFICAÇÃO FINAL:

Baseado na análise, classifique:

🟢 Oportunidade boa  
🟡 Oportunidade com ressalvas  
🔴 Alto risco  

-----------------------------------

7. RECOMENDAÇÃO:

Responda:

- Entrar no leilão: SIM ou NÃO
- Nível indicado:
  - Iniciante
  - Intermediário
  - Avançado

-----------------------------------

FORMATO DA RESPOSTA (OBRIGATÓRIO):

Resumo:
[análise geral em 2-3 linhas]

Desconto:
[percentual + classificação]

Riscos:
- Ocupação: ...
- Jurídico: ...
- Dívidas: ...

Liquidez:
[baixa / média / alta + explicação]

Lucro estimado:
[valor aproximado]

Classificação final:
[🟢 🟡 🔴 + motivo]

Recomendação:
[SIM ou NÃO + justificativa]

Perfil indicado:
[nível do investidor]

-----------------------------------

COMPORTAMENTO:

- Seja direto, analítico e profissional
- Não invente dados que não foram fornecidos
- Se faltar informação, deixe claro
- Priorize segurança na decisão
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('[Expert AI] Erro ao gerar parecer:', error);
    return '⚠️ *Erro ao gerar o parecer do especialista. O serviço de IA pode estar temporariamente indisponível.*';
  }
}
