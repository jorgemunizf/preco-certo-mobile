# Preço Certo — Arquitetura (Fase 1 / Contrato)

## Status
- Documento aprovado para iniciar implementação do MVP.
- Decisões de negócio fora deste documento **não devem ser inventadas**.
- Cidade piloto: **configurável** (sem hardcode de cidade única no código de domínio).

## Decisões confirmadas
- Nome: **Preço Certo**.
- App novo: `preco-certo-mobile` (sem reaproveitar outro projeto).
- Stack: **Expo + React Native + TypeScript + Expo Router**.
- Backend: **Supabase (PostgreSQL, Auth, Storage, RLS)**.
- Consumidor pode navegar/comparar **sem login**.
- Login **obrigatório** para criar/sincronizar listas de compras.
- Cadastro de supermercados por **autoatendimento**.
- Projeto piloto em **uma cidade, ainda não definida** (configurável).
- Sem e-commerce, pagamentos ou entregas.

## Princípios
- Modular por domínio, componentes pequenos e reutilizáveis.
- Contratos tipados compartilhados em `src/shared/types`.
- Acesso a dados isolado em `services/` (UI não fala direto com Supabase).
- Segurança por padrão: RLS no banco, chaves públicas apenas no app (`EXPO_PUBLIC_*`).
- Migrations versionadas em `supabase/migrations`.
- Sem segredos no repositório/app.

## Estrutura de diretórios (alvo)
```
preco-certo-mobile/
  app/                         # Expo Router (rotas/telas)
    _layout.tsx
    (public)/                  # navegação pública (consumidor)
      _layout.tsx
      index.tsx                # Home
      search.tsx               # Busca
      scan.tsx                 # Scanner
      compare.tsx              # Comparação
      product/[id].tsx
    (auth)/                    # login/cadastro/recuperação
      sign-in.tsx
      sign-up.tsx
    (consumer)/                # área autenticada consumidor
      _layout.tsx
      lists/index.tsx
      lists/[id].tsx
      profile.tsx
    (supermarket)/             # área autenticada supermercado
      _layout.tsx
      dashboard.tsx
      products/index.tsx
      products/new.tsx
      products/[id].tsx
      profile.tsx
  src/
    core/
      config/                  # env, feature flags, cidade piloto
      supabase/                # client, tipos DB, helpers
      theme/                   # tokens, theme provider
      utils/                   # formatadores, guards
    shared/
      components/              # UI reutilizável
      hooks/
      types/                   # contratos de domínio
    modules/
      auth/
        services/
        hooks/
        components/
      consumer/
      catalog/                 # produtos/categorias/busca
      pricing/                 # preços/comparação
      lists/                   # lista de compras
      supermarket/             # painel/cadastro supermercado
  supabase/
    migrations/
    seed/
  docs/
  __tests__/
```

## Mapa de navegação (Expo Router)
- `(public)`: acessível sem login. Contém Home, busca, scanner, comparação.
- `(auth)`: fluxos de autenticação.
- `(consumer)`: exige sessão + role `consumer`. Lista de compras sincronizada.
- `(supermarket)`: exige sessão + role `supermarket_admin`. Painel e cadastro de produtos.

Guardas de rota:
- `useAuthSession()` fornece sessão/perfil/role.
- Listas: se não autenticado, redireciona para `(auth)/sign-in` com retorno.
- Supermercado: bloqueia acesso sem role adequado.

## Configuração / ambiente
Arquivo `.env.example` (apenas chaves públicas):
- `EXPO_PUBLIC_SUPABASE_URL=`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY=`
- `EXPO_PUBLIC_PILOT_CITY_SLUG=` (opcional, vazio = seleção/config remota)
- `EXPO_PUBLIC_PILOT_CITY_NAME=` (opcional, apenas display)

Regras:
- **NUNCA** usar `service_role` no app.
- `EXPO_PUBLIC_*` é seguro para chave anon do Supabase (RLS obrigatória).

## Contratos de integração (resumo)
- Tipos de domínio: `src/shared/types/domain.ts` (fonte única no app).
- Schema DB: `supabase/migrations/*` (fonte única do banco).
- Cliente Supabase: `src/core/supabase/client.ts` (único ponto de criação).
- Serviços por módulo: `src/modules/*/services/*.ts` retornam tipos de domínio.
- Tema: `src/core/theme/tokens.ts` consumido por `shared/components`.

## Convenções
- TypeScript `strict`.
- Nomes: arquivos `kebab-case` para rotas, `PascalCase` para componentes, `camelCase` para funções.
- Componentes sem lógica de dados direta; hooks/services fazem IO.
- Erros: `AppError` normalizado; UI mostra mensagens amigáveis.
- Sem `console.log` em produção (usar helper de logger no futuro).

## Fora de escopo (MVP)
- Pagamentos, checkout, delivery, marketplace transacional.
- Definição da cidade piloto (apenas configurável).
- Importação automática de preços por integrações externas (não definido).
