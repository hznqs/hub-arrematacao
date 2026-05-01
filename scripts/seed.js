// =============================================
// Seed Script — Dados iniciais para testes
// Uso: npm run db:seed
// =============================================

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...\n');

  // Criar usuário de teste
  const passwordHash = await bcrypt.hash('123456', 12);

  const user = await prisma.user.upsert({
    where: { email: 'admin@hubarrematacao.com' },
    update: {},
    create: {
      name: 'Admin Teste',
      email: 'admin@hubarrematacao.com',
      passwordHash,
    },
  });

  console.log(`✅ Usuário criado: ${user.email} (senha: 123456)`);

  // Criar imóvel de exemplo
  const property = await prisma.property.create({
    data: {
      userId: user.id,
      url: 'https://www.megaleiloes.com.br/exemplo',
      domain: 'www.megaleiloes.com.br',
      title: 'Apartamento 3 quartos - Centro de São Paulo',
      location: 'Rua das Flores, 123 - Centro - São Paulo/SP',
      city: 'São Paulo',
      state: 'SP',
      description: 'Apartamento de 3 quartos, 2 banheiros, 85m² de área útil. Localizado no centro de São Paulo, próximo ao metrô. Excelente oportunidade de investimento.',
      appraisalValue: 450000,
      minimumBid: 250000,
      auctionDate: new Date('2026-06-15'),
      auctionDateStr: '15/06/2026',
      occupationStatus: 'Desocupado',
      propertyType: 'Apartamento',
    },
  });

  // Criar análise do imóvel
  const discount = ((450000 - 250000) / 450000) * 100;
  const additionalCosts = 250000 * 0.15;
  const totalCost = 250000 + additionalCosts;
  const roi = ((450000 - totalCost) / totalCost) * 100;

  await prisma.analysis.create({
    data: {
      propertyId: property.id,
      discountPercent: Math.round(discount * 100) / 100,
      estimatedROI: Math.round(roi * 100) / 100,
      score: 'GREEN',
      scoreLabel: 'Boa Oportunidade',
    },
  });

  console.log(`✅ Imóvel de exemplo criado: ${property.title}`);

  // Criar segundo imóvel
  const property2 = await prisma.property.create({
    data: {
      userId: user.id,
      url: 'https://www.megaleiloes.com.br/exemplo-2',
      domain: 'www.megaleiloes.com.br',
      title: 'Casa 2 quartos - Bairro Jardim - Campinas',
      location: 'Rua dos Ipês, 456 - Jardim - Campinas/SP',
      city: 'Campinas',
      state: 'SP',
      description: 'Casa com 2 quartos, 1 suíte, garagem para 2 carros. Terreno de 300m². Necessita de reforma.',
      appraisalValue: 320000,
      minimumBid: 240000,
      auctionDate: new Date('2026-07-20'),
      auctionDateStr: '20/07/2026',
      occupationStatus: 'Ocupado',
      propertyType: 'Casa',
    },
  });

  const discount2 = ((320000 - 240000) / 320000) * 100;
  const additionalCosts2 = 240000 * 0.15;
  const totalCost2 = 240000 + additionalCosts2;
  const roi2 = ((320000 - totalCost2) / totalCost2) * 100;

  await prisma.analysis.create({
    data: {
      propertyId: property2.id,
      discountPercent: Math.round(discount2 * 100) / 100,
      estimatedROI: Math.round(roi2 * 100) / 100,
      score: 'YELLOW',
      scoreLabel: 'Oportunidade Moderada',
    },
  });

  console.log(`✅ Imóvel de exemplo 2 criado: ${property2.title}`);

  // Favoritar o primeiro imóvel
  await prisma.favorite.create({
    data: {
      userId: user.id,
      propertyId: property.id,
    },
  });

  console.log(`✅ Primeiro imóvel adicionado aos favoritos`);

  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('\n📋 Credenciais de teste:');
  console.log('   Email: admin@hubarrematacao.com');
  console.log('   Senha: 123456');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Erro no seed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
