// =============================================
// API Route: Favoritos
// GET /api/favorites — lista favoritos
// POST /api/favorites — adiciona favorito
// DELETE /api/favorites — remove favorito
// =============================================

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Listar favoritos do usuário
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: session.user.id },
      include: {
        property: {
          include: {
            analysis: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Formata para retornar propriedades com flag de favorito
    const properties = favorites.map(fav => ({
      ...fav.property,
      isFavorited: true,
      favoriteId: fav.id,
    }));

    return NextResponse.json({ properties });
  } catch (error) {
    console.error('Erro ao listar favoritos:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Adicionar favorito
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { propertyId } = body;

    if (!propertyId) {
      return NextResponse.json(
        { error: 'ID do imóvel é obrigatório' },
        { status: 400 }
      );
    }

    // Verifica se já é favorito
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_propertyId: {
          userId: session.user.id,
          propertyId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { message: 'Imóvel já está nos favoritos' },
        { status: 200 }
      );
    }

    // Cria o favorito
    const favorite = await prisma.favorite.create({
      data: {
        userId: session.user.id,
        propertyId,
      },
    });

    return NextResponse.json(
      { message: 'Adicionado aos favoritos', favorite },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao favoritar:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Remover favorito
export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get('propertyId');

    if (!propertyId) {
      return NextResponse.json(
        { error: 'ID do imóvel é obrigatório' },
        { status: 400 }
      );
    }

    // Remove o favorito
    await prisma.favorite.deleteMany({
      where: {
        userId: session.user.id,
        propertyId,
      },
    });

    return NextResponse.json({ message: 'Removido dos favoritos' });
  } catch (error) {
    console.error('Erro ao desfavoritar:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
