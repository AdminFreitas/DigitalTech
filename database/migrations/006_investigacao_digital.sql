ALTER TABLE public.artigos ADD COLUMN IF NOT EXISTS editoria_destaque boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS fontes jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN IF NOT EXISTS evidencias jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN IF NOT EXISTS subtitulo text;
CREATE INDEX IF NOT EXISTS idx_artigos_investigacao_publicados ON public.artigos (data_publicacao DESC) WHERE status='publicado' AND editoria_destaque=true;
INSERT INTO public.categorias (nome,slug,descricao,cor,ativo,parent_id) VALUES ('Investigação Digital','investigacao-digital','Investigações, descobertas e análises aprofundadas sobre os bastidores da tecnologia e do mundo digital.','#8B7CFF',true,NULL) ON CONFLICT (slug) DO UPDATE SET descricao=EXCLUDED.descricao,ativo=true;
INSERT INTO public.categorias (nome,slug,descricao,cor,ativo,parent_id)
SELECT v.nome,v.slug,v.descricao,'#00D4FF',true,p.id FROM public.categorias p CROSS JOIN (VALUES
('Submundo Digital','submundo-digital','Análises documentadas sobre ecossistemas digitais obscuros, riscos e infraestrutura pública.'),
('Arquivos Ocultos','arquivos-ocultos','Documentos, registros históricos e evidências digitais recuperadas de fontes públicas.'),
('Teorias sob Investigação','teorias-sob-investigacao','Hipóteses examinadas criticamente e separadas de fatos comprovados.'),
('Laboratório Hacker','laboratorio-hacker','Pesquisa técnica, segurança, vulnerabilidades e experimentos em ambientes autorizados.'),
('Fronteiras da Tecnologia','fronteiras-da-tecnologia','Investigações sobre tecnologias emergentes, impactos e limites técnicos.')
) v(nome,slug,descricao) WHERE p.slug='investigacao-digital'
ON CONFLICT (slug) DO UPDATE SET descricao=EXCLUDED.descricao,ativo=true,parent_id=EXCLUDED.parent_id;
