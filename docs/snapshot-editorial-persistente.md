# Snapshot editorial persistente

## Objetivo

Manter as páginas públicas do DigitalTech disponíveis quando o Neon estiver indisponível ou com a quota excedida. Depois da primeira sincronização válida, as rotas públicas leem o snapshot versionado no próprio projeto, sem consultar o Neon a cada visita.

## Fluxo de dados

1. O workflow `.github/workflows/refresh-content-snapshot.yml` conecta ao Neon com `DATABASE_URL`.
2. Executa consultas somente de leitura para artigos publicados, notícias publicadas, categorias ativas e atualizações aprovadas do Radar Tech.
3. Valida os conjuntos retornados e o tamanho total do arquivo (limite de 20 MiB).
4. Compara o conteúdo com a versão anterior. Se nada mudou, não cria commit.
5. Se houver alterações, grava `src/data/content-snapshot.json` atomicamente e envia um commit para a branch em execução.
6. O site utiliza o snapshot na renderização das páginas públicas. Quando a sincronização falha, a cópia anterior permanece intacta.

## Frequência

O workflow está agendado para executar a cada quatro horas, no minuto 27 (UTC). Também pode ser executado manualmente pela aba **Actions**, escolhendo o workflow **Atualizar snapshot público de conteúdo** e a branch desejada.

A defasagem máxima esperada entre uma publicação no Neon e sua entrada no snapshot é de aproximadamente quatro horas, acrescida do tempo de build/deploy da hospedagem.

## Comportamento em falhas

- **HTTP 402 / quota excedida:** o workflow falha e não substitui o snapshot.
- **Timeout / conexão encerrada:** o workflow falha e preserva a última cópia válida.
- **Snapshot já inicializado:** as páginas públicas continuam lendo os dados versionados, sem depender da disponibilidade do Neon.
- **Snapshot ainda não inicializado:** o fallback de artigos usa os arquivos Markdown existentes. Notícias, Radar e investigações dependem da primeira sincronização válida; não são preenchidos com conteúdo fictício.

## Segurança e escopo

- O snapshot contém apenas campos públicos de registros publicados/aprovados.
- `DATABASE_URL` é consumida somente pelo GitHub Actions e nunca é gravada no arquivo.
- O workflow não executa migrations nem comandos de escrita no Neon.
- Dados de leads e assinantes continuam usando os fluxos transacionais próprios; o snapshot não substitui esses registros.
- Não adicionar tokens, credenciais, contatos privados ou dados administrativos ao snapshot.

## Pré-requisito para produção

A primeira sincronização precisa terminar com sucesso e o arquivo `src/data/content-snapshot.json` precisa conter dados reais de artigos, notícias e categorias antes do merge/deploy. Enquanto o Neon responder HTTP 402, essa primeira cópia não pode ser gerada pelo workflow. Não integrar a PR com o arquivo vazio.
