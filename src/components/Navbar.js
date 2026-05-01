'use client';

// =============================================
// Navbar — Barra de navegação superior
// =============================================

import { useSession, signOut } from 'next-auth/react';
import { LogOut, Menu, Gavel } from 'lucide-react';

export default function Navbar({ onToggleSidebar }) {
  const { data: session } = useSession();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-surface-200">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Logo e toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-surface-100 transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5 text-surface-600" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-md">
              <Gavel className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-surface-900 leading-none">
                Hub Arrematação
              </h1>
              <p className="text-[10px] text-surface-400 font-medium tracking-wide uppercase">
                Análise de Leilões
              </p>
            </div>
          </div>
        </div>

        {/* Usuário */}
        <div className="flex items-center gap-3">
          {session?.user && (
            <>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-surface-700">
                  {session.user.name}
                </p>
                <p className="text-xs text-surface-400">{session.user.email}</p>
              </div>

              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                {session.user.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              {/* Logout */}
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="p-2 rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-500 transition-all duration-200"
                title="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
