'use client';

// =============================================
// MetricsPanel — Cards de métricas do dashboard
// =============================================

import { Building2, TrendingDown, TrendingUp, Star } from 'lucide-react';

export default function MetricsPanel({ properties = [] }) {
  // Calcula métricas agregadas
  const totalProperties = properties.length;

  const avgDiscount = totalProperties > 0
    ? properties.reduce((sum, p) => sum + (p.analysis?.discountPercent || 0), 0) / totalProperties
    : 0;

  const avgROI = totalProperties > 0
    ? properties.reduce((sum, p) => sum + (p.analysis?.estimatedROI || 0), 0) / totalProperties
    : 0;

  const goodOpportunities = properties.filter(
    p => p.analysis?.score === 'GREEN'
  ).length;

  const metrics = [
    {
      label: 'Imóveis Analisados',
      value: totalProperties.toString(),
      icon: Building2,
      gradient: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'Desconto Médio',
      value: `${avgDiscount.toFixed(1)}%`,
      icon: TrendingDown,
      gradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      label: 'ROI Médio Estimado',
      value: `${avgROI.toFixed(1)}%`,
      icon: TrendingUp,
      gradient: 'from-violet-500 to-violet-600',
      bgLight: 'bg-violet-50',
      textColor: 'text-violet-600',
    },
    {
      label: 'Boas Oportunidades',
      value: goodOpportunities.toString(),
      icon: Star,
      gradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        return (
          <div
            key={metric.label}
            className="bg-white rounded-2xl border border-surface-200 p-5 hover:shadow-card-hover transition-all duration-300 animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${metric.bgLight}`}>
                <Icon className={`w-5 h-5 ${metric.textColor}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-surface-900 mb-1">
              {metric.value}
            </p>
            <p className="text-sm text-surface-500">{metric.label}</p>
          </div>
        );
      })}
    </div>
  );
}
