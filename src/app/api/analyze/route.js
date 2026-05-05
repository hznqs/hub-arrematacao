// =============================================
// API Route: Analisar Imóvel v2.0
// POST /api/analyze
// Recebe URL → scraping → normalização → cálculos → IA → salva no banco
// =============================================

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { scrapeProperty } from '@/scrapers/index';
import { normalizePropertyData } from '@/lib/normalizer';
import { analyzeProperty } from '@/lib/calculations';
import { generateExpertReport } from '@/lib/expertAi';

export async function POST(request) {
  try {
    // Verifica autenticação
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { url } = body;

    // Validação da URL
    if (!url) {
      return NextResponse.json(
        { error: 'URL é obrigatória' },
        { status: 400 }
      );
    }

    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: 'URL inválida. Insira uma URL completa (ex: https://...)' },
        { status: 400 }
      );
    }

    // ========================================
    // 1. SCRAPING — Extrai dados brutos
    // ========================================
    let rawData;
    try {
      rawData = await scrapeProperty(url);
    } catch (scrapeError) {
      return NextResponse.json(
        { error: `Erro no scraping: ${scrapeError.message}` },
        { status: 422 }
      );
    }

    // ========================================
    // 2. NORMALIZAÇÃO — Padroniza os dados
    // ========================================
    const normalizedData = normalizePropertyData(rawData);

    // ========================================
    // 3. CÁLCULOS — Métricas financeiras
    // ========================================
    const metrics = analyzeProperty(
      normalizedData.appraisalValue,
      normalizedData.minimumBid,
      normalizedData.area
    );

    // ========================================
    // 4. CONSULTORIA IA — Gera o parecer com Gemini
    // ========================================
    const expertResult = await generateExpertReport(normalizedData, metrics);

    // ========================================
    // 5. PERSISTÊNCIA — Salva no banco
    // ========================================
    const property = await prisma.property.create({
      data: {
        userId: session.user.id,
        url,
        domain: rawData.domain,
        title: normalizedData.title,
        location: normalizedData.location,
        city: normalizedData.city,
        state: normalizedData.state,
        description: normalizedData.description,
        appraisalValue: normalizedData.appraisalValue,
        minimumBid: normalizedData.minimumBid,
        auctionDate: normalizedData.auctionDate,
        auctionDateStr: normalizedData.auctionDateStr,
        occupationStatus: normalizedData.occupationStatus,
        imageUrl: normalizedData.imageUrl,
        propertyType: normalizedData.propertyType,
        // Novos campos v2.0
        area: normalizedData.area,
        bedrooms: normalizedData.bedrooms,
        bathrooms: normalizedData.bathrooms,
        parkingSpaces: normalizedData.parkingSpaces,
        auctionType: normalizedData.auctionType,
        auctioneerName: normalizedData.auctioneerName,
        images: normalizedData.images,
        rawData: rawData,
      },
    });

    // Cria a análise associada com dados da IA
    const analysis = await prisma.analysis.create({
      data: {
        propertyId: property.id,
        discountPercent: metrics.discountPercent,
        estimatedROI: metrics.estimatedROI,
        score: metrics.score,
        scoreLabel: metrics.scoreLabel,
        notes: expertResult.markdown,
        // Novos campos v2.0
        aiScore: expertResult.structured?.score || null,
        aiVerdict: expertResult.structured?.verdict || null,
        profitEstimate: expertResult.structured?.profitEstimate || metrics.estimatedProfit || null,
        pricePerSqMeter: metrics.pricePerSqMeter || null,
        aiReportJson: expertResult.structured || null,
      },
    });

    // Retorna o resultado completo
    return NextResponse.json({
      message: 'Imóvel analisado com sucesso',
      property: {
        ...property,
        analysis,
      },
    });
  } catch (error) {
    console.error('Erro ao analisar imóvel:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
