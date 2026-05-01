// =============================================
// Configuração do NextAuth.js
// Provider: Credentials (email + senha)
// =============================================

import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import prisma from './prisma';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email e senha são obrigatórios');
        }

        // Buscar usuário pelo email
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          throw new Error('Email ou senha incorretos');
        }

        // Verificar senha
        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          throw new Error('Email ou senha incorretos');
        }

        // Retornar dados do usuário (sem a senha)
        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],

  // Configuração de sessão
  session: {
    strategy: 'jwt',
    maxAge: 2 * 60 * 60, // 2 horas
  },

  // Callbacks para incluir o ID do usuário no token e na sessão
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
      }
      return session;
    },
  },

  // Páginas customizadas
  pages: {
    signIn: '/login',
    error: '/login',
  },

  // Secret
  secret: process.env.NEXTAUTH_SECRET,
};
