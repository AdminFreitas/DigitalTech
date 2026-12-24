# Auditoria técnica do DigitalTech — Radar Tech

**Data:** 24/12/2026  
**Repositório:** `AdminFreitas/DigitalTech`  
**Site:** https://www.digitaltech.digital/

## 1. Resumo executivo

A área Radar Tech já estava implementada e publicada sob a URL canônica `/radar-tech`. A evolução necessária não era criar uma segunda seção independente, mas corrigir a exposição dos registros aprovados, completar a pesquisa editorial e oferecer compatibilidade com a rota solicitada `/radar` sem alterar os endereços existentes.

O site consome conteúdo editorial do Neon por funções server-side. O Radar utiliza a tabela `radar_updates`; artigos e notícias utilizam `artigos` e `noticias`, com relacionamentos para `categorias` e, no caso das capas de notícias, `imagens`.

## 2. Arquitetura identificada

- React e TypeScript.
- TanStack Start e TanStack Router com rotas baseadas em arquivos.
- Vite como ferramenta de build.
- Nitro para empacotamento e execução server-side na Vercel.
- Tailwind CSS para estilos e responsividade.
- Neon PostgreSQL acessado por `src/lib/db.ts`.
- Funções server-side em `src/lib/`; componentes compartilhados em `src/components/`.
- Conteúdo Markdown local em `content/artigos/`.

A arquitetura atual foi preservada. Não houve migração para outro framework nem edição manual de arquivos gerados pelo TanStack Router.

## 3. Inventário de rotas

| Área | Rotas identificadas |
|---|---|
| Institucional | `/`, `/sobre`, `/contato`, `/termos`, `/politica-de-privacidade`, `/servicos` |
| Artigos | `/artigos`, `/artigos/:slug` |
| Categorias | `/categorias/:categoria` |
| Notícias | `/noticias`, `/noticias/:slug` |
| Ferramentas | `/ferramentas` e rotas individuais sob `/ferramentas/*` |
| Projetos | `/projetos` |
| Radar Tech | `/radar-tech`, `/radar-tech/:id` |
| Sistema | `/sitemap.xml`, layout raiz `__root` |

O cabeçalho já possuía Radar Tech em navegação desktop e mobile. A rota `/radar-tech` foi mantida como canônica. Foram adicionados aliases `/radar` e `/radar/:id`, que redirecionam para os endereços canônicos atuais.

## 4. Fontes oficiais de conteúdo

| Conteúdo | Fonte oficial da página pública | Observação |
|---|---|---|
| Artigos | Neon: tabela `artigos` | Listagem e detalhe consultam o banco. Os arquivos Markdown locais são usados como corpus auxiliar da pesquisa local; podem divergir do banco. |
| Notícias | Neon: `noticias`, `categorias` e `imagens` | Listagem e detalhe consultam o banco. |
| Radar Tech | Neon: `radar_updates` | Somente registros com `status = 'aprovado'` são públicos. |

A pesquisa passou a consultar também o conteúdo integral dos artigos e notícias publicados no Neon. Isso reduz a dependência dos arquivos Markdown e de listas estáticas para localizar conteúdo editorial.

## 5. Integração com Neon

### Artigos
- `src/lib/artigos.ts` fornece listagem e recuperação por slug.
- A listagem atual não aplica limite/paginação na consulta.
- A página individual recupera o registro publicado por slug.

### Notícias
- `src/lib/noticias.ts` recupera notícias publicadas e categorias.
- A listagem limita a consulta às 20 notícias mais recentes.
- A capa principal vem da tabela `imagens`.

### Radar Tech
- `src/lib/radar.ts` executa consultas server-side parametrizadas.
- A listagem usa paginação de 12 registros.
- A página individual recupera por ID numérico.
- O site não grava em `radar_updates`, `radar_signals` ou `radar_social_publications`.

**Limitação de modelo confirmada:** `radar_updates` não possui coluna `slug`. O identificador público usado pela aplicação é o `id` numérico. Não foi criada migration para introduzir slugs.

## 6. Pesquisa interna

Antes da evolução, a pesquisa local cobria os artigos Markdown e dados estáticos, sem garantir cobertura de todo o conteúdo editorial publicado no Neon.

