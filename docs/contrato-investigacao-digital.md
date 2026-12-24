# Contrato de publicação — Investigação Digital

## 1. Identificação da editoria

O site reutiliza as tabelas existentes `artigos` e `categorias`. Uma investigação é um registro em `artigos` cuja categoria é uma das cinco subcategorias filhas da categoria raiz `investigacao-digital`.

O agente deve resolver a categoria por **slug exato** e validar a relação com a categoria raiz. Não usar correspondência aproximada, nome parcial ou fallback para outra editoria.

| Categoria | Slug |
|---|---|
| Investigação Digital (raiz) | `investigacao-digital` |
| Submundo Digital | `submundo-digital` |
| Arquivos Ocultos | `arquivos-ocultos` |
| Teorias sob Investigação | `teorias-sob-investigacao` |
| Laboratório Hacker | `laboratorio-hacker` |
| Fronteiras da Tecnologia | `fronteiras-da-tecnologia` |

## 2. Mapeamento de dados

| Campo editorial | Coluna no Neon |
|---|---|
| título | `artigos.titulo` |
| slug estável | `artigos.slug` |
| resumo | `artigos.resumo` |
| subtítulo | `artigos.subtitulo` |
| corpo Markdown | `artigos.conteudo_md` |
| categoria | `artigos.categoria_id` |
| URL e texto alternativo da capa | `artigos.imagem_url`, `artigos.imagem_alt` |
| fontes consultadas | `artigos.fontes` (JSONB array) |
| evidências analisadas | `artigos.evidencias` (JSONB array) |
| destaque editorial | `artigos.editoria_destaque` |
| estado de publicação | `artigos.status` |
| publicação e atualização | `artigos.data_publicacao`, `artigos.atualizado_em` |

### Fontes — estrutura mínima

Cada item de `fontes` deve conter `titulo`, `url`, `fonte`, `data`, `tipo` e `confiabilidade`. A confiabilidade deve usar um nível controlado: `alta`, `media`, `baixa` ou `nao_verificada`, acompanhado de justificativa curta.

### Evidências — estrutura mínima

Cada item de `evidencias` deve conter `titulo`, `url`, `tipo`, `descricao`, `trecho` (trecho curto, quando necessário), `hash`, `coletada_em` e `confiabilidade`. Não armazenar cópias integrais de páginas. Manter metadados, URL, hash, timestamp e o mínimo de conteúdo necessário para rastreabilidade.

A classificação deve distinguir evidência primária, documentação oficial, fonte secundária independente, declaração de parte interessada e alegação não verificada. Uma alegação não verificada não pode ser apresentada como fato comprovado.

## 3. Regras editoriais e autonomia

- O agente pesquisa, compara fontes, avalia evidências, redige, revisa e decide autonomamente se o material tem fundamentação suficiente para publicação.
- **Não existe aprovação humana obrigatória nem fila manual como pré-condição de publicação.**
- Autonomia não significa publicação irrestrita: todas as validações factuais, editoriais, de idioma, segurança, imagens, duplicidade e integridade continuam obrigatórias.
- Se as evidências forem insuficientes, contraditórias ou não verificáveis, o agente deve interromper a publicação e registrar o motivo.
- Fontes externas persistidas devem ser URLs públicas válidas; links de referência publicados devem usar HTTPS.
- Conteúdo é armazenado como Markdown. Não confiar em HTML/JavaScript recebido de fontes externas.
- O destaque editorial só é ativado por decisão explícita do agente após avaliar relevância e qualidade.

## 4. Persistência e publicação

- Resolver a categoria por slug exato, confirmando que seu `parent_id` aponta para `investigacao-digital`.
- Fazer upsert idempotente por slug. Se o slug já existir, atualizar o registro correspondente sem alterar sua identidade/URL.
- Persistir artigo, fontes, evidências, classificação de confiabilidade e metadados na mesma transação.
- O conteúdo só recebe `status='publicado'` depois de persistência confirmada e conclusão bem-sucedida do fluxo de publicação.
- Distribuição social ocorre depois da confirmação de publicação no site. Falha de distribuição não deve reverter conteúdo já publicado; deve ficar registrada.
- Em falhas, manter o registro em rascunho ou estado de erro recuperável e não anunciar publicação concluída.

## 5. Compatibilidade

Notícias, artigos tradicionais e Radar Tech permanecem em seus fluxos e tabelas atuais. Investigações usam a tabela `artigos`, mas são identificadas pela hierarquia de categorias e não devem aparecer nas listagens tradicionais de artigos. Não criar uma tabela paralela de artigos investigativos.
