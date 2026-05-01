'use client';

// =============================================
// ScoreBadge — Badge colorido de score
// =============================================

export default function ScoreBadge({ score, label, size = 'md' }) {
  const config = {
    GREEN: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      dot: 'bg-emerald-500',
      defaultLabel: 'Boa Oportunidade',
    },
    YELLOW: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      dot: 'bg-amber-500',
      defaultLabel: 'Moderado',
    },
    RED: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      dot: 'bg-red-500',
      defaultLabel: 'Alto Risco',
    },
    GRAY: {
      bg: 'bg-surface-50',
      border: 'border-surface-200',
      text: 'text-surface-700',
      dot: 'bg-surface-400',
      defaultLabel: 'Dados Incompletos',
    },
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };

  const style = config[score] || config.YELLOW;
  const displayLabel = label || style.defaultLabel;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full font-medium border
        ${style.bg} ${style.border} ${style.text} ${sizeClasses[size]}
        transition-all duration-200
      `}
      title={displayLabel}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot} animate-pulse-slow`} />
      {displayLabel}
    </span>
  );
}
