# Contrato de publicação — Investigação Digital

O site reutiliza `artigos` e `categorias`. Uma investigação é um artigo cuja categoria é filha de `investigacao-digital`. O frontend consulta somente `status='publicado'`.

| Campo do agente | Coluna |
|---|---|
| titulo, slug, resumo | artigos.titulo, slug, resumo |
| subtitulo | artigos.subtitulo |
| conteudo | artigos.conteudo_md (Markdown como texto; não confiar em HTML) |
| subcategoria | artigos.categoria_id -> categorias.id |
| imagem_url, imagem_alt | artigos.imagem_url, imagem_alt |
| fontes, evidencias | artigos.fontes, artigos.evidencias (JSONB arrays) |
| status, destaque | artigos.status, artigos.editoria_destaque |
| publicado_em, atualizado_em | artigos.data_publicacao, artigos.atualizado_em |

Fontes: array de objetos {titulo,url,fonte,data,tipo}. Evidências: array {titulo,url,tipo,descricao}. URLs externas devem ser HTTPS.

Regras: aprovação humana antes de publicar; exigir título, slug estável, resumo, conteúdo, subcategoria válida e fontes verificáveis; upsert por slug; persistência transacional; não alterar slug existente; destaque somente por decisão editorial explícita; nunca gravar HTML/JS não confiável; confirmar publicação somente após commit; falhas devem ser registradas sem anunciar sucesso.

**Limite:** esta entrega altera apenas o site. O repositório Agente-digitaltech ainda precisa implementar esse mapeamento e fluxo de aprovação para publicação compatível.
