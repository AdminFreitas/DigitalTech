# Contrato de dados — Radar Tech

**Consumidor:** site `AdminFreitas/DigitalTech`  
**Produtor:** Agente DigitalTech  
**Banco:** Neon PostgreSQL  
**Tabela pública consumida:** `public.radar_updates`

## 1. Responsabilidade de cada projeto

- O agente é responsável por pesquisar, preparar, validar, aprovar e gravar/atualizar os registros.
- O site é consumidor de leitura. Não cria, aprova, atualiza ou exclui registros Radar.
- O site publica exclusivamente registros com `status = 'aprovado'`.
- O site não consome diretamente `radar_signals` nem `radar_social_publications`.

## 2. Estrutura real da tabela

| Campo | Tipo | Regra/uso no site |
|---|---|---|
| `id` | `bigint`, PK | Identificador público usado na URL individual. |
| `topic` | `text` | Tópico; também pesquisável. |
| `title` | `text` | Título público e título SEO. |
| `resumo` | `text` | Resumo do cartão e description. |
| `descricao` | `text` | Análise detalhada e pesquisa. |
| `categoria` | `text` | Categoria editorial. |
| `classificacao` | `varchar` | Classificação editorial controlada por CHECK. |
| `justificativa_editorial` | `text` | Justificativa do processo editorial. |
| `evidencias` | `jsonb` | Evidências e metadados opcionais de imagem. |
| `fontes` | `jsonb` | Lista de fontes consumida pela página individual. |
| `data_atualizacao` | `timestamptz` | Data apresentada como atualização. |
| `periodo_analisado` | `jsonb` | Período analisado. |
| `indicadores` | `jsonb` | Indicadores associados à análise. |
| `limitacoes` | `jsonb` | Limitações registradas pelo agente. |
| `verificacao_factual` | `jsonb` | Resultado/metadados de verificação. |
| `status` | `varchar` | Controle de publicação. |
| `created_at` | `timestamptz` | Data de criação do registro. |

**Importante:** a tabela não possui coluna `slug`. A aplicação usa `id` numérico na rota individual. Não gerar slug artificial no site nem mudar a estrutura sem uma decisão de schema e migration aprovada.

## 3. Valores controlados

### Status

A constraint atual permite:

- `rascunho`
- `aprovado`
- `erro_verificacao`
- `rejeitado`

Somente `aprovado` pode aparecer publicamente. Os demais estados nunca devem ser exibidos como conteúdo publicado.

### Classificação

A constraint atual permite:

- `sinal_emergente`
- `tendencia_identificada`
- `tendencia_em_crescimento`
- `tendencia_consolidada`
- `hipotese_em_observacao`
- `evidencia_insuficiente`

O site converte esses códigos em rótulos de apresentação. Não inventar classificação nem indicador para completar cartões.

## 4. Estrutura consumida em JSONB

Os campos JSONB não possuem uma constraint relacional detalhada para cada chave. O site atualmente espera:

### `fontes`

Array de URLs em texto. A página individual valida as URLs antes de gerar links públicos.

### `evidencias`

Array de objetos. Para evidências de origem, o site pode consumir `url`, `titulo`, `fonte` e `data_fonte`.

Para imagens, o site reconhece objetos com:

- `tipo = "imagem_item_visual"`
- `imagem_url`
- `imagem_alt`
- `produto`
- `imagem_fonte`
- `imagem_autor`
- `imagem_credito_url`
- `imagem_licenca`
- `imagem_licenca_url`

Todos os campos de imagem são opcionais. Ausência de imagem não pode ocultar um registro aprovado. A interface apresenta o cartão sem imagem e continua permitindo a página individual.

## 5. Regras de publicação e consulta

1. A listagem filtra `status = 'aprovado'`.
2. A página individual filtra pelo `id` e por `status = 'aprovado'`.
3. A listagem usa paginação, atualmente com 12 itens por página.
4. O sitemap inclui todos os IDs aprovados.
5. A pesquisa considera título, resumo, categoria, tópico e descrição.
6. A pesquisa deve considerar todos os termos e normalizar acentos.
7. As consultas são parametrizadas e executadas server-side.
8. O navegador não recebe credenciais nem permissão de escrita no Radar.
9. Imagem é opcional e não é condição de publicação no site.
10. Dados ausentes não devem ser substituídos por métricas, fontes ou textos fictícios.

## 6. URLs públicas

- Canônica da listagem: `/radar-tech`
- Canônica do detalhe: `/radar-tech/:id`
- Alias de compatibilidade: `/radar` redireciona para `/radar-tech`
- Alias de detalhe: `/radar/:id` redireciona para `/radar-tech/:id`

Os endereços `/radar-tech` existentes foram preservados. Não há slug textual no schema atual.

## 7. Compatibilidade e evolução

Mudanças no schema ou nas chaves JSONB devem ser coordenadas entre produtor e consumidor. O contrato deve ser atualizado antes de o agente passar a gravar novos campos usados pela interface.

A entrega atual não executa migration nem escrita no Neon. A validação do contrato foi feita com consultas somente de leitura em produção e na branch Neon de validação.
