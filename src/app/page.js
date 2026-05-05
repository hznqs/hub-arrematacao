'use client';

import React, { useState } from 'react';
import { Search, Zap, Shield, TrendingUp, ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LandingPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      const data = await res.json();
      if (res.status === 401) {
        router.push('/login?callbackUrl=' + encodeURIComponent('/?url=' + url));
        return;
      }

      if (data.property?.id) {
        router.push(`/property/${data.property.id}`);
      } else {
        alert(data.error || 'Erro ao analisar');
      }
    } catch (err) {
      alert('Erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-white selection:bg-brand-500">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg rotate-12 flex items-center justify-center shadow-[0_0_20px_rgba(217,139,30,0.5)]">
            <Zap className="w-5 h-5 text-obsidian-950 fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tighter">HUB<span className="text-brand-500">ARREMATAÇÃO</span></span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
          <Link href="#features" className="hover:text-white transition-colors">Como funciona</Link>
          <Link href="/pricing" className="hover:text-white transition-colors">Preços</Link>
          <Link href="/support" className="hover:text-white transition-colors">Suporte</Link>
          <Link href="/login">
            <button className="glass-button text-white">Entrar</button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="max-w-4xl">
          <div className="stagger-item" style={{ animationDelay: '0.1s' }}>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-widest mb-6">
              <Zap className="w-3 h-3" /> Inteligência Imobiliária de Elite
            </span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 leading-[0.9] stagger-item" style={{ animationDelay: '0.2s' }}>
            Transforme dados de <br />
            <span className="brand-gradient-text">leilão em lucro real.</span>
          </h1>
          
          <p className="text-xl text-white/50 max-w-2xl mb-12 leading-relaxed stagger-item" style={{ animationDelay: '0.3s' }}>
            Cole o link de qualquer site de leilão. Nossa IA extrai, analisa riscos e calcula o ROI em segundos. A decisão mais inteligente da sua carteira.
          </p>

          {/* Input Box */}
          <form onSubmit={handleAnalyze} className="relative max-w-2xl stagger-item" style={{ animationDelay: '0.4s' }}>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-emerald-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex items-center bg-obsidian-900 border border-white/10 rounded-2xl p-2 pl-6 shadow-2xl">
                <Search className="w-5 h-5 text-white/30" />
                <input 
                  type="text" 
                  placeholder="Cole o link do leilão aqui..." 
                  className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-white placeholder:text-white/20"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <button 
                  disabled={loading}
                  className="bg-brand-500 hover:bg-brand-600 disabled:bg-brand-800 text-obsidian-950 font-bold px-8 py-3 rounded-xl transition-all flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analisando...
                    </>
                  ) : (
                    <>
                      Analisar Agora
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="mt-4 text-[10px] text-white/30 uppercase tracking-[0.2em] font-medium px-2">
              Suporta: Mega Leilões, Zuk, Sodré Santoro, e +100 sites via IA.
            </p>
          </form>
        </div>

        {/* Bento Grid Features */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 stagger-item" style={{ animationDelay: '0.6s' }}>
          <div className="bento-item group hover:border-brand-500/30 transition-all">
            <div className="p-3 bg-brand-500/10 rounded-xl w-fit mb-6">
              <Zap className="w-6 h-6 text-brand-500" />
            </div>
            <h3 className="text-xl font-bold mb-3">Scraping Universal</h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Detectamos automaticamente endereço, valor, fotos e metragem de qualquer site de leilão do Brasil.
            </p>
          </div>
          
          <div className="bento-item group hover:border-emerald-500/30 transition-all">
            <div className="p-3 bg-emerald-500/10 rounded-xl w-fit mb-6">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold mb-3">Simulador de ROI</h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Cálculos precisos de lucro líquido considerando ITBI, registro, comissão e reformas.
            </p>
          </div>

          <div className="bento-item group hover:border-blue-500/30 transition-all">
            <div className="p-3 bg-blue-500/10 rounded-xl w-fit mb-6">
              <Shield className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold mb-3">Auditoria de Risco</h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Nossa IA de elite analisa o status de ocupação e riscos jurídicos para garantir sua segurança.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <div className="w-5 h-5 bg-white rounded flex items-center justify-center">
              <Zap className="w-3 h-3 text-obsidian-950 fill-current" />
            </div>
            <span className="text-sm font-bold tracking-tighter">HUB ARREMATAÇÃO</span>
          </div>
          <p className="text-xs text-white/20">© 2024 Hub Arrematação - Inteligência de Investimento. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
