'use client';

// =============================================
// Página de Favoritos
// =============================================

import { useState, useEffect, useCallback } from 'react';
import { Heart, Building2 } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { PageLoading } from '@/components/LoadingSpinner';
import Link from 'next/link';

export default function FavoritesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    try {
      const res = await fetch('/api/favorites');
      const data = await res.json();
      if (res.ok) {
        setProperties(data.properties || []);
      }
    } catch (err) {
      console.error('Erro ao carregar favoritos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleToggleFavorite = async (propertyId, isFavorited) => {
    try {
      if (isFavorited) {
        await fetch(`/api/favorites?propertyId=${propertyId}`, { method: 'DELETE' });
        // Remove do estado local
        setProperties(prev => prev.filter(p => p.id !== propertyId));
      }
    } catch (err) {
      console.error('Erro ao desfavoritar:', err);
    }
  };

  if (loading) return <PageLoading text="Carregando favoritos..." />;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Heart className="w-5 h-5 text-red-500" />
          <h1 className="text-2xl font-bold text-surface-900">Favoritos</h1>
        </div>
        <p className="text-sm text-surface-500">
          Seus imóveis salvos para acompanhamento ({properties.length})
        </p>
      </div>

      {/* Grid de cards */}
      {properties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-surface-200">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
            <Heart className="w-8 h-8 text-red-300" />
          </div>
          <h3 className="text-lg font-semibold text-surface-700 mb-2">
            Nenhum favorito ainda
          </h3>
          <p className="text-sm text-surface-400 mb-6 max-w-sm mx-auto">
            Analise imóveis e clique no ícone de coração para salvá-los aqui.
          </p>
          <Link
            href="/dashboard/analyze"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-brand-700 text-white text-sm font-semibold rounded-xl hover:from-brand-700 hover:to-brand-800 transition-all shadow-md"
          >
            <Building2 className="w-4 h-4" />
            Analisar Imóvel
          </Link>
        </div>
      )}
    </div>
  );
}
