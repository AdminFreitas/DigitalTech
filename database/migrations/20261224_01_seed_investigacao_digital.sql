-- DigitalTech | Cadastro editorial: Investigação Digital
-- Idempotente. Executar somente em branch Neon de desenvolvimento.
-- Não altera notícias/artigos existentes e não cria cópias de conteúdo.

INSERT INTO public.categorias (nome, slug, descricao, ativo, parent_id)
VALUES (
  'Investigação Digital',
  'investigacao-digital',
  'Investigações sobre segurança, privacidade, fenômenos digitais, evidências públicas e fronteiras da tecnologia.',
  TRUE,
  NULL
)
ON CONFLICT (slug) DO UPDATE
SET nome = EXCLUDED.nome,
    descricao = EXCLUDED.descricao,
    ativo = TRUE
WHERE public.categorias.nome = EXCLUDED.nome;

INSERT INTO public.categorias (nome, slug, descricao, ativo, parent_id)
SELECT
  item.nome,
  item.slug,
  item.descricao,
  TRUE,
  pai.id
FROM public.categorias AS pai
CROSS JOIN (
  VALUES
    ('Submundo Digital', 'submundo-digital', 'Ecossistemas, mercados e práticas digitais pouco visíveis, analisados com rigor e fontes verificáveis.'),
    ('Arquivos Ocultos', 'arquivos-ocultos', 'Documentos, registros, bases públicas e materiais históricos relevantes para investigações digitais.'),
    ('Teorias sob Investigação', 'teorias-sob-investigacao', 'Hipóteses e alegações examinadas criticamente, com separação explícita entre fatos, indícios e especulação.'),
    ('Laboratório Hacker', 'laboratorio-hacker', 'Pesquisa técnica, análise de vulnerabilidades e experimentos em ambientes autorizados e controlados.'),
    ('Fronteiras da Tecnologia', 'fronteiras-da-tecnologia', 'Tecnologias emergentes, riscos, impactos e cenários que exigem investigação aprofundada.')
) AS item(nome, slug, descricao)
WHERE pai.slug = 'investigacao-digital'
  AND pai.nome = 'Investigação Digital'
ON CONFLICT (slug) DO UPDATE
SET nome = EXCLUDED.nome,
    descricao = EXCLUDED.descricao,
    ativo = TRUE,
    parent_id = EXCLUDED.parent_id;

-- Verificação pós-migração: deve retornar 1 categoria raiz e 5 subcategorias.
SELECT
  pai.id AS categoria_id,
  pai.nome AS categoria,
  pai.slug AS categoria_slug,
  COUNT(filha.id)::integer AS total_subcategorias,
  ARRAY_AGG(filha.slug ORDER BY filha.slug) FILTER (WHERE filha.id IS NOT NULL) AS subcategorias
FROM public.categorias AS pai
LEFT JOIN public.categorias AS filha ON filha.parent_id = pai.id
WHERE pai.slug = 'investigacao-digital'
GROUP BY pai.id, pai.nome, pai.slug;
