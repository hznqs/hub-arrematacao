'use client';

import React from 'react';
import { TrendingUp, DollarSign, Percent } from 'lucide-react';

/**
 * ProfitSimulator - Exibe lucro e ROI de forma impactante
 */
export default function ProfitSimulator({ appraisalValue, minimumBid, estimatedProfit, roi }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      {/* Lucro Estimado */}
      <div className="glass-card p-6 bg-gradient-to-br from-white/5 to-transparent">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <DollarSign className="w-5 h-5 text-emerald-500" />
          </div>
          <span className="text-sm text-white/50 font-medium">Lucro Líquido Estimado</span>
        </div>
        <div className="flex flex-col">
          <h3 className="text-2xl font-bold text-emerald-400">
            {formatCurrency(estimatedProfit)}
          </h3>
          <span className="text-xs text-white/30 mt-1">
            *Considerando custos operacionais de ~15%
          </span>
        </div>
      </div>

      {/* ROI */}
      <div className="glass-card p-6 bg-gradient-to-br from-white/5 to-transparent">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-brand-500/20 rounded-lg">
            <Percent className="w-5 h-5 text-brand-500" />
          </div>
          <span className="text-sm text-white/50 font-medium">Retorno (ROI)</span>
        </div>
        <div className="flex flex-col">
          <h3 className="text-2xl font-bold text-brand-400">
            {roi ? roi.toFixed(1) : 0}%
          </h3>
          <span className="text-xs text-white/30 mt-1">
            Rentabilidade sobre o capital investido
          </span>
        </div>
      </div>
    </div>
  );
}
