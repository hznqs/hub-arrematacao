// =============================================
// Parser Genérico v2.0 (Fallback com IA)
// Usa Puppeteer para capturar + Gemini para extração inteligente
// Migrado para @google/genai (novo SDK)
// =============================================

import puppeteer from 'puppeteer';
import { GoogleGenAI } from '@google/genai';

export async function scrapeGeneric(url) {
  console.log(`[Generic Scraper v2] Iniciando extração inteligente para: ${url}`);
  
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
  let allImages = [];
  let pageTitle = '';
  let metaData = {};

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });

    pageTitle = await page.title();

    // Captura meta tags para fallback inteligente
    metaData = await page.evaluate(() => {
      const getMeta = (name) => {
        const el = document.querySelector(`meta[property="${name}"], meta[name="${name}"]`);
        return el ? el.getAttribute('content') : null;
      };
      return {
        ogTitle: getMeta('og:title'),
        ogDescription: getMeta('og:description'),
        ogImage: getMeta('og:image'),
        description: getMeta('description'),
      };
    });

    // Remove elementos inúteis para limpar o texto
    await page.evaluate(() => {
      const selectorsToRemove = [
        'script', 'style', 'noscript', 'nav', 'footer', 'iframe', 'svg',
        'header', 'aside', '[class*="cookie"]', '[class*="banner"]',
        '[class*="popup"]', '[class*="modal"]', '[class*="newsletter"]',
        '[class*="social"]', '[id*="cookie"]', '[id*="banner"]',
      ];
      selectorsToRemove.forEach(selector => {
        try {
          document.querySelectorAll(selector).forEach(el => el.remove());
        } catch (e) { /* ignore invalid selectors */ }
      });
    });

    rawText = await page.evaluate(() => document.body.innerText);

    // Captura múltiplas imagens (não só uma)
    allImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs
        .filter(img => {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          const src = img.src || '';
          return w > 150 && h > 100 && src.startsWith('http')
            && !src.includes('logo') && !src.includes('icon')
            && !src.includes('banner') && !src.includes('avatar')
            && !src.includes('pixel') && !src.includes('tracking');
        })
        .map(img => img.src)
        .slice(0, 10); // Máximo 10 imagens
    });

  } catch (error) {
    console.error(`[Generic Scraper] Erro ao carregar página no Puppeteer:`, error);
    throw new Error(`Falha ao acessar o site: ${error.message}`);
  } finally {
    await browser.close();
  }

  // Adiciona og:image se existir
  if (metaData.ogImage && !allImages.includes(metaData.ogImage)) {
    allImages.unshift(metaData.ogImage);
  }

  // Chamar a IA (Gemini) para estruturar os dados
  console.log('[Generic Scraper v2] Chamando Gemini API para processar texto...');
  
  try {
    const ai = new GoogleGenAI({ apiKey });

    // Limita o texto para não estourar tokens (60k chars)
    const maxText = rawText.substring(0, 60000); 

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
- "propertyType": Tipo do imóvel (string: "Casa", "Apartamento", "Terreno", "Comercial", "Rural", "Galpão", "Sala", "Loja", etc. Se não tiver claro, retorne null)
- "occupationStatus": Status de ocupação (string exata: "Ocupado", "Desocupado" ou "Não informado")
- "description": Um breve resumo descritivo do imóvel focado nas características principais (string, 1 ou 2 parágrafos)
- "area": Área total do imóvel em m² (número flutuante, ex: 120.5. Se não achar, retorne null)
- "bedrooms": Quantidade de quartos/dormitórios (número inteiro, se não achar retorne null)
- "bathrooms": Quantidade de banheiros (número inteiro, se não achar retorne null)
- "parkingSpaces": Quantidade de vagas de garagem (número inteiro, se não achar retorne null)
- "auctionType": Tipo do leilão (string: "Judicial" ou "Extrajudicial". Se não achar, retorne null)
- "auctioneerName": Nome do leiloeiro oficial (string, se não achar retorne null)

Aqui está o texto da página de leilão:
=========================================
${maxText}
=========================================
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const aiText = response.text;
    
    // Limpar o retorno da IA para garantir que seja JSON válido
    const cleanJsonStr = aiText.replace(/```json/gi, '').replace(/```/gi, '').trim();
    const aiData = JSON.parse(cleanJsonStr);

    console.log('[Generic Scraper v2] Dados extraídos com sucesso pela IA!');

    return {
      title: aiData.title || metaData.ogTitle || pageTitle || 'Imóvel sem título',
      appraisalValue: aiData.appraisalValue,
      minimumBid: aiData.minimumBid,
      coverImage: allImages[0] || null,
      description: aiData.description || metaData.ogDescription,
      location: aiData.location,
      city: aiData.city,
      state: aiData.state,
      auctionDate: aiData.auctionDate,
      propertyType: aiData.propertyType || 'Imóvel',
      occupationStatus: aiData.occupationStatus || 'Não informado',
      images: allImages,
      // Novos campos v2.0
      area: aiData.area,
      bedrooms: aiData.bedrooms,
      bathrooms: aiData.bathrooms,
      parkingSpaces: aiData.parkingSpaces,
      auctionType: aiData.auctionType,
      auctioneerName: aiData.auctioneerName,
    };

  } catch (aiError) {
    console.error(`[Generic Scraper] Erro na Inteligência Artificial:`, aiError);
    // Se a IA falhar, retorna um objeto básico com metadados
    return {
      title: metaData.ogTitle || pageTitle || 'Imóvel de Leilão',
      coverImage: allImages[0] || metaData.ogImage || null,
      description: metaData.ogDescription || `Texto bruto extraído: ${rawText.substring(0, 500)}...`,
      images: allImages,
    };
  }
}