A pesquisa agora:
- percorre o corpo integral dos artigos Markdown locais;
- consulta artigos publicados no Neon, incluindo título, resumo, conteúdo e categoria;
- consulta notícias publicadas no Neon, incluindo título, resumo, conteúdo e categoria;
- consulta atualizações aprovadas do Radar, incluindo título, resumo, categoria, tópico e descrição;
- considera todos os termos da consulta e normaliza acentos;
- mantém consultas parametrizadas e executadas no servidor.

## 7. SEO e indexação

- `/radar-tech` possui title, description, canonical e dados estruturados `CollectionPage`.
- As páginas individuais possuem metadados próprios, canonical e dados estruturados `Article`.
- O sitemap inclui a página do Radar e todos os registros aprovados, além de artigos e notícias publicados.
- A regra anterior criava uma divergência: o sitemap incluía registros aprovados sem imagem, mas as consultas da página os ocultavam. A exigência de imagem foi removida; imagens são opcionais.
- O sitemap geral já contempla notícias. Não foi criado sitemap específico de Google News; a necessidade deve ser avaliada conforme os requisitos de elegibilidade editorial e volume.

## 8. Segurança

- As consultas do Radar e da pesquisa são server-side.
- Os valores de busca e paginação são tratados como parâmetros, não concatenados como SQL executável.
- O site lê apenas registros aprovados do Radar.
- URLs de imagens são validadas por `urlImagemSegura`, que aceita HTTPS e rejeita credenciais embutidas.
- O conteúdo Markdown do Radar é renderizado pelo componente próprio, sem permitir HTML arbitrário como fonte de execução.
- Nenhuma credencial, secret ou variável de ambiente foi alterada.

## 9. Desempenho e responsividade

- Radar: consulta paginada, limite de 12 na listagem.
- Notícias: consulta limitada a 20 registros.
- Artigos: consulta sem limite/paginação; revisar antes de o volume crescer significativamente.
- O build reporta chunks grandes, incluindo um chunk de conteúdo de aproximadamente 736 kB (247 kB gzip) e módulos de navegação/ícones relevantes. É uma oportunidade de code splitting e carregamento sob demanda, mas não foi feita uma refatoração ampla nesta entrega.
- Os componentes usam classes responsivas Tailwind. A inspeção visual autenticada do preview ficou bloqueada pela proteção SSO da Vercel; portanto, a validação visual desktop/mobile deve ser considerada pendente, apesar do build aprovado.

## 10. Problemas e prioridades

| Prioridade | Achado | Situação |
|---|---|---|
| P0 | Atualizações Radar aprovadas sem imagem eram ocultadas da listagem e do detalhe, apesar de estarem no sitemap. | Corrigido |
| P1 | Pesquisa não cobria de forma completa os registros publicados no Neon. | Corrigido |
| P1 | Não existia alias `/radar` compatível com o endereço solicitado. | Corrigido sem alterar `/radar-tech` |
| P1 | Build não executava verificação TypeScript e havia tipagem incompatível no ErrorComponent raiz. | Corrigido; typecheck incorporado ao build |
| P2 | Consulta de artigos sem paginação/limite. | Documentado para evolução futura |
| P2 | Chunks grandes no build. | Documentado para otimização futura |
| P2 | Preview usa branch de banco sem a tabela `radar_updates`; a branch de validação separada possui a estrutura. | Não foram alteradas variáveis de ambiente |
| P2 | Inspeção visual autenticada do preview não disponível nesta sessão. | Pendente |

## 11. Evidências e validações

- Neon de produção: 3 registros Radar com status aprovado; a consulta anterior exibia apenas 1 devido ao filtro visual.
- Branch Neon de validação: 5 registros aprovados, dos quais 4 sem imagem; a consulta corrigida retornou os 5.
- Consultas de artigos e notícias com busca por termos e categoria executadas em modo somente leitura.
- Build Vercel do código da entrega concluído em estado READY.
- `tsc --noEmit` aprovado após correção da tipagem do componente de erro.
- ESLint direcionado: sem erros; dois avisos de Fast Refresh no componente legado GlassSearch.
- O lint global legado da base principal apresentava 7.521 erros e 19 avisos, predominantemente Prettier. Não foi executada formatação massiva.

## 12. Restrições respeitadas

- Nenhuma migration foi aplicada em produção.
- Nenhum INSERT, UPDATE ou DELETE foi executado no Neon.
- Nenhum secret, credencial ou variável de ambiente foi alterado.
- A arquitetura e os slugs públicos existentes foram preservados.
- O repositório do agente e outros projetos não foram modificados.
