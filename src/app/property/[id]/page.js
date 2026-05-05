import React from 'react';
import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { 
  MapPin, 
  Calendar, 
  Tag, 
  Maximize2, 
  Bed, 
  Bath, 
  Car, 
  ExternalLink,
  ChevronLeft,
  Info,
  Zap
} from 'lucide-react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import ScoreGauge from '@/components/ScoreGauge';
import ProfitSimulator from '@/components/ProfitSimulator';
import AiInsightCard from '@/components/AiInsightCard';

async function getProperty(id) {
  return await prisma.property.findUnique({
    where: { id },
    include: { analysis: true }
  });
}

export default async function PropertyPage({ params }) {
  const property = await getProperty(params.id);

  if (!property) {
    notFound();
  }

  const { analysis } = property;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val || 0);
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-white">
      {/* Header Fixo / Breadcrumb */}
      <div className="sticky top-0 z-50 bg-obsidian-950/80 backdrop-blur-lg border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Voltar para busca</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-widest text-white/30 font-bold bg-white/5 px-2 py-1 rounded">
              ID: {property.id.substring(0, 8)}
            </span>
            <a 
              href={property.url} 
              target="_blank" 
              className="flex items-center gap-2 text-xs font-bold text-brand-400 hover:text-brand-300 transition-colors"
            >
              FONTE ORIGINAL <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero do Imóvel: Título e Localização */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 leading-tight">
            {property.title}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-white/50">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-500" />
              <span className="text-sm">{property.location || 'Localização não informada'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-500" />
              <span className="text-sm">Leilão em: {property.auctionDateStr || 'Sob consulta'}</span>
            </div>
          </div>
        </div>

        {/* Layout Principal: Bento Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Coluna Esquerda: Visual e Dados (8/12) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Imagem Principal e Galeria */}
            <div className="glass-card overflow-hidden group relative aspect-video">
              <img 
                src={property.imageUrl || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200'} 
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 to-transparent" />
              
              {/* Badges Rápidos */}
              <div className="absolute bottom-6 left-6 flex gap-3">
                {property.propertyType && (
                  <span className="px-3 py-1 rounded-full bg-brand-500 text-obsidian-950 text-[10px] font-black uppercase tracking-wider">
                    {property.propertyType}
                  </span>
                )}
                {property.auctionType && (
                  <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                    {property.auctionType}
                  </span>
                )}
              </div>
            </div>

            {/* Grid de Atributos */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="glass-card p-4 flex items-center gap-3">
                <Maximize2 className="w-5 h-5 text-white/40" />
                <div>
                  <p className="text-[10px] text-white/30 uppercase font-bold">Área</p>
                  <p className="text-sm font-bold">{property.area ? `${property.area} m²` : 'N/A'}</p>
                </div>
              </div>
              <div className="glass-card p-4 flex items-center gap-3">
                <Bed className="w-5 h-5 text-white/40" />
                <div>
                  <p className="text-[10px] text-white/30 uppercase font-bold">Quartos</p>
                  <p className="text-sm font-bold">{property.bedrooms || 'N/A'}</p>
                </div>
              </div>
              <div className="glass-card p-4 flex items-center gap-3">
                <Bath className="w-5 h-5 text-white/40" />
                <div>
                  <p className="text-[10px] text-white/30 uppercase font-bold">Banheiros</p>
                  <p className="text-sm font-bold">{property.bathrooms || 'N/A'}</p>
                </div>
              </div>
              <div className="glass-card p-4 flex items-center gap-3">
                <Car className="w-5 h-5 text-white/40" />
                <div>
                  <p className="text-[10px] text-white/30 uppercase font-bold">Vagas</p>
                  <p className="text-sm font-bold">{property.parkingSpaces || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Relatório IA - Consultoria Expert */}
            <div className="glass-card p-8">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <Zap className="w-6 h-6 text-brand-500 fill-brand-500" />
                <h2 className="text-2xl font-bold tracking-tight">Parecer do Especialista</h2>
              </div>
              <div className="prose prose-invert prose-brand max-w-none prose-sm md:prose-base prose-p:leading-relaxed prose-headings:tracking-tighter">
                <ReactMarkdown>{analysis.notes}</ReactMarkdown>
              </div>
            </div>

            {/* Descrição Original */}
            <div className="glass-card p-8">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-white/30" />
                Descrição do Leiloeiro
              </h3>
              <p className="text-sm text-white/40 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          </div>

          {/* Coluna Direita: Dashboard Lateral (4/12) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Score IA */}
            <div className="glass-card bg-gradient-to-br from-white/10 to-transparent p-6 flex flex-col items-center">
              <ScoreGauge score={analysis.aiScore} label={analysis.aiVerdict || "Veredicto IA"} />
            </div>

            {/* Tabela de Preços Rapida */}
            <div className="glass-card p-6 space-y-6">
              <div>
                <span className="text-[10px] text-white/30 uppercase font-black tracking-widest block mb-1">Valor de Avaliação</span>
                <p className="text-xl font-bold text-white/60 line-through decoration-red-500/50">
                  {formatCurrency(property.appraisalValue)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-brand-500 uppercase font-black tracking-widest block mb-1">Lance Mínimo Sugerido</span>
                <p className="text-3xl font-bold brand-gradient-text">
                  {formatCurrency(property.minimumBid)}
                </p>
              </div>
              
              <div className="pt-4 border-t border-white/5">
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-white/40">Desconto Bruto</span>
                  <span className="font-bold text-emerald-400">{analysis.discountPercent}%</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/40">Preço por m²</span>
                  <span className="font-bold text-white">{formatCurrency(analysis.pricePerSqMeter)}</span>
                </div>
              </div>
            </div>

            {/* Insights Rápidos da IA */}
            <div className="glass-card p-6">
               <h3 className="text-sm font-bold mb-6 text-white/30 uppercase tracking-widest">Matriz de Investimento</h3>
               <AiInsightCard analysis={analysis} />
            </div>

            {/* Simulação Impactante */}
            <ProfitSimulator 
              appraisalValue={property.appraisalValue}
              minimumBid={property.minimumBid}
              estimatedProfit={analysis.profitEstimate}
              roi={analysis.estimatedROI}
            />

            {/* Call to Action */}
            <a 
              href={property.url} 
              target="_blank"
              className="w-full py-4 bg-brand-500 hover:bg-brand-600 text-obsidian-950 font-black text-center rounded-xl transition-all block uppercase tracking-widest shadow-[0_0_30px_rgba(217,139,30,0.3)] active:scale-95"
            >
              Acessar Edital Oficial
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
