'use client';

// =============================================
// Sidebar — Navegação lateral
// =============================================

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Search,
  Heart,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Analisar Imóvel',
    href: '/dashboard/analyze',
    icon: Search,
  },
  {
    label: 'Favoritos',
    href: '/dashboard/favorites',
    icon: Heart,
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-16 left-0 bottom-0 z-40 w-64 bg-white border-r border-surface-200
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Botão fechar mobile */}
        <div className="flex items-center justify-end p-3 lg:hidden">
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-surface-100 transition-colors"
          >
            <X className="w-5 h-5 text-surface-500" />
          </button>
        </div>

        {/* Navegação */}
        <nav className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                  transition-all duration-200 group
                  ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 shadow-sm'
                      : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
                  }
                `}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive
                      ? 'text-brand-600'
                      : 'text-surface-400 group-hover:text-surface-600'
                  }`}
                />
                {item.label}
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer da sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-surface-100">
          <div className="bg-gradient-to-r from-brand-50 to-brand-100/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-brand-700 mb-1">Hub Arrematação</p>
            <p className="text-[11px] text-brand-500/80 leading-relaxed">
              Análise inteligente de imóveis em leilão judicial e extrajudicial.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
