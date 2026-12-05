---
title: "Como usar Git Hooks para lint, testes e detectar segredos"
slug: "automatizando-lint-testes-e-deteccao-de-segredos-com-git-hooks"
category: "Engenharia de Software"
description: "Aprenda a configurar um hook pre‑commit que executa lint, roda testes unitários e verifica segredos no código, garantindo qualidade e segurança antes de cada commit."
date: "2026-12-05 03:32:46.009084+00:00"
readTime: "2"
image: "https://images.pexels.com/photos/8442376/pexels-photo-8442376.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
imageAlt: "Como usar Git Hooks para lint, testes e detectar segredos"
imageAuthor: "Pavel Danilyuk"
---

## Por que integrar lint, testes e detecção de segredos no fluxo de commit?

Garantir que o código que entra no repositório já esteja formatado, testado e livre de credenciais reduz retrabalho e riscos de segurança.

## Configurando o hook `pre-commit`

O diretório `.git/hooks` já contém arquivos de exemplo. Copie o `pre-commit.sample` para `pre-commit` e torne‑lo executável:

```sh
cp .git/hooks/pre-commit.sample .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

## Estrutura mínima do script

```sh
#!/bin/sh
# Abort the commit if any step fails
set -e

# 1. Lint
echo "Executando lint..."
npm run lint

# 2. Testes unitários
echo "Rodando testes unitários..."
npm test

# 3. Busca por segredos
echo "Verificando presença de segredos..."
detect-secrets scan . > /dev/null

echo "Tudo ok. Commit permitido."
```

Cada comando deve devolver código de saída diferente de zero em caso de falha; o `set -e` interrompe o script e o commit é cancelado.

## Ferramentas recomendadas

- **ESLint** (JavaScript/TypeScript) ou **flake8** (Python) para lint.  
- **Jest**, **Mocha**, **pytest** etc., para testes automatizados.  
- **detect-secrets**, **git-secret**, **truffleHog** para varredura de credenciais.

## Ajustes finos

É comum que alguns arquivos não precisem passar por lint ou testes (por exemplo, arquivos de documentação). O script pode filtrar apenas os arquivos que serão committados:

```sh
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM)

# Lint apenas arquivos de código
echo "$STAGED_FILES" | grep -E '\.(js|ts)$' | xargs npx eslint

# Testes – normalmente executa toda a suíte
npm test

# Segredos – analisa apenas o que está staged
echo "$STAGED_FILES" | xargs detect-secrets scan
```

## Limitações e boas práticas

- A detecção de segredos não substitui políticas de gerenciamento de credenciais; falsos positivos e falsos negativos podem ocorrer.  
- Executar a suíte completa de testes a cada commit pode ser custoso em projetos grandes; considere dividir entre testes rápidos (executados no hook) e testes completos.
