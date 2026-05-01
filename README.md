# 🏠 Hub Arrematação

**Plataforma SaaS para análise inteligente de imóveis em leilão.**

Cole um link de um imóvel em leilão e o sistema automaticamente:
1. Faz scraping da página
2. Extrai os dados principais
3. Normaliza os dados
4. Calcula métricas (desconto, ROI estimado)
5. Classifica a oportunidade (Verde/Amarelo/Vermelho)
6. Exibe tudo em um dashboard moderno

---

## 🛠️ Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14 (App Router) + React + TailwindCSS |
| Backend | API Routes do Next.js |
| Scraping | Puppeteer |
| Banco de Dados | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js (Credentials) |

---

## 🚀 Como Rodar o Projeto

### Pré-requisitos

- **Node.js** 18+ instalado
- **PostgreSQL** rodando (local ou remoto)
- **npm** ou **yarn**

### 1. Instalar Dependências

```bash
cd hub-arrematacao
npm install
```

### 2. Configurar Variáveis de Ambiente

Copie o `.env.example` para `.env` e edite:

```bash
copy .env.example .env
```

Edite o arquivo `.env`:

```env
# Substitua com suas credenciais do PostgreSQL
DATABASE_URL="postgresql://postgres:suasenha@localhost:5432/hub_arrematacao?schema=public"

# Gere uma chave secreta (pode ser qualquer string longa)
NEXTAUTH_SECRET="minha-chave-secreta-super-segura-aqui"

# URL da aplicação
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Criar o Banco de Dados

No PostgreSQL, crie o banco:

```sql
CREATE DATABASE hub_arrematacao;
```

### 4. Rodar as Migrations (Prisma)

```bash
npm run db:push
```

### 5. (Opcional) Popular com Dados de Teste

```bash
npm run db:seed
```

Credenciais de teste:
- **Email**: admin@hubarrematacao.com
- **Senha**: 123456

### 6. Rodar em Desenvolvimento

```bash
npm run dev
```

Acesse: **http://localhost:3000**

### 7. Build de Produção

```bash
npm run build
npm run start
```

---

## 📁 Estrutura do Projeto

```
hub-arrematacao/
├── prisma/
│   └── schema.prisma          # Modelos do banco de dados
├── scripts/
│   └── seed.js                # Seed do banco
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API Routes (backend)
│   │   │   ├── auth/          # NextAuth handler
│   │   │   ├── register/      # Registro de usuário
│   │   │   ├── analyze/       # Análise de imóvel
│   │   │   ├── properties/    # CRUD de imóveis
│   │   │   └── favorites/     # Gerenciamento de favoritos
│   │   ├── login/             # Página de login
│   │   ├── register/          # Página de registro
│   │   └── dashboard/         # Dashboard protegido
│   │       ├── analyze/       # Formulário de análise
│   │       ├── property/[id]/ # Detalhes do imóvel
│   │       └── favorites/     # Lista de favoritos
│   ├── components/            # Componentes React reutilizáveis
│   ├── lib/                   # Utilitários e configuração
│   │   ├── prisma.js          # Singleton do Prisma
│   │   ├── auth.js            # Configuração NextAuth
│   │   ├── calculations.js    # Cálculos financeiros
│   │   └── normalizer.js      # Normalização de dados
│   └── scrapers/              # Módulos de scraping
│       ├── index.js           # Router por domínio
│       └── megaLeiloes.js     # Parser Mega Leilões
├── package.json
├── .env.example
├── next.config.js
├── tailwind.config.js
└── README.md
```

---

## 📊 Funcionalidades

### Autenticação
- Cadastro com email e senha
- Login com JWT
- Proteção de rotas

### Análise de Imóveis
- Input de URL do leilão
- Scraping automatizado (Puppeteer)
- Extração de dados (título, valores, localização, etc.)
- Normalização e padronização

### Métricas Calculadas
- **Desconto (%)**: `(avaliação - lance mínimo) / avaliação × 100`
- **ROI Estimado (%)**: Considera custos adicionais de 15%
- **Score**: Verde (boa oportunidade), Amarelo (moderado), Vermelho (alto risco)

### Dashboard
- Cards de métricas agregadas
- Grid de imóveis analisados
- Busca por título/cidade
- Página de detalhes completa

### Favoritos
- Salvar imóveis de interesse
- Lista dedicada de favoritos

---

## 🔧 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia em modo desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Inicia servidor de produção |
| `npm run db:push` | Sincroniza schema com o banco |
| `npm run db:seed` | Popula banco com dados de teste |
| `npm run db:studio` | Abre Prisma Studio (GUI do banco) |

---

## 🌐 Sites Suportados

| Site | Status |
|------|--------|
| Mega Leilões | ✅ Implementado |
| Zuk | 🔜 Em breve |
| Sodré Santoro | 🔜 Em breve |
| Lance no Leilão | 🔜 Em breve |

### Adicionando Novo Scraper

1. Crie o arquivo em `src/scrapers/novoSite.js`
2. Implemente a função de scraping seguindo o padrão do `megaLeiloes.js`
3. Registre no mapa de scrapers em `src/scrapers/index.js`

---

## 📝 Licença

Projeto privado — Hub Arrematação © 2026
