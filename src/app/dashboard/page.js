'use client';

// =============================================
// Dashboard — Página principal
// =============================================

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, Plus, Building2 } from 'lucide-react';
import MetricsPanel from '@/components/MetricsPanel';
import PropertyCard from '@/components/PropertyCard';
import { PageLoading, CardSkeleton } from '@/components/LoadingSpinner';

export default function DashboardPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Carrega propriedades do usuário
  const loadProperties = useCallback(async () => {
    try {
      const res = await fetch('/api/properties');
      const data = await res.json();
      if (res.ok) {
        setProperties(data.properties || []);
      }
    } catch (err) {
      console.error('Erro ao carregar imóveis:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  // Toggle favorito
  const handleToggleFavorite = async (propertyId, isFavorited) => {
    try {
      if (isFavorited) {
        await fetch(`/api/favorites?propertyId=${propertyId}`, { method: 'DELETE' });
      } else {
        await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ propertyId }),
        });
      }
      // Atualiza o estado local
      setProperties(prev =>
        prev.map(p =>
          p.id === propertyId ? { ...p, isFavorited: !isFavorited } : p
        )
      );
    } catch (err) {
      console.error('Erro ao favoritar:', err);
    }
  };

  // Filtra propriedades
  const filteredProperties = properties.filter(p => {
    const term = searchTerm.toLowerCase();
    return (
      p.title?.toLowerCase().includes(term) ||
      p.city?.toLowerCase().includes(term) ||
      p.location?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return <PageLoading text="Carregando dashboard..." />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>
          <p className="text-sm text-surface-500 mt-1">
            Visão geral dos seus imóveis analisados
          </p>
        </div>
        <Link
          href="/dashboard/analyze"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-brand-700 text-white text-sm font-semibold rounded-xl hover:from-brand-700 hover:to-brand-800 transition-all shadow-md hover:shadow-lg"
        >
          <Plus className="w-4 h-4" />
          Analisar Novo Imóvel
        </Link>
      </div>

      {/* Métricas */}
      <MetricsPanel properties={properties} />

      {/* Lista de imóveis */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-semibold text-surface-900">
            Imóveis Analisados ({properties.length})
          </h2>

          {/* Busca */}
          {properties.length > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por título, cidade..."
                className="w-full pl-10 pr-4 py-2.5 border border-surface-200 rounded-xl text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition-all bg-white"
              />
            </div>
          )}
        </div>

        {/* Grid de cards */}
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ) : properties.length > 0 ? (
          // Sem resultados na busca
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-surface-700 mb-1">
              Nenhum resultado encontrado
            </h3>
            <p className="text-sm text-surface-400">
              Tente buscar por outro termo
            </p>
          </div>
        ) : (
          // Sem imóveis ainda
          <div className="text-center py-16 bg-white rounded-2xl border border-surface-200">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 flex items-center justify-center mx-auto mb-5">
              <Building2 className="w-8 h-8 text-brand-400" />
            </div>
            <h3 className="text-lg font-semibold text-surface-700 mb-2">
              Nenhum imóvel analisado
            </h3>
            <p className="text-sm text-surface-400 mb-6 max-w-sm mx-auto">
              Comece colando o link de um imóvel em leilão para analisar suas métricas automaticamente.
            </p>
            <Link
              href="/dashboard/analyze"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-brand-700 text-white text-sm font-semibold rounded-xl hover:from-brand-700 hover:to-brand-800 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              Analisar Primeiro Imóvel
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
