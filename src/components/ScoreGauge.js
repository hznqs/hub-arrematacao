'use client';

import React from 'react';

/**
 * ScoreGauge - Exibe uma pontuação de 0 a 10 em formato circular
 * @param {number} score - Pontuação (0-10)
 * @param {string} label - Texto auxiliar (ex: "Veredicto")
 */
export default function ScoreGauge({ score, label = "Potencial" }) {
  const normalizedScore = Math.min(10, Math.max(0, score || 0));
  const percentage = (normalizedScore / 10) * 100;
  
  // Cores baseadas no score
  const getColor = (s) => {
    if (s >= 8) return '#10b981'; // Emerald-500
    if (s >= 6) return '#f59e0b'; // Amber-500
    return '#ef4444'; // Red-500
  };

  const color = getColor(normalizedScore);
  const strokeDasharray = `${percentage}, 100`;

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          <path
            className="stroke-white/10"
            strokeWidth="3"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            stroke={color}
            strokeWidth="3"
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
            fill="none"
            className="transition-all duration-1000 ease-out"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tighter" style={{ color }}>
            {normalizedScore.toFixed(1)}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">
            Score
          </span>
        </div>
      </div>
      <p className="mt-4 text-sm font-semibold text-white/80 uppercase tracking-widest">
        {label}
      </p>
    </div>
  );
}
