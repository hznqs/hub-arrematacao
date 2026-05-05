'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-obsidian-950 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold mb-6 brand-gradient-text">Planos e Preços</h1>
        <p className="text-xl text-white/50 mb-12">
          Em breve teremos planos exclusivos para investidores profissionais. 
          No momento, a plataforma está em fase beta gratuita.
        </p>
        <Link href="/" className="inline-flex items-center gap-2 text-brand-500 hover:text-brand-400 font-bold transition-colors">
          <ChevronLeft className="w-5 h-5" />
          Voltar para Início
        </Link>
      </div>
    </div>
  );
}
