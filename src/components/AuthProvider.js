'use client';

// =============================================
// AuthProvider — Wrapper do SessionProvider
// =============================================

import { SessionProvider } from 'next-auth/react';

export default function AuthProvider({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}
