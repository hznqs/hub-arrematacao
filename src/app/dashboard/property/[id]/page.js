'use client';

// =============================================
// Página de Detalhes do Imóvel
// =============================================

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Heart, ExternalLink, MapPin, Calendar, Building2,
  TrendingDown, TrendingUp, User, Trash2, AlertCircle, Loader2, Sparkles,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ScoreBadge from '@/components/ScoreBadge';
import { PageLoading } from '@/components/LoadingSpinner';

function formatCurrency(value) {
  if (!value && value !== 0) return 'N/A';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function PropertyDetailPage({ params }) {
  const { id } = params;
  const router = useRouter();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [id]);

  const loadProperty = async () => {
    try {
      const res = await fetch(`/api/properties/${id}`);
      const data = await res.json();
      if (res.ok) {
        setProperty(data.property);
      } else {
        setError(data.error || 'Imóvel não encontrado');
      }
    } catch {
      setError('Erro ao carregar imóvel');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    try {
      if (property.isFavorited) {
        await fetch(`/api/favorites?propertyId=${property.id}`, { method: 'DELETE' });
      } else {
        await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ propertyId: property.id }),
        });
      }
      setProperty(prev => ({ ...prev, isFavorited: !prev.isFavorited }));
    } catch (err) {
      console.error('Erro ao favoritar:', err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir este imóvel?')) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/dashboard');
      }
    } catch {
      alert('Erro ao excluir');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoading text="Carregando detalhes..." />;

  if (error) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-surface-700 mb-2">{error}</h2>
        <Link href="/dashboard" className="text-brand-600 hover:text-brand-700 font-medium text-sm">
          ← Voltar ao Dashboard
        </Link>
      </div>
    );
  }

  const analysis = property?.analysis;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Voltar + Ações */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-surface-500 hover:text-surface-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFavorite}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              property.isFavorited
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-white text-surface-600 border border-surface-200 hover:border-red-200 hover:text-red-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${property.isFavorited ? 'fill-current' : ''}`} />
            {property.isFavorited ? 'Favoritado' : 'Favoritar'}
          </button>
          <a
            href={property.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-surface-600 border border-surface-200 hover:border-brand-300 hover:text-brand-600 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            Ver Anúncio
          </a>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-red-500 border border-surface-200 hover:border-red-300 hover:bg-red-50 transition-all disabled:opacity-50"
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Excluir
          </button>
        </div>
      </div>

      {/* Header do imóvel */}
      <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-card">
        {/* Imagem */}
        <div className="relative h-48 sm:h-64 bg-gradient-to-br from-brand-100 to-brand-200">
          {property.imageUrl ? (
            <img
              src={property.imageUrl}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Building2 className="w-20 h-20 text-brand-300" />
            </div>
          )}
          {analysis && (
            <div className="absolute top-4 left-4">
              <ScoreBadge score={analysis.score} label={analysis.scoreLabel} size="lg" />
            </div>
          )}
        </div>

        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-surface-900 mb-3">{property.title}</h1>

          <div className="flex flex-wrap gap-4 text-sm text-surface-500 mb-6">
            {(property.city || property.location) && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {property.city ? `${property.city}${property.state ? `/${property.state}` : ''}` : property.location}
              </div>
            )}
            {property.auctionDateStr && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {property.auctionDateStr}
              </div>
            )}
            {property.propertyType && (
              <div className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4" />
                {property.propertyType}
              </div>
            )}
          </div>

          {/* Métricas principais */}
          {analysis && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-surface-50 rounded-xl p-4 text-center">
                <p className="text-xs text-surface-400 font-medium uppercase tracking-wider mb-1">Avaliação</p>
                <p className="text-lg font-bold text-surface-800">{formatCurrency(property.appraisalValue)}</p>
              </div>
              <div className="bg-surface-50 rounded-xl p-4 text-center">
                <p className="text-xs text-surface-400 font-medium uppercase tracking-wider mb-1">Lance Mínimo</p>
                <p className="text-lg font-bold text-brand-600">{formatCurrency(property.minimumBid)}</p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-100">
                <p className="text-xs text-emerald-500 font-medium uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                  <TrendingDown className="w-3 h-3" /> Desconto
                </p>
                <p className="text-lg font-bold text-emerald-700">{analysis.discountPercent.toFixed(1)}%</p>
              </div>
              <div className="bg-violet-50 rounded-xl p-4 text-center border border-violet-100">
                <p className="text-xs text-violet-500 font-medium uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                  <TrendingUp className="w-3 h-3" /> ROI Estimado
                </p>
                <p className="text-lg font-bold text-violet-700">{analysis.estimatedROI.toFixed(1)}%</p>
              </div>
            </div>
          )}

          {/* Detalhes */}
          <div className="space-y-4">
            {property.occupationStatus && (
              <div className="flex items-center justify-between py-3 border-b border-surface-100">
                <span className="text-sm text-surface-500">Status de Ocupação</span>
                <span className={`text-sm font-semibold ${
                  property.occupationStatus === 'Desocupado' ? 'text-emerald-600' :
                  property.occupationStatus === 'Ocupado' ? 'text-red-600' : 'text-surface-600'
                }`}>
                  {property.occupationStatus}
                </span>
              </div>
            )}
            {property.domain && (
              <div className="flex items-center justify-between py-3 border-b border-surface-100">
                <span className="text-sm text-surface-500">Fonte</span>
                <span className="text-sm font-medium text-surface-700">{property.domain}</span>
              </div>
            )}
            {property.createdAt && (
              <div className="flex items-center justify-between py-3 border-b border-surface-100">
                <span className="text-sm text-surface-500">Analisado em</span>
                <span className="text-sm font-medium text-surface-700">
                  {new Date(property.createdAt).toLocaleDateString('pt-BR', {
                    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Parecer do Especialista IA */}
          {analysis?.notes && (
            <div className="mt-8 border-t border-surface-200 pt-8">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-6 h-6 text-brand-600" />
                <h2 className="text-xl font-bold text-surface-900">Parecer do Especialista (IA)</h2>
              </div>
              <div className="prose prose-sm max-w-none text-surface-600 prose-headings:text-surface-800 prose-strong:text-surface-900 bg-brand-50/50 rounded-2xl p-6 border border-brand-100">
                <ReactMarkdown>{analysis.notes}</ReactMarkdown>
              </div>
            </div>
          )}

          {/* Descrição Original */}
          {property.description && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-surface-700 mb-2">Descrição Original do Leilão</h3>
              <p className="text-sm text-surface-500 leading-relaxed bg-surface-50 rounded-xl p-4">
                {property.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
