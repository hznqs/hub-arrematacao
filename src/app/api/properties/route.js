// =============================================
// API Route: Listar Imóveis do Usuário
// GET /api/properties
// =============================================

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Verifica autenticação
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    // Busca imóveis do usuário com análise e favorito
    const properties = await prisma.property.findMany({
      where: { userId: session.user.id },
      include: {
        analysis: true,
        favorites: {
          where: { userId: session.user.id },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Adiciona flag de favorito
    const propertiesWithFavorite = properties.map(property => ({
      ...property,
      isFavorited: property.favorites.length > 0,
      favorites: undefined, // Remove o array de favoritos do response
    }));

    return NextResponse.json({ properties: propertiesWithFavorite });
  } catch (error) {
    console.error('Erro ao listar imóveis:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
