'use client';

// =============================================
// AnalysisForm — Formulário de análise de link
// =============================================

import { useState } from 'react';
import { Search, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AnalysisForm({ onAnalysisComplete }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validação básica
    if (!url.trim()) {
      setError('Cole o link do imóvel no campo acima');
      return;
    }

    try {
      new URL(url);
    } catch {
      setError('URL inválida. Insira uma URL completa (ex: https://www.megaleiloes.com.br/...)');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao analisar imóvel');
      }

      setSuccess('Imóvel analisado com sucesso!');
      setUrl('');
      onAnalysisComplete?.(data.property);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-surface-200 p-6 lg:p-8 shadow-card">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-surface-900 mb-2">
          Analisar Imóvel de Leilão
        </h2>
        <p className="text-sm text-surface-500">
          Cole o link de um imóvel em leilão e nosso sistema irá extrair todas as
          informações, calcular métricas e classificar a oportunidade automaticamente.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Campo de URL */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-surface-400" />
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError('');
              setSuccess('');
            }}
            placeholder="Cole o link de qualquer leilão aqui (ex: portalzuk, megaleiloes...)"
            disabled={loading}
            className={`
              w-full pl-12 pr-4 py-4 rounded-xl border-2 text-sm text-obsidian-950
              transition-all duration-200 outline-none
              ${error
                ? 'border-red-300 focus:border-red-500 bg-red-50/50'
                : 'border-surface-200 focus:border-brand-500 bg-white'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
              placeholder:text-surface-400
            `}
          />
        </div>

        {/* Mensagem de erro */}
        {error && (
          <div className="flex items-start gap-2 text-red-600 text-sm bg-red-50 rounded-xl p-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Mensagem de sucesso */}
        {success && (
          <div className="flex items-start gap-2 text-emerald-600 text-sm bg-emerald-50 rounded-xl p-3 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{success}</p>
          </div>
        )}

        {/* Botão */}
        <button
          type="submit"
          disabled={loading || !url.trim()}
          className={`
            w-full py-4 rounded-xl text-sm font-semibold
            transition-all duration-300 flex items-center justify-center gap-2
            ${loading
              ? 'bg-brand-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 shadow-md hover:shadow-lg'
            }
            text-white disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analisando imóvel... Isso pode levar alguns segundos
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Analisar Imóvel
            </>
          )}
        </button>

        {/* Sites suportados */}
        <div className="text-center">
          <p className="text-xs text-surface-400">
            Sites com suporte nativo: <span className="font-medium text-surface-500">Mega Leilões</span>
            {' · '}
            <span className="text-brand-600 font-medium bg-brand-50 px-2 py-0.5 rounded">Agora aceita qualquer site! 🚀</span>
          </p>
        </div>
      </form>
    </div>
  );
}
