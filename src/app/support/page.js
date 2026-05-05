'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Mail, MessageCircle } from 'lucide-react';

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-obsidian-950 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold mb-6 brand-gradient-text">Suporte</h1>
        <p className="text-xl text-white/50 mb-12">
          Precisa de ajuda? Nossa equipe está pronta para te auxiliar.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 text-left">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-500/50 transition-colors">
            <Mail className="w-8 h-8 text-brand-500 mb-4" />
            <h3 className="text-lg font-bold mb-2">Email</h3>
            <p className="text-white/50 text-sm">suporte@hubarrematacao.com</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-500/50 transition-colors">
            <MessageCircle className="w-8 h-8 text-brand-500 mb-4" />
            <h3 className="text-lg font-bold mb-2">WhatsApp</h3>
            <p className="text-white/50 text-sm">+55 (11) 99999-9999</p>
          </div>
        </div>

        <Link href="/" className="inline-flex items-center gap-2 text-brand-500 hover:text-brand-400 font-bold transition-colors">
          <ChevronLeft className="w-5 h-5" />
          Voltar para Início
        </Link>
      </div>
    </div>
  );
}
