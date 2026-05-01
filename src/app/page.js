'use client';

// =============================================
// Página Inicial — Landing / Redirect
// =============================================

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Gavel, ArrowRight, TrendingDown, BarChart3, Shield } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redireciona para dashboard se já estiver logado
  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="w-8 h-8 rounded-full border-2 border-surface-200 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-50 via-white to-brand-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-surface-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-md">
                <Gavel className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-surface-900">Hub Arrematação</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-surface-600 hover:text-surface-900 transition-colors"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-brand-700 text-white text-sm font-semibold rounded-xl hover:from-brand-700 hover:to-brand-800 transition-all shadow-md hover:shadow-lg"
              >
                Criar Conta
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="pt-16">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-sm font-medium mb-8 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              Plataforma de Análise de Leilões
            </div>

            {/* Título */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-surface-900 mb-6 leading-tight animate-slide-up">
              Analise imóveis de leilão com{' '}
              <span className="text-gradient">inteligência</span>
            </h1>

            {/* Descrição */}
            <p className="text-lg sm:text-xl text-surface-500 mb-10 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '100ms' }}>
              Cole um link de imóvel em leilão e obtenha automaticamente métricas de
              desconto, ROI estimado e classificação de oportunidade.
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Link
                href="/register"
                className="group w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-brand-600 to-brand-700 text-white font-semibold rounded-2xl hover:from-brand-700 hover:to-brand-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                Começar Agora — Grátis
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-4 border-2 border-surface-200 text-surface-700 font-semibold rounded-2xl hover:border-brand-300 hover:text-brand-700 transition-all flex items-center justify-center"
              >
                Já tenho conta
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: TrendingDown,
                title: 'Cálculo de Desconto',
                desc: 'Calcula automaticamente o percentual de desconto entre o valor de avaliação e o lance mínimo.',
                color: 'from-emerald-500 to-emerald-600',
                bg: 'bg-emerald-50',
              },
              {
                icon: BarChart3,
                title: 'ROI Estimado',
                desc: 'Estima o retorno sobre investimento considerando custos adicionais como ITBI e cartório.',
                color: 'from-violet-500 to-violet-600',
                bg: 'bg-violet-50',
              },
              {
                icon: Shield,
                title: 'Score de Oportunidade',
                desc: 'Classifica cada imóvel como verde (boa oportunidade), amarelo (moderado) ou vermelho (alto risco).',
                color: 'from-amber-500 to-amber-600',
                bg: 'bg-amber-50',
              },
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-white rounded-2xl border border-surface-200 p-8 hover:shadow-card-hover transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${(i + 1) * 150}ms` }}
                >
                  <div className={`w-12 h-12 rounded-2xl ${feature.bg} flex items-center justify-center mb-5`}>
                    <Icon className={`w-6 h-6 bg-gradient-to-br ${feature.color} bg-clip-text`} style={{ color: feature.color.includes('emerald') ? '#10b981' : feature.color.includes('violet') ? '#8b5cf6' : '#f59e0b' }} />
                  </div>
                  <h3 className="text-lg font-bold text-surface-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-surface-500 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-200 py-8 text-center">
        <p className="text-sm text-surface-400">
          © {new Date().getFullYear()} Hub Arrematação. Análise inteligente de leilões.
        </p>
      </footer>
    </div>
  );
}
