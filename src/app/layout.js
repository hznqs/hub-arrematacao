// =============================================
// Root Layout — Layout principal do Next.js
// =============================================

import './globals.css';
import AuthProvider from '@/components/AuthProvider';

export const metadata = {
  title: 'Hub Arrematação — Análise de Imóveis de Leilão',
  description: 'Plataforma SaaS para análise inteligente de imóveis em leilão. Cole um link e obtenha métricas de desconto, ROI e classificação automaticamente.',
  keywords: 'leilão, imóveis, arrematação, análise, investimento, ROI, desconto',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-surface-50">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
