'use client';

import React from 'react';
import { Shield, AlertTriangle, CheckCircle, Search } from 'lucide-react';

/**
 * AiInsightCard - Exibe os insights estruturados da IA (Riscos e Veredicto)
 */
export default function AiInsightCard({ analysis }) {
  const { aiReportJson, scoreLabel } = analysis;
  
  if (!aiReportJson) return null;

  const getRiskIcon = (level) => {
    switch (level) {
      case 'BAIXO': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'MEDIO': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'ALTO': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const getVerdictStyles = (verdict) => {
    switch (verdict) {
      case 'COMPRAR': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'ANALISAR': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'EVITAR': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-white/5 text-white/50 border-white/10';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Veredicto */}
      <div className={`p-4 rounded-xl border text-center font-bold tracking-widest text-sm ${getVerdictStyles(aiReportJson.verdict)}`}>
        VEREDICTO: {aiReportJson.verdict}
      </div>

      {/* Matriz de Riscos */}
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(aiReportJson.risks || {}).map(([key, level]) => (
          <div key={key} className="bg-white/5 rounded-lg p-3 border border-white/5 flex items-center justify-between">
            <span className="text-[10px] uppercase text-white/40 font-bold">{key}</span>
            {getRiskIcon(level)}
          </div>
        ))}
      </div>

      {/* Perfil e Estratégia */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-white/40">Perfil Indicado:</span>
          <span className="font-semibold text-brand-300">{aiReportJson.investorProfile}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-white/40">Estratégia de Saída:</span>
          <span className="font-semibold text-brand-300">{aiReportJson.exitStrategy}</span>
        </div>
      </div>
    </div>
  );
}
