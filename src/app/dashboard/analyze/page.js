'use client';

// =============================================
// Página de Análise — Formulário + Resultado
// =============================================

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AnalysisForm from '@/components/AnalysisForm';
import PropertyCard from '@/components/PropertyCard';
import ScoreBadge from '@/components/ScoreBadge';
import { ArrowRight, CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react';
import Link from 'next/link';

/**
 * Formata valor monetário
 */
function formatCurrency(value) {
  if (!value && value !== 0) return 'N/A';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function AnalyzePage() {
  const router = useRouter();
  const [result, setResult] = useState(null);

  const handleAnalysisComplete = (property) => {
    setResult(property);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Analisar Imóvel</h1>
        <p className="text-sm text-surface-500 mt-1">
          Cole o link de um imóvel em leilão para análise automática
        </p>
      </div>

      {/* Formulário */}
      <AnalysisForm onAnalysisComplete={handleAnalysisComplete} />

      {/* Resultado da análise */}
      {result && (
        <div className="space-y-6 animate-slide-up">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-bold text-surface-900">
              Resultado da Análise
            </h2>
          </div>

          {/* Card de resultado */}
          <div className="bg-white rounded-2xl border border-surface-200 p-6 lg:p-8 shadow-card">
            {/* Título e score */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-surface-900 mb-1">
                  {result.title}
                </h3>
                {(result.city || result.location) && (
                  <p className="text-sm text-surface-500">
                    📍 {result.city ? `${result.city}${result.state ? `/${result.state}` : ''}` : result.location}
                  </p>
                )}
              </div>
              {result.analysis && (
                <ScoreBadge
                  score={result.analysis.score}
                  label={result.analysis.scoreLabel}
                  size="lg"
                />
              )}
            </div>

            {/* Métricas */}
            {result.analysis && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {/* Desconto */}
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">
                      Desconto
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700">
                    {result.analysis.discountPercent.toFixed(1)}%
                  </p>
                </div>

                {/* ROI */}
                <div className="bg-violet-50 rounded-xl p-4 border border-violet-100">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-violet-600" />
                    <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">
                      ROI Estimado
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-violet-700">
                    {result.analysis.estimatedROI.toFixed(1)}%
                  </p>
                </div>

                {/* Valores */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-blue-500 font-medium">Avaliação</span>
                      <p className="text-sm font-semibold text-blue-700">
                        {formatCurrency(result.appraisalValue)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-blue-500 font-medium">Lance Mínimo</span>
                      <p className="text-sm font-semibold text-blue-700">
                        {formatCurrency(result.minimumBid)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Informações extras */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {result.occupationStatus && (
                <div className="flex justify-between items-center text-sm py-2 px-3 bg-surface-50 rounded-lg">
                  <span className="text-surface-500">Ocupação</span>
                  <span className="font-medium text-surface-700">{result.occupationStatus}</span>
                </div>
              )}
              {result.propertyType && (
                <div className="flex justify-between items-center text-sm py-2 px-3 bg-surface-50 rounded-lg">
                  <span className="text-surface-500">Tipo</span>
                  <span className="font-medium text-surface-700">{result.propertyType}</span>
                </div>
              )}
              {result.auctionDateStr && (
                <div className="flex justify-between items-center text-sm py-2 px-3 bg-surface-50 rounded-lg">
                  <span className="text-surface-500">Data do Leilão</span>
                  <span className="font-medium text-surface-700">{result.auctionDateStr}</span>
                </div>
              )}
              {result.domain && (
                <div className="flex justify-between items-center text-sm py-2 px-3 bg-surface-50 rounded-lg">
                  <span className="text-surface-500">Fonte</span>
                  <span className="font-medium text-surface-700">{result.domain}</span>
                </div>
              )}
            </div>

            {/* Ações */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/dashboard/property/${result.id}`}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-brand-600 to-brand-700 text-white text-sm font-semibold rounded-xl hover:from-brand-700 hover:to-brand-800 transition-all shadow-md"
              >
                Ver Detalhes Completos
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center px-5 py-3 border-2 border-surface-200 text-surface-700 text-sm font-semibold rounded-xl hover:border-brand-300 hover:text-brand-700 transition-all"
              >
                Abrir Anúncio Original
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
