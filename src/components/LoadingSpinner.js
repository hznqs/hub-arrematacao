'use client';

// =============================================
// LoadingSpinner — Componente de loading premium
// =============================================

export default function LoadingSpinner({ size = 'md', text = '' }) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative">
        {/* Anel externo */}
        <div
          className={`${sizeClasses[size]} rounded-full border-2 border-surface-200 border-t-brand-500 animate-spin`}
        />
        {/* Brilho central */}
        <div
          className={`absolute inset-0 ${sizeClasses[size]} rounded-full bg-gradient-to-tr from-brand-500/20 to-transparent animate-pulse`}
        />
      </div>
      {text && (
        <p className="text-sm text-surface-500 animate-pulse">{text}</p>
      )}
    </div>
  );
}

/**
 * Loading de página inteira
 */
export function PageLoading({ text = 'Carregando...' }) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <LoadingSpinner size="lg" text={text} />
    </div>
  );
}

/**
 * Skeleton loader para cards
 */
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-surface-200 p-6 animate-pulse">
      <div className="h-4 bg-surface-200 rounded w-3/4 mb-4" />
      <div className="h-3 bg-surface-100 rounded w-1/2 mb-3" />
      <div className="h-3 bg-surface-100 rounded w-2/3 mb-3" />
      <div className="flex gap-2 mt-4">
        <div className="h-6 bg-surface-100 rounded-full w-20" />
        <div className="h-6 bg-surface-100 rounded-full w-16" />
      </div>
    </div>
  );
}
