# DigitalTech — Tecnologia em um Minuto

Portal brasileiro de tecnologia com conteúdo sobre inteligência artificial, programação, bancos de dados, desenvolvimento web, cibersegurança, infraestrutura e carreira em TI.

Site público: https://www.digitaltech.digital

## Stack atual

- React 19 + TypeScript
- TanStack Start e TanStack Router
- Vite 8 + Nitro
- Tailwind CSS 4
- Neon Postgres para persistência de notícias e artigos
- GitHub Actions para as rotinas automatizadas de geração e publicação

O projeto utiliza renderização no servidor e funções server-side. Não é uma SPA baseada em React Router DOM.

## Conteúdo e publicação

- O agente de conteúdo fica no repositório [AdminFreitas/Agente-digitaltech](https://github.com/AdminFreitas/Agente-digitaltech).
- Os artigos e as notícias são registrados no Neon e os arquivos Markdown publicados ficam em `content/artigos/` e `content/noticias/`.
- A publicação só é considerada concluída quando o registro no banco e o arquivo no repositório de produção são confirmados.
- As rotinas de produção são executadas pelo GitHub Actions.

## Desenvolvimento local

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```

## Hospedagem

O domínio público está ativo em `www.digitaltech.digital`. O provedor e a configuração de deploy não estão documentados neste repositório. Não há neste código uma configuração versionada de Vercel, Cloudflare Workers/Pages ou GitHub Pages; portanto, a hospedagem deve ser confirmada no painel da conta responsável pelo domínio e pelo deploy.

## Manutenção

Repositório: https://github.com/AdminFreitas/DigitalTech

