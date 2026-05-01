'use client';

// =============================================
// PropertyCard — Card de imóvel analisado
// =============================================

import Link from 'next/link';
import { MapPin, Calendar, TrendingDown, Heart, ExternalLink } from 'lucide-react';
import ScoreBadge from './ScoreBadge';

/**
 * Formata valor monetário para BRL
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

export default function PropertyCard({ property, onToggleFavorite }) {
  const { analysis } = property;

  return (
    <div className="group bg-white rounded-2xl border border-surface-200 hover:border-brand-200 hover:shadow-card-hover transition-all duration-300 overflow-hidden animate-fade-in">
      {/* Header com imagem ou gradiente */}
      <div className="relative h-40 bg-gradient-to-br from-brand-100 to-brand-200 overflow-hidden">
        {property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-brand-300">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
          </div>
        )}

        {/* Score badge */}
        {analysis && (
          <div className="absolute top-3 left-3">
            <ScoreBadge
              score={analysis.score}
              label={analysis.scoreLabel}
              size="sm"
            />
          </div>
        )}

        {/* Botão favoritar */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite?.(property.id, property.isFavorited);
          }}
          className={`
            absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all duration-200
            ${property.isFavorited
              ? 'bg-red-500 text-white shadow-md'
              : 'bg-white/80 text-surface-400 hover:text-red-500 hover:bg-white'
            }
          `}
        >
          <Heart className={`w-4 h-4 ${property.isFavorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Conteúdo */}
      <div className="p-5">
        {/* Título */}
        <h3 className="text-base font-semibold text-surface-900 line-clamp-2 mb-2 group-hover:text-brand-700 transition-colors">
          {property.title}
        </h3>

        {/* Localização */}
        {(property.city || property.location) && (
          <div className="flex items-center gap-1.5 text-sm text-surface-500 mb-3">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">
              {property.city
                ? `${property.city}${property.state ? `/${property.state}` : ''}`
                : property.location}
            </span>
          </div>
        )}

        {/* Valores */}
        <div className="space-y-2 mb-4">
          {property.appraisalValue && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-surface-400">Avaliação</span>
              <span className="font-medium text-surface-600">
                {formatCurrency(property.appraisalValue)}
              </span>
            </div>
          )}
          {property.minimumBid && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-surface-400">Lance mínimo</span>
              <span className="font-semibold text-brand-600">
                {formatCurrency(property.minimumBid)}
              </span>
            </div>
          )}
        </div>

        {/* Métricas */}
        {analysis && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium">
              <TrendingDown className="w-3.5 h-3.5" />
              {analysis.discountPercent.toFixed(1)}% desc.
            </div>
            {property.auctionDateStr && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-50 text-surface-600 text-xs font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {property.auctionDateStr}
              </div>
            )}
          </div>
        )}

        {/* Ações */}
        <div className="flex gap-2">
          <Link
            href={`/dashboard/property/${property.id}`}
            className="flex-1 text-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl transition-colors duration-200"
          >
            Ver Detalhes
          </Link>
          <a
            href={property.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 border border-surface-200 hover:border-brand-300 rounded-xl text-surface-400 hover:text-brand-600 transition-all duration-200"
            title="Abrir anúncio original"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
