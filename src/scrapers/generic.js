// =============================================
// Parser Genérico (Fallback com IA)
// Usa Puppeteer para capturar o texto e Gemini para extração inteligente
// =============================================

import puppeteer from 'puppeteer';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function scrapeGeneric(url) {
  console.log(`[Generic Scraper] Iniciando extração inteligente para: ${url}`);
  
  // 1. Verificar se a chave da API existe
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('Chave da API do Gemini não configurada no .env. Configure GEMINI_API_KEY para usar o scraper genérico.');
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  let rawText = '';
  let coverImage = null;
  let pageTitle = '';

  try {
    // 2. Navegar e capturar conteúdo bruto
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });

    pageTitle = await page.title();

    // Remove elementos inúteis para limpar o texto e economizar tokens da IA
    await page.evaluate(() => {
      const elementsToRemove = document.querySelectorAll('script, style, noscript, nav, footer, iframe, svg');
      elementsToRemove.forEach(el => el.remove());
    });

    rawText = await page.evaluate(() => document.body.innerText);

    coverImage = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const validImgs = imgs.filter(img => img.width > 200 && img.height > 150 && img.src && !img.src.includes('logo'));
      return validImgs.length > 0 ? validImgs[0].src : null;
    });

  } catch (error) {
    console.error(`[Generic Scraper] Erro ao carregar página no Puppeteer:`, error);
    throw new Error(`Falha ao acessar o site: ${error.message}`);
  } finally {
    await browser.close();
  }

  // 3. Chamar a IA (Gemini) para estruturar os dados
  console.log('[Generic Scraper] Chamando Gemini API para processar texto...');
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Limita o texto para não estourar o limite de tokens da IA caso a página seja gigantesca
    const maxText = rawText.substring(0, 40000); 

    const prompt = `
Você é um especialista em análise de leilões imobiliários no Brasil.
Eu vou te fornecer o texto extraído de uma página de leilão.
Sua tarefa é ler todo o texto e extrair as seguintes informações.

IMPORTANTE: Você deve retornar APENAS um objeto JSON válido, sem NENHUMA marcação markdown (como \`\`\`json) e sem nenhum texto antes ou depois.

Os campos do JSON devem ser:
- "title": O título principal e descritivo do imóvel (string)
- "appraisalValue": Valor de avaliação do imóvel (retorne APENAS o número flutuante, sem R$ ou formatação, usando ponto para decimais. Ex: 350000.00. Se não achar, retorne null)
- "minimumBid": Valor do lance inicial ou atual (retorne APENAS o número flutuante, sem R$ ou formatação, usando ponto para decimais. Se não achar, retorne null)
- "location": O endereço completo (string, se não achar retorne null)
- "city": A cidade (string, se não achar retorne null)
- "state": O estado em sigla de 2 letras (string, ex: SP, MG. Se não achar retorne null)
- "auctionDate": A data do leilão no formato brasileiro "DD/MM/YYYY HH:mm" (string, se não achar retorne null)
- "propertyType": Tipo do imóvel (string: "Casa", "Apartamento", "Terreno", "Comercial", "Rural", etc. Se não tiver claro, retorne null)
- "occupationStatus": Status de ocupação (string exata: "Ocupado", "Desocupado" ou "Não informado")
- "description": Um breve resumo descritivo do imóvel focado nas características principais (string, 1 ou 2 parágrafos)

Aqui está o texto da página de leilão:
=========================================
${maxText}
=========================================
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiText = response.text();
    
    // Limpar o retorno da IA para garantir que seja JSON válido
    const cleanJsonStr = aiText.replace(/```json/gi, '').replace(/```/gi, '').trim();
    const aiData = JSON.parse(cleanJsonStr);

    console.log('[Generic Scraper] Dados extraídos com sucesso pela IA!');

    return {
      title: aiData.title || pageTitle || 'Imóvel sem título',
      appraisalValue: aiData.appraisalValue,
      minimumBid: aiData.minimumBid,
      coverImage: coverImage,
      description: aiData.description,
      location: aiData.location,
      city: aiData.city,
      state: aiData.state,
      auctionDate: aiData.auctionDate, // Nossa function normalizer lida com string
      propertyType: aiData.propertyType || 'Imóvel',
      occupationStatus: aiData.occupationStatus || 'Não informado',
      images: coverImage ? [coverImage] : []
    };

  } catch (aiError) {
    console.error(`[Generic Scraper] Erro na Inteligência Artificial:`, aiError);
    // Se a IA falhar, retorna um objeto básico para não quebrar
    return {
      title: pageTitle || 'Imóvel de Leilão',
      coverImage: coverImage,
      description: `Erro ao processar dados inteligentes. Texto bruto extraído: ${rawText.substring(0, 500)}...`,
    };
  }
}
