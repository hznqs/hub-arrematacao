// =============================================
// API Route: Detalhes / Excluir Imóvel
// GET /api/properties/[id]
// DELETE /api/properties/[id]
// =============================================

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const property = await prisma.property.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        analysis: true,
        favorites: {
          where: { userId: session.user.id },
        },
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Imóvel não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      property: {
        ...property,
        isFavorited: property.favorites.length > 0,
        favorites: undefined,
      },
    });
  } catch (error) {
    console.error('Erro ao buscar imóvel:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Verifica se pertence ao usuário
    const property = await prisma.property.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Imóvel não encontrado' },
        { status: 404 }
      );
    }

    // Cascade delete cuida de Analysis e Favorites
    await prisma.property.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Imóvel excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir imóvel:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
